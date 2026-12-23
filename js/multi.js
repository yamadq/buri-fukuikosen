// マルチプレイ同期レイヤー (1〜4人)
//
// 既存のゲーム本体には手を入れず、進行関数のラップと状態の送受信だけで
// マルチ化する。プレイ感・操作・演出は1人用のまま。
//   - 最初に入った人がリーダー。開始・日常の行動・にげ方・ルート決め・
//     避難所の困りごと・休む・結果の選択など、進行はリーダーが決める
//   - 他のプレイヤーは自分のキャラを自由に動かせる。持ち物や体力は各自
//   - 全員の位置・向き・姿勢・名前を同期して、画面に名前付きで表示する
// 部屋に入らなければ今までどおり1人で遊べる。
'use strict';
const MP = {
  on: false, room: null, id: null, leader: false, leaderId: null,
  players: [], seq: 0, applying: false, ready: false,
  remotes: {}, world: null, lastPhase: '', lastPath: '', shelterOff: '',
  pendingClick: null, pendingMapGo: null, allowOver: false,
  COLORS: [
    { shirt: '#1fb8a4', css: '#1fb8a4' }, { shirt: '#e8839a', css: '#e8839a' },
    { shirt: '#f2b13e', css: '#f2b13e' }, { shirt: '#8a5fb0', css: '#8a5fb0' },
  ],
};
const mpName = () => (G.st && G.st.name && G.st.name !== 'あなた')
  ? G.st.name : (MP.myName || 'プレイヤー');

async function mpPost(path, body) {
  const r = await fetch(path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || ('HTTP ' + r.status));
  return j;
}
function mpSend(type, data) {
  if (!MP.on) return;
  mpPost('/api/event', { room: MP.room, playerId: MP.id, type, data })
    .catch(() => {});
}
const mpBlock = () => {
  if (typeof UI !== 'undefined') UI.toast('進行はリーダーが決めるよ', 'no');
  return true;
};
// リーダー以外は進行操作を止める (同期適用中は通す)
const mpGate = () => MP.on && !MP.leader && !MP.applying;

// ---------- ロビー ----------
function mpLobby() {
  const saved = (typeof store !== 'undefined' ? store.get().name : '') || '';
  const q = new URLSearchParams(location.search);
  const el = document.createElement('div');
  el.id = 'mp-lobby';
  el.innerHTML = `<h3>みんなで遊ぶ (1〜4人)</h3>
    <p>部屋を作ってコードを伝えると、同じ家・同じ町でいっしょに避難できる。
    進行は最初に入ったリーダーが決める。</p>
    <div class="row"><input id="mp-nm" maxlength="10" placeholder="名前" value="${esc(q.get('name') || saved)}">
    <input id="mp-code" maxlength="8" placeholder="部屋コード" value="${esc((q.get('room') || '').toUpperCase())}" style="text-transform:uppercase"></div>
    <div class="row"><button id="mp-create">部屋を作る</button>
    <button id="mp-join" class="sub">コードで参加</button>
    <button id="mp-solo" class="sub">1人で遊ぶ</button></div>
    <p class="err" id="mp-err"></p>`;
  document.body.append(el);
  const join = async (code) => {
    const name = document.getElementById('mp-nm').value.trim() || 'プレイヤー';
    MP.myName = name;
    try {
      const j = await mpPost('/api/join', { room: code, name });
      MP.on = true; MP.room = j.room; MP.id = j.playerId;
      MP.leaderId = j.leader; MP.leader = j.isLeader; MP.seq = j.seq;
      MP.players = j.players;
      el.remove(); mpBar(); mpLoop();
      UI.toast(MP.leader
        ? `部屋 ${MP.room} を作った。コードを伝えてね`
        : `部屋 ${MP.room} に入った。リーダーの開始を待ってね`, 'yes');
    } catch (e) {
      document.getElementById('mp-err').textContent = e.message;
    }
  };
  document.getElementById('mp-create').onclick = () => join('');
  document.getElementById('mp-join').onclick = () =>
    join(document.getElementById('mp-code').value.trim().toUpperCase());
  document.getElementById('mp-solo').onclick = () => el.remove();
  if (q.get('room')) join(q.get('room').toUpperCase());
}
function mpBar() {
  let el = document.getElementById('mp-bar');
  if (!el) { el = document.createElement('div'); el.id = 'mp-bar'; document.body.append(el); }
  const mem = MP.players.map(p => {
    const c = MP.COLORS[p.color % 4].css;
    const st = p.state || {};
    const tag = p.id === MP.leaderId ? '👑' : (st.ready ? '✓' : '');
    const bag = st.bag != null ? ` 🎒${st.bag}` : '';
    return `<span class="mem"><span class="dot" style="background:${c}"></span>${esc(p.name)}${tag}${bag}</span>`;
  }).join('');
  const html = `<b>部屋 ${MP.room}</b> ${MP.leader ? '(リーダー)' : '(リーダーの進行に合わせる)'}<br>${mem}
    <button id="mp-copy">招待リンク</button><button id="mp-leave">退出</button>`;
  if (el._html === html) return;
  el._html = html; el.innerHTML = html;
  document.getElementById('mp-copy').onclick = () => {
    const url = location.origin + location.pathname + '?room=' + MP.room;
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject())
      .then(() => UI.toast('招待リンクをコピーした', 'yes'))
      .catch(() => UI.toast(url));
  };
  document.getElementById('mp-leave').onclick = () => {
    mpPost('/api/leave', { room: MP.room, playerId: MP.id }).catch(() => {});
    MP.on = false; el.remove();
    for (const k in MP.remotes) mpRemoveRemote(k);
    mpLobby();
  };
}
addEventListener('beforeunload', () => {
  if (MP.on) navigator.sendBeacon('/api/leave',
    new Blob([JSON.stringify({ room: MP.room, playerId: MP.id })],
      { type: 'application/json' }));
});

// ---------- 状態の送受信 ----------
function mpMyState() {
  const a = (typeof Hero !== 'undefined') ? Hero.a : null;
  return {
    name: mpName(), phase: G.phase || '',
    x: a ? +a.pos.x.toFixed(2) : null, y: a ? +a.pos.y.toFixed(2) : 0,
    z: a ? +a.pos.z.toFixed(2) : null, dir: a ? +a.dir.toFixed(2) : 0,
    speed: a ? +a.speed.toFixed(2) : 0, pose: a ? a.pose : 'stand',
    bag: G.st && G.st.bag ? G.st.bag.length : 0,
    hearts: G.st ? G.st.hearts : 3, ready: !!MP.ready,
  };
}
async function mpLoop() {
  while (MP.on) {
    try {
      const j = await mpPost('/api/state', {
        room: MP.room, playerId: MP.id, state: mpMyState(), since: MP.seq,
      });
      const wasLeader = MP.leader;
      MP.players = j.players; MP.leaderId = j.leader;
      MP.leader = j.leader === MP.id;
      if (MP.leader && !wasLeader) UI.toast('リーダーを引き継いだ', 'yes');
      for (const ev of j.events) {
        MP.seq = Math.max(MP.seq, ev.seq);
        if (ev.from !== MP.id) mpApply(ev);
      }
      mpBar();
    } catch (e) { /* 次の周期で再試行 */ }
    await wait(200);
  }
}

// ---------- 進行イベントの適用 (フォロワー側) ----------
function mpApply(ev) {
  const d = ev.data || {};
  MP.applying = true;
  try {
    switch (ev.type) {
      case 'start': {
        const keepName = mpName();
        Object.assign(G.st, {
          name: keepName, home: d.home, floor: d.floor, floors: d.floors,
          diff: d.diff, fam: d.fam, vi: d.vi,
        });
        MP.ready = false;
        if (G.phase === 'title') { Snd.start(); G.toHouse(); }
        break;
      }
      case 'doing': if (G.phase === 'calm') House.doing(d.id); break;
      case 'quake': if (G.phase === 'doing') House.quake(); break;
      case 'scramble': if (G.phase === 'quake') House.after(); break;
      case 'leaveWrong':
        MP.allowOver = true;
        if (G.phase === 'leave') {
          MP.pendingClick = { kick: '外へ出る', v: d.v };
          mpTryClick();
        } else if (G.phase === 'scramble') {
          MP.pendingClick = { kick: '外へ出る', v: d.v };
          House.ask();
        }
        break;
      case 'toMap': if (G.phase !== 'map') G.toMap(); break;
      case 'route':
        if (G.phase === 'map' && MapS.c && d.path) {
          MapS.path = d.path.map(n => n.slice()); MapS.upd();
        }
        break;
      case 'mapGo':
        MP.allowOver = true;
        if (G.phase === 'map' && MapS.c) {
          MapS.path = d.path.map(n => n.slice()); MapS.go();
        } else MP.pendingMapGo = d.path;
        break;
      case 'arrive':
        MP.allowOver = true; if (G.phase === 'town') Town.arrive(d.k); break;
      case 'townDead': {
        MP.allowOver = true;
        const q = Town.w && Town.w.dang.find(o => o.d.k === d.k);
        if (G.phase === 'town' && q) Town.dead(q.d);
        break;
      }
      case 'townTimeout':
        MP.allowOver = true; if (G.phase === 'town') Town.timeout(); break;
      case 'toShelter': if (G.phase === 'town' || G.phase === 'arrive') G.toShelter(); break;
      case 'shelterDone':
        if (typeof Shelter !== 'undefined' && Shelter.marks)
          for (const m of Shelter.marks)
            if (d.ids.includes(m.e.id) && m.o.on) { m.o.on = false; m.m.visible = false; }
        if (typeof Shelter !== 'undefined' && Shelter.goal) Shelter.goal();
        break;
      case 'finish': if (G.phase === 'shelter') Shelter.finish(); break;
      case 'overSync':
        if (!['over', 'movie', 'title', 'result'].includes(G.phase))
          G.over(d.why, d.tip, d.back ? { back: () => House.back() }
            : d.ghost ? { ghost: d.ghost } : {});
        break;
      case 'cardChoice':
        MP.pendingClick = { cls: d.cls, v: d.v };
        mpTryClick();
        break;
    }
  } catch (e) { /* 適用失敗は次の同期で追いつく */ }
  MP.applying = false;
}
function mpTryClick() {
  const p = MP.pendingClick;
  if (!p) return;
  const panel = $('panel');
  if (!panel.className.includes('on')) return;
  if (p.cls && !panel.className.includes(p.cls)) return;
  const opts = MP.lastCardOpts || [];
  const i = opts.findIndex(o => o.v === p.v);
  const btns = panel.querySelectorAll('.opts button');
  if (i >= 0 && btns[i]) {
    MP.pendingClick = null;
    MP.applying = true;
    btns[i].click();
    setTimeout(() => { MP.applying = false; }, 2000);
  }
}

// ---------- リモートプレイヤーの表示 ----------
const mpGroup = ph => ['calm', 'doing', 'quake', 'scramble', 'leave'].includes(ph) ? 'house'
  : ['town', 'arrive', 'wave'].includes(ph) ? 'town'
  : ['shelter', 'ending', 'result'].includes(ph) ? 'shelter'
  : ['title', 'setup'].includes(ph) ? 'title' : ph;
function mpRemoveRemote(id) {
  const r = MP.remotes[id];
  if (!r) return;
  if (r.actor.g.parent) r.actor.g.parent.remove(r.actor.g);
  r.label.remove();
  delete MP.remotes[id];
}
function mpRender() {
  requestAnimationFrame(mpRender);
  if (!MP.on || typeof G === 'undefined' || !G.world) return;
  const myGroup = mpGroup(G.phase || '');
  const seen = new Set();
  for (const p of MP.players) {
    if (p.id === MP.id) continue;
    seen.add(p.id);
    const st = p.state || {};
    let r = MP.remotes[p.id];
    if (!r) {
      const c = MP.COLORS[p.color % 4];
      const actor = new Actor({ shirt: c.shirt, pants: '#33506b', hair: '#3a2a22' });
      const label = document.createElement('div');
      label.className = 'mp-name';
      document.body.append(label);
      r = MP.remotes[p.id] = { actor, label, tx: null, tz: null };
    }
    const sameFloor = myGroup !== 'house' || !Hero.a
      || floorOf(st.x || 0) === floorOf(Hero.a.pos.x);
    const show = st.x != null && mpGroup(st.phase || '') === myGroup && sameFloor
      && !['map', 'movie', 'over'].includes(G.phase)
      && !$('panel').className.includes('on');
    if (!show) { r.actor.g.visible = false; r.label.style.display = 'none'; continue; }
    if (r.actor.g.parent !== G.world.scene) G.world.scene.add(r.actor.g);
    r.actor.g.visible = true;
    if (r.tx == null || Math.hypot(st.x - r.actor.pos.x, st.z - r.actor.pos.z) > 6) {
      r.actor.pos.set(st.x, st.y || 0, st.z);
    } else {
      r.actor.pos.x += (st.x - r.actor.pos.x) * 0.35;
      r.actor.pos.z += (st.z - r.actor.pos.z) * 0.35;
      r.actor.pos.y += ((st.y || 0) - r.actor.pos.y) * 0.35;
    }
    r.tx = st.x; r.tz = st.z;
    r.actor.dir = st.dir || 0;
    r.actor.speed = st.speed || 0;
    r.actor.pose = st.pose || 'stand';
    r.actor.bag.visible = (st.bag || 0) > 0;
    r.actor.hat.visible = myGroup === 'town';
    r.actor.update(1 / 60);
    const pr = R.project(new V3(r.actor.pos.x, r.actor.pos.y + 1.95, r.actor.pos.z));
    if (pr.ok) {
      r.label.style.display = '';
      r.label.textContent = (p.id === MP.leaderId ? '👑' : '') + p.name;
      r.label.style.transform =
        `translate(-50%,-100%) translate(${pr.x | 0}px,${pr.y | 0}px)`;
    } else r.label.style.display = 'none';
  }
  for (const id in MP.remotes) if (!seen.has(id)) mpRemoveRemote(id);

  // リーダー側の変化検知 (フェーズ遷移・ルート・避難所の完了)
  if (MP.leader && G.phase !== MP.lastPhase) {
    const ph = G.phase;
    if (ph === 'quake') mpSend('quake', {});
    if (ph === 'scramble') mpSend('scramble', {});
    MP.lastPhase = ph;
  }
  if (MP.leader && G.phase === 'map' && MapS.path) {
    const s = JSON.stringify(MapS.path);
    if (s !== MP.lastPath) { MP.lastPath = s; mpSend('route', { path: MapS.path }); }
  }
  if (!MP.leader && G.phase === 'map') {
    MapS.can = false;
    for (const id of ['mundo', 'mclr', 'mgo']) {
      const b = document.getElementById(id);
      if (b) b.disabled = true;
    }
    if (MP.pendingMapGo && MapS.c) {
      const path = MP.pendingMapGo; MP.pendingMapGo = null;
      MP.applying = true;
      MapS.path = path.map(n => n.slice()); MapS.go();
      MP.applying = false;
    }
  }
  if (MP.leader && G.phase === 'shelter' && typeof Shelter !== 'undefined' && Shelter.marks) {
    const off = Shelter.marks.filter(m => !m.o.on).map(m => m.e.id).join(',');
    if (off !== MP.shelterOff) {
      MP.shelterOff = off;
      mpSend('shelterDone', { ids: off ? off.split(',') : [] });
    }
  }
  mpTryClick();
}

// ---------- 進行関数のラップ ----------
function mpWrap() {
  const wrap = (obj, key, fn) => { const orig = obj[key]; obj[key] = fn(orig); };

  // 開始: リーダーだけ設定画面へ。設定は全員に配る
  wrap(G, 'setup', orig => function () {
    if (mpGate()) return mpBlock();
    return orig.apply(this, arguments);
  });
  wrap(G, 'toHouse', orig => function () {
    if (MP.on && MP.leader && !MP.applying && G.phase === 'title') {
      const s = G.st;
      mpSend('start', {
        home: s.home, floor: s.floor, floors: s.floors,
        diff: s.diff, fam: s.fam, vi: s.vi,
      });
    }
    return orig.apply(this, arguments);
  });
  // 日常の行動 (地震のきっかけ) はリーダーが決める
  wrap(House, 'doing', orig => function (id) {
    if (mpGate()) return mpBlock();
    if (MP.on && MP.leader && !MP.applying) mpSend('doing', { id });
    return orig.apply(this, arguments);
  });
  // 外へ出る: フォロワーは準備OKを伝えるだけ、選択はリーダー
  wrap(House, 'leave', orig => function () {
    if (mpGate()) {
      MP.ready = true;
      UI.toast('準備OKを伝えた。リーダーの合図を待ってね', 'yes');
      return;
    }
    return orig.apply(this, arguments);
  });
  wrap(House, 'ask', orig => function () {
    if (mpGate()) return mpBlock();
    return orig.apply(this, arguments);
  });
  wrap(G, 'toMap', orig => function () {
    if (MP.on && MP.leader && !MP.applying) mpSend('toMap', {});
    return orig.apply(this, arguments);
  });
  // 地図: クイズとドラッグはリーダーだけ。フォロワーは道が描かれるのを見る
  wrap(MapS, 'intro', orig => function () {
    if (MP.on && !MP.leader) {
      this.layer.info = true; this.legend(); this.draw(); this.upd();
      UI.help('map');
      UI.say('リーダーが道を決めているのだ。地図を見て、いっしょに考えるのだ！', 'talk', 7000);
      this.can = false;
      return Promise.resolve();
    }
    return orig.apply(this, arguments);
  });
  wrap(MapS, 'go', orig => function () {
    if (mpGate()) return mpBlock();
    if (MP.on && MP.leader && !MP.applying)
      mpSend('mapGo', { path: this.path.map(n => n.slice()) });
    return orig.apply(this, arguments);
  });
  // 町: 到着・危険・時間切れの判定はリーダー基準で全員に合わせる
  wrap(Town, 'arrive', orig => function (k) {
    if (mpGate()) {
      if (!this._mpWait) {
        this._mpWait = true;
        UI.toast('着いた！ リーダーの到着を待ってね', 'yes');
        setTimeout(() => { this._mpWait = false; }, 4000);
      }
      return;
    }
    if (MP.on && MP.leader && !MP.applying) mpSend('arrive', { k });
    return orig.apply(this, arguments);
  });
  wrap(Town, 'dead', orig => function (d) {
    if (mpGate()) {
      UI.say('あぶない！ リーダーの所へもどるのだ！', 'shock', 2600);
      const lead = MP.players.find(p => p.id === MP.leaderId);
      if (lead && lead.state && lead.state.x != null)
        Hero.a.pos.set(lead.state.x, lead.state.y || 0, lead.state.z);
      return;
    }
    if (MP.on && MP.leader && !MP.applying) mpSend('townDead', { k: d.k });
    return orig.apply(this, arguments);
  });
  wrap(Town, 'timeout', orig => function () {
    if (mpGate()) return;
    if (MP.on && MP.leader && !MP.applying) mpSend('townTimeout', {});
    return orig.apply(this, arguments);
  });
  wrap(G, 'toShelter', orig => function () {
    if (MP.on && MP.leader && !MP.applying) mpSend('toShelter', {});
    return orig.apply(this, arguments);
  });
  // 避難所: 困りごとの対応と休む判断はリーダー
  wrap(Shelter, 'event', orig => function () {
    if (mpGate()) return mpBlock();
    return orig.apply(this, arguments);
  });
  wrap(Shelter, 'rest', orig => function () {
    if (mpGate()) return mpBlock();
    return orig.apply(this, arguments);
  });
  wrap(Shelter, 'finish', orig => function () {
    if (MP.on && MP.leader && !MP.applying) mpSend('finish', {});
    return orig.apply(this, arguments);
  });
  // ゲームオーバー: リーダーの結果に全員を合わせる。
  // フォロワー単独の体力切れなどでは終わらせず、体力を1残す
  wrap(G, 'over', orig => function (why, tip, opt) {
    if (mpGate() && MP.allowOver) { MP.allowOver = false; return orig.apply(this, arguments); }
    if (mpGate()) {
      if (G.st.hearts <= 0) G.st.hearts = 1;
      if (typeof UI !== 'undefined') UI.hearts();
      UI.toast('あぶなかった！ みんなで続けよう', 'yes');
      return Promise.resolve();
    }
    if (MP.on && MP.leader && !MP.applying) {
      mpSend('overSync', {
        why, tip, back: !!(opt && opt.back),
        ghost: (opt && opt.ghost) || null,
      });
    }
    return orig.apply(this, arguments);
  });
  // 選択カード: にげ方の誤選択と、ゲームオーバー/結果の選択を同期する
  wrap(UI, 'card', orig => function (c) {
    MP.lastCardOpts = c.opts || [{ v: 1 }];
    const p = orig.apply(this, arguments);
    if (MP.on && MP.leader && !MP.applying) {
      p.then(v => {
        if (c.kick === '外へ出る' && v !== 'o')
          mpSend('leaveWrong', { v });
        else if (c.cls && (c.cls.includes('over') || c.cls.includes('res')))
          mpSend('cardChoice', { cls: c.cls.includes('over') ? 'over' : 'res', v });
      });
    }
    if (MP.pendingClick) setTimeout(mpTryClick, 80);
    return p;
  });
}

addEventListener('DOMContentLoaded', () => {
  mpWrap();
  mpLobby();
  requestAnimationFrame(mpRender);
});

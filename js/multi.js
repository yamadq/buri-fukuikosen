// マルチプレイ (1〜4人) : ロビーと同期レイヤー
//
// 既存のゲーム本体には手を入れず、進行関数のラップと状態の送受信だけで
// マルチ化する。プレイ感・操作・演出は1人用のまま。
//   - プレイヤー番号は参加順に 1P〜4P の「固定スロット」へ割り当てる。
//     番号・色・キャラはサーバーのスロットで決まり、退出するまで変わらない。
//     だれかが抜けても他の人の番号は動かず、空いた番号に次の人が入る
//   - 最初に入った人がリーダー。開始・日常の行動・にげ方・ルート決め・
//     避難所の困りごと・休む・結果の選択など、進行はリーダーが決める
//   - 他のプレイヤーは自分のキャラを自由に動かせる。持ち物や体力は各自
//   - 全員の位置・向き・姿勢・名前を同期して、画面に名前付きで表示する
// 入口で「1人でプレイ」を選べば、今までどおり1人で遊べる。
'use strict';
const MP = {
  on: false, room: null, id: null, slot: null, leader: false, leaderId: null,
  players: [], slots: [null, null, null, null], started: false,
  seq: 0, applying: false, ready: false, loop: 0,
  remotes: {}, world: null, lastPhase: '', lastPath: '', shelterOff: '',
  pendingClick: null, pendingMapGo: null, allowOver: false,
  // 1P〜4P 固定の色とキャラクター
  SLOTS: [
    { n: '1P', color: '赤', css: '#e5412f', dark: '#a82414', shirt: '#e5412f', style: 'short', hair: '#3a2a22' },
    { n: '2P', color: '青', css: '#2f6fe5', dark: '#1a47a3', shirt: '#2f6fe5', style: 'bob', hair: '#5a3524' },
    { n: '3P', color: '黄', css: '#f5c518', dark: '#b38a00', shirt: '#f5c518', style: 'bun', hair: '#2a1d15' },
    { n: '4P', color: '緑', css: '#22a95a', dark: '#11703a', shirt: '#22a95a', style: 'spike', style3d: 'short', hair: '#7a4a22' },
  ],
};
const mpSlot = i => MP.SLOTS[i] || MP.SLOTS[0];
const mpName = () => G.nick || (G.st && G.st.name !== 'あなた' && G.st.name) || 'プレイヤー';

async function mpPost(path, body) {
  const r = await fetch(path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error(j.error || ('通信できませんでした (HTTP ' + r.status + ')'));
    e.status = r.status;
    throw e;
  }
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

// ---------- キャラクターの絵 (ロビー用) ----------
function mpAvatar(i, empty) {
  const s = mpSlot(i), hair = empty ? '#b9b3a6' : s.hair;
  const shirt = empty ? '#d9d2c2' : s.css, skin = empty ? '#ece6da' : '#f6cfae';
  const hairs = {
    short: `<path d="M27 46c0-17 10-27 23-27s23 10 23 27c-6-7-14-10-23-10s-17 3-23 10z" fill="${hair}"/>`,
    bob: `<path d="M24 58c-3-24 9-39 26-39s29 15 26 39c-3-4-4-12-6-17-6 4-13 5-20 5s-14-1-20-5c-2 5-3 13-6 17z" fill="${hair}"/>`,
    bun: `<circle cx="50" cy="15" r="9" fill="${hair}"/><path d="M27 46c0-17 10-27 23-27s23 10 23 27c-6-7-14-10-23-10s-17 3-23 10z" fill="${hair}"/>`,
    spike: `<path d="M26 46l3-16 6 5 4-14 6 9 5-12 5 12 6-9 4 14 6-5 3 16c-6-6-14-9-24-9s-18 3-24 9z" fill="${hair}"/>`,
  };
  const face = empty ? '' : `<circle cx="42" cy="48" r="3" fill="#1d2a30"/><circle cx="58" cy="48" r="3" fill="#1d2a30"/>
    <circle cx="36" cy="55" r="3.5" fill="#f2a58e" opacity=".8"/><circle cx="64" cy="55" r="3.5" fill="#f2a58e" opacity=".8"/>
    <path d="M45 57q5 4 10 0" stroke="#a8473d" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  return `<svg class="mp-av" viewBox="0 0 100 110" role="img" aria-label="${empty ? '空席' : s.n + 'のキャラクター（' + s.color + '）'}">
    <path d="M18 108c0-22 14-36 32-36s32 14 32 36z" fill="${shirt}"/>
    <path d="M40 74l10 12 10-12" fill="none" stroke="${empty ? '#c8c0ae' : '#fff'}" stroke-width="3" opacity=".8"/>
    <circle cx="50" cy="48" r="24" fill="${skin}"/>
    <circle cx="26" cy="49" r="5" fill="${skin}"/><circle cx="74" cy="49" r="5" fill="${skin}"/>
    ${hairs[s.style] || hairs.short}${face}
    ${empty ? '<text x="50" y="58" text-anchor="middle" font-size="22" font-weight="900" fill="#b9b3a6">?</text>' : ''}
  </svg>`;
}
function mpAvatarSolo() {
  return mpAvatar(0).replace(/#e5412f/g, '#1fb8a4').replace('1Pのキャラクター（赤）', 'あなた');
}

// ---------- 入室 ----------
function mpApplyJoin(j) {
  MP.on = true; MP.room = j.room; MP.id = j.playerId; MP.slot = j.slot;
  MP.leaderId = j.leader; MP.leader = j.isLeader; MP.seq = j.seq;
  MP.players = j.players; MP.slots = j.slots;
  MP.started = !!(j.shared && j.shared.started);
  MP.ready = false;
  const s = mpSlot(j.slot);
  G.heroLook = { shirt: s.shirt, style: s.style3d || s.style, hair: s.hair };
  history.replaceState(null, '', location.pathname + '?room=' + MP.room);
}
async function mpJoin(code, slot) {
  const j = await mpPost('/api/join', { room: code, name: G.nick, slot });
  mpApplyJoin(j);
  mpLoop();
  return j;
}

// 部屋を作る / コードで参加する画面
function mpJoinScreen(err) {
  const code = (new URLSearchParams(location.search).get('room') || '').toUpperCase();
  entryPanel(`<div class="card ent-card mpj">
    <p class="ent-hi">ニックネーム：<b>${esc(G.nick)}</b></p>
    <h2>マルチプレイ</h2>
    <div class="ent-say">${mamoSvg('talk')}<p><b>まもるん</b>部屋を作ったら、部屋コードをなかまに教えるのだ。4人まで、いっしょに避難できるのだ！</p></div>
    <div class="opts"><button class="go" id="mp-create">部屋を作る</button></div>
    <div class="mpj-or"><span>または</span></div>
    <form id="mp-jf" class="mpj-row">
      <label class="fl"><span class="vh">部屋コード</span><input id="mp-code" maxlength="8" autocomplete="off" placeholder="部屋コード" value="${esc(code)}"></label>
      <button type="submit" id="mp-join">コードで参加</button>
    </form>
    <p class="ent-err" id="mp-err" aria-live="polite">${esc(err || '')}</p>
    <div class="opts"><button id="mp-back">もどる</button></div>
  </div>`);
  const busy = b => document.querySelectorAll('.mpj button').forEach(x => { x.disabled = b; });
  const go = async code => {
    busy(true); $('mp-err').textContent = '';
    try {
      await mpJoin(code);
      mpLobbyScreen();
    } catch (e) {
      busy(false);
      $('mp-err').textContent = e.status ? e.message : 'サーバーにつながりませんでした。server.py を起動して、そのURLで開いてください。';
    }
  };
  $('mp-create').onclick = () => { entryClick(); go(''); };
  $('mp-jf').onsubmit = e => {
    e.preventDefault();
    const c = $('mp-code').value.trim().toUpperCase();
    if (!c) { $('mp-err').textContent = '部屋コードを入れてね'; return; }
    entryClick(); go(c);
  };
  $('mp-back').onclick = () => {
    entryClick();
    history.replaceState(null, '', location.pathname);
    Entry.modeScreen();
  };
}
// 招待リンクから来たとき
async function mpJoinFromInvite(code) {
  try { await mpJoin(code.toUpperCase()); mpLobbyScreen(); } catch (e) { mpJoinScreen(e.message); }
}

// ---------- ロビー画面 (3D : 避難訓練の集合場所) ----------
// 体育館の床に 1P〜4P の立ち位置があり、参加した人のキャラが実物大で立つ。
// 名前は頭の上に出す。空席は半透明の影だけが立っている。
const LOB = { w: null, spots: [] };
const LOB_Z = 4.4;
// 立ち位置 [x, z]。横長の画面は横一列、縦長 (スマホ) は 2人×2列
const lobPos = i => R.portrait ? [i % 2 ? 7 : 5, i < 2 ? 2.4 : 7.2] : [3.6 + i * 1.6, LOB_Z];
const mpInLobby = () => $('panel').classList.contains('mpl');

function lobTex(draw, w, h, text) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c);
  const paint = () => { draw(c.getContext('2d'), w, h); t.needsUpdate = true; };
  paint();
  // 日本語の字形は分けて配信されるので、使う文字を指定して読みこんでから描きなおす
  if (document.fonts) document.fonts.load('400 80px "Dela Gothic One"', text).then(paint).catch(() => {});
  return t;
}
function lobPlane(tex, x, y, z, w, h) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  m.position.set(x, y, z);
  return m;
}
function lobBuild() {
  const W = 12, D = 18, w = new World(W, D), g = new Geo();
  w.scene.background = new THREE.Color('#1a2734');
  w.hemi.intensity = .8; w.sun.intensity = .55;
  // 体育館の床とライン
  for (let z = 0; z < D; z++)
    for (let x = 0; x < W; x += 3)
      g.box(x + 1.5, -.1, z + .5, 2.98, .1, .98, ['#d8a864', '#d2a15c', '#dcae6c'][(z + x / 3) % 3]);
  g.box(W / 2, -.004, 6.4, W - 1, .014, .08, '#fff');
  // 壁と腰板
  g.box(W / 2, 0, -.1, W, 8, .2, '#efe6d2').box(W / 2, 0, .02, W, 1.2, .05, '#b98754');
  g.box(-.1, 0, D / 2, .2, 8, D, '#e6dcc6').box(W + .1, 0, D / 2, .2, 8, D, '#e6dcc6');
  // 1P〜4P の立ち位置 (画面の向きで動かすので別の部品にする)
  LOB.discs = MP.SLOTS.map(s => {
    const m = new Geo().cyl(0, 0, 0, .72, .012, '#fffaf0').cyl(0, .004, 0, .6, .012, s.css).mesh({ cast: false });
    w.scene.add(m);
    return m;
  });
  // 防災倉庫の箱と、水のケース
  g.box(.9, 0, 1.1, 1.1, .7, .8, '#3f6db0').box(.9, .7, 1.1, .9, .5, .7, '#e8663a');
  g.box(11, 0, 1.2, .9, .45, .7, '#2a7fd4').box(11, .45, 1.2, .9, .45, .7, '#2a7fd4');
  w.scene.add(g.mesh());
  // 横断幕
  const banner = lobTex((c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#0e5b5a'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#ffce1f'; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '400 88px "Dela Gothic One","Zen Kaku Gothic New",sans-serif';
    c.fillText('避難訓練 集合場所', w / 2, h / 2 + 4);
  }, 1024, 176, '避難訓練 集合場所');
  w.scene.add(lobPlane(banner, W / 2, 3.45, .06, 5.4, .93));
  // まもるんのポスター
  const poster = new Geo().box(10.4, 2.85, .06, 1.35, 1.7, .04, '#fffaf0').box(10.4, 2.82, .05, 1.45, 1.76, .02, '#1fb8a4').mesh();
  w.scene.add(poster);
  const mamo = new THREE.TextureLoader().load('mamo.png');
  w.scene.add(lobPlane(mamo, 10.4, 3.93, .1, 1.2, 1.2));
  const cap = lobTex((c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#17323b'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '400 52px "Dela Gothic One","Zen Kaku Gothic New",sans-serif';
    c.fillText('そなえよ、まもるん！', w / 2, h / 2);
  }, 512, 96, 'そなえよ、まもるん！');
  w.scene.add(lobPlane(cap, 10.4, 3.1, .1, 1.25, .23));
  return w;
}
function lobActor(i, p) {
  const s = mpSlot(i), style = s.style3d || s.style;
  const a = p
    ? new Actor({ shirt: s.shirt, pants: '#33506b', hair: s.hair, style })
    : new Actor({ shirt: '#cfd8db', pants: '#cfd8db', hair: '#cfd8db', skin: '#cfd8db', style });
  if (!p) a.g.traverse(o => {
    if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .2; o.material.depthWrite = false; }
    o.castShadow = false;
  });
  a.set(...lobPos(i)); a.dir = 0; a.g.rotation.y = 0;
  return a;
}
// 部屋の参加者に合わせて、立っているキャラを入れかえる
function lobSync() {
  const w = LOB.w;
  if (!w || G.world !== w) return;
  MP.slots.forEach((p, i) => {
    const key = p ? p.id : '';
    const sp = LOB.spots[i] || (LOB.spots[i] = { key: null });
    if (sp.key === key) return;
    const fresh = sp.key !== null && !!p;
    if (sp.a) { w.scene.remove(sp.a.g); w.actors = w.actors.filter(x => x !== sp.a); }
    sp.a = w.addActor(lobActor(i, p));
    sp.key = key;
    if (fresh || (p && p.id === MP.id && !sp.greeted)) {
      // 来た人は手をふる
      sp.greeted = true;
      sp.a.pose = 'wave';
      setTimeout(() => { if (sp.a && sp.key === key) sp.a.pose = 'stand'; }, 2600);
    }
  });
}
function lobTags() {
  const box = $('mpl-tags');
  if (!box) return;
  MP.slots.forEach((p, i) => {
    const s = mpSlot(i);
    let el = box.children[i];
    if (!el) { el = document.createElement('div'); box.append(el); }
    const html = p
      ? `<span class="pn" style="background:${s.css}">${s.n}</span><b>${esc(p.name)}</b>${
        p.id === MP.id ? '<em class="me" style="background:' + s.css + '">あなた</em>' : ''}${
        p.id === MP.leaderId ? '<em class="ld">👑 リーダー</em>' : ''}`
      : `<span class="pn" style="background:${s.css}">${s.n}</span><b>空席</b><small>参加を待っています</small>`;
    if (el._h !== html) { el._h = html; el.innerHTML = html; el.className = 'mpl-tag' + (p ? '' : ' empty'); }
    const [x, z] = lobPos(i);
    const pr = R.project(new V3(x, 1.6, z));
    el.style.transform = `translate(-50%,-100%) translate(${pr.x | 0}px,${pr.y | 0}px)`;
  });
}

function mpLobbyScreen() {
  if (G.phase !== 'title') return;
  // 前のゲームの保留中の操作 (古いルートなど) を持ちこまない
  MP.pendingClick = null; MP.pendingMapGo = null; MP.allowOver = false; MP.ready = false;
  // 3Dの集合場所を作って、正面から見る
  const w = LOB.w = lobBuild();
  LOB.spots = [];
  G.world = w; Hero.w = w; Hero.a = null;
  G.cine = () => {
    // 立ち位置を画面の向きに合わせる (スマホを回したときも)
    LOB.discs.forEach((m, i) => { const [x, z] = lobPos(i); m.position.set(x, 0, z); });
    LOB.spots.forEach((sp, i) => { if (sp && sp.a) { const [x, z] = lobPos(i); sp.a.pos.x = x; sp.a.pos.z = z; } });
    if (R.portrait) R.shot([6, 5.4, 12.6], [6, .45, 4.5], 40);
    else R.shot([6, 1.25, LOB_Z + 5.6], [6, 1.05, LOB_Z], 40);
    lobTags();
  };
  const p = $('panel');
  p.onclick = null; // 開いたままだった選択カードの操作を残さない
  p.className = 'on entry mpl';
  p.innerHTML = `<div id="mpl-tags" aria-hidden="true"></div>
    <div class="mpl-top">
      <p class="mpl-code"><small>部屋コード</small><b>${esc(MP.room)}</b></p>
      <button id="mp-copy">招待リンクをコピー</button>
    </div>
    <ul class="vh" id="mpl-list" aria-live="polite"></ul>
    <div class="mpl-bottom">
      <div class="ent-say">${mamoSvg('happy')}<p><b>まもるん</b><span id="mpl-msg"></span></p></div>
      <div class="opts col"><button class="go" id="mpl-start">みんなで はじめる</button><button id="mpl-leave">部屋を出る</button></div>
    </div>`;
  const bar = $('mp-bar'); if (bar) bar.hidden = true;
  $('mp-copy').onclick = () => {
    const url = location.origin + location.pathname + '?room=' + MP.room;
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject())
      .then(() => UI.toast('招待リンクをコピーした', 'yes'))
      .catch(() => UI.toast(url));
  };
  $('mpl-start').onclick = () => {
    if (!MP.leader) return mpBlock();
    entryClick(); G.setup();
  };
  $('mpl-leave').onclick = () => { entryClick(); mpLeave(); };
  if (MP.leader) mpSend('lobby', {});
  mpLobbyUpdate();
}
function mpLobbyUpdate() {
  if (!mpInLobby()) return;
  lobSync();
  // 画面読み上げ用の一覧
  const list = MP.slots.map((p, i) => `<li>${mpSlot(i).n}：${p ? esc(p.name) : '空席'}</li>`).join('');
  const ul = $('mpl-list');
  if (ul._h !== list) { ul._h = list; ul.innerHTML = list; }
  const n = MP.slots.filter(Boolean).length;
  const msg = MP.started && !MP.leader
    ? 'いま、ほかのみんなは避難のとちゅうなのだ。リーダーがここにもどってきたら、次はいっしょに行けるのだ！'
    : MP.leader
      ? (n < 2 ? 'なかまを待つのだ。部屋コードを教えてあげるのだ！ 1人でもはじめられるのだ。'
        : `${n}人そろったのだ！ 準備ができたら「みんなで はじめる」を押すのだ。`)
      : `${n}人そろったのだ。リーダーが はじめるのを待つのだ！`;
  if ($('mpl-msg').textContent !== msg) $('mpl-msg').textContent = msg;
  $('mpl-start').hidden = !MP.leader;
}

// ---------- ゲーム中の参加者バー ----------
function mpBar() {
  let el = document.getElementById('mp-bar');
  if (!el) { el = document.createElement('div'); el.id = 'mp-bar'; document.body.append(el); }
  el.hidden = !MP.on || mpInLobby();
  if (el.hidden) return;
  const mem = MP.slots.map((p, i) => {
    const s = mpSlot(i);
    if (!p) return `<span class="mem off"><span class="dot" style="border-color:${s.css}"></span>${s.n} 空席</span>`;
    const st = p.state || {};
    const tag = p.id === MP.leaderId ? '👑' : (st.ready ? '✓' : '');
    const bag = st.bag != null ? ` 🎒${Math.max(0, Math.floor(Number(st.bag))) || 0}` : '';
    return `<span class="mem${p.id === MP.id ? ' me' : ''}"><span class="dot" style="background:${s.css}"></span>${s.n} ${esc(p.name)}${tag}${bag}</span>`;
  }).join('');
  const html = `<b>部屋 ${MP.room}</b> ${MP.leader ? '(リーダー)' : '(リーダーの進行に合わせる)'}<br>${mem}
    <button id="mp-leave">退出</button>`;
  if (el._html === html) return;
  el._html = html; el.innerHTML = html;
  document.getElementById('mp-leave').onclick = () => mpLeave();
}

// ---------- 退出・切断 ----------
function mpReset() {
  MP.on = false; MP.loop++; MP.room = null; MP.id = null; MP.slot = null;
  MP.leader = false; MP.players = []; MP.slots = [null, null, null, null];
  MP.pendingClick = null; MP.pendingMapGo = null; MP.allowOver = false;
  G.heroLook = null;
  for (const k in MP.remotes) mpRemoveRemote(k);
  const bar = $('mp-bar'); if (bar) bar.remove();
  history.replaceState(null, '', location.pathname);
}
function mpBackToEntry(screen) {
  if (MapS.c && $('map').className) MapS.close();
  G.title(); // 3Dの背景もタイトルの家にもどす
  screen();
}
function mpLeave() {
  if (MP.on) mpPost('/api/leave', { room: MP.room, playerId: MP.id }).catch(() => {});
  mpReset();
  Entry.mode = null;
  mpBackToEntry(() => Entry.modeScreen());
}
// 通信が切れて退出扱いになったとき: 同じ番号が空いていれば戻る。だめならロビー入口へ
async function mpLost() {
  const room = MP.room, slot = MP.slot;
  try {
    const j = await mpPost('/api/join', { room, name: G.nick, slot });
    mpApplyJoin(j);
    // 切れていた間の進行は受け取れていないので、ゲーム中ならロビーへもどす
    if (G.phase !== 'title') {
      if (MapS.c && $('map').className) MapS.close();
      G.title();
    }
    UI.toast(j.slot === slot ? '通信がもどったのだ。集合場所で待つのだ'
      : `通信がもどったのだ。${mpSlot(j.slot).n} で入りなおしたのだ`, 'yes');
    return true;
  } catch (e) {
    mpReset();
    Entry.mode = 'multi';
    mpBackToEntry(() => mpJoinScreen('通信が切れたため、部屋から退出しました。'));
    return false;
  }
}
const mpBye = () => {
  if (MP.on) navigator.sendBeacon('/api/leave',
    new Blob([JSON.stringify({ room: MP.room, playerId: MP.id })],
      { type: 'application/json' }));
};
addEventListener('pagehide', mpBye);
addEventListener('beforeunload', mpBye);

// ---------- 状態の送受信 ----------
function mpMyState() {
  const a = (typeof Hero !== 'undefined') ? Hero.a : null;
  return {
    name: mpName(), phase: G.phase || '',
    x: a ? +a.pos.x.toFixed(2) : null, y: a ? +a.pos.y.toFixed(2) : 0,
    z: a ? +a.pos.z.toFixed(2) : null, dir: a ? +a.dir.toFixed(2) : 0,
    speed: a ? +a.speed.toFixed(2) : 0, pose: a ? a.pose : 'stand', deep: !!(a && a.deep),
    bag: G.st && G.st.bag ? G.st.bag.length : 0,
    hearts: G.st ? G.st.hearts : 3, ready: !!MP.ready,
  };
}
function mpTake(j) {
  const wasLeader = MP.leader;
  MP.slots = j.slots; MP.players = j.players; MP.leaderId = j.leader;
  MP.leader = j.leader === MP.id;
  MP.started = !!(j.shared && j.shared.started);
  if (MP.leader && !wasLeader) UI.toast('リーダーを引き継いだ', 'yes');
  for (const ev of j.events) {
    MP.seq = Math.max(MP.seq, ev.seq);
    if (ev.from !== MP.id) mpApply(ev);
  }
  mpLobbyUpdate();
  mpBar();
}
async function mpLoop() {
  const my = ++MP.loop;
  let fails = 0;
  while (MP.on && my === MP.loop) {
    try {
      const j = await mpPost('/api/state', {
        room: MP.room, playerId: MP.id, state: mpMyState(), since: MP.seq,
      });
      if (my !== MP.loop) break;
      fails = 0;
      mpTake(j);
    } catch (e) {
      if (my !== MP.loop) break;
      if (e.status === 404) {
        // サーバー側で退出扱いになった (長い切断など)
        if (!(await mpLost())) break;
        continue;
      }
      if (++fails === 15) UI.toast('通信が不安定です…', 'no');
    }
    await wait(200);
  }
}

// ---------- 進行イベントの適用 (フォロワー側) ----------
// ロビー (タイトル) で待っている間に受け取ってよい進行
const MP_TITLE_EVENTS = ['start', 'lobby'];
function mpApply(ev) {
  const d = ev.data || {};
  // 途中参加の人や、タイトルにもどった人を、ゲームの途中へ引きこまない
  if (G.phase === 'title' && !MP_TITLE_EVENTS.includes(ev.type)) return;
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
      case 'toMap': if (!['map', 'title'].includes(G.phase)) G.toMap(); break;
      case 'lobby':
        // リーダーがロビーにもどった: ゲーム中ならいっしょにロビーへ
        if (G.phase !== 'title') {
          if (MapS.c && $('map').className) MapS.close();
          G.title();
        }
        break;
      case 'route':
        if (G.phase === 'map' && MapS.c && d.path) {
          MapS.path = d.path.map(n => n.slice()); MapS.upd();
        }
        break;
      case 'mapGo':
        if (G.phase === 'title') break;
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
      const c = mpSlot(p.slot);
      const actor = new Actor({ shirt: c.shirt, pants: '#33506b', hair: c.hair, style: c.style3d || c.style });
      const label = document.createElement('div');
      label.className = 'mp-name';
      label.style.borderColor = c.css;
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
    r.actor.deep = !!st.deep; // テーブルの下では低くなる
    r.actor.bag.visible = (st.bag || 0) > 0;
    r.actor.hat.visible = myGroup === 'town';
    r.actor.update(1 / 60);
    const pr = R.project(new V3(r.actor.pos.x, r.actor.pos.y + 1.95, r.actor.pos.z));
    if (pr.ok) {
      r.label.style.display = '';
      r.label.textContent = (p.id === MP.leaderId ? '👑' : '') + mpSlot(p.slot).n + ' ' + p.name;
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
  requestAnimationFrame(mpRender);
});

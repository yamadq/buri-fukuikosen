// ----- キー設定とコントローラー (プロコンなど) -----
// Keys.kb : 動作 → キーボードのキー (e.code の配列)
// Keys.pad: 動作 → コントローラーのボタン番号 (標準配置。-1 = なし)
// 左スティック=歩く / 右スティック=視点 は固定。
const KEY_ACTS = [
  ['u', '前へ歩く'], ['d', '後ろへ歩く'], ['l', '左へ歩く'], ['r', '右へ歩く'],
  ['vu', '視点を上へ'], ['vd', '視点を下へ'], ['vl', '視点を左へ'], ['vr', '視点を右へ'],
  ['act', '調べる・拾う・話す'], ['down', 'しゃがむ（身を守る）'], ['up', '立つ'],
  ['view', '視野の広さ'], ['bag', 'リュックから出す'], ['list', '備えリストを見る'], ['pause', 'ポーズ'],
];
const KEY_MOVE = ['u', 'd', 'l', 'r', 'vu', 'vd', 'vl', 'vr'];
const KEY_DEF_KB = {
  u: ['KeyW'], d: ['KeyS'], l: ['KeyA'], r: ['KeyD'],
  vu: ['ArrowUp'], vd: ['ArrowDown'], vl: ['ArrowLeft'], vr: ['ArrowRight'],
  act: ['KeyE', 'Space', 'Enter'], down: ['KeyR'], up: ['KeyF'], view: ['KeyV'], bag: ['KeyB'], list: ['KeyC'], pause: ['Escape'],
};
// 標準配置: 0=下 1=右 2=左 3=上 4=L 5=R 6=ZL 7=ZR 8=− 9=＋ 10/11=スティック押しこみ 12-15=十字
const KEY_DEF_PAD = {
  u: 12, d: 13, l: 14, r: 15, vu: -1, vd: -1, vl: 4, vr: 5,
  act: 1, down: 0, up: 3, view: 2, bag: 8, list: 7, pause: 9,
};
const PAD_NAMES = {
  ns: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '＋', 'Lスティック押しこみ', 'Rスティック押しこみ', '十字↑', '十字↓', '十字←', '十字→', 'HOME', 'キャプチャー'],
  xb: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'ビュー', 'メニュー', 'Lスティック押しこみ', 'Rスティック押しこみ', '十字↑', '十字↓', '十字←', '十字→', 'ガイド', 'シェア'],
};
const KEY_NAMES = {
  Space: 'スペース', Enter: 'Enter', Escape: 'Esc', Tab: 'Tab', Backspace: 'BackSpace',
  ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
  ShiftLeft: '左Shift', ShiftRight: '右Shift', ControlLeft: '左Ctrl', ControlRight: '右Ctrl',
  AltLeft: '左Alt', AltRight: '右Alt', Minus: '-', Equal: '^', Comma: ',', Period: '.', Slash: '/',
  Semicolon: ';', Quote: ':', BracketLeft: '@', BracketRight: '[', Backslash: ']', IntlRo: '\\', IntlYen: '¥',
};

const Keys = {
  kb: null, pad: null, last: 'kb', open: false, cap: null, gp: null,
  load() {
    const s = store.get().keys || {};
    this.kb = {};
    this.pad = {};
    for (const [a] of KEY_ACTS) {
      const k = s.kb && s.kb[a];
      this.kb[a] = Array.isArray(k) ? k.filter(c => typeof c === 'string').slice(0, 3) : KEY_DEF_KB[a].slice();
      const p = s.pad && s.pad[a];
      this.pad[a] = Number.isInteger(p) && p >= -1 && p < 18 ? p : KEY_DEF_PAD[a];
    }
    this.kb.pause = ['Escape']; // Esc はいつでもポーズ
  },
  save() { store.set({ keys: { kb: this.kb, pad: this.pad } }); },
  reset() { store.set({ keys: null }); this.load(); },
  of(code) { for (const [a] of KEY_ACTS) if (this.kb[a].includes(code)) return a; return null; },
  keyName(c) {
    if (!c) return 'なし';
    if (KEY_NAMES[c]) return KEY_NAMES[c];
    if (/^Key[A-Z]$/.test(c)) return c.slice(3);
    if (/^Digit\d$/.test(c)) return c.slice(5);
    if (/^Numpad/.test(c)) return 'テンキー' + c.slice(6);
    return c;
  },
  padKind() { const g = this.gp; return !g || /057e|nintendo|pro controller|joy-con/i.test(g.id) ? 'ns' : 'xb'; },
  padName(i) { return i < 0 ? 'なし' : PAD_NAMES[this.padKind()][i] || 'ボタン' + i; },
  // 画面に出す短い名前 (いま使っている方: キーボード or コントローラー)
  k1(a) { return this.last === 'pad' ? this.padName(this.pad[a]) : this.keyName(this.kb[a][0]); },
  all(a) { return this.kb[a].length ? this.kb[a].map(c => this.keyName(c)).join('／') : 'なし'; },
  use(v) {
    if (this.last === v) return;
    this.last = v;
    this.relabel();
  },
  // 画面に出しているキー名を、いまの設定で書き直す
  relabel() {
    if (UI.hk !== undefined && !$('help').hidden) UI.help(UI.hk);
    $('crouch')._k = null;
    UI.lastAct = null;
    UI.low?.();
  },
  // 決定に使うボタン (「調べる」が「なし」でも A で決定できるように)
  ok() { return this.pad.act >= 0 ? this.pad.act : 1; },

  // ---- コントローラーの読み取り (毎フレーム) ----
  prev: [], rep: 0, held: false, cur: null,
  poll(dt) {
    // リュックをえらぶ状態は、コントローラーがなくても終わらせる (マウスでポーズ→タイトルへ など)
    if (this.bagMode && (this.open || $('panel').className || !G.play || !this.items().length)) this.bagEnd();
    const gs = navigator.getGamepads ? [...navigator.getGamepads()].filter(g => g && g.connected && g.mapping === 'standard') : [];
    const g = gs[0] || null;
    this.gp = g;
    if (!g) { Input.ps = Input.pl = null; Input.pk = {}; this.prev = []; this.mapCur(null); return; }
    const dz = v => (Math.abs(v) < .2 ? 0 : (v - Math.sign(v) * .2) / .8);
    const lx = dz(g.axes[0] || 0), ly = dz(g.axes[1] || 0), rx = dz(g.axes[2] || 0), ry = dz(g.axes[3] || 0);
    const btn = g.buttons.map(b => b.pressed || b.value > .5);
    const down = i => i >= 0 && btn[i] && !this.prev[i];
    if (btn.some(Boolean) || lx || ly || rx || ry) this.use('pad');
    // 設定画面でボタン待ち
    if (this.cap && this.cap.kind === 'pad') {
      const i = btn.findIndex((b, j) => b && !this.prev[j]);
      this.prev = btn;
      if (i >= 0) this.setPad(this.cap.a, i);
      return;
    }
    const panel = !!$('panel').className;
    const menu = this.open || panel || !G.play || this.bagMode;
    const maps = !this.open && !panel && document.body.classList.contains('maps');
    Input.pk = {};
    Input.ps = Input.pl = null;
    if (!menu && !maps) {
      if (lx || ly) Input.ps = { x: lx, y: -ly };
      if (rx || ry) Input.pl = { x: rx, y: ry };
      for (const a of KEY_MOVE) if (this.pad[a] >= 0 && btn[this.pad[a]]) Input.pk[a] = 1;
      if (down(this.pad.act)) G.action?.();
      if (down(this.pad.down)) G.crouch?.('down');
      if (down(this.pad.up)) G.crouch?.('up');
      if (down(this.pad.view)) G.viewSwap?.();
      if (down(this.pad.list)) G.checkList?.();
      if (down(this.pad.bag)) this.bagStart();
    } else if (this.bagMode && (down(this.pad.bag) || down(this.pad.down))) {
      this.bagEnd();
      if (G.protect && down(this.pad.down)) G.crouch?.('down'); // 余震のときは1回でしゃがめるように
      this.prev = btn;
      return;
    }
    if (down(this.pad.pause)) { if (this.open) this.close(); else { this.bagEnd(); $('quit').click(); } }
    else if (maps) this.mapPad(dt, btn, lx || rx, ly || ry);
    else {
      this.mapCur(null);
      if (menu) this.menuPad(dt, btn, lx, ly);
    }
    this.prev = btn;
  },

  // ---- 画面のボタンを、十字キー・スティックでえらぶ ----
  box(e) { return (e.matches('input') && e.closest('label') || e).getBoundingClientRect(); },
  items() {
    const root = this.open ? $('keys') : $('panel').className ? $('panel') : this.bagMode ? $('bag') : document.body;
    const all = root === document.body;
    return [...root.querySelectorAll('button:not([disabled]),input[type=radio],input[type=checkbox]')].filter(e => {
      if (e.closest('[hidden]')) return false;
      const r = this.box(e);
      return r.width > 0 && r.height > 0 && (!all || (r.bottom > 0 && r.top < innerHeight));
    });
  },
  menuPad(dt, btn, lx, ly) {
    const P = this.pad, b = i => i >= 0 && btn[i], ok = this.ok();
    let dx = (btn[15] || b(P.r) ? 1 : 0) - (btn[14] || b(P.l) ? 1 : 0);
    let dy = (btn[13] || b(P.d) ? 1 : 0) - (btn[12] || b(P.u) ? 1 : 0);
    if (!dx && !dy) { if (Math.abs(lx) > .5) dx = Math.sign(lx); else if (Math.abs(ly) > .5) dy = Math.sign(ly); }
    const items = this.items();
    if (!items.length) return;
    const cur = items.includes(this.cur) ? this.cur : items.includes(document.activeElement) ? document.activeElement : null;
    const push = b(ok) && !this.prev[ok];
    if (!dx && !dy) { this.rep = 0; this.held = false; }
    if (!cur) { if (dx || dy || push) { this.focus(items.find(e => e.classList.contains('go')) || items[0]); this.rep = .32; this.held = true; } return; }
    if (push) { this.pick(cur, items); return; }
    if (!dx && !dy) return;
    if (this.rep > 0) { this.rep -= dt; return; }
    this.rep = this.held ? .12 : .32; // 押しっぱなしで、くり返し動く
    this.held = true;
    this.step(cur, items, dx, dy);
  },
  // えらんでいるボタンを押す
  pick(cur, items) {
    const i = this.bagMode ? items.indexOf(cur) : -1;
    cur.click();
    if (this.bagMode) { const it = this.items(); if (it.length) this.focus(it[Math.min(i, it.length - 1)]); else this.bagEnd(); }
  },
  // 上下左右で、いちばん近いボタンへ
  step(cur, items, dx, dy) {
    const c = this.box(cur), cx = c.left + c.width / 2, cy = c.top + c.height / 2;
    let best = null, bs = 1e9;
    for (const e of items) {
      if (e === cur) continue;
      const r = this.box(e), x = r.left + r.width / 2 - cx, y = r.top + r.height / 2 - cy;
      const main = dx ? x * dx : y * dy, side = dx ? Math.abs(y) : Math.abs(x);
      if (main <= 2) continue;
      const s = main + side * 2.2;
      if (s < bs) { bs = s; best = e; }
    }
    if (best) this.focus(best);
  },
  focus(e) {
    document.querySelectorAll('.pad-on').forEach(x => x.classList.remove('pad-on'));
    this.cur = e;
    const t = e.matches('input') && e.closest('label') || e;
    t.classList.add('pad-on');
    e.focus({ preventScroll: true });
    t.scrollIntoView?.({ block: 'nearest' });
  },
  // ---- リュック: − でえらぶ状態にして、十字キーで荷物をえらび、決定で外に出す ----
  bagMode: false,
  bagStart() {
    if (!G.canDrop || $('bag').hidden) { UI.toast('いまはリュックから出せないのだ'); return; }
    this.bagMode = true;
    Hero.stop?.();
    const it = this.items();
    if (!it.length) { this.bagMode = false; UI.toast('リュックは空っぽなのだ'); return; }
    $('bag').classList.add('padpick');
    this.focus(it[0]);
    const pd = this.last === 'pad';
    UI.toast(`出す荷物をえらんで ${pd ? this.padName(this.ok()) : this.keyName(this.kb.act[0])}。${this.k1('bag')} でもどる`);
  },
  bagKey() { if (this.bagMode) this.bagEnd(); else { Input.k = {}; this.bagStart(); } },
  bagEnd() {
    if (!this.bagMode) return;
    this.bagMode = false;
    $('bag').classList.remove('padpick');
    document.querySelectorAll('#bag .pad-on').forEach(x => x.classList.remove('pad-on'));
    this.cur = null;
    if (document.activeElement?.closest('#bag')) document.activeElement.blur(); // E やスペースが荷物のボタンに行かないように
  },

  // ---- 地図: スティックで指マークを動かして、道をなぞる ----
  mp: null,
  mapCur(p) {
    let d = $('padcur');
    if (!p) {
      if (d) d.hidden = true;
      if (this.mp && this.mp.drag) this.mapEv('pointerup');
      this.mp = null;
      return;
    }
    if (!d) { d = document.createElement('div'); d.id = 'padcur'; document.body.append(d); }
    d.hidden = false;
    d.style.transform = `translate(${p.x}px,${p.y}px)`;
  },
  mapEv(type) {
    const c = $('mc'), p = this.mp;
    if (!c || !p) return;
    const o = c.setPointerCapture;
    c.setPointerCapture = () => {}; // 作った入力なので、つかまえない
    try { c.dispatchEvent(new PointerEvent(type, { clientX: p.x, clientY: p.y, pointerId: 7, bubbles: true })); }
    finally { c.setPointerCapture = o; }
  },
  mapPad(dt, btn, sx, sy) {
    const P = this.pad, b = i => i >= 0 && btn[i], ok = this.ok();
    if (!this.mp) this.mp = { x: innerWidth / 2, y: innerHeight / 2, drag: false };
    const p = this.mp;
    const dx = sx + (btn[15] || b(P.r) ? 1 : 0) - (btn[14] || b(P.l) ? 1 : 0);
    const dy = sy + (btn[13] || b(P.d) ? 1 : 0) - (btn[12] || b(P.u) ? 1 : 0);
    const sp = Math.min(innerWidth, innerHeight) * .75 * dt;
    p.x = clamp(p.x + clamp(dx, -1, 1) * sp, 4, innerWidth - 4);
    p.y = clamp(p.y + clamp(dy, -1, 1) * sp, 4, innerHeight - 4);
    this.mapCur(p);
    const on = b(ok), was = this.prev[ok];
    if (on && !was) {
      const el = document.elementFromPoint(p.x, p.y);
      if (el && el.id === 'mc') { p.drag = true; this.mapEv('pointerdown'); }
      else el?.closest('button')?.click();
    } else if (!on && p.drag) { p.drag = false; this.mapEv('pointerup'); }
    else if (dx || dy) this.mapEv('pointermove');
  },

  // ---- キー設定の画面 ----
  show() {
    this.open = true;
    this.cap = null;
    let o = $('keys');
    if (!o) { o = document.createElement('div'); o.id = 'keys'; document.body.append(o); }
    o.hidden = false;
    this.draw();
    const f = $('k-ok');
    if (this.last === 'pad') this.focus(f); else f.focus();
  },
  close() {
    this.open = false;
    this.cap = null;
    const o = $('keys');
    if (o) o.hidden = true;
    this.cur = null;
    this.relabel();
  },
  draw() {
    const o = $('keys'), c = this.cap, w = (a, k) => c && c.a === a && c.kind === k;
    const row = ([a, n]) => `<tr><th>${n}</th>
      <td><button data-k="${a}" class="${w(a, 'kb') ? 'wait' : ''}" ${a === 'pause' ? 'disabled' : ''}>${w(a, 'kb') ? 'キーをおしてね…' : a === 'pause' ? 'Esc（固定）' : esc(this.all(a))}</button></td>
      <td><button data-p="${a}" class="${w(a, 'pad') ? 'wait' : ''}">${w(a, 'pad') ? 'ボタンをおしてね…' : esc(this.padName(this.pad[a]))}</button></td></tr>`;
    o.innerHTML = `<section class="card wide" role="dialog" aria-modal="true" aria-label="キー設定">
      <h2>キー・コントローラー設定</h2>
      <p class="tx">変えたい所をおして、新しいキーかボタンをおすのだ。${this.gp ? `<br>つながっている：${esc(this.gp.id.replace(/\s*\(.*$/, '') || 'コントローラー')}` : '<br>コントローラーは、つないでボタンをおすと使えるようになるのだ。'}</p>
      <div class="ktbl"><table><thead><tr><th>動作</th><th>キーボード</th><th>コントローラー</th></tr></thead><tbody>${KEY_ACTS.map(row).join('')}</tbody></table></div>
      <p class="tx sm">左スティックで歩く、右スティックで視点（固定）。メニューは十字キーでえらんで「調べる」のボタンで決定。地図では、スティックで指マークを動かして「調べる」のボタンをおしたまま道をなぞる。<br>ボタン待ちのときに Delete キーをおすと「なし」にできる。Esc でやめる。</p>
      <div class="opts"><button id="k-def">はじめの設定にもどす</button><button id="k-ok" class="go">とじる</button></div></section>`;
    o.querySelectorAll('[data-k]').forEach(b => b.onclick = () => this.wait(b.dataset.k, 'kb'));
    o.querySelectorAll('[data-p]').forEach(b => b.onclick = () => this.wait(b.dataset.p, 'pad'));
    $('k-def').onclick = () => { this.reset(); this.draw(); this.refocus('#k-def'); UI.toast('はじめの設定にもどしたのだ'); };
    $('k-ok').onclick = () => this.close();
  },
  wait(a, kind) {
    this.cap = { a, kind };
    if (kind === 'pad') this.prev = this.prev.map(() => true); // 今おしているボタンは数えない
    this.draw();
    this.refocus('.wait');
  },
  refocus(sel) {
    const b = $('keys').querySelector(sel);
    if (!b) return;
    if (this.last === 'pad') this.focus(b); else b.focus();
  },
  setKb(a, code) {
    const lost = [];
    for (const [b, n] of KEY_ACTS) if (b !== a && this.kb[b].includes(code)) { // ほかの動作からは外す
      this.kb[b] = this.kb[b].filter(c => c !== code);
      if (!this.kb[b].length) lost.push(n);
    }
    this.kb[a] = [code];
    this.done(a, 'k', lost, 'キー');
  },
  setPad(a, i) {
    const lost = [];
    for (const [b, n] of KEY_ACTS) if (b !== a && this.pad[b] === i) { this.pad[b] = -1; lost.push(n); }
    this.pad[a] = i;
    this.done(a, 'p', lost, 'ボタン');
  },
  done(a, k, lost = [], what = '') {
    this.cap = null;
    this.save();
    this.draw();
    this.refocus(`[data-${k}="${a}"]`);
    for (const n of lost) UI.toast(`「${n.replace(/（.*）/, '')}」の${what}がなくなったのだ`, 'no');
    if (k === 'p' && a !== 'act' && this.pad.act < 0) UI.toast(`メニューの決定は ${this.padName(1)} でできるのだ`);
  },
};
Keys.load();

// 設定画面・リュックをえらぶ時のキー入力 (ゲームより先に受け取る)
addEventListener('keydown', e => {
  if (Keys.bagMode && !Keys.open) {
    const a = Keys.of(e.code), stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (e.code === 'Escape' || a === 'bag') { stop(); if (!e.repeat) Keys.bagEnd(); return; }
    const d = { u: [0, -1], vu: [0, -1], d: [0, 1], vd: [0, 1], l: [-1, 0], vl: [-1, 0], r: [1, 0], vr: [1, 0] }[a];
    const items = Keys.items(), cur = items.includes(Keys.cur) ? Keys.cur : items[0];
    if (d) { stop(); if (cur) Keys.step(cur, items, d[0], d[1]); return; }
    if (a === 'act') { stop(); if (cur && !e.repeat) Keys.pick(cur, items); return; }
    return;
  }
  if (!Keys.open) return;
  const c = Keys.cap;
  if (c) {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.code === 'Escape') { Keys.cap = null; Keys.draw(); Keys.refocus(`[data-${c.kind === 'kb' ? 'k' : 'p'}="${c.a}"]`); return; }
    if (c.kind === 'pad') { if (e.code === 'Delete' || e.code === 'Backspace') Keys.setPad(c.a, -1); return; }
    if (e.code === 'Delete') { Keys.kb[c.a] = []; Keys.done(c.a, 'k'); return; }
    if (/^(Control|Alt)/.test(e.code)) { UI.toast('CtrlとAltは使えないのだ', 'no'); return; }
    if (e.repeat || /^(Meta|OS)/.test(e.code)) return;
    Keys.setKb(c.a, e.code);
    return;
  }
  if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); Keys.close(); }
}, true);
addEventListener('gamepadconnected', e => {
  if (e.gamepad.mapping !== 'standard') { UI.toast('このコントローラーは、ボタンの並びがわからないので使えないのだ', 'no'); return; }
  Keys.gp = e.gamepad;
  UI.toast(`コントローラーがつながったのだ！（${Keys.padName(Keys.pad.act)}で調べる）`, 'yes');
});
addEventListener('gamepaddisconnected', () => { Keys.use('kb'); UI.toast('コントローラーがはずれたのだ'); });
addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') Keys.use('kb'); }, true);

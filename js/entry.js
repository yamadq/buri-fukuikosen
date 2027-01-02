// 起動時の入口 : ニックネーム入力 → タイトル画面
//
// ゲーム本体のタイトル画面 (G.title) をラップして、その前に入口画面を出す。
// ニックネームは G.nick に入れる
'use strict';
const Entry = {};
G.nick = '';

const entryPanel = html => {
  const p = $('panel');
  p.onclick = null; // 開いたままだった選択カードの操作を残さない
  p.className = 'on entry';
  p.innerHTML = `<div class="ent">${html}</div>`;
  return p;
};
const entryClick = () => { try { Snd.start(); Snd.p('ui'); } catch (e) { /* 音は鳴らなくてもよい */ } };

// ニックネーム入力
Entry.nickScreen = () => {
  const saved = G.nick || store.get().name || '';
  entryPanel(`<form class="card ent-card" id="ent-nf">
    <div class="ent-head"><p class="ent-sub">まもるんと学ぶ、伏木の防災ゲーム</p><h1 class="ent-logo">リアル災ハザ</h1></div>
    <h2>ニックネームを入れてください</h2>
    <label class="fl"><span class="vh">ニックネーム</span><input id="ent-nm" maxlength="10" autocomplete="off" placeholder="例：あおい" value="${esc(saved)}"></label>
    <div class="ent-say">${mamoSvg('happy')}<p><b>まもるん</b>ぼくは、まもるん。きみの名前を教えてほしいのだ！</p></div>
    <p class="ent-err" id="ent-err" aria-live="polite"></p>
    <div class="opts"><button class="go" type="submit">つぎへ</button></div>
  </form>`);
  const input = $('ent-nm');
  setTimeout(() => input.focus(), 50);
  $('ent-nf').onsubmit = e => {
    e.preventDefault();
    const v = input.value.trim();
    if (!v) { $('ent-err').textContent = 'ニックネームを入れてね'; input.focus(); return; }
    const btn = e.target.querySelector('[type=submit]');
    if (btn.disabled) return;
    btn.disabled = true;
    entryClick();
    G.nick = v.slice(0, 10);
    store.set({ name: G.nick });
    G.title();
  };
};

// タイトル画面に、名前の変更とキー設定への入口を足す
Entry.titleExtra = () => {
  const t = document.querySelector('#panel .ttl');
  if (!t || t.querySelector('.ent-who')) return;
  const w = document.createElement('div');
  w.className = 'ent-who';
  w.innerHTML = `<span>プレイヤー：<b>${esc(G.nick)}</b></span><button class="ent-link" id="ent-rn">ニックネームを変える</button> <button class="ent-link" id="ent-keys">キー・コントローラー設定</button>`;
  t.querySelector('.tb2').after(w);
  $('ent-rn').onclick = () => { entryClick(); Entry.nickScreen(); };
  $('ent-keys').onclick = () => { entryClick(); Keys.show(); };
};

// タイトル画面が出るたびに、名前がまだなら入力画面を出す
Entry.route = () => G.nick ? Entry.titleExtra() : Entry.nickScreen();

(() => {
  const orig = G.title;
  G.title = function () {
    const r = orig.apply(this, arguments);
    Entry.route();
    return r;
  };
})();

// 起動時の入口 : ニックネーム入力 → プレイモード選択 (1人 / マルチ)
//
// ゲーム本体のタイトル画面 (G.title) をラップして、その前に入口画面を出す。
// ・ニックネームは G.nick に入れ、1人プレイ・マルチプレイの両方で使う
// ・「1人でプレイ」は今までのタイトル画面へ。中身は変えない
// ・「マルチプレイ」は multi.js のロビーへ
'use strict';
const Entry = { mode: null }; // null | 'solo' | 'multi'
G.nick = '';
G.heroLook = null; // マルチ中だけ、自分のキャラの色・髪型を入れる

const entryPanel = html => {
  const p = $('panel');
  p.onclick = null; // 開いたままだった選択カードの操作を残さない
  p.className = 'on entry';
  p.innerHTML = `<div class="ent">${html}</div>`;
  return p;
};
const entryClick = () => { try { Snd.start(); Snd.p('ui'); } catch (e) { /* 音は鳴らなくてもよい */ } };

// ① ニックネーム入力
Entry.nickScreen = () => {
  const saved = G.nick || store.get().name || '';
  entryPanel(`<form class="card ent-card" id="ent-nf">
    <p class="ent-sub">まもるんと学ぶ、にげるゲーム</p>
    <h1 class="ent-logo">リアル災ハザ</h1>
    <h2>ニックネームを入れてください</h2>
    <label class="fl"><span class="vh">ニックネーム</span><input id="ent-nm" maxlength="10" autocomplete="off" placeholder="例：あおい" value="${esc(saved)}"></label>
    <div class="ent-say">${mamoSvg('happy')}<p><b>まもるん</b>ぼくは、まもるん。きみの名前を教えてほしいのだ！ マルチプレイでは、なかまにもこの名前が見えるのだ。</p></div>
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
    // 招待リンク (?room=XXXX) から来たときは、そのままその部屋へ
    const room = new URLSearchParams(location.search).get('room');
    if (room && typeof mpJoinFromInvite === 'function') { Entry.mode = 'multi'; mpJoinFromInvite(room); return; }
    Entry.modeScreen();
  };
};

// ② プレイモード選択
Entry.modeScreen = () => {
  Entry.mode = null;
  entryPanel(`<div class="card wide ent-card">
    <p class="ent-hi">ようこそ、<b>${esc(G.nick)}</b> さん <button class="ent-link" id="ent-rn">ニックネームを変える</button></p>
    <div class="ent-say">${mamoSvg('talk')}<p><b>まもるん</b>ひとりで練習するか、なかまといっしょに避難するか、えらぶのだ！</p></div>
    <div class="ent-modes">
      <button id="ent-solo" class="ent-mode solo">
        <span class="ent-ic" aria-hidden="true">${mpAvatarSolo()}</span>
        <b>1人でプレイ</b><small>今までどおり、自分のペースで避難しよう</small>
      </button>
      <button id="ent-multi" class="ent-mode multi">
        <span class="ent-ic four" aria-hidden="true">${[0, 1, 2, 3].map(i => mpAvatar(i)).join('')}</span>
        <b>マルチプレイ</b><small>最大4人で、いっしょに避難しよう</small>
      </button>
    </div>
    <p class="ent-kline"><button class="ent-link" id="ent-keys">キー・コントローラー設定</button></p>
  </div>`);
  $('ent-rn').onclick = () => { entryClick(); Entry.nickScreen(); };
  $('ent-keys').onclick = () => { entryClick(); Keys.show(); };
  $('ent-solo').onclick = () => { entryClick(); Entry.mode = 'solo'; G.title(); };
  $('ent-multi').onclick = () => { entryClick(); Entry.mode = 'multi'; mpJoinScreen(); };
  setTimeout(() => $('ent-solo').focus(), 50);
};

// 1人プレイのタイトル: 今までの画面に、名前とモード選択へのもどり口だけ足す
Entry.soloTitle = () => {
  const t = document.querySelector('#panel .ttl');
  if (!t || t.querySelector('.ent-who')) return;
  const w = document.createElement('p');
  w.className = 'ent-who';
  w.innerHTML = `プレイヤー：<b>${esc(G.nick)}</b> <button class="ent-link" id="ent-back">モードをえらびなおす</button>`;
  t.querySelector('.tb2').after(w);
  $('ent-back').onclick = () => { entryClick(); Entry.modeScreen(); };
};

// タイトル画面が出るたびに、今の状態に合った入口へ振り分ける
Entry.route = () => {
  if (!G.nick) return Entry.nickScreen();
  if (typeof MP !== 'undefined' && MP.on) return mpLobbyScreen();
  if (Entry.mode === 'solo') return Entry.soloTitle();
  return Entry.modeScreen();
};

(() => {
  const orig = G.title;
  G.title = function () {
    const r = orig.apply(this, arguments);
    Entry.route();
    return r;
  };
})();

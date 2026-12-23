// リアル災ハザ : アイテム・避難所イベント・町のデータ
'use strict';
const G = {};                       // 全ファイル共通の入れ物
const CAP = 5;                      // リュックに入る個数 (w=重さ。2以上は「重い」、足がおそくなる)

// n:名前 w:重さ k:種類(good=大事 / fam=家族用 / ok=あると楽 / ng=はずれ) d:説明 s:アイコン(32x32)
const ITEMS = {
  water:  {n:'水 2L', w:2, k:'good', d:'飲み水は1人1日3リットルが目安', s:'<path d="M12 3h8v4l3 5v15a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3V12l3-5z" fill="#59b7ea"/><path d="M9 15h14v8H9z" fill="#fff"/><path d="M16 16c-2 3-3 4-3 5a3 3 0 0 0 6 0c0-1-1-2-3-5z" fill="#1c7fc4"/><path d="M12 2h8v3h-8z" fill="#1c5f96"/>'},
  food:   {n:'非常食', w:1, k:'good', d:'火も水もなしで食べられる物が便利', s:'<path d="M5 9h22v18a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" fill="#d8513a"/><ellipse cx="16" cy="9" rx="11" ry="4" fill="#e9edf0"/><ellipse cx="16" cy="9" rx="8" ry="2.4" fill="#b9c3ca"/><path d="M5 15h22v8H5z" fill="#fff3d6"/><path d="M11 21c0-5 10-5 10 0z" fill="#d8513a"/>'},
  toilet: {n:'簡易トイレ', w:1, k:'good', d:'1人1日5回分が目安。最低3日分', s:'<path d="M5 6h22v22H5z" fill="#3aa37a" /><path d="M5 6h22v6H5z" fill="#2b7f5e"/><path d="M11 16h10c0 5-1 7-3 8v2h-4v-2c-2-1-3-3-3-8z" fill="#fff"/><path d="M10 14h12v2.5H10z" fill="#dff3ea"/>'},
  battery:{n:'乾電池', w:1, k:'good', d:'懐中電灯もラジオも、電池がないと動かない', s:'<rect x="5" y="8" width="9" height="20" rx="2" fill="#2d3a44"/><rect x="7.5" y="5" width="4" height="4" fill="#c4ccd2"/><path d="M5 8h9v7H5z" fill="#f2a922"/><rect x="18" y="8" width="9" height="20" rx="2" fill="#2d3a44"/><rect x="20.500" y="5" width="4" height="4" fill="#c4ccd2"/><path d="M18 8h9v7h-9z" fill="#f2a922"/>'},
  light:  {n:'懐中電灯', w:1, k:'good', d:'停電の夜の必需品。電池とセットで', s:'<path d="M3 11l9 2v8l-9 2z" fill="#ffe98a"/><path d="M12 9h6v16h-6z" fill="#c9302c"/><rect x="18" y="12" width="12" height="10" rx="2" fill="#e8483f"/><rect x="21" y="13.500" width="4" height="3" rx="1" fill="#fff"/>'},
  radio:  {n:'ラジオ', w:1, k:'good', d:'停電でも情報が聞ける', s:'<path d="M8 9L24 3" stroke="#59656e" stroke-width="2"/><rect x="3" y="9" width="26" height="19" rx="3" fill="#2f8f86"/><circle cx="11" cy="19" r="6" fill="#dff1ee"/><circle cx="11" cy="19" r="3" fill="#2f8f86"/><path d="M20 14h6v3h-6zM20 20h6v2h-6zM20 24h6v2h-6z" fill="#dff1ee"/>'},
  aid:    {n:'救急セット', w:1, k:'good', d:'ばんそうこう・包帯・消毒など', s:'<path d="M11 8V5h10v3" fill="none" stroke="#7d2f2a" stroke-width="3"/><rect x="3" y="8" width="26" height="20" rx="3" fill="#fff"/><rect x="3" y="8" width="26" height="20" rx="3" fill="none" stroke="#2f9e62" stroke-width="2.500"/><path d="M14 12h4v4h4v4h-4v4h-4v-4h-4v-4h4z" fill="#2f9e62"/>'},
  blanket:{n:'毛布', w:2, k:'good', d:'体育館の夜はとても冷える', s:'<path d="M4 9h24v5H4z" fill="#e58b6b"/><path d="M4 14h24v6H4z" fill="#d97450"/><path d="M4 20h24v6H4z" fill="#c4613f"/><path d="M8 9v17M13 9v17" stroke="#f6c9b6" stroke-width="1.600"/><path d="M4 26v3M8 26v3M12 26v3M16 26v3M20 26v3M24 26v3M28 26v3" stroke="#c4613f" stroke-width="1.500"/>'},
  power:  {n:'モバイルバッテリー', w:1, k:'good', d:'スマホは連絡・情報・明かりになる', s:'<rect x="7" y="3" width="18" height="26" rx="4" fill="#33414c"/><path d="M17 8l-6 9h5l-1 7 6-9h-5z" fill="#7be08c"/>'},
  cash:   {n:'現金と小銭', w:1, k:'ok', d:'停電するとカードやスマホ払いは使えない', s:'<rect x="2" y="8" width="24" height="14" rx="1.500" fill="#8fbf8a"/><circle cx="14" cy="15" r="4" fill="#dcefd8"/><circle cx="23" cy="23" r="6" fill="#d9a441"/><circle cx="23" cy="23" r="3.500" fill="none" stroke="#a97a22" stroke-width="1.500"/>'},
  med:    {n:'くすりと手帳', w:1, k:'fam', d:'毎日の薬は、すぐには手に入らない', s:'<rect x="4" y="5" width="15" height="22" rx="2" fill="#4f8fd6"/><path d="M8 11h7M8 15h7" stroke="#fff" stroke-width="2"/><rect x="15" y="17" width="14" height="8" rx="4" fill="#fff" stroke="#c9d2d8"/><path d="M22 17h3a4 4 0 0 1 0 8h-3z" fill="#e8574a"/>'},
  whistle:{n:'ホイッスル', w:1, k:'ok', d:'声が出なくても助けを呼べる', s:'<path d="M3 11h16l9-3v6l-6 1a8 8 0 1 1-13 1H3z" fill="#f28a2e"/><circle cx="15.500" cy="19" r="3.500" fill="#fff1df"/><path d="M9 11V6" stroke="#a65310" stroke-width="2"/>'},
  gloves: {n:'軍手', w:1, k:'ok', d:'ガラスやがれきから手を守る', s:'<path d="M8 29V17l-3-5 2-2 3 3V5h3v7h1V3h3v9h1V5h3v8h1V8h3v12l-3 9z" fill="#f3f1e7" stroke="#b9b49e" stroke-width="1.200"/><path d="M8 25h14v4H8z" fill="#e3b93c"/>'},
  mask:   {n:'マスクと除菌シート', w:1, k:'good', d:'大ぜいで暮らす避難所の衛生に', s:'<path d="M5 10c7-4 15-4 22 0v8c-5 6-17 6-22 0z" fill="#fff" stroke="#9fb4c0" stroke-width="1.500"/><path d="M5 11c-5 1-4 7 0 6M27 11c5 1 4 7 0 6" fill="none" stroke="#9fb4c0" stroke-width="1.500"/><path d="M9 13c5-2 9-2 14 0M9 17c5 2 9 2 14 0" fill="none" stroke="#c7d6de" stroke-width="1.300"/>'},
  bags:   {n:'ポリ袋', w:1, k:'ok', d:'水くみ・防寒・ゴミ入れと何役にもなる', s:'<path d="M8 8l2-5 3 5h6l3-5 2 5 3 20a1.500 1.500 0 0 1-1.500 1.500h-19A1.500 1.500 0 0 1 5 28z" fill="#cfeaf6" stroke="#6fb3d0" stroke-width="1.300"/><path d="M12 14v9M20 14v9" stroke="#fff" stroke-width="2"/>'},
  rain:   {n:'レインコート', w:1, k:'ok', d:'両手があく。防寒にもなる', s:'<path d="M11 6a5 5 0 0 1 10 0l7 7-3 5-3-2v13H10V16l-3 2-3-5z" fill="#f4c62d"/><path d="M16 9v20" stroke="#c0930b" stroke-width="1.500"/><circle cx="16" cy="6.500" r="3" fill="#8a6a10"/>'},
  baby:   {n:'ミルクとおむつ', w:1, k:'fam', d:'赤ちゃん用品は避難所で足りなくなりやすい', s:'<path d="M9 10h10v16a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z" fill="#fff" stroke="#e59ab0" stroke-width="1.500"/><path d="M9 17h10v9a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z" fill="#fff4cf"/><path d="M10 10c0-4 2-3 2-6h4c0 3 2 2 2 6z" fill="#f2a5ba"/><path d="M20 19h10c0 5-3 9-5 9s-5-4-5-9z" fill="#a9dcf0"/>'},
  pet:    {n:'ペットフード', w:1, k:'fam', d:'ペットの分は飼い主が用意する', s:'<path d="M7 5h18l2 24H5z" fill="#b9814f"/><path d="M7 5h18v4H7z" fill="#8e5d33"/><ellipse cx="16" cy="21" rx="4" ry="3.300" fill="#fff"/><circle cx="10.800" cy="17" r="1.800" fill="#fff"/><circle cx="14.400" cy="14.500" r="1.800" fill="#fff"/><circle cx="18.200" cy="14.500" r="1.800" fill="#fff"/><circle cx="21.500" cy="17" r="1.800" fill="#fff"/>'},
  cards:  {n:'トランプ', w:1, k:'ok', d:'電気のいらない遊びは心の支えになる', s:'<rect x="5" y="6" width="14" height="20" rx="2" fill="#3d62b8" transform="rotate(-10 12 16)"/><rect x="13" y="6" width="14" height="20" rx="2" fill="#fff" stroke="#c6cdd3" transform="rotate(8 20 16)"/><path d="M20 21c-7-5-3-9 0-6 3-3 7 1 0 6z" fill="#df3f3f"/>'},
  snack:  {n:'おかし', w:1, k:'ok', d:'あまい物はほっとする', s:'<path d="M4 12l5 2v5l-5 2zM28 12l-5 2v5l5 2z" fill="#f08bb0"/><circle cx="16" cy="16.500" r="8" fill="#e85a8c"/><path d="M11 11c5 2 7 7 6 13M16 8.500c4 3 6 7 6 12" stroke="#ffd1e1" stroke-width="2" fill="none"/>'},
  // ---- はずれアイテム ----
  remote: {n:'テレビのリモコン', w:1, k:'ng', d:'避難所のテレビには使えない', s:'<rect x="10" y="2" width="12" height="28" rx="4" fill="#3b4650"/><circle cx="16" cy="7" r="2.200" fill="#e8483f"/><g fill="#c9d2d8"><circle cx="13" cy="13" r="1.400"/><circle cx="19" cy="13" r="1.400"/><circle cx="13" cy="17" r="1.400"/><circle cx="19" cy="17" r="1.400"/><circle cx="13" cy="21" r="1.400"/><circle cx="19" cy="21" r="1.400"/></g>'},
  game:   {n:'ゲーム機', w:2, k:'ng', d:'コンセントがないと、すぐ動かなくなる', s:'<rect x="2" y="9" width="28" height="15" rx="6" fill="#6a56b8"/><rect x="10" y="11" width="12" height="11" rx="1" fill="#bfe8ff"/><path d="M4.500 15.500h4M6.500 13.500v4" stroke="#fff" stroke-width="1.800"/><circle cx="25.500" cy="15" r="1.600" fill="#ffd12e"/>'},
  clock:  {n:'目ざまし時計', w:1, k:'ng', d:'みんなが寝ている所で鳴ると…', s:'<circle cx="8" cy="7" r="4" fill="#d79c23"/><circle cx="24" cy="7" r="4" fill="#d79c23"/><circle cx="16" cy="17" r="11" fill="#e8574a"/><circle cx="16" cy="17" r="8" fill="#fff"/><path d="M16 11v6l4 3" stroke="#33414c" stroke-width="2" fill="none"/>'},
  vase:   {n:'おじいちゃんの花びん', w:2, k:'ng', d:'大切だけど、重くて割れやすい', s:'<path d="M12 4h8v5c6 4 7 14 1 20H11C5 23 6 13 12 9z" fill="#4d78b5"/><path d="M9 15c5 3 9-3 14 0" stroke="#dce8f7" stroke-width="2" fill="none"/><path d="M9 21c5 3 9-3 14 0" stroke="#dce8f7" stroke-width="2" fill="none"/>'},
  manga:  {n:'マンガ全30巻', w:3, k:'ng', d:'おもしろい。でも、とても重い', s:'<g stroke="#fff" stroke-width=".8"><path d="M4 6h5v22H4z" fill="#e8574a"/><path d="M9 6h5v22H9z" fill="#3aa37a"/><path d="M14 6h5v22h-5z" fill="#f2a922"/><path d="M19 7l5-1 4 21-5 1z" fill="#4f8fd6"/></g>'},
  pan:    {n:'フライパン', w:2, k:'ng', d:'重い。使う機会は…？', s:'<circle cx="12" cy="18" r="10" fill="#33414c"/><circle cx="12" cy="18" r="7" fill="#55656f"/><path d="M19 11l8-8 3 3-8 8z" fill="#8a5a33"/>'},
  dryer:  {n:'ドライヤー', w:1, k:'ng', d:'停電中は動かない', s:'<path d="M4 6h15a6 6 0 0 1 0 12H4z" fill="#f08bb0"/><path d="M4 6v12l-2-2V8z" fill="#8f3a5c"/><path d="M14 17h6l-1 12h-5z" fill="#d86a94"/>'},
  dumbbell:{n:'ダンベル', w:3, k:'ng', d:'重さだけは、だれにも負けない', s:'<path d="M9 14h14v4H9z" fill="#9aa7b0"/><rect x="3" y="8" width="4" height="16" rx="1.500" fill="#33414c"/><rect x="7" y="6" width="4" height="20" rx="1.500" fill="#4b5964"/><rect x="21" y="6" width="4" height="20" rx="1.500" fill="#4b5964"/><rect x="25" y="8" width="4" height="16" rx="1.500" fill="#33414c"/>'},
  pizza:  {n:'冷凍ピザ', w:1, k:'ng', d:'レンジもオーブンも動かない', s:'<path d="M3 7c8-5 18-5 26 0L16 30z" fill="#f4c65a"/><path d="M3 7c8-5 18-5 26 0l-1.500 3C20 6 12 6 4.500 10z" fill="#c98438"/><circle cx="13" cy="13" r="2.400" fill="#d5432f"/><circle cx="20" cy="14" r="2.400" fill="#d5432f"/><circle cx="16" cy="20" r="2.200" fill="#d5432f"/>'},
  plant:  {n:'サボテン', w:2, k:'ng', d:'ちくちくする', s:'<path d="M9 22h14l-2 8H11z" fill="#c4613f"/><rect x="12" y="5" width="8" height="18" rx="4" fill="#3aa05a"/><path d="M12 15H8v-5M20 13h4V8" stroke="#3aa05a" stroke-width="3.600" fill="none" stroke-linecap="round"/><circle cx="16" cy="5" r="2.200" fill="#f08bb0"/>'},
  // ---- 隠しアイテム ----
  crank:  {n:'手回しラジオライト', w:1, k:'sec', h:'物置や、階段の下に何かある？', d:'回せば明かりもラジオも充電もできる', s:'<path d="M7 9L22 2" stroke="#59656e" stroke-width="2"/><rect x="4" y="9" width="20" height="18" rx="3" fill="#d9a441"/><circle cx="11" cy="18" r="5" fill="#fff3c4"/><path d="M18 13h4M18 17h4" stroke="#7a5410" stroke-width="2"/><path d="M24 18h4v-6" stroke="#33414c" stroke-width="2.500" fill="none"/><circle cx="28" cy="11" r="2.500" fill="#e8574a"/>'},
  letter: {n:'おばあちゃんの手紙', w:1, k:'sec', h:'家族の思い出がねむる所', d:'「いつか、つらい夜がきたら読んでね」', s:'<path d="M3 8h26v18H3z" fill="#fff3dc" stroke="#c9a97a" stroke-width="1.300"/><path d="M3 8l13 10L29 8" fill="none" stroke="#c9a97a" stroke-width="1.600"/><path d="M16 23c-6-4-3-8 0-5 3-3 6 1 0 5z" fill="#e8574a"/>'},
  oldmap: {n:'古い町の地図', w:1, k:'sec', h:'せまい所、暗い所に長い間あった', d:'昔の人が歩いた、ひなん道がかいてある', s:'<path d="M4 7l8-3 8 3 8-3v21l-8 3-8-3-8 3z" fill="#e6cf9c" stroke="#a8824a" stroke-width="1.300"/><path d="M12 4v21M20 7v21" stroke="#c4a469" stroke-width="1.300"/><path d="M7 22c4-6 7 1 10-6 2-4 5-3 7-7" fill="none" stroke="#c9302c" stroke-width="2" stroke-dasharray="3 2"/><path d="M22 6l4 4M26 6l-4 4" stroke="#c9302c" stroke-width="2"/>'},
  harm:   {n:'ハーモニカ', w:1, k:'sec', h:'子どもの部屋やクローゼットに', d:'電気がなくても、音楽はなる', s:'<rect x="2" y="10" width="28" height="13" rx="3" fill="#b9c3ca"/><rect x="2" y="10" width="28" height="4" rx="2" fill="#e9edf0"/><g fill="#33414c"><rect x="5" y="16" width="3" height="4"/><rect x="10" y="16" width="3" height="4"/><rect x="15" y="16" width="3" height="4"/><rect x="20" y="16" width="3" height="4"/><rect x="25" y="16" width="2.500" height="4"/></g><path d="M22 7V2l5-1v4" stroke="#e8574a" stroke-width="1.600" fill="none"/><circle cx="21" cy="7" r="2" fill="#e8574a"/><circle cx="26" cy="5.500" r="2" fill="#e8574a"/>'},
  badge:  {n:'金のまもるんバッジ', w:1, k:'sec', h:'家を出る前に、足もとの近くを見て', d:'まもるんに認められた人のしるし', s:'<path d="M9 20l-3 10 5-2 3 3 2-9zM23 20l3 10-5-2-3 3-2-9z" fill="#e8574a"/><path d="M16 1l3 3 4-2 1 4 4 0-1 4 3 3-3 3 1 4-4 0-1 4-4-2-3 3-3-3-4 2-1-4-4 0 1-4-3-3 3-3-1-4 4 0 1-4 4 2z" fill="#e0a010" stroke="#8f6500" stroke-width="1"/><circle cx="16" cy="14" r="8" fill="#ffe27a"/><path d="M8.500 11.500a7.700 7.700 0 0 1 15 0z" fill="#ffce1f" stroke="#8f6500" stroke-width="1"/><path d="M9.500 13h5v3h-5zM17.500 13h5v3h-5zM14.500 14h3" fill="none" stroke="#5a3f00" stroke-width="1.200"/><circle cx="16" cy="17.200" r="1.100" fill="#5a3f00"/><path d="M13.500 19q2.500 2 5 0" fill="none" stroke="#5a3f00" stroke-width="1.200" stroke-linecap="round"/>'},
  key:    {n:'さびた大きなかぎ', w:1, k:'sec', h:'固定していない本だなが、たおれると…', d:'「防災倉庫」と、小さくほってある', s:'<circle cx="10" cy="10" r="7" fill="none" stroke="#a8682c" stroke-width="4"/><path d="M15 15l13 13" stroke="#a8682c" stroke-width="4"/><path d="M22 22l4-4M26 26l3.500-3.500" stroke="#a8682c" stroke-width="3.500"/><circle cx="10" cy="4" r="1.500" fill="#d99a55"/>'}
};
const SECRET={crank:'手で回すだけで、明かりもラジオもつくのだ！ 電池のいらない、すごい道具なのだ！',letter:'おばあちゃんの手紙なのだ…。「いつか、つらい夜がきたら読んでね」と書いてあるのだ。',oldmap:'古い町の地図なのだ！ ハザードマップに、昔のひなん道が出てくるかもしれないのだ！',harm:'ハーモニカなのだ！ 電気がなくても、音楽ができるのだ。',badge:'そ、それは…金のまもるんバッジ！ きみに見つけてもらえるなんて、感動なのだ！',key:'本だなのうらから、かぎが出てきたのだ！ 「防災倉庫」とほってあるのだ…？'};
const iconSvg = (id, size) => `<svg viewBox="0 0 32 32" width="${size||32}" height="${size||32}" aria-hidden="true">${ITEMS[id].s}</svg>`;

// ===== まもるん(ヘルメットとメガネのハリネズミ) =====
// 絵は1まい。気持ちは、ふちの色と小さなしるしで表す
const MARK={happy:'<path d="M12 22V6l12-3v15" fill="none" stroke="#fff" stroke-width="3"/><circle cx="9" cy="22" r="4" fill="#fff"/><circle cx="21" cy="18" r="4" fill="#fff"/>',worry:'<path d="M14 3c6 9 8 12 8 15a8 8 0 0 1-16 0c0-3 2-6 8-15z" fill="#fff"/>',shock:'<path d="M11 3h6l-1 14h-4z" fill="#fff"/><circle cx="14" cy="23" r="3" fill="#fff"/>'};
const mamoSvg=(mood='happy')=>`<span class="mm ${mood}"><img src="mamo_face.png" alt="まもるん">${MARK[mood]?`<i><svg viewBox="0 0 28 28" aria-hidden="true">${MARK[mood]}</svg></i>`:''}</span>`;
const mamoFull='<img class="mfull" src="mamo.png" alt="まもるん">';

// ===== 避難所のできごと (1日目の夜だけ) =====
// p:場所 who:そばにいる人 want:役立つ物 / f(sel)=>[評価2/1/0, 文, からだ, こころ]。null=役に立たなかった
// star:「まさかの大活やく」になる、はずれアイテム
const EVENTS = [
 {id:'crankE', star:1, p:[16.2,11.6], who:'man', t:'明かりも、ラジオも、充電もない', q:'たよりのランタンが消えそうだ。「電池は、もう1本もないんだ…」', want:['light','battery'],
  f:s=>s.has('crank')?[2,'ハンドルを回すと、明かりがついてラジオも鳴り出した！ みんなで順番に回して、ひと晩じゅう明かりを守った。',4,18]:s.has('light')&&s.has('battery')?[1,'懐中電灯で、すみを照らした。',0,8]:null,
  no:'ランタンが消えて、体育館は真っ暗になった。', b:-2, m:-10, tip:'手回し式のラジオライトは、電池がなくても使えるのだ。1つあると心強いのだ！'},
 {id:'letterE', star:1, p:[20.2,9.4], who:'woman', t:'ねむれないおばあさん', q:'「60年前の地震の夜を、思い出してしまってね…」。小さな手が、ふるえている。', want:['blanket'],
  f:s=>s.has('letter')?[2,'手紙を読んで聞かせた。「夜はかならず明けます。となりの人と、手をつないで」。おばあさんは、なみだをふいて笑った。',0,20]:s.has('blanket')?[1,'毛布をかけると、「あたたかいねえ」と目を閉じた。',0,10]:null,
  no:'何と声をかけたらいいか、わからなかった。', b:0, m:-8, tip:'物だけでなく、言葉も人を助けるのだ。昔の人の話は、次の災害で役に立つのだ！'},
 {id:'oldmapE', star:1, p:[23.4,16.4], who:'nurse', t:'水が出る所は、どこ？', q:'「断水が続いたら、どこの水を使えばいいだろう」。係の人が、頭をかかえている。', want:['water'],
  f:s=>s.has('oldmap')?[2,'古い地図に「井戸」のしるしが3つ！ 今も使える井戸が見つかって、トイレや洗い物の水のめどが立った。',6,16]:s.has('water')?[1,'手持ちの水を少し分けた。今夜だけは、なんとかなりそうだ。',2,6]:null,
  no:'水のめどが立たないまま、夜がふけていった。', b:-6, m:-8, tip:'災害のときに使える「防災井戸」がある町もあるのだ。飲めるかどうかは、必ず確かめるのだ！'},
 {id:'harmE', star:1, p:[12.6,5.2], who:'kids', t:'しずまりかえった夜', q:'だれも話さない。時計の音だけが聞こえる。子どもが「おうちに帰りたい」とつぶやいた。', want:['cards'],
  f:s=>s.has('harm')?[2,'ハーモニカで、みんなが知っている曲をふいた。1人、また1人と歌いだし、体育館が歌声でいっぱいになった。',0,20]:s.has('cards')?[1,'トランプを広げると、子どもたちが少し笑った。',0,8]:null,
  no:'しずかな夜が、いっそう長く感じられた。', b:0, m:-8, tip:'歌や音楽は、つらい時間を短くしてくれるのだ。夜おそい時間は、小さな音でするのだ！'},
 {id:'badgeE', star:1, p:[7.4,16.8], who:'kid', t:'あのキャラクター、だれ？', q:'「ひなんって、こわい…」。男の子が、まもるんのポスターをじっと見ている。', want:['snack'],
  f:s=>s.has('badge')?[2,'金のバッジを男の子のむねにつけた。「今日から、きみもまもる人だよ」。男の子は、受付のお手伝いを始めた！',0,20]:s.has('snack')?[1,'おかしをわたすと、少しだけ笑ってくれた。',0,8]:null,
  no:'男の子は、ポスターの前から動かなかった。', b:0, m:-6, tip:'きみのおかげで、まもる人が1人ふえたのだ。ありがとうなのだ！'},
 {id:'keyE', star:1, p:[22.8,4.6], who:'nurse', t:'開かない防災倉庫', q:'「ステージの横に古い倉庫があるんだ。でも、かぎが何年も前から見つからなくて…」', want:['whistle'],
  f:s=>s.has('key')?[2,'ガチャリ。かぎが回った！ 中には、毛布と水と非常食がぎっしり。「みんなの分がある！」と、大きな歓声が上がった。',16,20]:null,
  no:'倉庫は開かないまま。中に何があるのか、だれも知らない。', b:-4, m:-6, tip:'防災倉庫のかぎをだれが持っているか、町の人みんなで確かめておくのだ！'},
 {id:'dark', p:[4,4.4], who:'kid', t:'まっ暗なすみっこ', q:'停電で何も見えない。小さな子が「トイレに行けない…」と泣いている。', want:['light','battery'],
  f:s=>s.has('light')&&(s.has('battery')||s.has('remote'))?[2,`カチッ。${s.has('remote')?'リモコンの電池を入れたら、':''}懐中電灯がついた！ 子どもの手を引いて、安全に案内できた。`,0,14]
   :s.has('light')?(has('battery')||has('remote')?['hint','カチッ…つかない。電池が切れている。リュックの中に、何かなかったかな？']:[1,'カチッ…つかない。電池が切れていた。となりの人が電池を分けてくれて、やっと明かりがついた！',0,8])
   :s.has('battery')?[2,'となりの人の懐中電灯は電池切れだった。あなたの電池を入れると、明かりがついた！ 助け合いだ。',0,16]
   :s.has('power')?[1,'スマホのライトで照らした。充電はへるけれど、なんとか案内できた。',0,6]:null,
  no:'暗くてだれも動けない。朝まで、がまんすることになった。', b:-4, m:-10, tip:'懐中電灯と電池は、いつもセットで置いておくのだ！'},
 {id:'info', p:[25.5,2.8], who:'man', t:'うわさが流れてきた', q:'「また大きいのが来るらしい」と、だれかが言っている。本当だろうか？', want:['radio','battery'],
  f:s=>s.has('radio')&&(s.has('battery')||s.has('remote'))?[2,`${s.has('remote')?'リモコンの電池を入れたら、ラジオがついた！ ':''}ラジオで正しい情報を聞いて、みんなに伝えた。うわさは、まちがいだった！`,0,14]
   :s.has('radio')?(has('battery')||has('remote')?['hint','ラジオが動かない。電池が入っていない。リュックの中を見てみよう。']:[1,'電池が入っていなかった。近くの人に電池を借りて、正しい情報を聞けた。うわさは、まちがいだった！',0,8])
   :s.has('power')?[1,'スマホを充電して、市の公式発表を確かめた。うわさは、まちがいだった。',0,8]:null,
  no:'うわさが広がって、みんな不安になってしまった。', b:0, m:-14, tip:'災害のときは、うその情報も広がるのだ。ラジオや市の発表で確かめるのだ！'},
 {id:'toilet', p:[33,2.4], who:'woman', t:'トイレが流れない', q:'水が止まって、トイレが使えない。列もできている。どうする？', want:['toilet'],
  f:s=>s.has('toilet')?[2,'簡易トイレを便器にセット。においも固めて捨てられる。まわりの人も助かった！',10,8]:s.has('bags')?[1,'ポリ袋を便器にかぶせ、中に紙をしいて使った。応急だけど、助かった。',4,2]:null,
  no:'トイレをがまんして、水を飲むのもひかえた。体の調子が悪くなってきた…。', b:-16, m:-8, tip:'トイレは1人1日5回が目安。水や食べ物より先に困ることもあるのだ！'},
 {id:'cold', p:[10.8,10.2], who:'none', t:'底冷えする夜', q:'体育館の床から冷えがのぼってくる。寒くてねむれない。', want:['blanket'],
  f:s=>s.has('blanket')?[2,'毛布にくるまった。床にしくと、もっとあたたかい。家族みんなで、ぬくぬくだ。',14,8]:s.has('rain')?[1,'レインコートを着こんで風をふせいだ。すこしあたたかい。',5,2]:s.has('bags')?[1,'大きなポリ袋に足を入れた。空気の層ができて、すこしあたたかい。',4,2]:null,
  no:'ふるえながら朝を待った。体力がけずられた。', b:-14, m:-6, tip:'冬の体育館は外と同じくらい寒いのだ。毛布は1人1枚あると安心なのだ！'},
 {id:'thirst', p:[31.4,12.4], who:'woman', t:'給水車が来ない', q:'断水が続いている。給水車が来るのは、あしたになるらしい。', want:['water'],
  f:s=>s.has('water')?[2,'持ってきた水を、家族と少しずつ飲んだ。朝までもちそうだ。',14,6]:null,
  no:'のどがからから。頭も痛くなってきた…。', b:-16, m:-6, tip:'飲み水は1人1日3リットル。全部は運べないから、持ち出し用は少しだけ、残りは家に備えるのだ！'},
 {id:'hungry', p:[5.8,19.2], who:'man', t:'配られたのは、おにぎり1こ', q:'人が多くて、食べ物が足りない。おなかが鳴っている。', want:['food'],
  f:s=>s.has('food')?[2,'缶づめをあけて、みんなで分けた。火を使わず食べられるのがうれしい。',12,8]:s.has('snack')?[1,'おかしを分け合った。おなかは満たせないけれど、元気が出た。',4,8]:null,
  no:'おなかがすいて、力が出ない…。', b:-12, m:-6, tip:'そのまま食べられる物を選ぶのだ。食べ慣れた味だと、もっと安心なのだ！'},
 {id:'contact', p:[20.6,16.6], who:'none', t:'スマホの電池が3％', q:'はなれて暮らす家族から「無事？」とメッセージ。返事をする前に、電池が切れそうだ。', want:['power'],
  f:s=>s.has('power')?[2,'充電して「みんな無事だよ」と返事ができた。相手もほっとしている。',0,14]:s.has('cash')?[1,'小銭を持って公衆電話へ。災害用伝言ダイヤル「171」に声を残せた。',0,9]:null,
  no:'電池が切れてしまった。家族はとても心配しているだろう…。', b:0, m:-12, tip:'災害用伝言ダイヤル「171」の使い方を、家族で練習しておくのだ！'},
 {id:'injury', p:[24.4,10.4], who:'man', t:'けがをした人がいる', q:'「がれきで手を切ってしまって…」。血がにじんでいる。', want:['aid'],
  f:s=>s.has('aid')?[2,'傷を洗って、ばんそうこうと包帯で手当てした。「ありがとう、助かったよ」',0,14]:s.has('mask')?[1,'除菌シートで自分の手をきれいにして、清潔な布でおさえた。係の人もすぐ来てくれた。',0,5]:null,
  no:'何もしてあげられなかった。救護の人が来るまで、時間がかかった。', b:0, m:-8, tip:'病院もこみ合うのだ。小さなけがは、自分たちで手当てできると安心なのだ！'},
 {id:'med', p:[13.6,10.2], who:'nurse', t:'くすりをのむ時間', q:'家族が毎日のんでいる薬がある。薬局は閉まっている。お医者さんが「何の薬ですか？」と聞いている。', want:['med'], need:st=>st.fam.elder,
  f:s=>s.has('med')?[2,'いつもの薬をのめた。お薬手帳があるので、お医者さんにもすぐ伝わった。',4,14]:null,
  no:'薬の名前が分からず、手に入るまで時間がかかった。体の具合が心配だ。', b:0, m:-16, tip:'薬は3日分と、お薬手帳の写しを袋に入れておくのだ！'},
 {id:'baby', p:[5.4,14.4], who:'woman', t:'赤ちゃんが泣きやまない', q:'おなかがすいて、おむつもぬれているようだ。', want:['baby'], need:st=>st.fam.baby,
  f:s=>s.has('baby')?[2,'ミルクをのませて、おむつをかえた。すやすや眠りはじめた。',0,16]:s.has('bags')?[1,'ポリ袋とタオルで、おむつのかわりを作った。ミルクは、ほかの人が分けてくれた。',0,4]:null,
  no:'赤ちゃん用品が届くまで、泣き声が続いた。みんな、つかれてしまった。', b:-4, m:-14, tip:'家族に合わせて、持ち物は変わるのだ。赤ちゃん用品は多めに用意するのだ！'},
 {id:'pet', p:[2.8,17], who:'dog', t:'犬がおなかをすかせている', q:'人の食べ物はあげられない。しょんぼりしている。', want:['pet'], need:st=>st.fam.dog,
  f:s=>s.has('pet')?[2,'フードをもりもり食べた。しっぽをふって、みんなも笑顔に。',0,14]:null,
  no:'犬は元気がない。ペット用品は、なかなか届かない。', b:0, m:-12, tip:'ペットの水とフードは5日分以上あると安心。避難所のペットのルールも調べておくのだ！'},
 {id:'hygiene', p:[29.4,10], who:'man', t:'せきをする人がふえた', q:'大ぜいで暮らしているので、かぜがはやりそうだ。手を洗う水もない。', want:['mask'],
  f:s=>s.has('mask')?[2,'マスクをして、手をふいてから食事をした。まわりの人にも分けた。',12,6]:s.has('water')?[1,'少しの水で手を洗った。飲み水がへるのが、なやましい。',5,0]:null,
  no:'かぜをひいてしまった。熱っぽい…。', b:-14, m:-4, tip:'避難所では病気がうつりやすいのだ。マスクと消毒を忘れずに、なのだ！'},
 {id:'bored', p:[15,19.4], who:'kids', t:'子どもたちが元気をなくしている', q:'ずっとじっとしていて、笑顔が消えてしまった。', want:['cards'],
  f:s=>s.has('cards')?[2,'トランプ大会が始まった！ 大人も子どもも、ひさしぶりに笑った。',0,18]:s.has('manga')?[1,'重かったマンガが、大人気！ みんなで回し読みした。',0,12]:s.has('snack')?[1,'おかしを配った。「おいしい！」と少し笑ってくれた。',0,9]:s.has('game')?[1,'ゲームをしたら、30分で電池切れ。でも、少し元気が出た。',0,4]:null,
  no:'体育館は、しずかなまま。みんな気持ちがしずんでいる。', b:0, m:-10, tip:'心の元気も大事なのだ。電気のいらない遊びが1つあると、ちがうのだ！'},
 {id:'snack', p:[21.4,13.4], who:'kid', t:'ひとりで泣いている子', q:'お母さんは受付の列にならんでいる。女の子が、ひざをかかえて泣いている。', want:['snack'],
  f:s=>s.has('snack')?[2,'あめを1つわたすと、「あまい！」とにっこり。お母さんがもどるまで、いっしょに待てた。',0,16]:s.has('cards')?[1,'トランプで手品を見せた。失敗したけれど、笑ってくれた。',0,9]:null,
  no:'声をかけたけれど、なかなか泣きやまなかった。', b:0, m:-8, tip:'あまい物は、心をほっとさせてくれるのだ。食べる前に、アレルギーを聞くのも忘れずに、なのだ！'},
 {id:'clean', p:[1.8,8.8], who:'man', t:'われたガラスのかたづけ', q:'「手伝ってくれる人はいませんか？」。床に、とがったガラスが散らばっている。', want:['gloves'],
  f:s=>s.has('gloves')?[2,'軍手をはめて、安全にかたづけた。「ありがとう！」と声をかけられた。',0,14]:s.has('bags')?[1,'集めたガラスを入れる袋を出した。手作業は、軍手のある人にまかせた。',0,7]:null,
  no:'素手ではさわれない。見ていることしかできなかった。', b:0, m:-6, tip:'素手でさわるのは危ないのだ。軍手は1つあると、いろいろ助かるのだ！'},
 {id:'rain', p:[34,17], who:'man', t:'雨の中の荷物はこび', q:'支援の荷物が届いた！ でも外は冷たい雨。両手で箱を持つので、かさはさせない。', want:['rain'],
  f:s=>s.has('rain')?[2,'レインコートで、ぬれずに荷物を運べた。両手があくのが便利だ。',10,8]:s.has('bags')?[1,'ポリ袋に穴をあけて、かぶった。見た目はともかく、ぬれずにすんだ。',6,4]:null,
  no:'びしょぬれになった。着がえもなく、体が冷えてしまった。', b:-12, m:-4, tip:'かさより、レインコート。両手があくから、避難のときも安全なのだ！'},
 {id:'shop', p:[33.6,21.8], who:'woman', t:'お店が開いた！', q:'近くの店が、今夜だけ開けてくれた。でも停電で「現金だけ」と書いてある。', want:['cash'],
  f:s=>s.has('cash')?[2,'小銭でぴったり払えた。おつりが足りない店の人も、大助かり。',8,8]:null,
  no:'カードもスマホ払いも使えない。何も買えずにもどった。', b:-4, m:-8, tip:'停電すると電子マネーは使えないことがあるのだ。小銭もまぜて用意するのだ！'},
 {id:'locked', p:[28.4,2.4], who:'none', t:'倉庫に閉じこめられた', q:'マットを取りに倉庫へ入ったら、余震でドアが開かなくなった！ 声を出しても、だれも気づかない。', want:['whistle'],
  f:s=>s.has('whistle')?[2,'ピーッ！ 高い音がひびいて、すぐに人が来てくれた。',0,12]:s.has('clock')?[1,'ジリリリリ！ 目ざまし時計の音で、だれかが気づいてくれた。',0,8]:s.has('pan')?[1,'カンカンカン！ フライパンをたたいたら、気づいてもらえた。',0,8]:null,
  no:'30分もさけび続けて、やっと見つけてもらえた。声がかれてしまった。', b:-10, m:-10, tip:'さけび続けると体力がなくなるのだ。ホイッスルなら、少しの息で助けを呼べるのだ！'},
 {id:'carry', p:[31.6,15.2], who:'nurse', t:'水をくむ入れ物がない', q:'トイレを流す水を、プールからくみたい。でも、バケツが足りない。', want:['bags'],
  f:s=>s.has('bags')?[2,'段ボール箱にポリ袋を2まい重ねて、バケツのかわりにした。みんなで水を運べた！',6,14]:s.has('vase')?[1,'おじいちゃんの花びんで水をくんだ。少しずつだけど、役に立った。',2,8]:null,
  no:'入れ物が見つからず、水を運べなかった。', b:-4, m:-6, tip:'ポリ袋は、水くみ・防寒・トイレと何役にもなるのだ。大きめを数まい入れておくのだ！'},
 {id:'cell', star:1, p:[25.4,14.8], who:'man', t:'ラジオの電池が切れた', q:'みんなで聞いていたラジオが、急に止まった。「だれか、電池を持っていませんか？」', want:['battery'],
  f:s=>s.has('remote')?[2,'リモコンのうらのふたを開けると…単3電池が2本！ ラジオから、ニュースが流れ始めた。',0,16]:s.has('battery')?[2,'新しい電池を入れると、ラジオからニュースが流れ始めた。',0,14]:null,
  no:'ラジオは止まったまま。大事な情報を聞きのがしたかもしれない。', b:0, m:-8, tip:'家の中の物の電池も、いざというときに使えるのだ。でも、予備の電池があるのがいちばんなのだ！'},
 {id:'queue', star:1, p:[31.2,5.2], who:'kids', t:'長い列にあきた子どもたち', q:'受付の列が長すぎて、子どもたちが走り回っている。だれかにぶつかりそうだ。', want:['cards'],
  f:s=>s.has('game')?[2,'「1人1回ずつね」。ゲーム機のまわりに輪ができて、列がしずかに進み始めた。電池が切れるまでの、小さなヒーローだ。',0,14]:s.has('cards')?[2,'トランプの数字あてを始めると、子どもたちが集まってきた。',0,14]:s.has('snack')?[1,'おかしを配ると、少しだけ落ち着いた。',0,7]:null,
  no:'走り回って、お年寄りにぶつかってしまった。みんなピリピリしている。', b:0, m:-8, tip:'ゲーム機は電池が切れたらおしまいなのだ。電気のいらない遊びも考えておくのだ！'},
 {id:'early', star:1, p:[28.8,17.2], who:'nurse', t:'朝5時の配給当番', q:'朝5時に、食べ物を配る当番になった。でもスマホの充電はなく、だれも起きられる自信がない。', want:['clock'],
  f:s=>s.has('clock')?[2,'電池で動く目ざまし時計が大活やく！ 当番の人だけに聞こえるよう、毛布にくるんで音を小さくした。',4,14]:s.has('power')?[1,'スマホを充電して、アラームをかけた。',0,6]:null,
  no:'だれも起きられず、配給がおくれてしまった。', b:-4, m:-6, tip:'目ざましは役に立つけれど、大ぜいが寝ている所では音に気をつけるのだ！'},
 {id:'flower', star:1, p:[27.4,20.8], who:'woman', t:'さびしい受付', q:'「殺風景で、来た人が不安になるのよね…」。受付の人が、道でひろった花を持っている。', want:['vase'],
  f:s=>s.has('vase')?[2,'おじいちゃんの花びんに花をかざった。「きれいねえ」と、来た人の顔がやわらいだ。',0,14]:null,
  no:'いい考えがうかばなかった。花は、しおれてしまった。', b:0, m:-4, tip:'心がなごむ物も大切なのだ。でも花びんは重くて割れやすい。ふつうは家に置いておくのだ！'},
 {id:'teen', star:1, p:[12.4,14.6], who:'man', t:'スマホが見られず、ひまな人たち', q:'「充電がもったいないから、スマホは禁止だって…」。みんな、ため息をついている。', want:['manga'],
  f:s=>s.has('manga')?[2,'マンガ全30巻が登場！「続き、だれか持ってる？」と、知らない人どうしが話し始めた。',0,16]:s.has('cards')?[1,'トランプにさそうと、何人かが集まった。',0,8]:null,
  no:'ため息ばかりの夜になった。', b:0, m:-6, tip:'大人気だったけれど、30巻は重すぎるのだ。持っていくなら1さつで十分なのだ！'},
 {id:'pot', star:1, p:[9,20.6], who:'woman', t:'炊き出しのなべが足りない', q:'カセットコンロはあるのに、なべが足りない。スープを温められない。', want:['pan'],
  f:s=>s.has('pan')?[2,'フライパンの出番だ！ スープを温めて、みんなに配った。体の中から、ぽかぽかしてきた。',12,10]:null,
  no:'冷たいままのスープを飲んだ。おなかが冷えてしまった。', b:-6, m:-4, tip:'フライパンも使えたのだ。でも重いので、軽いアウトドア用のなべが便利なのだ！'},
 {id:'mic', star:1, p:[18,4.8], who:'kids', t:'出し物のマイクがない', q:'元気を出そうと、歌の会が始まる。でも「マイクがないと、気分が出ないなあ」。', want:['dryer'],
  f:s=>s.has('dryer')?[2,'ドライヤーをマイクみたいに持って司会をしたら、大うけ！ 停電でも、笑いは起こせる。',0,16]:null,
  no:'もり上がらないまま、終わってしまった。', b:0, m:-4, tip:'笑いは取れたけれど、停電中のドライヤーは動かないのだ。持ち物は、電気がなくても使えるかで選ぶのだ！'},
 {id:'wind', star:1, p:[34,8.2], who:'man', t:'バタバタ開くドア', q:'強い風で、わたりろうかのドアが何度も開く。冷たい風がふきこんでくる。', want:['dumbbell'],
  f:s=>s.has('dumbbell')?[2,'ダンベルをドアの前に置くと、ぴたっと止まった！「なんて頼もしい重さだ」と、はく手が起きた。',10,12]:s.has('vase')?[1,'花びんに水を入れて、重しにした。割れないか、ひやひやする。',4,4]:null,
  no:'ひと晩じゅう、すきま風が入ってきた。', b:-10, m:-4, tip:'重さが役に立つこともあるのだ。でも、にげるときの重い荷物は命とりなのだ！'},
 {id:'pizza', star:1, p:[3.6,21.6], who:'woman', t:'あと1品、ほしい炊き出し', q:'カセットコンロと、ふたつきのなべを借りられた。「何か、あたたかい物を作れないかしら」', want:['pizza'],
  f:s=>s.has('pizza')?[2,'とけかけのピザを、なべでこんがり。チーズの香りに、体育館じゅうがふり向いた！',12,14]:s.has('food')?[1,'缶づめを温めた。ほっとする味だ。',8,6]:null,
  no:'おかゆだけの夜ごはん。少しさびしい。', b:-2, m:-4, tip:'火を借りられたから食べられたのだ。ふつうは、温めなくてもよい食べ物を選ぶのだ！'},
 {id:'mascot', star:1, p:[17.2,13], who:'kid', t:'元気が出るもの、ないかな', q:'「おうちの植木ばち、だいじょうぶかなあ…」。女の子が、心配そうにしている。', want:['plant'],
  f:s=>s.has('plant')?[2,'サボテンを見せると、目がかがやいた。「トゲまる」と名前がついて、避難所の人気者になった。',0,15]:s.has('snack')?[1,'おかしをわたすと、少し笑ってくれた。',0,7]:null,
  no:'いい言葉が見つからず、だまってしまった。', b:0, m:-5, tip:'小さなみどりにも、力があるのだ。でもリュックの中でトゲがささらないように、なのだ！'}
];
// 持ち物ごとの見せ場
const SHOW = {light:'dark',battery:'dark',radio:'info',toilet:'toilet',blanket:'cold',water:'thirst',food:'hungry',power:'contact',aid:'injury',med:'med',baby:'baby',pet:'pet',mask:'hygiene',cards:'bored',snack:'snack',gloves:'clean',rain:'rain',cash:'shop',whistle:'locked',bags:'carry',remote:'cell',game:'queue',clock:'early',vase:'flower',manga:'teen',pan:'pot',dryer:'mic',dumbbell:'wind',pizza:'pizza',plant:'mascot',crank:'crankE',letter:'letterE',oldmap:'oldmapE',harm:'harmE',badge:'badgeE',key:'keyE'};
// 今夜のできごと : 持ってきた物が活やくする物を必ず全部 + 持ってこなかった物で困ること
function tonight(st){const by=id=>EVENTS.find(e=>e.id===id),ids=[];const b=st.bag;for(const i of b){let e=SHOW[i];if(i==='battery'&&!b.includes('light')&&b.includes('radio'))e='info';if(!ids.includes(e))ids.push(e)}
  const n=ids.length,L=EVENTS.filter(e=>e.need&&e.need(st)&&!ids.includes(e.id)).map(e=>e.id),rest=['toilet','thirst','cold','hungry','dark','hygiene'].filter(e=>!ids.includes(e)&&!L.includes(e)).sort(()=>Math.random()-.5);
  const more=[...L,...rest].slice(0,Math.max(n?1:3,Math.min(2,6-n)));return{ev:[...ids,...more].map(by),mine:new Set(ids)}}

// ===== 町 : 8x6の交差点。1区間=100m =====
const TC = 8, TR = 6;
const HOME = [2,3];
// 川(5列目と6列目の間)には橋が2本だけ。noRoad=もともと道がない所
const NO_ROAD = ['5,0-6,0','5,2-6,2','5,4-6,4','5,5-6,5','0,0-1,0','6,0-7,0','1,4-2,4','6,2-6,3','3,4-3,5'];
const SHELTER = {
  school:{node:[4,4], name:'しおかぜ小学校', marks:{地震:1,津波:0,火事:1,がけ:1}},
  hill:  {node:[4,0], name:'ほしみ高台公園', marks:{地震:1,津波:1,火事:1,がけ:0}},
  junior:{node:[0,1], name:'青葉中学校',     marks:{地震:1,津波:1,火事:1,がけ:1}}
};
const VARIANTS = [
 {id:'tsunami', name:'地震と津波', need:'津波', news:'津波警報が出ました。海の近くの人は、すぐ高い所へ避難してください。', limit:'津波が来るまで',
  goal:'hill', zone:'tsunami',
  danger:[
   {e:'2,2-2,1', k:'collapse', t:'家がくずれて、道をふさいでいる'},
   {n:'3,2', k:'fire', t:'火事が起きている'},
   {e:'3,1-3,0', k:'slide', t:'がけがくずれた'},
   {e:'2,0-3,0', k:'slide', t:'がけがくずれた'},
   {e:'5,3-6,3', k:'bridge', t:'橋がこわれている'},
   {n:'0,1', k:'closed', t:'中学校は工事中で、今は使えない'}],
  wrong:{school:'小学校は、津波で水につかる場所だった。地震のときは安全でも、津波のときは使えない避難場所もある。', junior:'青葉中学校は工事中で、入れなかった。行く前に、災害情報を確かめよう。'}},
 {id:'fire', name:'地震と火事', need:'火事', news:'町の北がわで火事が広がっています。津波の心配はありません。', limit:'火が広がるまで',
  goal:'school', zone:null,
  danger:[
   {e:'2,3-3,3', k:'collapse', t:'ブロック塀がたおれて、道をふさいでいる'},
   {e:'2,4-3,4', k:'wire', t:'電柱がたおれ、電線が切れている'},
   {e:'2,4-2,5', k:'collapse', t:'家がくずれて、道をふさいでいる'},
   {e:'2,1-2,0', k:'wire', t:'電柱がたおれ、電線が切れている'},
   {n:'3,1', k:'fire', t:'火事が広がっている'},
   {n:'0,2', k:'fire', t:'火事が起きている'},
   {n:'4,2', k:'fire', t:'火事が広がっている'},
   {n:'4,1', k:'fire', t:'火事が広がっている'},
   {n:'1,1', k:'fire', t:'火事が起きている'}],
  wrong:{hill:'高台公園のまわりは火に囲まれていた。火事のときは、風下や火の近くをさける。', junior:'中学校へ行く道は、火の近くだった。'}},
 {id:'slide', name:'地震とがけくずれ', need:'がけ', news:'山ぞいで、がけくずれが起きています。小学校は校舎に被害があり、使えません。', limit:'日が暮れるまで',
  goal:'junior', zone:'slide',
  danger:[
   {e:'1,3-1,2', k:'collapse', t:'ブロック塀がたおれて、道をふさいでいる'},
   {e:'1,2-2,2', k:'gas', t:'ガスのにおいがする'},
   {n:'4,4', k:'closed', t:'校舎に被害。避難所は使えない'},
   {e:'0,2-0,1', k:'slide', t:'がけがくずれた'},
   {e:'3,1-3,0', k:'slide', t:'がけがくずれた'},
   {e:'2,0-3,0', k:'slide', t:'がけがくずれた'},
   {e:'5,1-5,0', k:'slide', t:'がけがくずれた'},
   {e:'4,1-4,0', k:'slide', t:'がけがくずれた'}],
  wrong:{school:'小学校は建物に被害があり、入れなかった。災害情報を確かめてから行き先を決めよう。', hill:'高台公園は、がけくずれの危険がある場所だった。'}}
];
const DK = {collapse:'道がふさがれている',fire:'火事',slide:'がけくずれ',bridge:'橋がこわれている',wire:'切れた電線',gas:'ガスもれ',closed:'使えない'};
// ---- 道の計算 ----
const nk = (c,r)=>c+','+r;
const ek = (a,b)=>{const [p,q]=[a,b].sort((m,n)=>m[1]===n[1]?m[0]-n[0]:m[1]-n[1]);return nk(...p)+'-'+nk(...q)};
const NOR = new Set(NO_ROAD.map(s=>{const [a,b]=s.split('-').map(t=>t.split(',').map(Number));return ek(a,b)}));
const hasRoad = (a,b)=>{const d=Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
  return d===1 && b[0]>=0 && b[1]>=0 && b[0]<TC && b[1]<TR && !NOR.has(ek(a,b))};
const neigh = n=>[[1,0],[-1,0],[0,1],[0,-1]].map(d=>[n[0]+d[0],n[1]+d[1]]).filter(m=>hasRoad(n,m));
function dangerOn(v,a,b){ // 区間 a-b にある危険。なければ null
  const k = ek(a,b);
  for (const d of v.danger){
    if (d.e){const [p,q]=d.e.split('-').map(t=>t.split(',').map(Number)); if (ek(p,q)===k) return d;}
    else if (d.k!=='closed' && (d.n===nk(...a)||d.n===nk(...b))) return d;
  }
  return null;
}
function shortest(v,from,to,safe=true){
  const seen={[nk(...from)]:null}, q=[from];
  while(q.length){const n=q.shift(); if(n[0]===to[0]&&n[1]===to[1]){const p=[n];let k=seen[nk(...n)];while(k){p.unshift(k);k=seen[nk(...k)]}return p}
    for(const m of neigh(n)) if(!(nk(...m) in seen) && !(safe&&dangerOn(v,n,m))){seen[nk(...m)]=n;q.push(m)}}
  return null;
}
if (typeof module!=='undefined') module.exports={ITEMS,EVENTS,VARIANTS,SHELTER,HOME,shortest,dangerOn,CAP};


// ===== エンディング =====
// need(c) が本当なら候補。上にあるほど強い。まだ見ていないものを先に出す
// c: st, res, big(id)=その物で大成功したか, br(id)=持っているか, ng=はずれの数, lv2=大成功の数, left=残したできごと
const ENDS=[
 {id:'store', n:'町を救った、さびたかぎ', h:'本だなは、たおれた方がいい時もある…？', sc:'food', p:['key','water','food','blanket'], need:c=>c.big('key'), t:['何十年も開かなかった倉庫が、ひらいた。','中にあったのは、昔の町の人が残した備え。','「つぎは、わたしたちが備える番だ」']},
 {id:'song', n:'真夜中のコンサート', h:'電気がなくても、鳴るものがある', sc:'stage', p:['harm'], need:c=>c.big('harm'), t:['小さなハーモニカから始まった歌。','気がつくと、体育館のみんなが歌っていた。','つらい夜は、いつか「あの夜」になる。']},
 {id:'letter', n:'60年前からの手紙', h:'家族の思い出がねむる所を、調べてみて', sc:'ring', p:['letter'], need:c=>c.big('letter'), t:['「夜は、かならず明けます」','おばあちゃんの言葉が、朝を連れてきた。','あなたも手紙を書いた。いつかの、だれかへ。']},
 {id:'mamoru', n:'まもるんの弟子', h:'まもるんが、いちばんよろこぶ物', sc:'mamo', p:['badge'], need:c=>c.big('badge'), t:['金のバッジが、朝日で光った。','「きみは、もうりっぱな“まもる人”なのだ！」','今日から、まもるんの弟子になった。']},
 {id:'well', n:'むかしの知恵', h:'古い紙には、宝がかくれている', sc:'ring', p:['oldmap','water'], need:c=>c.big('oldmap'), t:['古い地図の井戸から、水がくめた。','昔の人が歩いた道、残した印。','町の記憶が、今の命をささえた。']},
 {id:'light', n:'あかりをつないだ夜', h:'回せ、回せ、手がつかれるまで', sc:'ring', p:['crank'], need:c=>c.big('crank'), t:['ひとり5分ずつ、ハンドルを回した。','ひと晩じゅう、明かりは消えなかった。','ひとりでは、できなかったこと。']},
 {id:'chef', n:'伝説の避難所レストラン', h:'フライパンとピザ、運命の出会い', sc:'food', p:['pan','pizza'], need:c=>c.big('pan')&&c.big('pizza'), t:['なぜか持ってきた、フライパンとピザ。','いいにおいに、長い列ができた。','「シェフ！ あしたのメニューは？」']},
 {id:'garden', n:'体育館の小さな庭', h:'花とみどりを、両方持っていったら', sc:'ring', p:['vase','plant'], need:c=>c.big('vase')&&c.big('plant'), t:['花びんの花と、サボテンの「トゲまる」。','みんなが水をやりに来るようになった。','そこは、いちばん人が集まる場所になった。']},
 {id:'play', n:'夜ふかし図書館と遊び場', h:'遊ぶ物を、これでもかと持っていく', sc:'stage', p:['manga','game','cards'], need:c=>['manga','game','cards'].filter(c.big).length>=2, t:['マンガにゲームにトランプ。','子どもたちの笑い声が、朝まで続いた。','（ちょっと、ねぶそくだ）']},
 {id:'odd', n:'まさかの珍道具チーム', h:'「はずれ」ばかりのリュック', sc:'stage', p:['dumbbell','dryer','clock'], need:c=>c.ng>=4, t:['水も食べ物も、ほとんどない。','あるのは、ふしぎな物ばかり。','でも、だれよりもみんなを笑わせた。']},
 {id:'hands', n:'手ぶらの勇気', h:'何も持たずに、にげてみる', sc:'ring', p:[], need:c=>!c.st.bag.length, t:['リュックは、空っぽだった。','でも、早くにげたから、いのちがある。','「荷物より、いのち」。それが答えだ。']},
 {id:'dog', n:'コロ、お手がら！', h:'犬の家族を、おなかいっぱいに', sc:'ring', p:['pet'], need:c=>c.st.fam.dog&&c.big('pet'), t:['おなかいっぱいのコロが、避難所を歩く。','なでる人が、みんな笑顔になっていく。','今夜のいちばんの働き者は、コロだった。']},
 {id:'rise', n:'七ころび八起き', h:'何度まちがえても、あきらめない', sc:'door', p:[], need:c=>(c.st.tries||0)>=3, t:['エレベーター、じゅうたい、通れない道。','何度まちがえても、もう一度えらび直した。','だから、もう本番ではまよわない。']},
 {id:'leader', n:'みんなのリーダー', h:'道でも避難所でも、みんなを助ける', sc:'ring', p:['whistle'], need:c=>c.st.helped>=3&&c.lv2>=5&&!c.left, t:['道で声をかけた人が、全員ぶじだった。','困りごとも、ひとつずつ片づけた。','いつのまにか、みんながあなたを頼っていた。']},
 {id:'pro', n:'備えの達人', h:'大事な物だけで、リュックをいっぱいに', sc:'door', p:['water','light','toilet'], need:c=>c.st.bag.length===CAP&&c.good===CAP&&c.lv2>=4, t:['むだな物は、ひとつもなかった。','「どうやって準備したの？」と聞かれた。','こつは、ふだんから袋にまとめること。']},
 {id:'sleep', n:'ぐっすりの朝', h:'避難所に着いたら、すぐに寝る', sc:'bed', p:[], need:c=>!c.res.length, t:['にげることに、力を使い切った。','だれとも話さず、朝まで眠った。','休むことも、生きのびる力だ。']},
 {id:'hard', n:'つらい一夜', h:'困りごとを、解決できないと…', sc:'alone', p:[], need:c=>c.st.body<35||c.st.mind<35, t:['寒くて、のどがかわいて、心細い夜だった。','それでも、いのちは守れた。','帰ったら、いちばんに備えをしよう。']},
 {id:'dawn', n:'いつもの朝へ', h:'避難所の夜を、のりこえる', sc:'door', p:[], need:()=>true, t:['長い夜が、終わった。','助けの車の音が聞こえる。','さあ、町を元にもどす一日が始まる。']}
];

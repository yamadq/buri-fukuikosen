// リアル災ハザ : アイテム・避難所イベント・町のデータ
'use strict';
const G = {};                       // 全ファイル共通の入れ物
let CAP = 5;                        // 避難袋を用意しておくと 7 に増える                      // リュックに入る個数 (w=重さ。2以上は「重い」、足がおそくなる)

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
  helmet: {n:'ヘルメット', w:1, k:'good', d:'余震で落ちてくる物や、がれきから頭を守る', s:'<path d="M4 22a12 12 0 0 1 24 0z" fill="#f2b13e"/><path d="M14 10h4v12h-4z" fill="#e59a1f"/><path d="M2 21h28v4H2z" fill="#d98a12"/><path d="M8 17a8 8 0 0 1 4-6" stroke="#fff" stroke-width="2" fill="none"/>'},
  gloves: {n:'軍手', w:1, k:'ok', d:'ガラスやがれきから手を守る', s:'<path d="M8 29V17l-3-5 2-2 3 3V5h3v7h1V3h3v9h1V5h3v8h1V8h3v12l-3 9z" fill="#f3f1e7" stroke="#b9b49e" stroke-width="1.200"/><path d="M8 25h14v4H8z" fill="#e3b93c"/>'},
  mask:   {n:'マスクと除菌シート', w:1, k:'good', d:'大ぜいで暮らす避難所の衛生に', s:'<path d="M5 10c7-4 15-4 22 0v8c-5 6-17 6-22 0z" fill="#fff" stroke="#9fb4c0" stroke-width="1.500"/><path d="M5 11c-5 1-4 7 0 6M27 11c5 1 4 7 0 6" fill="none" stroke="#9fb4c0" stroke-width="1.500"/><path d="M9 13c5-2 9-2 14 0M9 17c5 2 9 2 14 0" fill="none" stroke="#c7d6de" stroke-width="1.300"/>'},
  bags:   {n:'ポリ袋', w:1, k:'ok', d:'水くみ・防寒・ゴミ入れと何役にもなる', s:'<path d="M8 8l2-5 3 5h6l3-5 2 5 3 20a1.500 1.500 0 0 1-1.500 1.500h-19A1.500 1.500 0 0 1 5 28z" fill="#cfeaf6" stroke="#6fb3d0" stroke-width="1.300"/><path d="M12 14v9M20 14v9" stroke="#fff" stroke-width="2"/>'},
  rain:   {n:'レインコート', w:1, k:'ok', d:'両手があく。防寒にもなる', s:'<path d="M11 6a5 5 0 0 1 10 0l7 7-3 5-3-2v13H10V16l-3 2-3-5z" fill="#f4c62d"/><path d="M16 9v20" stroke="#c0930b" stroke-width="1.500"/><circle cx="16" cy="6.500" r="3" fill="#8a6a10"/>'},
  baby:   {n:'ミルクとおむつ', w:1, k:'fam', d:'赤ちゃん用品は避難所で足りなくなりやすい', s:'<path d="M9 10h10v16a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z" fill="#fff" stroke="#e59ab0" stroke-width="1.500"/><path d="M9 17h10v9a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z" fill="#fff4cf"/><path d="M10 10c0-4 2-3 2-6h4c0 3 2 2 2 6z" fill="#f2a5ba"/><path d="M20 19h10c0 5-3 9-5 9s-5-4-5-9z" fill="#a9dcf0"/>'},
  pet:    {n:'ペットフード', w:1, k:'fam', d:'ペットの分は飼い主が用意する', s:'<path d="M7 5h18l2 24H5z" fill="#b9814f"/><path d="M7 5h18v4H7z" fill="#8e5d33"/><ellipse cx="16" cy="21" rx="4" ry="3.300" fill="#fff"/><circle cx="10.800" cy="17" r="1.800" fill="#fff"/><circle cx="14.400" cy="14.500" r="1.800" fill="#fff"/><circle cx="18.200" cy="14.500" r="1.800" fill="#fff"/><circle cx="21.500" cy="17" r="1.800" fill="#fff"/>'},
  cards:  {n:'トランプ', w:1, k:'ok', d:'電気のいらない遊びは心の支えになる', s:'<rect x="5" y="6" width="14" height="20" rx="2" fill="#3d62b8" transform="rotate(-10 12 16)"/><rect x="13" y="6" width="14" height="20" rx="2" fill="#fff" stroke="#c6cdd3" transform="rotate(8 20 16)"/><path d="M20 21c-7-5-3-9 0-6 3-3 7 1 0 6z" fill="#df3f3f"/>'},
  snack:  {n:'おかし', w:1, k:'ok', d:'あまい物はほっとする', s:'<path d="M4 12l5 2v5l-5 2zM28 12l-5 2v5l5 2z" fill="#f08bb0"/><circle cx="16" cy="16.500" r="8" fill="#e85a8c"/><path d="M11 11c5 2 7 7 6 13M16 8.500c4 3 6 7 6 12" stroke="#ffd1e1" stroke-width="2" fill="none"/>'},
};
const iconSvg = (id, size) => `<svg viewBox="0 0 32 32" width="${size||32}" height="${size||32}" aria-hidden="true">${ITEMS[id].s}</svg>`;

// ===== まもるん(ヘルメットとメガネのハリネズミ) =====
// 絵は1まい。気持ちは、ふちの色と小さなしるしで表す
const MARK={happy:'<path d="M12 22V6l12-3v15" fill="none" stroke="#fff" stroke-width="3"/><circle cx="9" cy="22" r="4" fill="#fff"/><circle cx="21" cy="18" r="4" fill="#fff"/>',worry:'<path d="M14 3c6 9 8 12 8 15a8 8 0 0 1-16 0c0-3 2-6 8-15z" fill="#fff"/>',shock:'<path d="M11 3h6l-1 14h-4z" fill="#fff"/><circle cx="14" cy="23" r="3" fill="#fff"/>'};
const mamoSvg=(mood='happy')=>`<span class="mm ${mood}"><img src="mamo_face.png" alt="まもるん">${MARK[mood]?`<i><svg viewBox="0 0 28 28" aria-hidden="true">${MARK[mood]}</svg></i>`:''}</span>`;
const mamoFull='<img class="mfull" src="mamo.png" alt="まもるん">';

// ===== 避難所のできごと (1日目の夜だけ) =====
// p:場所 who:そばにいる人 want:役立つ物 / f(sel)=>[評価2/1/0, 文, からだ, こころ]。null=役に立たなかった
const EVENTS = [
 {id:'dark', p:[4,4.4], who:'kid', t:'まっ暗なすみっこ', q:'停電で何も見えない。小さな子が「トイレに行けない…」と泣いている。', want:['light','battery'],
  f:s=>s.has('light')&&s.has('battery')?[2,`カチッ。懐中電灯がついた！ 子どもの手を引いて、安全に案内できた。`,0,14]
   :s.has('light')?(has('battery')?['hint','カチッ…つかない。電池が切れている。リュックの中に、何かなかったかな？']:[1,'カチッ…つかない。電池が切れていた。となりの人が電池を分けてくれて、やっと明かりがついた！',0,8])
   :s.has('battery')?[2,'となりの人の懐中電灯は電池切れだった。あなたの電池を入れると、明かりがついた！ 助け合いだ。',0,16]
   :s.has('power')?[1,'スマホのライトで照らした。充電はへるけれど、なんとか案内できた。',0,6]:null,
  no:'暗くてだれも動けない。朝まで、がまんすることになった。', b:-4, m:-10, tip:'懐中電灯と電池は、いつもセットで置いておくのだ！'},
 {id:'info', p:[25.5,2.8], who:'man', t:'うわさが流れてきた', q:'「また大きいのが来るらしい」と、だれかが言っている。本当だろうか？', want:['radio','battery'],
  f:s=>s.has('radio')&&s.has('battery')?[2,`ラジオで正しい情報を聞いて、みんなに伝えた。うわさは、まちがいだった！`,0,14]
   :s.has('radio')?(has('battery')?['hint','ラジオが動かない。電池が入っていない。リュックの中を見てみよう。']:[1,'電池が入っていなかった。近くの人に電池を借りて、正しい情報を聞けた。うわさは、まちがいだった！',0,8])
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
  f:s=>s.has('food')?(G.st.foodSwap===false?[1,'持ってきた非常食は、期限が切れていた…。食べられそうな物だけ分けて、なんとかしのいだ。',4,2]:[2,'缶づめをあけて、みんなで分けた。火を使わず食べられるのがうれしい。',12,8]):s.has('snack')?[1,'おかしを分け合った。おなかは満たせないけれど、元気が出た。',4,8]:null,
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
  f:s=>s.has('cards')?[2,'トランプ大会が始まった！ 大人も子どもも、ひさしぶりに笑った。',0,18]:s.has('snack')?[1,'おかしを配った。「おいしい！」と少し笑ってくれた。',0,9]:s.has('game')?[1,'ゲームをしたら、30分で電池切れ。でも、少し元気が出た。',0,4]:null,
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
  f:s=>s.has('whistle')?[2,'ピーッ！ 高い音がひびいて、すぐに人が来てくれた。',0,12]:null,
  no:'30分もさけび続けて、やっと見つけてもらえた。声がかれてしまった。', b:-10, m:-10, tip:'さけび続けると体力がなくなるのだ。ホイッスルなら、少しの息で助けを呼べるのだ！'},
 {id:'carry', p:[31.6,15.2], who:'nurse', t:'水をくむ入れ物がない', q:'トイレを流す水を、プールからくみたい。でも、バケツが足りない。', want:['bags'],
  f:s=>s.has('bags')?[2,'段ボール箱にポリ袋を2まい重ねて、バケツのかわりにした。みんなで水を運べた！',6,14]:null,
  no:'入れ物が見つからず、水を運べなかった。', b:-4, m:-6, tip:'ポリ袋は、水くみ・防寒・トイレと何役にもなるのだ。大きめを数まい入れておくのだ！'},
];
// 持ち物ごとの見せ場
const SHOW = {light:'dark',battery:'dark',radio:'info',toilet:'toilet',blanket:'cold',water:'thirst',food:'hungry',power:'contact',aid:'injury',med:'med',baby:'baby',pet:'pet',mask:'hygiene',cards:'bored',snack:'snack',gloves:'clean',rain:'rain',cash:'shop',whistle:'locked',bags:'carry',helmet:'clean'};
// 今夜のできごと : 持ってきた物が活やくする物を必ず全部 + 持ってこなかった物で困ること
function tonight(st){const by=id=>EVENTS.find(e=>e.id===id),ids=[];const b=st.bag;for(const i of b){let e=SHOW[i];if(i==='battery'&&!b.includes('light')&&b.includes('radio'))e='info';if(!ids.includes(e))ids.push(e)}
  const n=ids.length,L=EVENTS.filter(e=>e.need&&e.need(st)&&!ids.includes(e.id)).map(e=>e.id),rest=['toilet','thirst','cold','hungry','dark','hygiene'].filter(e=>!ids.includes(e)&&!L.includes(e)).sort(()=>Math.random()-.5);
  const more=[...L,...rest].slice(0,Math.max(n?1:3,Math.min(2,6-n)));return{ev:[...ids,...more].map(by),mine:new Set(ids)}}

// 町 (伏木の3つのマップ) のデータと道の計算は fushiki.js



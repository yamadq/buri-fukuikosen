// 伏木地区 (富山県高岡市) の3つのマップ
// 地図は「模式図」: 上が伏木台地(高い所)、下が海・港(低い所)。方角・きょりは正確ではない。
// 避難場所の名前・使える災害・標高・浸水の始まりは、高岡市のハザードマップと一覧表で確かめた物だけを使う (docs/research.md)。
// 通れない道(がれき・がけくずれなど)は、このゲームの「想定」。実際の被害の場所ではない。
'use strict';
const SRC={
  tsunami:['高岡市 津波ハザードマップ（伏木地区）','https://www.city.takaoka.toyama.jp/gyosei/kurashi_tetsuzuki/anzen_anshin/8/1/5608.html'],
  slide:['高岡市 土砂災害ハザードマップ（伏木地区）','https://www.city.takaoka.toyama.jp/gyosei/kurashi_tetsuzuki/anzen_anshin/8/1/7766.html'],
  elev:['高岡市 避難所の海抜・海岸からの距離 一覧表','https://www.city.takaoka.toyama.jp/gyosei/kurashi_tetsuzuki/anzen_anshin/8/1/5556.html'],
  noto:['高岡市 令和6年能登半島地震 災害対応検証報告書','https://www.city.takaoka.toyama.jp/material/files/group/11/R6notojisinkenshouhoukoku.pdf'],
  pref:['富山県 令和6年能登半島地震 検証報告書（概要版）','https://www.pref.toyama.jp/documents/46476/01_1227_gaiyo.pdf'],
  jmaEEW:['気象庁 緊急地震速報を見聞きしたときは','https://www.jma.go.jp/jma/kishou/know/jishin/eew/koudou/koudou.html'],
  jmaTsu:['気象庁 津波から身を守るために','https://www.jma.go.jp/jma/kishou/know/jishin/tsunami_bosai/index.html'],
  fdma:['消防庁 地震火災・避難時のブレーカー','https://www.fdma.go.jp/publication/ugoki/items/rei_0312_09.pdf'],
  tokyo:['東京都「東京防災」もしもマニュアル','https://www.bousai.metro.tokyo.lg.jp/book/pdf/jp/20p7o413.pdf'],
  maff:['農林水産省 家庭備蓄ポータル（ローリングストック）','https://www.maff.go.jp/j/zyukyu/foodstock/guidebook.html'],
  kantei:['首相官邸 災害に対するご家庭での備え','https://www.kantei.go.jp/jp/headline/bousai/sonae.html']
};
// S: 避難場所。marks=その災害で使えるか (ハザードマップの記号) / el=標高m・km=海岸からの距離 (一覧表) / how=どこへ行くか
const MAPS=[
 {id:'kokubu',name:'国分（こくぶ）の海ぞい',sub:'JR越中国分駅の近く・海岸のすぐそば',
  feat:'家は海岸の近くの低い土地。すぐ後ろに伏木台地のがけがある。',
  risk:['津波：ハザードマップでは、この辺りは地震から2分かからず水が来る所がある（最大クラスの想定）','がけ：台地のふちは、がけ崩れの警戒区域','地下道：「地下道の水没注意」の場所がある'],
  lesson:'海のそばで強くゆれたら、荷物より先に、すぐ高い所へ。',
  home:[5,4],cliff:1,H:11,river:null,rail:1.62,station:[6.3,'JR越中国分駅'],tz:1.62,
  noRoad:['0,1-0,2','2,1-2,2','4,1-4,2','6,1-6,2','0,4-1,4','2,5-3,5','6,4-6,5'],
  slideZ:[[2.2,1.5,1.5,.5],[6,1.5,1.3,.45]],
  S:{koko:{node:[5,0],blk:[4,0],name:'伏木高校',marks:{地震:1,津波:1,がけ:1},el:22,km:.5,how:'グラウンドや校舎の上の階へ',type:'school'},
     sho:{node:[1,1],blk:[0,0],name:'伏木小学校',marks:{地震:1,津波:1,がけ:1},el:12,km:.7,how:'校舎の上の階やグラウンドへ',type:'school'},
     rojin:{node:[3,4],blk:[2,3],name:'伏木老人福祉センター',marks:{地震:0,津波:0,がけ:1},el:5.8,km:.2,how:'地震・津波のときは使えない',type:'hall'}},
  v:{id:'tsunami',name:'地震と津波',need:'津波',ok:['koko','sho'],goal:'koko',zone:'tsunami',limit:'津波がせまっている',
   news:'富山県に津波警報が出ました。海ぞいの人は、すぐに高い所へ避難してください。',
   danger:[{e:'5,2-5,3',k:'collapse',t:'家がくずれて、道をふさいでいる'},{e:'6,2-6,3',k:'under',t:'地下道が水につかっている'},{e:'3,1-3,2',k:'slide',t:'がけがくずれて、坂道がうまっている'},{n:'3,4',k:'closed',t:'伏木老人福祉センターは、地震・津波のときは使えない'}],
   wrong:{rojin:'伏木老人福祉センターは、地震・津波のときは使えない避難場所だった。海岸から0.2km、標高5.8mしかない。'}},
  time:{house:70,town:70}},
 {id:'chuo',name:'伏木中心部（中央町・湊町）',sub:'JR伏木駅・伏木港・小矢部川の近く',
  feat:'港と川にはさまれた低い町。令和6年能登半島地震では、この辺りで液状化の被害が出た。',
  risk:['津波：低い土地はほとんど避難対象地域。台地までは遠い','液状化：道がでこぼこになったり、マンホールがうき上がったりする','橋：伏木万葉大橋は、津波のときは通れない'],
  lesson:'高台が遠いときは、近くの「津波避難ビル」の上の階へ。',
  home:[3,4],cliff:1,H:10,river:5,rail:1.7,station:[3.4,'JR伏木駅'],tz:1.7,
  noRoad:['5,0-6,0','5,1-6,1','5,2-6,2','5,4-6,4','5,5-6,5','1,1-1,2','3,1-3,2','4,1-4,2','0,4-0,5'],
  slideZ:[[1.2,1.5,1.4,.45],[3.6,1.5,1.2,.45]],
  S:{comm:{node:[4,3],blk:[3,2],name:'伏木コミュニティセンター',marks:{地震:1,津波:1,がけ:1},how:'津波のときは2〜3階・屋上へ（津波避難ビル）',type:'bldg'},
     sho:{node:[2,0],blk:[1,0],name:'伏木小学校',marks:{地震:1,津波:1,がけ:1},el:12,km:.7,how:'校舎の上の階やグラウンドへ',type:'school'},
     sports:{node:[1,4],blk:[0,3],name:'万葉スポーツセンター',marks:{地震:0,津波:0,がけ:1},el:2,km:.5,how:'地震・津波のときは使えない',type:'hall'}},
  v:{id:'tsunami',name:'地震と津波・液状化',need:'津波',ok:['comm','sho'],goal:'comm',zone:'tsunami',limit:'津波がせまっている',
   news:'富山県に津波警報が出ました。低い所にいる人は、高台か津波避難ビルの上の階へ避難してください。',
   danger:[{e:'3,3-3,4',k:'liq',t:'液状化で道がもり上がり、水がふき出している'},{e:'2,2-2,3',k:'liq',t:'液状化でマンホールがうき上がっている'},{e:'5,3-6,3',k:'bridge',t:'伏木万葉大橋は、津波のときは通れない'},{e:'0,2-0,1',k:'slide',t:'がけがくずれて、坂道がうまっている'},{n:'1,4',k:'closed',t:'万葉スポーツセンターは、地震・津波のときは使えない'}],
   wrong:{sports:'万葉スポーツセンターは、地震・津波のときは使えない避難場所だった。標高2.0mの低い所にある。'}},
  time:{house:90,town:75}},
 {id:'ichinomiya',name:'一宮（いちのみや）の台地のふち',sub:'伏木台地の上・がけのすぐ上',
  feat:'家は台地の上。津波の避難対象地域ではないが、すぐ前が急ながけ（がけ崩れ警戒区域）。',
  risk:['がけ：急傾斜地のがけ崩れ警戒区域が、台地のふちにそって続く','余震：くずれかけたがけや塀は、余震でまたくずれる','津波：がけの下の低い土地は津波の避難対象地域。下りてはいけない'],
  lesson:'がけからはなれて、台地のおくの避難場所へ。低い所には下りない。',
  home:[4,2],cliff:2,H:12,river:null,rail:2.7,station:null,tz:2.72,
  noRoad:['0,2-0,3','1,2-1,3','3,2-3,3','5,2-5,3','7,2-7,3','6,0-7,0','0,4-1,4'],
  slideZ:[[.8,2.5,1.2,.5],[4.2,2.5,2,.5],[7,2.5,1.1,.45]],
  S:{chu:{node:[1,0],blk:[0,0],name:'伏木中学校',marks:{地震:1,津波:1,がけ:1},el:16,km:1.3,how:'グラウンドや体育館へ',type:'school'},
     kofu:{node:[7,0],blk:[6,0],name:'古府小学校',marks:{地震:1,津波:1,がけ:1},el:20,km:1.8,how:'グラウンドや体育館へ',type:'school'},
     sports:{node:[5,4],blk:[4,3],name:'万葉スポーツセンター',marks:{地震:0,津波:0,がけ:1},el:2,km:.5,how:'地震・津波のときは使えない',type:'hall'}},
  v:{id:'slide',name:'地震とがけ崩れ',need:'がけ',ok:['chu','kofu'],goal:'chu',zone:'slide',limit:'余震が続いている',
   news:'伏木地区で、がけ崩れが起きています。がけの近くの人は、がけからはなれてください。富山県には津波警報も出ています。',
   danger:[{e:'4,2-5,2',k:'slide',t:'がけがくずれて、がけぞいの道がうまっている'},{e:'2,1-2,2',k:'collapse',t:'ブロック塀がたおれて、道をふさいでいる'},{e:'3,0-3,1',k:'wire',t:'電柱がたおれ、電線が切れている'},{e:'4,2-4,3',k:'slide',t:'がけの下の道に、土砂がくずれてきた'},{n:'5,4',k:'closed',t:'万葉スポーツセンターは、地震・津波のときは使えない'}],
   wrong:{sports:'がけを下りて低い所へ行ってしまった。そこは津波の避難対象地域で、万葉スポーツセンターは地震・津波のときは使えない。'}},
  time:{house:120,town:90}}
];
// ===== いま選んでいるマップ =====
let MAP=MAPS[0],TC=8,TR=6,HOME=[5,4],NO_ROAD=[],SHELTER={},VARIANTS=[],NOR=new Set();
const nk=(c,r)=>c+','+r;
const ek=(a,b)=>{const [p,q]=[a,b].sort((m,n)=>m[1]===n[1]?m[0]-n[0]:m[1]-n[1]);return nk(...p)+'-'+nk(...q)};
function applyMap(id){MAP=MAPS.find(m=>m.id===id)||MAPS[0];HOME=MAP.home.slice();NO_ROAD=MAP.noRoad;SHELTER=MAP.S;VARIANTS=[MAP.v];
  NOR=new Set(NO_ROAD.map(s=>{const [a,b]=s.split('-').map(t=>t.split(',').map(Number));return ek(a,b)}));return MAP}
applyMap('kokubu');
const hasRoad=(a,b)=>{const d=Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);return d===1&&b[0]>=0&&b[1]>=0&&b[0]<TC&&b[1]<TR&&!NOR.has(ek(a,b))};
const neigh=n=>[[1,0],[-1,0],[0,1],[0,-1]].map(d=>[n[0]+d[0],n[1]+d[1]]).filter(m=>hasRoad(n,m));
function dangerOn(v,a,b){const k=ek(a,b);for(const d of v.danger){if(d.e){const [p,q]=d.e.split('-').map(t=>t.split(',').map(Number));if(ek(p,q)===k)return d}else if(d.k!=='closed'&&(d.n===nk(...a)||d.n===nk(...b)))return d}return null}
function shortest(v,from,to,safe=true){const seen={[nk(...from)]:null},q=[from];
  while(q.length){const n=q.shift();if(n[0]===to[0]&&n[1]===to[1]){const p=[n];let k=seen[nk(...n)];while(k){p.unshift(k);k=seen[nk(...k)]}return p}
    for(const m of neigh(n))if(!(nk(...m) in seen)&&!(safe&&dangerOn(v,n,m))){seen[nk(...m)]=n;q.push(m)}}return null}
// 行ってよい避難場所のうち、いちばん近い安全な道
function bestRoute(v){let b=null;for(const k of v.ok){const p=shortest(v,HOME,SHELTER[k].node);if(p&&(!b||p.length<b.length))b=p}return b}
const okGoal=(v,k)=>v.ok.includes(k);
// 町の高さ : cliff 行と次の行の間ががけ (上が台地)
const TS=20,NX=c=>c*TS+8,NZ=r=>r*TS+8,smooth=t=>t*t*(3-2*t);
const cliffZ=()=>NZ(MAP.cliff)+TS*.5;
const townH=(x,z)=>MAP.H*smooth(Math.min(1,Math.max(0,(cliffZ()+6-z)/12)));
const isHigh=r=>r<=MAP.cliff;

// ===== マップ選択画面 =====
G.mapSelect=()=>{const p=$('panel');p.className='on';const cur=store.get().map||'kokubu';
  p.innerHTML=`<section class="card wide msel" role="dialog" aria-modal="true"><p class="kick">マップをえらぶ</p><h2>富山県高岡市 伏木（ふしき）地区</h2><p class="tx">3つの場所は、地形も、危険も、にげる先もちがいます。地図は本物のハザードマップをもとにした「模式図」です（上が台地、下が海・港）。</p><div class="mlist">${MAPS.map((m,i)=>`<button data-id="${m.id}" class="${m.id===cur?'cur':''}"><canvas width="320" height="254" aria-hidden="true"></canvas><b>${i+1}. ${esc(m.name)}</b><small>${esc(m.sub)}</small><span class="ft">${esc(m.feat)}</span><ul>${m.risk.map(r=>`<li>${esc(r)}</li>`).join('')}</ul></button>`).join('')}</div><p class="srcs">もとにした資料：<a href="${SRC.tsunami[1]}" target="_blank" rel="noopener">${SRC.tsunami[0]}</a>／<a href="${SRC.slide[1]}" target="_blank" rel="noopener">${SRC.slide[0]}</a>／<a href="${SRC.elev[1]}" target="_blank" rel="noopener">${SRC.elev[0]}</a>。通れない道などは、このゲームの想定です。</p><div class="opts"><button type="button" id="mbk"><span>もどる</span></button></div></section>`;
  p.querySelectorAll('.mlist canvas').forEach((c,i)=>{applyMap(MAPS[i].id);MapS.thumb(c)});applyMap(cur);
  return new Promise(res=>{p.querySelectorAll('.mlist button').forEach(b=>b.onclick=()=>{Snd.start();Snd.p('ui');store.set({map:b.dataset.id});applyMap(b.dataset.id);res(b.dataset.id)});$('mbk').onclick=()=>{Snd.p('ui');res(null)};setTimeout(()=>p.querySelector('.mlist .cur,.mlist button')?.focus({preventScroll:true}),60)})};
if(typeof module!=='undefined')module.exports={MAPS,applyMap,bestRoute,shortest,dangerOn};

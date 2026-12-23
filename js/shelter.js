// 第3章 : 避難所の夜 (1日だけ)
'use strict';
const SW=36,SD=24,BED=[8.9,10.2];
const LOOKS={kid:{scale:.7,shirt:'#f2a5ba',hair:'#3a2a22',style:'bob'},kids:{scale:.74,shirt:'#e8574a',hair:'#1d1512'},man:{shirt:'#8a8f5c',hair:'#3a2a22'},woman:{shirt:'#d98f6a',hair:'#5a3524',style:'bob'},nurse:{shirt:'#ffce1f',pants:'#33506b',hair:'#2a1d15'}};
function buildShelter(st){
  const w=new World(SW,SD),g=new Geo(),glow=new Geo();w.cam='hall';w.scene.background=new THREE.Color('#1a2734');
  const side={n:[new Geo(),new Geo()],w:[new Geo(),new Geo()],s:[new Geo(),new Geo()],e:[new Geo(),new Geo()]},N=side.n[0],W=side.w[0],S=side.s[0],E=side.e[0],H=7;
  let r=0;for(let z=0;z<SD-.01;z+=1,r++){let x=-(r%3)*1.7;while(x<SW){const A=Math.max(0,x),B=Math.min(SW,x+5.1);if(B>A)g.box((A+B)/2,-.1,z+.5,B-A-.02,.1,.98,['#d8a864','#d2a15c','#dcae6c'][(r+Math.round(x+20))%3]);x+=5.1}}g.box(SW/2,-.5,SD/2,SW+.5,.38,SD+.5,'#8f8478');
  // コートのライン
  const ln=(x,z,a,b,c='#fff')=>g.box(x,-.004,z,a,.014,b,c);ln(18,3.9,32,.1);ln(18,22.6,32,.1);ln(2,13.2,.1,18.7);ln(34,13.2,.1,18.7);ln(18,13.2,.1,18.7);for(let i=0;i<40;i++){const a=i/40*6.283;g.add('box',18+Math.cos(a)*2.4,0,13.2+Math.sin(a)*2.4,.4,.015,.1,'#d9534a',-a+1.57)}
  // 壁と、高い窓
  const WC='#efe6d2',WD='#b98754';N.box(18,0,-.1,SW,H,.2,WC).box(18,0,.02,SW,1.4,.05,WD);W.box(-.1,0,12,.2,H,SD,WC).box(.02,0,12,.05,1.4,SD,WD);S.box(18,0,SD+.1,SW,H,.2,WC).box(18,0,SD-.02,SW,1.4,.05,WD);E.box(SW+.1,0,9.2,.2,H,18.4,WC).box(SW+.1,0,23.2,.2,H,1.6,WC).box(SW+.1,2.6,20.4,.2,H-2.6,4,WC).box(SW-.02,0,9.2,.05,1.4,18.4,WD);
  for(let i=0;i<6;i++){for(const[k,x]of[['w',.03],['e',SW-.03]]){side[k][1].box(x,4,2.6+i*3.8,.04,1.7,2.6,'#7d95c9');side[k][0].box(x,3.9,2.6+i*3.8,.08,.1,2.8,'#fff').box(x,5.7,2.6+i*3.8,.08,.1,2.8,'#fff').box(x,3.9,2.6+i*3.8,.08,1.8,.08,'#fff')}W.box(.25,3.5,2.6+i*3.8,.5,.1,3.7,'#c98d55');E.box(SW-.25,3.5,2.6+i*3.8,.5,.1,3.7,'#c98d55')}
  // バスケットゴール
  for(const[q,x,s]of[[W,.5,1],[E,SW-.5,-1]])q.box(x,3.1,13.2,.08,1.2,1.9,'#fff').box(x+s*.05,3.35,13.2,.02,.5,.65,'#e8574a').box(x+s*.35,3.25,13.2,.6,.05,.6,'#f28a2e').box(x+s*.35,2.85,13.2,.46,.4,.46,'#eee');
  // ステージと幕・校章
  g.box(18,0,1.6,15,1,3.2,'#a8713f').box(18,1,1.6,15.1,.07,3.26,'#c98d55');for(let i=0;i<3;i++)g.box(9.7-i*.35,0,2.2,.35,1-.33*(i+.2),1.2,'#8f5e33');N.box(18,1,.1,14,4.4,.06,'#7d3743');for(let i=0;i<28;i++)N.box(11.2+i*.5,1,.18,.26,4.3,.08,i%2?'#9c4a56':'#8a3f4a');N.box(18,5.3,.2,14.6,.5,.12,'#d9b25c').cyl(18,5.95,.05,.5,.1,'#d9b25c');w.solid(18,1.6,15.4,3.3);w.solid(9.5,2.2,1.2,1.3);g.soft(23.4,1.05,1,2.2,.95,1,'#1d2328').box(23.4,1.05,1.7,1,.5,.4,'#30383e');
  // トイレ・倉庫・掲示板
  N.box(33,0,.04,1.8,2.4,.1,'#7fa8c4').box(33,2.6,.06,1.1,.45,.06,'#3f7fc4').box(28.4,0,.04,2.6,2.6,.1,'#8b9199').box(28.4,0,.1,.06,2.6,.03,'#5d666c');for(const x of[24.9,26.3])g.box(x,.0,1.1,.06,2.2,.4,'#9aa3a8');g.box(25.6,.95,1.1,1.6,1.2,.08,'#fff').box(25.3,1.65,1.15,.7,.3,.02,'#f2c14e').box(25.95,1.3,1.15,.6,.5,.02,'#bfe0ee').box(25.2,1.1,1.15,.5,.35,.02,'#f5b7a6');w.solid(25.6,1.1,1.8,.5);for(let i=0;i<4;i++)g.soft(30.6,.0+i*.22,.8,1.8,.24,1,i%2?'#3f7fc4':'#4f8fd6');w.solid(30.6,.8,1.9,1.1);
  // 受付
  g.box(30.4,.72,19.4,3.6,.06,.9,'#e8e2d2');for(const a of[-1.7,1.7])g.box(30.4+a,0,19.4,.06,.72,.8,'#9aa3a8');g.box(30.4,.14,18.98,3.5,.56,.03,'#1f8a5f').box(29.4,.78,19.4,.5,.04,.35,'#fff').soft(31.4,.78,19.4,.4,.3,.3,'#c99a66');w.solid(30.4,19.4,3.7,1);
  // 炊き出し
  g.box(6.8,.72,21.7,4.4,.06,.9,'#d9cdb8');for(const a of[-2.1,2.1])g.box(6.8+a,0,21.7,.06,.72,.8,'#9aa3a8');g.cyl(5.6,.78,21.7,.34,.42,'#8b9199').cyl(7,.78,21.7,.28,.34,'#c4ccd2').box(8.2,.78,21.7,.7,.14,.5,'#33414c');glow.cyl(8.2,.93,21.7,.14,.03,'#ff9a4a');for(let i=0;i<6;i++)g.cyl(4.95+(i%3)*.16,.78,21.4+(i>2)*.2,.07,.16,'#fff');w.solid(6.8,21.7,4.5,1);
  // 段ボールの間仕切りと寝床 : 左右に3列ずつ
  const C=['#7fb8d8','#e8a08a','#a8c98f','#f2c97e','#c9a8d6','#8fc9c0'];let n=0;const booth=(x,z)=>{const c=C[n++%6];g.box(x,0,z-1.25,2.9,.95,.07,'#c99a66').box(x-1.45,0,z-.1,.07,.95,2.3,'#d3a876');w.solid(x,z-1.25,2.9,.14);w.solid(x-1.45,z-.1,.14,2.3);g.box(x+.1,0,z-.1,2.5,.06,2,'#8fb0c0').soft(x-.45,.05,z-.15,1,.18,1.75,c).soft(x-.45,.2,z-.8,.65,.14,.34,'#fff').soft(x+.85,.06,z-.75,.42,.4,.34,'#7d6a8f');if(n%2)g.box(x+.9,.06,z+.3,.5,.35,.4,'#c99a66')};
  for(const x of[5.2,8.9,12.6])for(const z of[7.6,...(x===8.9?[]:[12.6])])booth(x,z);for(const x of[23.6,27.3])for(const z of[7.8,12.8])booth(x,z);for(const x of[19.4,23.1])booth(x,21);
  // ストーブ (明かりにもなる)
  for(const[x,z]of[[16.6,8.6],[19.8,18.6]]){g.cyl(x,0,z,.4,.85,'#5d666c').cyl(x,.85,z,.45,.05,'#30383e');glow.cyl(x,.28,z,.415,.34,'#ff9a4a');w.solid(x,z,.9,.9)}w.stove=[];for(const[x,z]of[[16.6,8.6],[19.8,18.6]]){const l=new THREE.PointLight('#ff9a55',1.1,10,1.5);l.position.set(x,1.3,z);w.scene.add(l);w.stove.push(l)}
  // ランタン
  w.lan=[];for(const[x,z]of[[9,16.4],[27.2,16.2],[33,6.4]]){g.cyl(x,0,z,.05,1.5,'#5d666c').cyl(x,1.86,z,.16,.05,'#30383e');glow.cyl(x,1.5,z,.13,.36,'#ffe9a8');const l=new THREE.PointLight('#ffdf9a',.8,9,1.6);l.position.set(x,1.8,z);w.scene.add(l);w.lan.push(l)}
  // 支援物資と水
  for(const[x,z,h]of[[33.4,12.4,.6],[34.2,12.3,1.1],[33.8,13.1,.5],[34.6,13.2,.85],[33.2,14,.5]]){g.box(x,0,z,.7,h,.6,'#c99a66').box(x,h*.45,z+.31,.7,.09,.01,'#f1e3c6')}w.solid(33.9,13,2.3,1.9);for(let i=0;i<5;i++)g.soft(34.7,0,9.8+i*.45,.36,.55,.36,'#6fb8e0').cyl(34.7,.55,9.8+i*.45,.07,.08,'#fff');w.solid(34.7,10.7,.5,2.4);
  for(const[x,z,a]of[[15.4,8,.7],[17.8,8,-.7],[18.4,9.6,-2.3],[18.6,19.6,2.4],[21,19.4,-2.3]]){g.box(x,.44,z,.45,.05,.45,'#5f7f95',a);const c=Math.cos(a),s=Math.sin(a);g.box(x-s*.2,.49,z-c*.2,.45,.45,.05,'#5f7f95',a);for(const[p,q]of[[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]])g.box(x+p,0,z+q,.035,.44,.035,'#9aa3a8')}
  g.box(SW-.5,0,20.4,1,.05,3.6,'#7a9c6b');E.box(SW+1.2,0,20.4,2,2.6,.1,'#30383e');
  // 天井のはり
  for(let i=0;i<5;i++)N.box(3.6+i*7.2,6.7,.4,.3,.3,.8,'#9aa3a8');
  const gg=new Geo();for(let i=0;i<22;i++)gg.add('box',.6+Math.random()*1.3,.03,8+Math.random()*1.6,.08+Math.random()*.2,.02,.08+Math.random()*.2,i%2?'#cfeaf5':'#9fd0e4',Math.random()*6);w.glassMesh=gg.mesh();w.glassMesh.visible=false;w.scene.add(w.glassMesh);
  w.scene.add(g.mesh(),glow.mesh({glow:true}));const SM={},GM=[];for(const k in side){const a=side[k][0].mesh(),_=w.scene.add(a);SM[k]=[a];try{const b=side[k][1].mesh({glow:true});w.scene.add(b);SM[k].push(b);GM.push(b)}catch(e){}}
  w.dawn=c=>GM.forEach(m=>m.material.color.set(c));w.see=c=>{const V=(k,v)=>SM[k].forEach(m=>m.visible=v);V('n',c.z>.1);V('w',c.x>.1);V('s',c.z<SD-.1);V('e',c.x<SW-.1)};return w;
}
const Shelter={
  start(){const st=G.st,w=this.w=G.world=buildShelter(st);st.res=[];st.body=clamp(40+st.hearts*15,0,100);st.mind=65;this.clock=18*60;this.done=false;
    const p=new Actor({shirt:'#1fb8a4',pants:'#33506b',hair:'#3a2a22',dir:-Math.PI/2}).set(33.4,20.4);p.dir=-Math.PI/2;w.addActor(p);Hero.enter(w,p);Hero.slow=1;Hero.base=5.6;G.camT=G.cine=null;R.pd=0;
    const T=tonight(st);this.mine=T.mine;st.total=T.ev.length;
    const A=(x,z,o,pose='floor',dir=0)=>{const a=new Actor({...o,dir}).set(x,z);a.dir=dir;a.g.rotation.y=dir;a.pose=pose;w.addActor(a);return a};
    // 避難している人たち (話しかけるのは自由)
    const P=[[30.4,20.3,LOOKS.nurse,'stand',Math.PI,'受付の人',['受付です。名前と人数を書いてくださいね','みんなで役わりを分けると、うまくいきますよ']],[5.4,7.6,{shirt:'#a56fae',hair:'#dfe3e6',style:'bun'},'floor',.6,'避難した人',['わたしは、いつも枕元にホイッスルを置いてたのよ','トイレをがまんしちゃ、だめよ']],[24,7.8,{shirt:'#5f8a5a',hair:'#1d1512'},'floor',-.4,'避難した人',['車の中で寝る人は、足を動かしたほうがいいよ','寒いときは、床に段ボールをしくとちがうんだ']],[27.7,12.8,{shirt:'#d98f6a',hair:'#5a3524',style:'bob'},'floor',.3,'避難した人',['家具を固定しておけばよかったわ…','家族で集まる場所、決めていてよかった']],[23.4,21,{shirt:'#6f8fb0',hair:'#8a8a8a',style:'bald'},'floor',2.4,'避難した人',['若いもんが声をかけてくれて、助かったよ']],[7,20.7,{shirt:'#c9a15f',hair:'#e9edf0',style:'bun'},'stand',Math.PI,'炊き出しの人',['あたたかい物を食べると、ほっとするわよね']],[15.6,9,{shirt:'#7a6ab8',hair:'#2a1d15'},'floor',1.4],[17.6,9.2,{shirt:'#4f8f8a',hair:'#5a3524',style:'bob'},'floor',-1.2],[13,7.7,{shirt:'#e0b060',hair:'#1d1512'},'floor',.2],[27.6,7.9,{shirt:'#b06a6a',hair:'#dfe3e6',style:'bun'},'floor',-.5],[19.8,21.1,{shirt:'#5a7fb0',hair:'#3a2a22'},'floor',2.8],[12.8,12.8,{shirt:'#9aa86a',hair:'#2a1d15',style:'bob'},'floor',.5],[21,18.6,{shirt:'#c97a9a',hair:'#3a2a22',style:'bob'},'floor',-1.4]];
    for(const[x,z,o,pose,dir,n,L]of P){const a=A(x,z,o,pose,dir);if(n==='受付の人')a.hat.visible=true;if(L){let i=0;w.add({x,z,y:1.2,r:1.7,far:2.4,pri:-.6,label:n,verb:'話す',kind:'fam',act:()=>{bubble(a,L[i++%L.length]);Snd.p('talk')}})}}
    this.fam=Town.mkFam(st);const at={partner:[8,8.2,.5],child:[10,9,-.6],elder:[9.4,7.6,.2],baby:[8.5,8.6,0],dog:[7.4,9.6,1]};this.fam.forEach(f=>{const[x,z,d]=at[f.id];f.a.set(x,z);f.a.dir=d;f.a.g.rotation.y=d;if(f.a.hat){f.a.hat.visible=false;f.a.pose=f.id==='child'?'stand':'floor'}w.addActor(f.a)});
    // できごと
    this.marks=T.ev.map(e=>{const[x,z]=e.p,m=markSprite('！',this.mine.has(e.id)?'#0f8f7f':'#ff5436');m.scale.set(.46,.46,1);m.position.set(x,2.05,z);w.scene.add(m);const who=[];if(e.who!=='none'&&!(e.id==='pet'&&st.fam.dog)){const dx=x>18?.75:-.75;if(e.who==='dog'){const d=new Dog();d.set(x+dx,z);w.addActor(d);who.push(d)}else{who.push(A(x+dx,z+.1,LOOKS[e.who],e.who==='kid'?'floor':'stand',-Math.sign(dx)*1.4));if(e.who==='nurse')who[0].hat.visible=true;if(e.who==='kids')who.push(A(x+dx*.6,z+.9,{...LOOKS.kid,shirt:'#7fb8d8'},'stand',-Math.sign(dx)*2.2))}}
      const o=w.add({x,z,y:1.4,r:1.9,far:4.6,label:e.t,verb:'話を聞く',kind:'event',tone:this.mine.has(e.id)?' mine':'',act:()=>this.event(e,o,m,who)});if(e.id==='clean')w.glassMesh.visible=true;return{e,o,m,who}});
    // いつでも休める
    this.bed=w.add({x:BED[0],z:BED[1],y:1.1,r:1.5,far:5,pri:-.5,label:'自分たちの寝床',verb:'今日は休む',kind:'fam',act:()=>this.rest()});
    w.hemi.intensity=.34;w.hemi.color.set('#aebfe0');w.sun.intensity=.16;w.sun.color.set('#9db8ff');w.dawn('#33436a');w.lamp.intensity=.85;w.lamp.distance=8;Snd.bgm('night');
    G.phase='shelter';G.canDrop=false;R.view=0;R.look3(p,w,0,true);UI.hud(false);UI.timer(null);$('mini').hidden=true;this.open()},
  async open(){$('fade').innerHTML='<div class="dayt"><b>避難所の夜</b><span>停電と断水。長い一晩が始まる。</span></div>';await wait(1500);$('fade').innerHTML='';UI.hud(true);UI.tasks([]);UI.bag();UI.help('walk');$('stat').hidden=false;$('hearts').hidden=true;this.stat();this.goal();G.play=true;
    G.tick=()=>{const t=performance.now()/1000;for(const m of this.marks)if(m.m.visible)m.m.position.y=2.05+Math.sin(t*3+m.o.x)*.06};
    UI.say(G.st.bag.length?'みどりの「！」は、持ってきた物が活やくする所なのだ！ つかれたら、いつでも寝床で休めるのだ。':'リュックは空っぽ…。それでも「！」の所で、できることを探すのだ！','talk',6500)},
  time(){const m=this.clock;return`${m/60|0}:${String(m%60).padStart(2,'0')}`},
  stat(){const st=G.st;$('stat').innerHTML=`<p class="ck">今 <b>${this.time()}</b></p><p><span>からだ</span><i><u style="width:${st.body}%;background:${st.body<35?'#ff5436':'#1fb8a4'}"></u></i></p><p><span>こころ</span><i><u style="width:${st.mind}%;background:${st.mind<35?'#ff5436':'#ffce1f'}"></u></i></p>`},
  goal(){const a=this.marks.filter(m=>m.o.on),n=a.filter(m=>this.mine.has(m.e.id)).length;UI.goal(a.length?`持ってきた物の出番：あと${n}\nそのほか：あと${a.length-n}（全部やらなくてもOK）`:'')},
  // 持ち物が活やくする場面を、正面から見せる
  async shine(used,who,lv){const a=Hero.a,w=this.w,s=used.map((i,k)=>{const m=itemSprite(i,.1);w.scene.add(m);return m}),d=a.dir,fx=Math.sin(d),fz=Math.cos(d);let t=0;UI.hud(false);this.marks.forEach(q=>q.vis=q.m.visible&&!(q.m.visible=false));a.pose='cheer';if(lv===2)who.forEach(q=>{if(q.o)q.pose='cheer'});Snd.p(lv===2?'great':'ok');if(lv===2)UI.big('大かつやく！','ok');
    // 壁の外に出ない向きをさがす
    let best=null;for(const q of[0,.7,-.7,1.4,-1.4,2.2,-2.2]){const x=a.pos.x+Math.sin(d+q)*3.6,z=a.pos.z+Math.cos(d+q)*3.6;if(x>.5&&x<SW-.5&&z>.5&&z<SD-.5){best=[x,z];break}}best=best||[a.pos.x-fx*3.6,a.pos.z-fz*3.6];
    await new Promise(res=>{G.cine=dt=>{t+=dt;const k=Math.min(1,t*3.2),b=1+Math.max(0,.25-Math.abs(t-.35))*1.2;s.forEach((m,i)=>{const z=.85*k*b;m.scale.set(z,z,1);m.position.set(a.pos.x+(i-(s.length-1)/2)*.95,2.35+Math.sin(t*4+i)*.05,a.pos.z)});if(lv===2&&Math.random()<.5)w.dust.burst(a.pos.x+rand(-1,1),2.6,a.pos.z+rand(-1,1),1,.5);{const l=Math.hypot(best[0]-a.pos.x,best[1]-a.pos.z);R.fwd={x:(a.pos.x-best[0])/l*1.6,z:(a.pos.z-best[1])/l*1.6}}R.shot([best[0],1.95-t*.12,best[1]],[a.pos.x,1.5,a.pos.z],50);if(t>1.55){G.cine=null;s.forEach(m=>w.scene.remove(m));a.pose='stand';this.marks.forEach(q=>q.m.visible=q.vis);$('big').className='';res()}}});UI.hud(true);UI.help('walk');$('hearts').hidden=true},
  async event(e,o,m,who){const st=G.st;Hero.stop();G.play=false;UI.hush();
    const ask=(q,hint)=>new Promise(res=>{const bag=st.bag;const h=`<div class="pick" role="group" aria-label="リュックの中身">${bag.map(id=>`<button data-id="${id}" aria-pressed="false">${iconSvg(id,50)}<small>${ITEMS[id].n}</small></button>`).join('')||'<p>リュックは空っぽだ…</p>'}</div>`;const sel=new Set();UI.card({kick:e.t,title:q,html:h+(hint?`<p class="hint">${mamoSvg('talk')}<span>${hint}</span></p>`:''),wide:1,noFocus:1,opts:[{t:'これを使う',v:'use',cls:'go use'},{t:'何も使わない',v:'no'},...(hint?[]:[{t:'あとで',v:'later'}])],on:p=>{const u=p.querySelector('.use');u.disabled=true;p.querySelectorAll('.pick button').forEach(b=>b.onclick=ev=>{ev.stopPropagation();const id=b.dataset.id;if(sel.has(id))sel.delete(id);else{if(sel.size>=2){const f=[...sel][0];sel.delete(f);p.querySelector(`.pick [data-id="${f}"]`).setAttribute('aria-pressed',false)}sel.add(id)}b.setAttribute('aria-pressed',sel.has(id));u.disabled=!sel.size;Snd.p('ui')})}}).then(v=>res(v==='use'?sel:v==='later'?null:new Set()))});
    let sel=await ask(e.q);if(!sel){G.play=true;return}let r=sel.size?e.f(sel):null;
    if(r&&r[0]==='hint'){Snd.p('bad');const keep=sel;sel=await ask(r[1],'2つ、いっしょに選べるのだ！');r=sel.size?e.f(sel):null;if(r&&r[0]==='hint')r=[1,'けっきょく動かなかった。近くの人が電池を分けてくれて、なんとかなった。',0,4];if(!r)sel=sel.size?sel:keep}
    let used=[...sel];if(r&&used.length>1){const one=used.find(i=>{const q=e.f(new Set([i]));return q&&q[0]===r[0]&&q[1]===r[1]});if(one)used=[one]}let lv,txt,b,mi;if(!r){lv=0;txt=(used.length?`${used.map(i=>ITEMS[i].n).join('と')}は、ここでは役に立たなかった。<br>`:'')+e.no;b=e.b;mi=e.m}else[lv,txt,b,mi]=r;const star=lv===2&&used.some(i=>ITEMS[i].k==='ng');
    if(lv)await this.shine(used,who,lv);else Snd.p('bad');
    st.body=clamp(st.body+b,0,100);st.mind=clamp(st.mind+mi,0,100);this.clock+=30;this.stat();st.res.push({id:e.id,t:e.t,lv,used,want:e.want});
    const miss=e.want.filter(i=>!st.bag.includes(i)),D=(n,v)=>v?`<span class="${v>0?'up':'dn'}">${n} ${v>0?'+':'−'}${Math.abs(v)}</span>`:'';
    await UI.card({cls:'lv'+lv,kick:star?'まさかの大活やく！':['うまくいかなかった','なんとかなった','大成功！'][lv],title:e.t,text:txt,html:`<p class="df">${D('からだ',b)}${D('こころ',mi)}</p>${lv<2&&miss.length&&!e.star?`<div class="wish"><b>これがあったら、楽だった</b>${miss.map(i=>`<span>${iconSvg(i,54)}<small>${ITEMS[i].n}</small></span>`).join('')}</div>`:''}<p class="hint">${mamoSvg(lv===2?'happy':lv?'talk':'worry')}<span>${e.tip}</span></p>`,opts:[{t:'つぎへ',v:1,cls:'go'}]});
    o.on=false;m.visible=false;if(e.id==='clean'&&lv)this.w.glassMesh.visible=false;if(e.id==='dark'&&lv===2){this.w.lamp.distance=13;this.w.lamp.intensity=1.4}if(lv===2)who.forEach(q=>{if(q.o)q.pose=q.o.scale<.8?'cheer':'wave'});else who.forEach(q=>{if(q.o&&q.pose==='cheer')q.pose='stand'});
    this.goal();if(!this.marks.some(q=>q.o.on)){await wait(300);await UI.card({kick:this.time(),title:'みんなの困りごとが、かたづいた',text:'そろそろ休もう。',opts:[{t:'寝床で休む',v:1,cls:'go'}]});this.finish()}else G.play=true},
  async rest(){const n=this.marks.filter(m=>m.o.on).length;Hero.stop();const v=await UI.card({kick:this.time(),title:'今日は、もう休む？',text:n?`困っている人は、あと${n}か所。全部まわらなくても、だいじょうぶ。`:'',opts:[{t:'休む',v:1,cls:'go'},{t:'もう少し見て回る',v:0}]});if(v)this.finish();else G.play=true},
  async finish(){if(this.done)return;this.done=true;G.play=false;G.phase='ending';UI.help(null);G.tick=null;$('fade').className='on';await wait(430);await Ending.play()}
};

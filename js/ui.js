// 画面の部品・主人公の操作・毎フレームの処理
'use strict';
const $=i=>document.getElementById(i), esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'), wait=ms=>new Promise(r=>setTimeout(r,ms));
const store={get(){try{return JSON.parse(localStorage.getItem('saihaza1'))||{}}catch(e){return{}}},set(o){try{localStorage.setItem('saihaza1',JSON.stringify({...this.get(),...o}))}catch(e){}}};

const UI={
  help(k){this.hk=k;const h=$('help'),pd=Keys.last==='pad',t=!pd&&matchMedia('(pointer:coarse)').matches,K=(a,b)=>`<p><b>${esc(a)}</b>${b}</p>`,N=a=>Keys.k1(a);h.hidden=!k;if(!k)return;h.innerHTML=k==='map'?K('ドラッグ','道をなぞる')+K('マークをおす','説明を見る'):t?K('左の丸を動かす','歩く')+K('画面をスワイプ','まわりを見る')+(k==='guard'?K('黄色いボタン','身を守る（しゃがむ）'):K('黄色いボタン','調べる・拾う'))+K('しゃがむボタン','しゃがむ・立つ'):K(pd?'Lスティック':['u','l','d','r'].map(N).join(' '),'歩く')+K(pd?'Rスティック':'マウス・'+['vu','vd','vl','vr'].map(N).join(''),'まわりを見る')+(k==='guard'?K(N('down'),'身を守る（しゃがむ）'):K(pd?N('act'):Keys.all('act'),k==='walk'?'話す・調べる':'調べる・拾う')+K(N('down'),'しゃがむ'))+K(N('up'),'立つ')+K(N('view'),'視野の広さ')+K(N('list'),'備えリスト')+(k==='pack'?(pd?K(N('bag'),'リュックから出す'):K('荷物をクリック','外に出す')+K(N('bag'),'リュックから出す')):'')},
  sayT:0,sayQ:[],
  // まもるんのコメント。urgent=すぐ出す
  say(t,mood='talk',ms,urgent=true){ms=ms||Math.max(2800,t.length*105);if(!urgent&&this.sayT>performance.now()){this.sayQ.push([t,mood,ms]);return}this.sayQ.length=0;this._say(t,mood,ms)},
  _say(t,mood,ms){$('mamo').innerHTML=`<div class="mf">${mamoSvg(mood)}</div><p><b>まもるん</b>${esc(t)}</p>`;$('mamo').className='on '+mood;this.sayT=performance.now()+ms;Snd.p('talk')},
  hush(){$('mamo').className='';this.sayT=0;this.sayQ.length=0},
  tick(){if(this.sayT&&performance.now()>this.sayT){if(this.sayQ.length){this._say(...this.sayQ.shift())}else{$('mamo').className='';this.sayT=0}}},
  big(t,cls=''){const e=$('big');e.textContent=t;e.className='';void e.offsetWidth;e.className='go '+cls},
  toast(t,cls=''){const e=document.createElement('div');e.textContent=t;e.className=cls;$('toast').append(e);setTimeout(()=>e.remove(),2100);while($('toast').children.length>3)$('toast').firstChild.remove()},
  hearts(){const h=G.st.hearts;$('hearts').hidden=false;$('hearts').innerHTML=[0,1,2].map(i=>`<svg viewBox="0 0 32 30" class="${i<h?'':'off'}" aria-hidden="true"><path d="M16 28C2 18 1 10 4 6s9-4 12 1c3-5 9-5 12-1s2 12-12 22z"/></svg>`).join('');$('hearts').setAttribute('aria-label',`体力 ${h}`)},
  goal(t){$('goal').textContent=t;$('goal').hidden=!t},
  tasks(L){$('tasks').innerHTML=L.map(o=>`<li class="${o.done?'done':''} ${o.now?'now':''}">${esc(o.t)}</li>`).join('');$('tasks').hidden=!L.length},
  timer(s,label='のこり時間'){const e=$('timer');if(s==null){e.hidden=true;this.ls=null;return}e.hidden=false;const n=Math.max(0,Math.ceil(s));if(n!==this.ls){this.ls=n;$('tn').textContent=`${n/60|0}:${String(n%60).padStart(2,'0')}`;$('tl').textContent=label;e.className=n<=10?'hot':n<=25?'mid':'';if(n<=10&&n>0)Snd.p('tick')}},
  bag(show=true){const b=$('bag');b.hidden=!show;if(!show)return;const st=G.st;b.innerHTML=`<b>リュック<small>${st.bag.length}/${CAP}</small></b><div class="bs">${Array.from({length:CAP},(_,i)=>{const id=st.bag[i];return id?`<button data-i="${i}" title="${ITEMS[id].n}を出す" aria-label="${ITEMS[id].n}をリュックから出す">${iconSvg(id,40)}</button>`:'<i></i>'}).join('')}</div>`},
  act(o){const e=$('act');if(!o){e.hidden=true;this.lastAct=null;return}if(this.lastAct===o&&!e.hidden)return;this.lastAct=o;e.hidden=false;e.innerHTML=`${o.key===''?'':`<kbd>${esc(o.key||Keys.k1('act'))}</kbd>`}<span><small>${esc(o.verb||'しらべる')}</small>${esc(o.label)}</span>`},
  // 選択カード。{title,text,mood,opts:[{t,s,v}],time,html,wide} → 選んだ v。時間切れは 'timeout'
  card(c){return new Promise(res=>{G.play=false;const p=$('panel');p.className='on '+(c.cls||'');p.innerHTML=`<section class="card ${c.wide?'wide':''}" role="dialog" aria-modal="true">${c.time?'<i class="tb"><u></u></i>':''}${c.kick?`<p class="kick">${c.kick}</p>`:''}<h2>${c.title}</h2>${c.text?`<p class="tx">${c.text}</p>`:''}${c.html||''}<div class="opts ${c.col?'col':''}">${(c.opts||[{t:'つぎへ',v:1}]).map((o,i)=>`<button data-i="${i}" class="${o.cls||''}">${o.ic||''}<span>${o.t}${o.s?`<small>${o.s}</small>`:''}</span></button>`).join('')}</div></section>`;
    const opts=c.opts||[{v:1}];let done=false,tm;const end=v=>{if(done)return;done=true;clearTimeout(tm);p.className='';p.innerHTML='';p.onclick=null;G.play=!!c.resume;Snd.p('ui');res(v)};c.on?.(p,end);
    p.onclick=e=>{const b=e.target.closest('.opts button');if(b&&!b.disabled)end(opts[b.dataset.i].v)};if(c.time){const u=p.querySelector('.tb u');u.style.transition=`transform ${c.time}s linear`;requestAnimationFrame(()=>requestAnimationFrame(()=>u.style.transform='scaleX(0)'));tm=setTimeout(()=>end('timeout'),c.time*1000)}
    p.scrollTop=0;setTimeout(()=>{if(!c.noFocus)p.querySelector('.opts button')?.focus({preventScroll:true})},60)})},
  async fade(f,cls=''){const e=$('fade');e.className='on '+cls;await wait(420);await f?.();await wait(140);e.className=cls},
  hud(v){$('hud').hidden=!v;if(!v)this.help(null);$('labels').hidden=!v}
};
const weight=()=>G.st.bag.reduce((a,i)=>a+ITEMS[i].w,0), has=id=>G.st.bag.includes(id);
const nm=()=>G.st.name;

// ----- 主人公 -----
const Hero={a:null,w:null,path:null,pend:null,lock:0,base:4.3,stepT:0,
  enter(w,a){this.w=w;this.a=a;this.path=this.pend=null;this.lock=0;this.busy=null;this.climb=null},
  stop(){this.path=this.pend=null;if(this.a)this.a.speed=0;Input.hold=null},
  go(x,z,o){const w=this.w,a=this.a,low=a.pose==='crouch'&&w.pathLow,p=low?w.pathLow(a.pos.x,a.pos.z,x,z):w.path(a.pos.x,a.pos.z,x,z);if(p){this.path=p.slice(1);this.pend=o||null}
    else if(!low&&w.pathLow&&w.pathLow(a.pos.x,a.pos.z,x,z))UI.toast('しゃがむと、テーブルの下を通れるのだ','no')},
  range(o){return Math.hypot(o.x-this.a.pos.x,o.z-this.a.pos.z)},
  // 1人称なので、近さに加えて「見ている方向」にある物を選ぶ
  nearest(){let b=null,d=1e9;const f=R.fwd;for(const o of this.w.inter){if(!o.on||(o.when&&!o.when()))continue;const r=this.range(o);if(r>=o.r)continue;const dot=r>.5?((o.x-this.a.pos.x)*f.x+(o.z-this.a.pos.z)*f.z)/r:1,s=r-(o.pri||0)+(1-dot)*1.3;if(s<d){d=s;b=o}}return b},
  do(o){if(!o||this.busy||this.lock>0)return;this.stop();this.a.face(o.x-this.a.pos.x,o.z-this.a.pos.z);if(this.a.pose==='crouch')this.a.pose='stand';if(o.kind==='item'){takeItem(o);return}
    if(o.dur){this.busy={o,t:0};$('ring').hidden=false}else o.act(o)},
  update(dt){const a=this.a;if(!a)return;if(this.climb){const c=this.climb;c.t+=dt;c.f(c.t,dt);return}if(this.lock>0){this.lock-=dt;a.speed=0;return}
    if(this.busy){a.speed=0;const b=this.busy;b.t+=dt;$('ring').style.setProperty('--k',Math.min(1,b.t/b.o.dur));if(b.t>=b.o.dur){this.busy=null;$('ring').hidden=true;b.o.act(b.o)}return}
    if(!G.play||a.pose==='sit'||a.pose==='lie'||a.pose==='cook'){a.speed=0;return}
    // テーブルの下にもぐっている間は、しゃがんだまま (立ち上がれない)
    const under=this.w.low&&this.w.low(a.pos.x,a.pos.z);a.deep=under; // 天板に頭が当たらないよう低くなる
    if(under&&a.pose!=='crouch')a.pose='crouch';
    // しゃがんでいる間は、動くと這う (立つのは R キーか、しゃがむボタン)
    const crawl=a.pose==='crouch';
    let v=Input.vec();const sp=this.base*(1-(G.st.bag?weight():0)*.026)*(this.slow||1)*(a.pose==='crouch'?(crawl?.38:0):1);
    if(v){this.path=null;this.pend=null}
    if(v){if(a.pose==='crouch'&&!crawl){a.pose='stand'}this.w.crawling=a.pose==='crouch';const m=this.w.move(a.pos,v.x*sp*dt,v.z*sp*dt);this.w.crawling=false;a.face(v.x,v.z);a.speed=m?sp:0}
    else if(this.path&&this.path.length){const[t,z]=this.path[0],dx=t-a.pos.x,dz=z-a.pos.z,l=Math.hypot(dx,dz);if(l<.12){this.path.shift()}else{const s=Math.min(l,sp*dt);this.w.crawling=a.pose==='crouch';const ok=this.w.move(a.pos,dx/l*s,dz/l*s);this.w.crawling=false;a.face(dx,dz);a.speed=sp;if(!ok){this.stuck=(this.stuck||0)+dt;if(this.stuck>.3){this.path=null;this.stuck=0}}else this.stuck=0}
      if(this.pend&&this.range(this.pend)<Math.min(this.pend.r,1.05)){const o=this.pend;this.stop();if(o.on)this.do(o)}else if(this.path&&!this.path.length&&this.pend){const o=this.pend;this.pend=null;if(o.on&&this.range(o)<o.r)this.do(o)}if(this.path&&!this.path.length)this.path=null}
    else a.speed=0;
    if(this.w.h)a.pos.y=this.w.y(a.pos.x,a.pos.z);
    if(a.speed>.1){this.stepT-=dt;if(this.stepT<0){this.stepT=.31;Snd.p('step')}}}
};
G.action=()=>{if(!G.play)return;if(G.protect){if(Hero.a.pose!=='crouch')G.protect();return}Hero.do(Hero.nearest())};
// いつでも、しゃがむ (R キー)・立つ (F キー)。画面のボタンは切りかえ
G.crouch=mode=>{const a=Hero.a;if(!G.play||!a||Hero.busy||Hero.climb||Hero.lock>0||!['stand','crouch'].includes(a.pose))return;
  const low=a.pose==='crouch';if((mode==='down'&&low)||(mode==='up'&&!low))return;
  if(a.pose==='crouch'&&Hero.w.low&&Hero.w.low(a.pos.x,a.pos.z)){UI.toast('テーブルの下では立てないのだ。外に出てから立つのだ','no');return}
  if(G.protect){G.protect();return} // ゆれの中は「身を守る」と同じ (反応の速さも記録される)
  if(a.pose==='crouch'){a.pose='stand'}else{Hero.stop();a.pose='crouch'}};
UI.low=()=>{const e=$('crouch'),a=Hero.a,ok=G.play&&a&&!Hero.busy&&!Hero.climb&&['stand','crouch'].includes(a.pose);if(!ok){e.hidden=true;return}
  const c=a.pose==='crouch',k=c?'c':'s';e.hidden=false;if(e._k===k)return;e._k=k;e.className=c?'on':'';e.setAttribute('aria-pressed',c);e.innerHTML=`<kbd>${esc(Keys.k1(c?'up':'down'))}</kbd><span>${c?'立つ':'しゃがむ'}</span>`};
$('crouch').onclick=()=>G.crouch();$('crouch').onmousedown=e=>e.preventDefault(); // フォーカスを取らない (スペースキーで押されないように)
G.viewSwap=()=>{R.view=1-R.view;Snd.p('ui');UI.toast(R.view?'視野：広い':'視野：ふつう')};
G.tap=(x,y)=>{if(!Hero.w)return;const g=Input.ground(x,y,Hero.a.pos.y);let b=null,bd=52;for(const o of Hero.w.inter){if(!o.on||(o.when&&!o.when()))continue;const p=R.project(new V3(o.x,(o.y||1)+Hero.w.y(o.x,o.z)*(o.y?0:1),o.z)),d=Math.min(Math.hypot(p.x-x,p.y-y),Math.hypot(o.x-g.x,o.z-g.z)*60);if(d<bd){bd=d;b=o}}
  if(b){if(Hero.range(b)<(Input.touch?b.r:Math.min(b.r,1.15)))Hero.do(b);else if(!Input.touch)Hero.go(b.x,b.z,b)}else if(!Input.touch){Hero.go(g.x,g.z);tapMark(g.x,g.z)}};
let tapM;function tapMark(x,z){const w=Hero.w;if(!tapM){tapM=new THREE.Mesh(new THREE.RingGeometry(.22,.32,24),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,depthWrite:false}));tapM.rotation.x=-Math.PI/2}w.scene.add(tapM);tapM.position.set(x,w.y(x,z)+.06,z);tapM.userData.t=0}

function takeItem(o){const st=G.st,it=ITEMS[o.item];if(st.bag.length>=CAP){Snd.p('bad');UI.toast(`リュックは${CAP}個まで。どれかを出そう`,'no');if(!st.fl.full){st.fl.full=1;UI.say(`持てるのは${CAP}個だけなのだ。下のリュックの絵をおすと、いらない物を出せるのだ！`)}return}
  st.bag.push(o.item);st.seen.add(o.item);o.on=false;if(o.spr)o.spr.visible=false;if(o.mk)o.mk.visible=false;Snd.p('pick');flyItem(o);UI.toast(`${it.n} を入れた${it.w>1?'（重い）':''}`,'yes');if(st.checked?.has(o.item)&&!st.fl['fd'+o.item]){st.fl['fd'+o.item]=1;UI.say(`事前に確認しておいたから、${it.n}を見つけられたのだ！`,'happy',2600)}UI.bag();G.onTake?.(o.item)}
function dropItem(i){const st=G.st,id=st.bag[i];if(!id||!G.canDrop)return;st.bag.splice(i,1);const a=Hero.a.pos;Hero.w.addItem(id,a.x+rand(-.3,.3),a.z+rand(-.3,.3),.1);Snd.p('drop');UI.toast(`${ITEMS[id].n} を置いた`);UI.bag()}

function hurt(why,mood='worry'){const st=G.st;if(st.hearts<=0)return;st.hearts--;Snd.p('hurt');UI.hearts();$('fx').classList.add('hurt');setTimeout(()=>$('fx').classList.remove('hurt'),420);if(why)UI.say(why,mood);if(st.hearts<=0)G.over('けがをして、動けなくなってしまった。','あわてず、まわりをよく見て動くのだ。身を守ることが、いちばん先なのだ！')}

// ----- 吹き出し -----
const bubs=[];
function bubble(a,t,ms){for(const b of bubs)if(b.a===a)b.end=0;const e=document.createElement('q');e.textContent=t;$('labels').append(e);bubs.push({a,e,end:performance.now()+(ms||Math.max(2000,t.length*130))})}
function drawBubs(){const n=performance.now();for(let i=bubs.length-1;i>=0;i--){const b=bubs[i];if(n>b.end||!b.a.g.parent||b.a.g.parent!==G.world.scene){b.e.remove();bubs.splice(i,1);continue}const p=R.project(new V3(b.a.pos.x,b.a.pos.y+(b.a.o?.scale||1)*1.75+.15,b.a.pos.z));b.e.style.transform=`translate(-50%,-100%) translate(${clamp(p.x,90,innerWidth-90)|0}px,${p.y|0}px)`}}
// アイテムがリュックへ飛ぶ
function flyItem(o){const p=R.project(new V3(o.x,o.y,o.z)),e=document.createElement('div');e.className='fly';e.innerHTML=iconSvg(o.item,46);e.style.transform=`translate(${p.x-23}px,${p.y-23}px)`;document.body.append(e);const b=$('bag').getBoundingClientRect();requestAnimationFrame(()=>requestAnimationFrame(()=>{e.style.transform=`translate(${b.left+b.width/2-23}px,${b.top+20}px) scale(.6)`;e.style.opacity=.4}));setTimeout(()=>e.remove(),430)}

// ----- 調べられる物の名前を画面に出す -----
const labelEls=[];
function drawLabels(){drawBubs();const L=$('labels');let n=0;const act=G.play&&Hero.a&&!Hero.busy?Hero.nearest():null;
  if(Hero.a&&G.play)for(const o of Hero.w.inter){if(!o.on||(o.when&&!o.when()))continue;const d=Hero.range(o);const far=d>(o.far||3.4)&&o!==act;if(far&&o.kind!=='event')continue;const p=R.project(new V3(o.x,(o.y||1.1)+.42+(Hero.w.h?Hero.w.y(o.x,o.z):0),o.z));let edge=false;if(o.kind==='event'){if(!p.ok){p.x=innerWidth-p.x;p.y=innerHeight*.5}const x=clamp(p.x,26,innerWidth-26),y=clamp(p.y,150,innerHeight-170);edge=!p.ok||x!==p.x||y!==p.y;if(edge&&!p.ok&&x>26&&x<innerWidth-26)p.x=p.x>innerWidth/2?innerWidth-26:26;else p.x=x;p.y=y;if(far&&!edge)continue}else if(!p.ok||p.x<-40||p.x>innerWidth+40)continue;let e=labelEls[n];if(!e){e=document.createElement('span');labelEls.push(e);L.append(e)}e.hidden=false;const tx=edge?'！':o.label;if(e._t!==tx){e.textContent=tx;e._t=tx}e.className=(o===act?'on ':'')+(o.kind||'')+(o.tone||'')+(edge?' edge':'');e.style.transform=`translate(-50%,-100%) translate(${p.x|0}px,${p.y|0}px)`;n++}
  for(let i=n;i<labelEls.length;i++)labelEls[i].hidden=true;
  UI.low();UI.act(G.protect&&G.play?(Hero.a.pose==='crouch'?{label:'身を守っている',verb:'しゃがんで頭を',key:''}:{label:'身を守る',verb:'しゃがんで頭を',key:Keys.k1('down')}):act);
  if(Hero.busy){const p=R.project(new V3(Hero.a.pos.x,Hero.a.pos.y+1.9,Hero.a.pos.z)),r=$('ring');r.style.transform=`translate(-50%,-50%) translate(${p.x|0}px,${p.y|0}px)`}}

// ----- 毎フレーム -----
let lastT=0;
function loop(ms){const dt=Math.min(.05,(ms-lastT)/1000||.016);lastT=ms;if(!G.noLoop)requestAnimationFrame(loop);Keys.poll(dt);frame(dt)}
function frame(dt){const w=G.world;if(!w)return;if(!G.pause){Hero.update(dt);G.tick?.(dt);w.update(dt)}UI.tick();
  if(tapM&&tapM.parent){tapM.userData.t+=dt;const k=tapM.userData.t*2.2;tapM.scale.setScalar(1+k);tapM.material.opacity=Math.max(0,.8-k*.8)}
  if(G.play)Input.turn(dt);if(G.cine)G.cine(dt);else if(G.camT)R.follow(G.camT(),dt);else if(Hero.a)R.look3(Hero.a,w,dt);const l=R.look;w.light(l.x,l.z);if(Hero.a&&w.lamp)w.lamp.position.set(Hero.a.pos.x-R.fwd.x*.8,Hero.a.pos.y+1.9,Hero.a.pos.z-R.fwd.z*.8);
  drawLabels();R.r.render(w.scene,R.cam);R.perf(dt)}
// 時間切れつきのカウントダウン
const Clock={left:null,label:'',on:false,set(s,label,end){this.left=s;this.label=label;this.end=end;this.on=true;this.max=s},stop(){this.on=false;this.left=null;UI.timer(null)},tick(dt){if(!this.on||this.left==null)return;this.left-=dt;UI.timer(this.left,this.label);if(this.left<=0){this.on=false;this.end?.()}}};

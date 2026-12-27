// 3D描画・キャラクター・移動・音
'use strict';
const V3 = THREE.Vector3, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t, rand=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ----- 形をまとめて1つのメッシュにする -----
const UNIT = {
  box:new THREE.BoxGeometry(1,1,1), cyl:new THREE.CylinderGeometry(.5,.5,1,14), cyl6:new THREE.CylinderGeometry(.5,.5,1,7),
  cone:new THREE.ConeGeometry(.5,1,9), ball:new THREE.SphereGeometry(.5,14,10), ico:new THREE.IcosahedronGeometry(.5,1),
  roof:(()=>{const s=new THREE.Shape();s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(0,1);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g})()
};
// 角を丸めた箱(家具用)
UNIT.soft=(()=>{const g=new THREE.BoxGeometry(1,1,1,4,4,4),p=g.attributes.position,v=new V3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const q=v.clone().clampScalar(-.4,.4),d=v.clone().sub(q);if(d.lengthSq()>0)d.normalize().multiplyScalar(.1);p.setXYZ(i,q.x+d.x,q.y+d.y,q.z+d.z)}g.computeVertexNormals();return g})();
for (const k in UNIT) if (UNIT[k].index) UNIT[k]=UNIT[k].toNonIndexed();
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_n=new THREE.Matrix3(),_c=new THREE.Color();
class Geo {
  constructor(){this.p=[];this.n=[];this.c=[]}
  add(type,x,y,z,sx,sy,sz,color,ry=0,rx=0,rz=0){
    const g=UNIT[type],P=g.attributes.position,N=g.attributes.normal;
    _m.compose(new V3(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz,'YXZ')),new V3(sx,sy,sz));_n.getNormalMatrix(_m);_c.set(color);const v=new V3();
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(_m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(_n).normalize();this.n.push(v.x,v.y,v.z);this.c.push(_c.r,_c.g,_c.b)}
    return this;
  }
  // 床に置く箱 (yは底面)
  box(x,y,z,w,h,d,color,ry=0){return this.add('box',x,y+h/2,z,w,h,d,color,ry)}
  soft(x,y,z,w,h,d,color,ry=0){return this.add('soft',x,y+h/2,z,w,h,d,color,ry)}
  cyl(x,y,z,r,h,color,t='cyl'){return this.add(t,x,y+h/2,z,r*2,h,r*2,color)}
  quad(a,b,c,d,color){_c.set(color);const n=new V3().subVectors(b,a).cross(new V3().subVectors(c,a)).normalize();for(const v of[a,b,c,a,c,d]){this.p.push(v.x,v.y,v.z);this.n.push(n.x,n.y,n.z);this.c.push(_c.r,_c.g,_c.b)}return this}
  mesh(opt={}){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    const M=opt.glow?THREE.MeshBasicMaterial:THREE.MeshLambertMaterial,m=new THREE.Mesh(g,new M({vertexColors:true,transparent:!!opt.alpha,opacity:opt.alpha||1,side:opt.two?THREE.DoubleSide:THREE.FrontSide}));
    m.castShadow=!opt.glow&&opt.cast!==false;m.receiveShadow=!opt.glow;return m}
}

// ----- レンダラーとカメラ -----
const R = {
  init(canvas){
    this.r=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
    this.dpr=Math.min(devicePixelRatio||1,2);this.r.setPixelRatio(this.dpr);this.r.shadowMap.enabled=true;this.r.shadowMap.type=THREE.PCFSoftShadowMap;
    this.cam=new THREE.PerspectiveCamera(26,1,1,400);this.look=new V3();this.dist=26;this.wantDist=26;this.shake=0;this.off=new V3(.62,1.02,.78).normalize();this.size();
    addEventListener('resize',()=>this.size());
  },
  size(){const w=innerWidth,h=innerHeight;this.r.setSize(w,h,false);this.cam.aspect=w/h;this.portrait=w/h<.8;this.cam.updateProjectionMatrix()},
  // うしろからの視点。向きは自分で回したときだけ変わる (勝手に回すと酔うため)。V キーで近い/広めを切りかえ
  yaw:0,view:0,VIEW:{house:[{d:5.2,p:.42,f:50},{d:8,p:.66,f:46}],town:[{d:7,p:.33,f:52},{d:12,p:.6,f:47}],hall:[{d:6.4,p:.40,f:50},{d:10.5,p:.64,f:46}]},fwd:{x:0,z:-1},vy:0,vp:0,
  look3(a,w,dt,snap){const V=this.VIEW[w.cam||'house'][this.view],P=a.pos;if(snap){this.yaw=a.dir;this.vy=this.vp=0}
    const s=Math.sin(this.yaw),c=Math.cos(this.yaw);this.pit=lerp(this.pit??V.p,clamp(V.p+(this.pd||0),.06,1.2),snap?1:1-Math.exp(-dt*14));let D=V.d*(this.portrait?1.3:1);const cp=Math.cos(this.pit),sp=Math.sin(this.pit),ty=P.y+1.2;
    // 建物の中にカメラが入らないように近づける
    for(let k=.8;k<D;k+=.35){const x=P.x-s*cp*k,z=P.z-c*cp*k,y=ty+sp*k;if(w.solids.some(o=>o.on&&o.H&&x>o.x0-.25&&x<o.x1+.25&&z>o.z0-.25&&z<o.z1+.25&&y<o.H+.2)){D=Math.max(1.8,k-.35);break}}
    this.cd=lerp(this.cd??D,D,snap?1:1-Math.exp(-dt*(D<this.cd?9:1.6)));const L=this.look;L.x=P.x;L.z=P.z;L.y=snap?ty:lerp(L.y,ty,1-Math.exp(-dt*9));
    const q=this.shake*(G.opt?.soft?.05:.2),r=()=>(Math.random()-.5)*q;let y=L.y+sp*this.cd;if(w.h)y=Math.max(y,w.y(L.x-s*cp*this.cd,L.z-c*cp*this.cd)+.8);const ox=r(),oy=r()*.6,oz=r();this.cam.position.set(L.x-s*cp*this.cd+ox,y+oy,L.z-c*cp*this.cd+oz);this.cam.lookAt(L.x+ox,L.y+oy,L.z+oz);this.fov(V.f);this.fwd={x:s,z:c};w.see?.(this.cam.position,P)},
  // ムービー用の固定カメラ
  shot(p,l,f=40){const q=this.shake*(G.opt?.soft?.15:.6),r=()=>(Math.random()-.5)*q;this.cam.position.set(p[0]+r(),p[1]+r(),p[2]+r());this.look.set(l[0],l[1],l[2]);this.cam.lookAt(l[0]+r()*.4,l[1]+r()*.4,l[2]);this.fov(this.portrait?f*1.55:f)},
  fov(f){if(Math.abs(this.cam.fov-f)>.05){this.cam.fov=f;this.cam.updateProjectionMatrix()}},
  follow(t,dt,snap){const k=snap?1:1-Math.exp(-dt*5);this.look.lerp(t,k);this.dist=lerp(this.dist,this.wantDist*(this.portrait?1.25:1),snap?1:1-Math.exp(-dt*3));
    const s=this.shake*(G.opt?.soft?.25:1),j=()=>(Math.random()-.5)*s;this.cam.position.copy(this.look).addScaledVector(this.off,this.dist);this.cam.position.x+=j();this.cam.position.y+=j()*.6;this.cam.position.z+=j();this.fov(26);this.fwd={x:-this.off.x,z:-this.off.z};this.cam.lookAt(this.look.x+j()*.5,this.look.y,this.look.z+j()*.5)},
  // 処理が重い端末では画質を下げる
  perf(dt){this.t=(this.t||0)+dt;this.f=(this.f||0)+1;if(this.t>2.5){const fps=this.f/this.t;if(fps<26&&this.dpr>.8&&!document.hidden){this.dpr=Math.max(.8,this.dpr*.75);this.r.setPixelRatio(this.dpr);this.size()}else if(fps<18&&this.r.shadowMap.enabled&&!document.hidden){this.r.shadowMap.enabled=false;G.world?.scene.traverse(o=>o.material&&(o.material.needsUpdate=true))}this.t=this.f=0}},
  project(v){const p=v.clone().project(this.cam);return{x:(p.x*.5+.5)*innerWidth,y:(-p.y*.5+.5)*innerHeight,ok:p.z<1}}
};

// ----- アイコンを3D空間に出す -----
const iconTex={};
function iconTexture(id){if(iconTex[id])return iconTex[id];const c=document.createElement('canvas');c.width=c.height=128;const t=new THREE.CanvasTexture(c),g=c.getContext('2d');iconTex[id]=t;
  const im=new Image();im.onload=()=>{g.beginPath();g.arc(64,64,58,0,7);g.fillStyle='#fff';g.fill();g.lineWidth=7;g.strokeStyle='#17323b';g.stroke();g.drawImage(im,24,24,80,80);t.needsUpdate=true};
  im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(iconSvg(id,80).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'));return t}
function itemSprite(id,s=.5){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:iconTexture(id),depthWrite:false,depthTest:false}));m.renderOrder=5;m.scale.set(s,s,1);return m}
// 絵(SVG)をそのまま立てる
function svgSprite(svg,s=1,w=256){const c=document.createElement('canvas');c.width=c.height=w;const t=new THREE.CanvasTexture(c),im=new Image();im.onload=()=>{c.getContext('2d').drawImage(im,0,0,w,w);t.needsUpdate=true};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'));const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthWrite:false}));m.scale.set(s,s,1);return m}
// 隠しアイテムの光 : 3秒に1回、キラッと光る
let glT;function glint(){if(!glT){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.translate(32,32);for(const[r,a]of[[30,0],[16,.785]]){g.save();g.rotate(a);g.fillStyle='#fff6c8';g.beginPath();for(let i=0;i<8;i++){const R=i%2?3.5:r,q=i*Math.PI/4;g.lineTo(Math.cos(q)*R,Math.sin(q)*R)}g.fill();g.restore()}glT=new THREE.CanvasTexture(c)}const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glT,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending}));m.renderOrder=6;const o=rand(3);m.onBeforeRender=()=>{const t=(performance.now()/1000+o)%2.6,k=t<.9?Math.sin(t/.9*Math.PI):0;m.material.opacity=k;const z=.12+.42*k;m.scale.set(z,z,1);m.material.rotation=t*.8};return m}
function markSprite(txt,bg='#ff5436',fg='#fff'){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle=bg;g.beginPath();g.arc(64,54,46,0,7);g.fill();g.beginPath();g.moveTo(44,92);g.lineTo(84,92);g.lineTo(64,122);g.fill();g.lineWidth=7;g.strokeStyle='#fff';g.beginPath();g.arc(64,54,46,0,7);g.stroke();g.fillStyle=fg;g.font='900 66px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,64,58);
  const m=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false}));m.scale.set(1,1,1);m.renderOrder=9;return m}

// ----- 炎と煙 -----
class Fire{
  constructor(x,y,z,size=1){this.g=new THREE.Group();this.g.position.set(x,y,z);this.size=size;this.t=rand(9);this.fl=[];this.sm=[];
    const cols=['#ff5a1f','#ff8a1f','#ffc21f','#ffe27a'];for(let i=0;i<9;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(.28,.95,6),new THREE.MeshBasicMaterial({color:cols[i%4]}));m.userData={a:rand(6.3),r:rand(.1,.55),s:rand(.5,1.1),v:rand(5,10)};this.fl.push(m);this.g.add(m)}
    for(let i=0;i<6;i++){const m=new THREE.Mesh(UNIT.ico,new THREE.MeshLambertMaterial({color:'#4a4f55',transparent:true,opacity:.4,depthWrite:false}));m.userData={o:i/6};this.sm.push(m);this.g.add(m)}
    this.l=new THREE.PointLight('#ff7a2a',1.1,9*size,1.6);this.l.position.y=1.3*size;this.g.add(this.l)}
  update(dt){this.t+=dt;const s=this.size;for(const m of this.fl){const u=m.userData,h=.7+.3*Math.sin(this.t*u.v+u.a);m.position.set(Math.cos(u.a)*u.r*s,(.45*u.s*h)*s,Math.sin(u.a)*u.r*s);m.scale.set(s*u.s,s*u.s*h,s*u.s)}
    for(const m of this.sm){const k=(this.t*.28+m.userData.o)%1;m.position.set(Math.sin(this.t+m.userData.o*9)*.25*s,(.9+k*2.6)*s,k*.5*s);const z=(.35+k*1.1)*s;m.scale.set(z,z,z);m.material.opacity=.42*(1-k)}
    this.l.intensity=1+.3*Math.sin(this.t*17)}
}

// ----- キャラクター -----
const HAIR={short:g=>g.add('ball',0,1.17,-.03,.5,.42,.5,G._h).add('box',0,1.19,.19,.36,.1,.1,G._h),bob:g=>g.add('ball',0,1.15,-.04,.54,.48,.52,G._h).add('soft',0,1.0,-.12,.52,.34,.3,G._h).add('box',0,1.2,.19,.36,.09,.1,G._h),bun:g=>g.add('ball',0,1.17,-.04,.5,.42,.5,G._h).add('ball',0,1.38,-.14,.2,.2,.2,G._h),bald:g=>g.add('ball',0,1.08,-.1,.5,.3,.42,G._h),none:g=>g};
class Actor{
  constructor(o={}){const s=o.scale||1;this.o=o;this.g=new THREE.Group();this.in=new THREE.Group();this.g.add(this.in);this.g.scale.setScalar(s);this.t=rand(9);this.speed=0;this.dir=o.dir||0;this.g.rotation.y=this.dir;this.pose='stand';
    const skin=o.skin||'#f6cfae',shirt=o.shirt||'#1fb8a4',pants=o.pants||'#33506b';G._h=o.hair||'#3a2a22';
    const b=new Geo().add('cyl',0,.62,0,.42,.44,.34,shirt).add('ball',0,.83,0,.42,.16,.34,shirt).add('ball',0,1.1,0,.48,.48,.46,skin).add('ball',.25,1.08,0,.09,.13,.1,skin).add('ball',-.25,1.08,0,.09,.13,.1,skin);(HAIR[o.style||'short'])(b);
    b.add('ball',.09,1.09,.215,.055,.085,.03,'#1d2a30').add('ball',-.09,1.09,.215,.055,.085,.03,'#1d2a30').add('ball',.15,1.02,.19,.07,.04,.03,'#f2a58e').add('ball',-.15,1.02,.19,.07,.04,.03,'#f2a58e').add('box',0,1.0,.225,.07,.018,.02,'#a8473d');
    if(o.stick)b.add('cyl6',.34,.38,.16,.045,.76,.045,'#8a5a33');if(o.apron)b.add('box',0,.55,.17,.3,.36,.03,'#fff');
    this.body=b.mesh();this.in.add(this.body);
    const limb=(x,y,c,h,w,c2)=>{const p=new THREE.Group();p.position.set(x,y,0);p.add(new Geo().add('cyl',0,-h/2,0,w,h,w,c).add('ball',0,-h,c2===undefined?0:.03,w*1.15,w,w*(c2?1.6:1.15),c2||skin).mesh());this.in.add(p);return p};
    this.la=limb(.25,.8,shirt,.32,.12);this.ra=limb(-.25,.8,shirt,.32,.12);this.ll=limb(.1,.42,pants,.36,.15,'#5a4638');this.rl=limb(-.1,.42,pants,.36,.15,'#5a4638');
    this.bag=new Geo().soft(0,.42,-.29,.4,.46,.24,'#e8663a').soft(0,.46,-.42,.28,.22,.08,'#c94f26').box(.13,.55,.17,.05,.3,.02,'#c94f26').box(-.13,.55,.17,.05,.3,.02,'#c94f26').mesh();this.bag.visible=false;this.in.add(this.bag);
    this.hat=new Geo().add('ball',0,1.22,-.01,.6,.44,.6,'#ffce1f').add('cyl',0,1.19,.01,.68,.04,.68,'#eab000').mesh();this.hat.visible=false;this.in.add(this.hat);
    this.pos=this.g.position}
  set(x,z,y=0){this.pos.set(x,y,z);return this}
  face(dx,dz){this.dir=Math.atan2(dx,dz)}
  update(dt){this.t+=dt;let d=this.dir-this.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));this.g.rotation.y+=d*(1-Math.exp(-dt*12));
    const w=this.speed>.1,p=this.t*(4+this.speed*2.1),a=w?Math.sin(p)*.75:0,I=this.in;let y=w?Math.abs(Math.cos(p))*.05:Math.sin(this.t*2)*.008,rx=0,la=-a,ra=a,ll=a,rl=-a,laz=.12,s=1;
    if(this.pose==='crouch'){y=-.2;rx=.55;la=ra=-2.6;laz=-.25;ll=-1.1;rl=-1.1;s=.94;if(this.deep){rx=.8;y=-.18}if(w){const k=Math.sin(p)*.35;ll+=k;rl-=k;la+=k*.4;ra-=k*.4;y+=Math.abs(Math.cos(p))*.03}}
    if(this.pose==='sit'){y=-.12;ll=rl=-1.5;la=ra=-.5}
    if(this.pose==='floor'){y=-.3;ll=rl=-1.5;la=ra=-.4}
    if(this.pose==='lie'){rx=-1.52;y=.28}
    if(this.pose==='cook'){la=-1.1+Math.sin(this.t*7)*.25;ra=-.9}
    if(this.pose==='wave'){ra=0;this.ra.rotation.z=0;la=-2.8+Math.sin(this.t*9)*.35}
    if(this.pose==='cheer'){la=ra=-2.8;y=Math.abs(Math.sin(this.t*7))*.16}
    const k=1-Math.exp(-dt*14);I.position.y=lerp(I.position.y,y,k);I.rotation.x=lerp(I.rotation.x,rx,k);
    const L=(o,v)=>{o.rotation.x=lerp(o.rotation.x,v,w?1:k)};L(this.la,la);L(this.ra,ra);L(this.ll,ll);L(this.rl,rl);this.la.rotation.z=laz;this.ra.rotation.z=-laz}
}
class Dog{
  constructor(){this.g=new THREE.Group();this.in=new THREE.Group();this.g.add(this.in);this.t=0;this.speed=0;this.dir=0;this.pose='stand';this.body=new Geo().soft(0,.24,0,.28,.28,.56,'#d99a55').add('ball',0,.6,.33,.34,.32,.32,'#d99a55').add('ball',0,.55,.48,.17,.14,.18,'#fff3e0').add('ball',0,.58,.57,.06,.05,.05,'#2a1d15').add('cone',.1,.78,.3,.12,.2,.1,'#a8672c').add('cone',-.1,.78,.3,.12,.2,.1,'#a8672c').add('ball',.07,.63,.47,.04,.05,.03,'#2a1d15').add('ball',-.07,.63,.47,.04,.05,.03,'#2a1d15').box(0,.44,.24,.24,.06,.1,'#d9302c').mesh();this.in.add(this.body);
    this.legs=[[.09,.18],[-.09,.18],[.09,-.18],[-.09,-.18]].map(([x,z])=>{const m=new Geo().box(0,-.24,0,.09,.26,.09,'#c4853f').mesh();m.position.set(x,.24,z);this.in.add(m);return m});this.tail=new Geo().add('ball',0,.1,-.06,.1,.28,.1,'#d99a55',0,-.5).mesh();this.tail.position.set(0,.42,-.28);this.in.add(this.tail);this.pos=this.g.position}
  set(x,z,y=0){this.pos.set(x,y,z);return this}face(dx,dz){this.dir=Math.atan2(dx,dz)}
  update(dt){this.t+=dt;let d=this.dir-this.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));this.g.rotation.y+=d*(1-Math.exp(-dt*12));const w=this.speed>.1;this.legs.forEach((l,i)=>l.rotation.x=w?Math.sin(this.t*14+(i%3?0:3.14))*.6:0);this.tail.rotation.z=Math.sin(this.t*11)*.5}
}

// ----- ほこりや光の粒 -----
class Dust{constructor(n=260){this.n=n;this.i=0;this.p=new Float32Array(n*3).fill(-99);this.v=new Float32Array(n*3);this.l=new Float32Array(n);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.p,3));this.m=new THREE.Points(g,new THREE.PointsMaterial({color:'#d9cdb8',size:.13,transparent:true,opacity:.8,depthWrite:false}));this.m.frustumCulled=false}
  add(x,y,z,vx,vy,vz,l){const i=this.i=(this.i+1)%this.n;this.p.set([x,y,z],i*3);this.v.set([vx,vy,vz],i*3);this.l[i]=l}
  burst(x,y,z,n,s=1){for(let k=0;k<n;k++)this.add(x+rand(-.6,.6)*s,y+rand(.3),z+rand(-.6,.6)*s,rand(-1.4,1.4)*s,rand(.6,2.2),rand(-1.4,1.4)*s,rand(.6,1.3))}
  update(dt){for(let i=0;i<this.n;i++){if(this.l[i]<=0)continue;this.l[i]-=dt;const k=i*3;if(this.l[i]<=0){this.p[k+1]=-99;continue}this.v[k+1]-=3.2*dt;this.p[k]+=this.v[k]*dt;this.p[k+1]=Math.max(.04,this.p[k+1]+this.v[k+1]*dt);this.p[k+2]+=this.v[k+2]*dt}this.m.geometry.attributes.position.needsUpdate=true}}

// ----- 世界 : 当たり判定・経路さがし・調べる物 -----
class World{
  constructor(w,d,cell=.25){this.scene=new THREE.Scene();this.w=w;this.d=d;this.cell=cell;this.solids=[];this.inter=[];this.actors=[];this.fires=[];this.h=null;this.rad=.27;
    this.hemi=new THREE.HemisphereLight('#ffffff','#b59b86',.75);this.sun=new THREE.DirectionalLight('#fff2dc',.62);this.sun.castShadow=true;this.sun.shadow.mapSize.set(2048,2048);const c=this.sun.shadow.camera;c.left=c.bottom=-19;c.right=c.top=19;c.near=1;c.far=80;this.sun.shadow.bias=-.0006;this.sun.shadow.normalBias=.03;this.sunOff=new V3(-7,17,6);this.scene.add(this.hemi,this.sun,this.sun.target);
    this.lamp=new THREE.PointLight('#ffe9bd',0,8,1.5);this.scene.add(this.lamp);this.dust=new Dust();this.scene.add(this.dust.m)}
  solid(x,z,w,d,o={}){const s={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,on:true,...o};this.solids.push(s);this.grid=null;return s}
  hit(x,z,r){for(const s of this.solids)if(s.on&&!(s.crawl&&this.crawling)&&x>s.x0-r&&x<s.x1+r&&z>s.z0-r&&z<s.z1+r){const dx=x-clamp(x,s.x0,s.x1),dz=z-clamp(z,s.z0,s.z1);if(dx*dx+dz*dz<r*r)return s}return x<r||z<r||x>this.w-r||z>this.d-r}
  // しゃがまないと入れない所 (テーブルの下) にいるか
  // (立っていては入れない距離 = 当たり判定と同じ式・同じ半径で調べる)
  low(x,z){const r=this.rad;return this.solids.some(s=>{if(!s.crawl||!s.on)return false;const dx=x-clamp(x,s.x0,s.x1),dz=z-clamp(z,s.z0,s.z1);return dx*dx+dz*dz<r*r})}
  // しゃがんだまま通れる道をさがす (テーブルの下も通れる地図を別に作っておく)
  pathLow(ax,az,bx,bz){if(!this.grid)this.makeGrid();const g=this.grid;try{if(this.lowOf!==g){this.crawling=true;this.makeGrid();this.gridLow=this.grid;this.lowOf=g}this.grid=this.gridLow;this.crawling=true;return this.path(ax,az,bx,bz)}finally{this.crawling=false;this.grid=g}}
  move(p,dx,dz,r=this.rad){const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12));let m=false;for(let i=0;i<n;i++){if(!this.hit(p.x+dx/n,p.z,r)){p.x+=dx/n;m=true}if(!this.hit(p.x,p.z+dz/n,r)){p.z+=dz/n;m=true}}return m}
  makeGrid(){const c=this.cell,W=Math.ceil(this.w/c),D=Math.ceil(this.d/c),a=new Uint8Array(W*D),r=this.rad+.04;for(let j=0;j<D;j++)for(let i=0;i<W;i++)a[j*W+i]=this.hit((i+.5)*c,(j+.5)*c,r)?1:0;this.grid={a,W,D}}
  near(i,j){const{a,W,D}=this.grid;if(i>=0&&j>=0&&i<W&&j<D&&!a[j*W+i])return[i,j];for(let k=1;k<14;k++){let b=null,bd=1e9;for(let y=-k;y<=k;y++)for(let x=-k;x<=k;x++)if(Math.max(Math.abs(x),Math.abs(y))===k){const X=i+x,Y=j+y;if(X>=0&&Y>=0&&X<W&&Y<D&&!a[Y*W+X]){const d=x*x+y*y;if(d<bd){bd=d;b=[X,Y]}}}if(b)return b}return null}
  path(ax,az,bx,bz){if(!this.grid)this.makeGrid();const c=this.cell,{a,W,D}=this.grid,s=this.near(Math.floor(ax/c),Math.floor(az/c)),t=this.near(Math.floor(bx/c),Math.floor(bz/c));if(!s||!t)return null;
    const S=s[1]*W+s[0],T=t[1]*W+t[0],g=new Float32Array(W*D).fill(1e9),from=new Int32Array(W*D).fill(-1),H=[[0,S]];g[S]=0;const h=i=>Math.hypot(i%W-t[0],(i/W|0)-t[1]);
    const push=(f,i)=>{let k=H.length;H.push([f,i]);while(k>0){const p=(k-1)>>1;if(H[p][0]<=f)break;H[k]=H[p];k=p}H[k]=[f,i]},pop=()=>{const top=H[0],l=H.pop();if(H.length){let k=0;for(;;){let m=2*k+1;if(m>=H.length)break;if(m+1<H.length&&H[m+1][0]<H[m][0])m++;if(H[m][0]>=l[0])break;H[k]=H[m];k=m}H[k]=l}return top};
    let n=0;while(H.length&&n++<60000){const[,i]=pop();if(i===T)break;const x=i%W,y=i/W|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=D)continue;const q=Y*W+X;if(a[q]||(dx&&dy&&(a[y*W+X]||a[Y*W+x])))continue;const v=g[i]+(dx&&dy?1.414:1)+(this.avoid&&this.bad((X+.5)*c,(Y+.5)*c)?40:0);if(v<g[q]-1e-4){g[q]=v;from[q]=i;push(v+h(q),q)}}}
    if(T!==S&&from[T]<0)return null;const out=[];for(let i=T;i>=0;i=from[i])out.unshift([(i%W+.5)*c,((i/W|0)+.5)*c]);
    // まっすぐ行ける所は省略
    const los=(p,q)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),k=Math.ceil(L/(c*.5));for(let i=1;i<k;i++){const X=lerp(p[0],q[0],i/k),Z=lerp(p[1],q[1],i/k);if(this.hit(X,Z,this.rad+.02)||(this.avoid&&this.bad(X,Z)))return false}return true};
    const r=[out[0]];let i=0;while(i<out.length-1){let j=out.length-1;while(j>i+1&&!los(out[i],out[j]))j=Math.max(i+1,j-Math.max(1,(j-i)>>2));r.push(out[j]);i=j}return r}
  bad(x,z){return this.avoid.some(g=>x>g.x0-.12&&x<g.x1+.12&&z>g.z0-.12&&z<g.z1+.12)}
  y(x,z){return this.h?this.h(x,z):0}
  addActor(a){this.actors.push(a);this.scene.add(a.g);return a}
  // 調べる物を登録
  add(o){o.on=o.on!==false;o.r=o.r||1.35;this.inter.push(o);return o}
  addItem(id,x,z,y=.9){const s=itemSprite(id);s.position.set(x,y+.35,z);this.scene.add(s);const o=this.add({x,z,y:y+.35,label:ITEMS[id].n,verb:'ひろう',item:id,spr:s,base:y+.35,kind:'item'});return o}
  light(x,z){this.sun.target.position.set(x,0,z);this.sun.position.set(x+this.sunOff.x,this.sunOff.y,z+this.sunOff.z)}
  update(dt){for(const a of this.actors)a.update(dt);for(const f of this.fires)f.update(dt);this.dust.update(dt);const t=performance.now()/1000;for(const o of this.inter)if(o.spr){o.spr.visible=o.on;if(o.on){o.spr.position.y=o.base+Math.sin(t*2.4+o.x*3)*.05;if(Hero.a){const d=Math.hypot(o.x-Hero.a.pos.x,o.z-Hero.a.pos.z),L=this.lamp.distance;o.spr.material.opacity=clamp(1.2-(d-L*.5)/(L*.5),.06,1)}}}}
}

// ----- 操作 -----
// k=キーボード / pk=コントローラーのボタン / ps,pl=コントローラーの左右スティック (keys.js が毎フレーム入れる)
const Input={k:{},pk:{},ps:null,pl:null,hold:null,init(cv){
  // どのキーで何をするかは keys.js の Keys.kb (キー設定で変えられる)
  const MOVE=['u','d','l','r','vu','vd','vl','vr'];this.touch=matchMedia('(pointer:coarse)').matches;
  addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const a=Keys.of(e.code);if(!a)return;Keys.use('kb');if(MOVE.includes(a)){this.k[a]=1;if(G.play)e.preventDefault();return}
    if(!G.play||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
    if(a==='act'&&e.target.tagName!=='BUTTON'){e.preventDefault();G.action?.()}if(a==='view')G.viewSwap();if(a==='down'||a==='up'){e.preventDefault();G.crouch?.(a)}if(a==='bag')Keys.bagKey()});
  addEventListener('keyup',e=>{for(const a of MOVE)if(Keys.kb[a].includes(e.code))this.k[a]=0});addEventListener('blur',()=>{this.k={};this.hold=null;this.st=null});
  const ray=new THREE.Raycaster();this.ground=(x,y,h=0)=>{ray.setFromCamera({x:x/innerWidth*2-1,y:-(y/innerHeight)*2+1},R.cam);const o=ray.ray.origin,d=ray.ray.direction,t=(h-o.y)/d.y;return{x:o.x+d.x*t,z:o.z+d.z*t}};
  // ドラッグ=視点を回す / クリック・タップ=そこへ歩く
  cv.addEventListener('pointerdown',e=>{if(!G.play)return;cv.setPointerCapture?.(e.pointerId);this.hold={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),sx:e.clientX,sy:e.clientY,drag:false}});
  cv.addEventListener('pointermove',e=>{const h=this.hold;if(!h||h.id!==e.pointerId)return;const dx=e.clientX-h.x,dy=e.clientY-h.y;h.x=e.clientX;h.y=e.clientY;if(Math.hypot(h.x-h.sx,h.y-h.sy)>10)h.drag=true;if(h.drag){const v=G.opt.look||1;R.yaw-=dx*.0052*v;R.pd=clamp((R.pd||0)+dy*.0032*v,-.42,.62)}});
  const up=e=>{const h=this.hold;if(!h||h.id!==e.pointerId)return;this.hold=null;if(G.play&&!h.drag&&performance.now()-h.t<400)G.tap?.(h.x,h.y)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>this.hold=null);
  cv.addEventListener('wheel',e=>{if(!G.play)return;R.view=e.deltaY>0?1:0},{passive:true});
  // スマホ用のスティック
  const s=document.getElementById('stick'),k=s.firstElementChild;let id=null;const mv=e=>{const r=s.getBoundingClientRect(),R0=r.width/2;let x=e.clientX-r.left-R0,y=e.clientY-r.top-R0;const l=Math.hypot(x,y),m=Math.min(l,R0*.72);if(l){x*=m/l;y*=m/l}k.style.transform=`translate(${x}px,${y}px)`;this.st=m>9?{x:x/(R0*.72),y:-y/(R0*.72)}:null};
  s.addEventListener('pointerdown',e=>{id=e.pointerId;s.setPointerCapture?.(id);mv(e);e.preventDefault()});s.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});const en=()=>{id=null;this.st=null;k.style.transform=''};s.addEventListener('pointerup',en);s.addEventListener('pointercancel',en)},
  // 矢印キー : ゆっくり動き出して、ゆっくり止まる
  turn(dt){const K=this.key(),p=this.pl||{x:0,y:0},v=G.opt.look||1,a=1-Math.exp(-dt*12);R.vy=lerp(R.vy,(K('vl')-K('vr')-p.x)*1.75*v,a);R.vp=lerp(R.vp,(K('vd')-K('vu')+p.y)*.85*v,a);if(Math.abs(R.vy)>.002)R.yaw+=R.vy*dt;if(Math.abs(R.vp)>.002)R.pd=clamp((R.pd||0)+R.vp*dt,-.42,.62)},
  key(){const k=this.k,p=this.pk;return a=>Math.max(k[a]||0,p[a]||0)},
  vec(){const K=this.key();let x=K('r')-K('l'),y=K('u')-K('d');if(!x&&!y){const s=this.st||this.ps;if(!s)return null;x=s.x;y=s.y}const l=Math.max(1,Math.hypot(x,y)),f=Math.hypot(R.fwd.x,R.fwd.z)||1,fx=R.fwd.x/f,fz=R.fwd.z/f;return{x:(fx*y-fz*x)/l,z:(fz*y+fx*x)/l}}};

// ----- 音 (すべてその場で合成) -----
const Snd={on:true,ctx:null,
  start(){if(this.ctx){this.ctx.resume?.();return}try{const C=window.AudioContext||window.webkitAudioContext;this.ctx=new C();this.out=this.ctx.createGain();this.out.gain.value=this.on?.5:0;this.out.connect(this.ctx.destination);const n=this.ctx.sampleRate*2,b=this.ctx.createBuffer(1,n,this.ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;this.nb=b}catch(e){this.ctx=null}},
  mute(v){this.on=!v;if(this.ctx)this.out.gain.value=v?0:.5},
  tone(f,t=0,d=.15,type='sine',v=.2,f2){if(!this.ctx)return;const c=this.ctx,o=c.createOscillator(),g=c.createGain(),s=c.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+d);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.012);g.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(g).connect(this.out);o.start(s);o.stop(s+d+.03)},
  noise(t,d,f,v,q=1){if(!this.ctx)return;const c=this.ctx,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),n=c.currentTime+t;s.buffer=this.nb;s.loop=true;b.type='lowpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+Math.min(.3,d*.2));g.gain.linearRampToValueAtTime(0,n+d);s.connect(b).connect(g).connect(this.out);s.start(n);s.stop(n+d+.05)},
  p(k){switch(k){
    case'step':this.noise(0,.06,500,.05);break;case'pick':this.tone(660,0,.1,'triangle',.2);this.tone(990,.07,.16,'triangle',.2);break;case'drop':this.tone(300,0,.14,'triangle',.16,160);break;
    case'ok':[523,659,784].forEach((f,i)=>this.tone(f,i*.08,.22,'triangle',.18));break;case'great':[523,659,784,1047,1319].forEach((f,i)=>this.tone(f,i*.08,.3,'triangle',.18));break;
    case'bad':this.tone(220,0,.25,'sawtooth',.08,150);this.tone(170,.18,.35,'sawtooth',.08,110);break;case'hurt':this.noise(0,.2,900,.35);this.tone(180,0,.25,'square',.1,70);break;
    case'ui':this.tone(740,0,.07,'triangle',.13);break;case'talk':[0,.06,.12].forEach((t,i)=>this.tone(700+i*110+rand(60),t,.06,'square',.045));break;case'tick':this.tone(1000,0,.05,'square',.05);break;
    case'warn':[0,.32,.64].forEach(t=>{this.tone(620,t,.13,'square',.09);this.tone(820,t+.14,.13,'square',.09)});break;
    case'crash':this.noise(0,.5,2600,.4);this.noise(.05,.9,300,.5);break;case'door':this.noise(0,.25,420,.25);this.tone(140,.1,.12,'sine',.2);break;case'fire':this.noise(0,.8,1800,.2);break;
    case'call':this.tone(520,0,.16,'triangle',.18,640);this.tone(640,.18,.26,'triangle',.18,520);break}},
  rumble(d,v=.7){this.noise(0,d,95,v,2);this.noise(0,d,40,v)},
  // 簡単なBGM
  bgm(k){if(this.mode===k)return;this.mode=k;clearInterval(this.iv);if(!this.ctx||!k)return;const S={calm:{b:.42,m:[523,0,659,0,784,0,659,587,523,0,440,0,494,523,0,0],a:[262,196,220,196],t:'triangle',v:.055},tense:{b:.2,m:[220,0,220,233,0,220,0,208,220,0,220,262,0,247,0,208],a:[110,110,104,98],t:'square',v:.032},walk:{b:.23,m:[294,0,349,0,440,349,0,392,294,0,349,0,466,440,0,392],a:[147,147,117,131],t:'square',v:.032},night:{b:.5,m:[392,0,0,440,0,0,330,0,392,0,0,494,0,440,0,0],a:[196,165,147,165],t:'sine',v:.075},happy:{b:.24,m:[523,659,784,1047,784,659,784,0,587,698,880,1175,880,698,880,0],a:[262,262,294,294],t:'triangle',v:.06}}[k];let i=0;
    const f=()=>{if(document.hidden)return;const n=S.m[i%16];if(n)this.tone(n,0,S.b*1.9,S.t,S.v);if(i%4===0)this.tone(S.a[(i>>2)%4]*(k==='calm'||k==='happy'?1:1),0,S.b*3.4,'sine',S.v*1.5);i++};f();this.iv=setInterval(f,S.b*1000)}
};

// ----- 空と遠くの山 -----
function skyDome(top,mid,low){const g=new THREE.SphereGeometry(240,24,14),p=g.attributes.position,c=[],a=new THREE.Color(top),b=new THREE.Color(mid),d=new THREE.Color(low),q=new THREE.Color();for(let i=0;i<p.count;i++){const y=p.getY(i)/240;if(y>.12)q.copy(b).lerp(a,clamp((y-.12)/.55,0,1));else q.copy(d).lerp(b,clamp((y+.03)/.15,0,1));c.push(q.r,q.g,q.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));m.renderOrder=-9;m.frustumCulled=false;m.onBeforeRender=(r,s,cam)=>{m.position.copy(cam.position);m.updateMatrixWorld()};return m}

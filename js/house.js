// 第1章 : 家の中
'use strict';
// ----- 1つの階をつくる道具。階ごとに x を 30 ずつずらして置き、いまいる階だけを映す -----
const FL=30,WC='#f4ead9',CAP2='#8a6a4c',floorOf=x=>Math.max(0,Math.floor(x/FL));
function kit(w,n,W,D,dr){const ox=n*FL,g=new Geo(),glow=new Geo(),grp=new THREE.Group();grp.position.x=ox;w.scene.add(grp);const K={n,ox,W,D,g,glow,grp,occ:[]};
  K.floor=(x0,z0,x1,z1,c,c2,s)=>{if(!s){g.box((x0+x1)/2,-.1,(z0+z1)/2,x1-x0,.1,z1-z0,c);return}let i=0;for(let z=z0;z<z1-.01;z+=s[1])for(let x=x0,j=0;x<x1-.01;x+=s[0],j++){const X=Math.min(x+s[0],x1),Z=Math.min(z+s[1],z1);g.box((x+X)/2,-.1,(z+Z)/2,X-x-.015,.1,Z-z-.015,(i+j)%2?c:c2)}i=0};
  K.wood=(x0,z0,x1,z1,a='#cf9f6c',b='#c69462')=>{let r=0;for(let z=z0;z<z1-.01;z+=.42,r++){const Z=Math.min(z+.42,z1);let x=x0-(r%2?1.1:0);while(x<x1){const A=Math.max(x,x0),B=Math.min(x+2.2,x1);if(B>A)g.box((A+B)/2,-.1,(z+Z)/2,B-A-.015,.1,Z-z-.015,(r+Math.round(x*3))%3?a:b);x+=2.2}}};
  const side=K.side={n:[new Geo(),new Geo()],w:[new Geo(),new Geo()],s:[new Geo(),new Geo()],e:[new Geo(),new Geo()]};
  K.F=(x,z,a,b,o)=>w.solid(x+ox,z,a,b,o);
  K.wall=(x0,z0,x1,z1,h=2.45,c=K.wc||WC,q=g)=>{const A=Math.max(.16,Math.abs(x1-x0)+.16),B=Math.max(.16,Math.abs(z1-z0)+.16),x=(x0+x1)/2,z=(z0+z1)/2;q.box(x,0,z,A,h,B,c);q.box(x,h,z,A+.04,.07,B+.04,CAP2);K.F(x,z,A,B)};
  K.outer=()=>{const c=K.wc||WC,k=K.wall;k(0,0,W,0,2.7,c,side.n[0]);k(0,0,0,D,2.7,c,side.w[0]);k(W,0,W,D,2.7,c,side.e[0]);if(dr){k(0,D,dr[0],D,2.7,c,side.s[0]);k(dr[1],D,W,D,2.7,c,side.s[0]);side.s[0].box((dr[0]+dr[1])/2,2.15,D,dr[1]-dr[0],.62,.16,c)}else k(0,D,W,D,2.7,c,side.s[0]);
    g.box(W/2,0,0,W+.1,.14,.2,CAP2).box(0,0,D/2,.2,.14,D+.1,CAP2).box(W,0,D/2,.2,.14,D+.1,CAP2);if(dr)g.box(dr[0]/2,0,D,dr[0]+.1,.14,.2,CAP2).box((dr[1]+W)/2,0,D,W-dr[1],.14,.2,CAP2);else g.box(W/2,0,D,W+.1,.14,.2,CAP2)};
  // 窓 : 面 / 中心 / 幅 / 下の高さ / 高さ
  K.win=(s,p,A,y=1.25,h=1,cur)=>{const[q,l]=side[s],v=s==='n'||s==='s',at=s==='n'||s==='w'?.1:(v?D:W)-.1,i=s==='n'||s==='w'?.02:-.02,B=(G2,d,yy,a,hh,t,c)=>v?G2.box(p+d,yy,at+i,a,hh,t,c):G2.box(at+i,yy,p+d,t,hh,a,c);v?l.box(p,y,at,A,h,.03,'#7d95c9'):l.box(at,y,p,.03,h,A,'#7d95c9');B(q,0,y-.05,A+.14,.07,.06,'#fff');B(q,0,y+h,A+.14,.07,.06,'#fff');B(q,0,y,.05,h,.05,'#fff');if(cur)for(const e of[-1,1])B(q,e*(A/2+.12),y-.5,.3,h+.75,.1,cur)};
  K.furn=(x,z,A,B,h,draw,dir,o={})=>{const G1=new Geo();draw(G1);const p=new THREE.Group(),off=dir==='z'?B/2:A/2;p.position.set(dir==='-x'?x-off:x,0,dir==='z'?z+off:z);const m=G1.mesh();m.position.set(dir==='-x'?off:0,0,dir==='z'?-off:0);p.add(m);grp.add(p);const s=K.F(x,z,A,B);
    const X=x+ox,zone=dir==='z'?{x0:X-A/2,x1:X+A/2,z0:z-B/2,z1:z+B/2+h*.95}:{x0:X-A/2-h*.95,x1:X+A/2,z0:z-B/2,z1:z+B/2};const zm=new THREE.Mesh(new THREE.PlaneGeometry(zone.x1-zone.x0,zone.z1-zone.z0),new THREE.MeshBasicMaterial({color:'#ff3b1f',transparent:true,opacity:0,depthWrite:false}));zm.rotation.x=-Math.PI/2;zm.position.set((zone.x0+zone.x1)/2-ox,.03,(zone.z0+zone.z1)/2);grp.add(zm);
    const f={x:X,z,W:A,D:B,h,p,s,dir,zone,zm,k:0,...o};w.falls.push(f);return f};
  // 階段 (x から東へ上がる)。上の階から見ると、同じ向きの下り階段になる
  K.up=(x,z)=>{const q=new Geo();for(let i=0;i<11;i++)q.box(x+.15+i*.3,i*.245,z,.31,.245,1.06,'#d9b07a').box(x+.15+i*.3,(i+1)*.245-.03,z,.34,.05,1.08,'#8f5e33');for(let i=0;i<4;i++)q.box(x+.3+i*.9,(i*3+1)*.245,z-.5,.05,.85,.05,'#fff');q.add('box',x+1.65,2.1,z-.5,4.1,.06,.07,'#8f5e33',0,0,.685);const p=new THREE.Group();p.add(q.mesh());grp.add(p);K.occ.push({x:x+1.7+ox,z,W:3.4,D:1.1,h:2.7,p});K.F(x+1.68,z,3.36,1.1)};
  K.down=(x,z,rw=0)=>{for(let i=0;i<9;i++)g.box(x+3.2-i*.3,-(i+1)*.245-.2,z,.31,.2,1.06,i%2?'#d9b07a':'#cfa56f');g.box(x+1.7,-2.6,z,3.5,.1,1.15,'#4a3a2c').box(x-.02,-2.5,z,.06,2.45,1.1,'#cdbfa6').box(x+1.7,-2.5,z-.57,3.45,2.45,.05,'#d9ccb4').box(x+1.7,-2.5,z+.54,3.45,2.45,.05,'#d9ccb4');for(let i=0;i<=8;i++)g.box(x+i*.42,0,z-.58,.05,.85,.05,'#fff');g.box(x+1.7,.85,z-.58,3.5,.07,.09,'#8f5e33').box(x,.85,z,.09,.07,1.2,'#8f5e33');for(let i=0;i<3;i++)g.box(x,0,z-.4+i*.4,.05,.85,.05,'#fff');K.F(x+1.7,z,3.42,1.16)};
  K.end=()=>{grp.add(g.mesh());if(glow.p.length)grp.add(glow.mesh({glow:true}));K.SM={};K.GM=[];for(const k in side){K.SM[k]=[];if(side[k][0].p.length){const a=side[k][0].mesh();grp.add(a);K.SM[k].push(a)}if(side[k][1].p.length){const b=side[k][1].mesh({glow:true});grp.add(b);K.SM[k].push(b);K.GM.push(b)}}w.fl.push(K)};
  return K}
// 外の景色。n階の高さから見下ろす
function scenery(K,st,lv){const o=new Geo(),y=-lv*3;if(st.home==='house'){if(!lv)o.box(9,-.82,6,140,.2,120,'#76a562').box(16,-.6,17,2,.05,9.6,'#b9b3a6').box(9,-.7,24,140,.1,6,'#7d858c').box(9,-.6,24,140,.02,.2,'#e9edf0');for(let i=0;i<14;i++)o.cyl(-34+i*6.3,-.7,-7-((i*5)%4)*2.2,.2,1.2,'#7a5a3c').add('ico',-34+i*6.3,1.1,-7-((i*5)%4)*2.2,3,2.8,3,i%2?'#5aa064':'#4f9159');for(const[x,z,c]of[[-9,3,'#e9dcc6'],[-10,13,'#dfe6e8'],[29,2,'#f2e7d2'],[30,14,'#e6d3bd']])o.box(x,-.7,z,7,3.2,7,c).add('roof',x,2.5,z,8,2.4,7.8,'#4a5b6b');for(const[x,z]of[[3,14.5],[7,15.6],[11,14.3],[21,13.6],[21.5,8],[21,3]])o.cyl(x,-.6,z,.15,.8,'#7a5a3c').add('ico',x,.7,z,1.7,1.6,1.7,'#5aa064');for(let i=0;i<9;i++)o.box(-1+i*1.7,-.6,19.2,1.6,1,.2,'#c8c2b5')}
  else{const F1=st.floor;o.box(9,-.7,13.4,19,.25,2.4,'#b9b3a6').box(9,-.45,14.5,19,.95,.12,'#d9d3c6');for(let i=0;i<Math.max(1,F1-1);i++)o.box(9,-.9-i*3-2.8,6.8,19,2.8,14.5,i%2?'#cfc7b8':'#c4bbab');o.box(9,-F1*3-1,16,70,.3,60,'#5f8a5a').box(9,-F1*3-1.2,6,240,.3,200,'#6d9a62');for(let i=0;i<16;i++)o.box(-18+(i*13)%58,-F1*3-1,17+((i*7)%22),3.4,2.4+(i%3),3,['#d9c7a8','#c9d3d8','#dcb79a'][i%3])}
  const om=o.mesh({cast:false});om.receiveShadow=false;om.position.set(K.W/2-9,st.home==='house'?y:0,K.D-12);if(st.home==='house'&&lv){const g=new Geo().box(9,-.82,6,140,.2,120,'#76a562').box(9,-.5,8,20,.4,3,'#4a5b6b');const m=g.mesh({cast:false});m.position.copy(om.position);K.grp.add(m)}K.grp.add(om)}

// ===== 一軒家の1階 (平屋なら全部の部屋、2階建て以上なら和室と階段のある1階) =====
function house1(w,st,multi){const K=kit(w,0,18,12,[15.1,16.7]),{g,glow,side,wall,floor,wood,F,furn}=K;g.box(9,-.5,6,18.5,.38,12.5,'#8f8478');
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){const x=i*2,z=j*2.166,o=(i+j)%2;g.box(x+1,-.1,z+1.083,1.97,.1,2.14,o?'#b9bf7f':'#b1b876');g.box(x+(o?.05:1),-.098,z+(o?1.083:.05),o?.1:1.97,.1,o?2.14:.1,'#5d6b46')}  // 寝室は畳
  wood(6,0,12.5,6.5);floor(12.5,0,18,6.5,'#e9e4d8','#dcd6c8',[.55,.55]);wood(0,6.5,18,8,'#c18f5c','#b98754');floor(0,8,4,12,'#bfe0e6','#aed4dc',[.4,.4]);floor(4,8,6.2,12,'#e6e0ea','#d9d1df',[.44,.44]);wood(6.2,8,10.5,12,'#d9b483','#d2ab78');floor(10.5,8,13.5,12,'#a89d90');wood(13.5,8,18,10,'#c18f5c','#b98754');floor(13.5,10,18,12,'#8b9199','#7f858d',[.6,.6]);
  K.outer();
  wall(6,0,6,4.5);wall(6,5.8,6,6.5);wall(0,6.5,8,6.5);wall(10,6.5,14.8,6.5);wall(16.2,6.5,18,6.5);
  wall(0,8,2.3,8);wall(3.4,8,4.6,8);wall(5.7,8,7.9,8);wall(9,8,11.3,8);wall(12.5,8,13.5,8);wall(4,8,4,12);wall(6.2,8,6.2,12);wall(10.5,8,10.5,12);wall(13.5,8,13.5,12);
  for(const[x,z,W]of[[3,0,1.7],[9.6,0,2.6],[14.6,0,1.6]]){const g=side.n[0],glow=side.n[1];glow.box(x,1.25,z+.1,W,1,.03,'#7d95c9');g.box(x,1.2,z+.11,W+.14,.07,.06,'#fff').box(x,2.25,z+.11,W+.14,.07,.06,'#fff').box(x,1.2,z+.12,.05,1.05,.05,'#fff')}  // 窓(夕方)
  side.w[1].box(.1,1.25,3.4,.03,1,1.6,'#7d95c9');side.w[0].box(.12,1.2,3.4,.06,.07,1.74,'#fff').box(.12,2.25,3.4,.06,.07,1.74,'#fff').box(.12,1.2,3.4,.05,1.05,.05,'#fff');
  for(const[x,W]of[[3,1.7],[9.6,2.6]])for(const s of[-1,1])side.n[0].box(x+s*(W/2+.12),.7,.2,.3,1.75,.1,x<5?'#8fb08a':'#d98f6a');
  if(multi){ // 和室 : ちゃぶ台・仏だん・座布団
    g.cyl(2.6,.28,3.4,.75,.07,'#8f5e33');for(const[a,b]of[[-.45,-.45],[.45,-.45],[-.45,.45],[.45,.45]])g.cyl(2.6+a,0,3.4+b,.05,.28,'#7d4f2e');F(2.6,3.4,1.2,1.2);for(const[a,b,c]of[[-1.15,0,'#8a5fb0'],[1.15,0,'#8a5fb0'],[0,1.15,'#c95f4a']])g.soft(2.6+a,0,3.4+b,.62,.09,.62,c);g.cyl(2.45,.35,3.3,.13,.13,'#5f8a5a').cyl(2.85,.35,3.5,.06,.1,'#fff');
    g.box(1.2,0,.42,1.1,.7,.6,'#5a3524').box(1.2,.7,.35,1,1,.45,'#3f2418').box(1.2,.8,.5,.8,.8,.2,'#d9b25c').box(1.2,.9,.62,.3,.4,.05,'#8a5a33').cyl(.85,.7,.62,.05,.14,'#fff').cyl(1.55,.7,.62,.05,.14,'#fff');F(1.2,.42,1.1,.65);g.box(3,.55,.12,.9,1.5,.03,'#fff')
  }else{
  g.box(1.55,.08,1.6,1.9,.28,2.7,'#9a6f49').soft(1.55,.3,1.7,1.8,.26,2.4,'#fff').soft(1.55,.42,2.05,1.86,.2,1.75,'#5f8fc4').soft(1.55,.5,.75,1.1,.18,.5,'#fff').box(1.55,.1,.2,1.9,.85,.12,'#7d5636');F(1.55,1.6,1.9,2.75);
  g.box(2.95,0,.55,.6,.55,.6,'#a87a50').cyl(3.12,.55,.42,.06,.22,'#caa').add('cone',3.12,.9,.42,.34,.26,.34,'#ffe9b8');F(2.95,.55,.6,.6);
  }
  g.box(.45,0,5.2,.75,1.5,2.1,'#e8dcc3').box(.84,.05,4.7,.03,1.38,1,'#d3c09a').box(.86,.05,5.7,.03,1.38,1,'#dccba8');F(.45,5.2,.75,2.1);
  g.box(9.5,-.02,3.1,3.3,.035,2.3,'#c95f4a').box(9.5,-.015,3.1,2.9,.035,1.9,'#e58b6b');
  g.soft(6.75,.1,2.7,.95,.42,2.5,'#4d8f86').soft(6.42,.35,2.7,.35,.62,2.5,'#3f7c74').soft(6.8,.3,1.5,.9,.4,.28,'#3f7c74').soft(6.8,.3,3.9,.9,.4,.28,'#3f7c74').soft(6.75,.5,2.1,.34,.3,.42,'#f2c14e');F(6.72,2.7,.98,2.6);
  g.box(9.3,0,.5,2.2,.45,.6,'#7d5636');F(9.3,.5,2.2,.6);
  // 丈夫なテーブル(安全な場所)
  g.box(11,.86,4.4,2.3,.1,1.4,'#a8713f').box(11,.78,4.4,2.1,.08,1.2,'#8f5e33');for(const[a,b]of[[-1,-.55],[1,-.55],[-1,.55],[1,.55]]){g.box(11+a,0,4.4+b,.14,.8,.14,'#8f5e33');F(11+a,4.4+b,.12,.12)}
  for(const[x,z,r]of[[9.55,4.2,1],[12.45,4.6,-1]]){g.box(x,.4,z,.42,.06,.42,'#c98d55').box(x-r*.2,.4,z,.05,.55,.42,'#c98d55');for(const[a,b]of[[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]])g.box(x+a,0,z+b,.05,.4,.05,'#a8713f');F(x,z,.42,.42)}
  g.cyl(6.5,0,.55,.22,.36,'#c4613f').add('ico',6.5,.75,.55,.8,.9,.8,'#4b9a5e').add('ico',6.62,1.1,.5,.5,.55,.5,'#5cb070');F(6.5,.55,.5,.5);
  g.box(15.1,0,.5,4.2,.85,.8,'#f1efe9').box(15.1,.85,.5,4.24,.06,.84,'#8b9199');for(let i=0;i<6;i++)g.box(13.35+i*.7,.12,.91,.6,.62,.02,i%2?'#e3ddd0':'#eae5da').box(13.35+i*.7,.62,.93,.2,.03,.03,'#9aa3a8');g.box(14.1,.87,.5,.9,.06,.5,'#5d666c').box(14.1,.9,.2,.06,.35,.06,'#c4ccd2').box(14.1,1.2,.32,.06,.05,.28,'#c4ccd2');g.box(16.2,.91,.5,1.05,.05,.62,'#30383e');for(const a of[-.26,.26])g.cyl(16.2+a,.95,.5,.17,.03,'#15191c');side.n[0].box(15,1.6,.28,2.2,.6,.45,'#e3ddd0');F(15.1,.5,4.2,.85);
  g.soft(1.15,0,10.95,2,.62,1.6,'#fff').box(1.15,.5,10.95,1.6,.06,1.2,'#7fd0e6').cyl(3.3,0,11.5,.32,.35,'#f2b84b');F(1.15,10.95,2.05,1.65);g.box(.3,0,8.5,.4,.75,.6,'#fff');side.w[0].box(.14,1.2,8.6,.04,.7,.6,'#cfe6ee');F(.3,8.5,.4,.6);
  g.soft(5.1,0,11.2,.55,.42,.75,'#fff').box(5.1,.2,11.72,.6,.7,.26,'#fff').cyl(5.1,.4,11.1,.24,.05,'#e5e0ea');F(5.1,11.35,.6,1);
  if(multi){K.up(7.15,11.35);g.box(9.9,0,8.6,.9,.95,.7,'#fff').cyl(9.9,.4,8.93,.25,.04,'#7f9aa8').box(9.9,.95,8.6,.9,.04,.7,'#dfe6ea');F(9.9,8.6,.9,.7);g.box(9.3,0,10.55,1.5,.62,.5,'#c98d55').box(9.3,.08,10.29,.62,.48,.02,'#a8713f');F(9.3,10.55,1.5,.5)}else{
  g.box(7.2,.7,11.45,1.6,.07,.75,'#d9a871');for(const a of[-.72,.72])g.box(7.2+a,0,11.45,.07,.7,.7,'#c08d56');g.box(7.2,.77,11.6,.5,.34,.04,'#30383e');F(7.2,11.45,1.6,.75);g.box(8.3,-.02,9.7,1.9,.03,1.3,'#7fb8d8');
  if(st.fam.baby){g.box(9.75,.35,9.7,1,.12,1.7,'#fff').soft(9.75,.45,9.7,.86,.14,1.5,'#ffe3ea');for(let i=0;i<9;i++)for(const a of[-.48,.48])g.box(9.75+a,.3,8.95+i*.19,.035,.5,.035,'#fff');F(9.75,9.7,1.05,1.75)}else{g.soft(9.75,.05,9.75,1.1,.32,1.9,'#fff').soft(9.75,.26,10,1.14,.16,1.4,'#f2c14e').soft(9.75,.3,9.05,.7,.14,.36,'#fff');F(9.75,9.75,1.1,1.9)}
  }
  for(const y of[.35,.85,1.35])g.box(10.95,y,10.3,.62,.05,2.9,'#9a8063');for(const z of[8.9,11.7])g.box(10.95,0,z,.6,1.5,.06,'#7d664c');g.box(10.95,.4,9.3,.42,.34,.5,'#c99a66').box(10.95,.9,11.2,.42,.3,.6,'#b98754');F(10.95,10.3,.62,2.9);g.box(12.95,0,11.5,.8,.55,.7,'#c99a66').box(12.95,.55,11.5,.6,.4,.5,'#d9ae7c');F(12.95,11.5,.8,.7);
  g.box(13.88,0,10.9,.5,.95,1.6,'#a8713f').box(14.14,.1,10.5,.02,.75,.7,'#c08d56').box(14.14,.1,11.3,.02,.75,.7,'#c08d56');F(13.88,10.9,.5,1.6);g.box(13.62,1.15,8.7,.06,.42,.5,'#e9edf0');g.box(17.5,-.01,8.9,.7,.03,.7,'#7a9c6b');for(const a of[0,.22])g.soft(15.5+a,0,11.5,.13,.09,.3,'#d9302c');g.box(17.75,0,11.3,.3,.9,.3,'#5d6b74');F(17.75,11.3,.35,.35);
  side.n[0].box(5,1.4,.1,.8,.55,.04,'#8a5a33').box(5,1.45,.13,.66,.42,.03,'#9ed0e6').box(12.9,1.3,.1,.5,.7,.03,'#fff').box(12.9,1.62,.12,.4,.3,.01,'#7cc3ea').box(12.9,1.36,.12,.4,.2,.01,'#b4cd90');
  side.e[1].box(17.9,1.25,9.4,.03,1,1.4,'#7d95c9');side.e[0].box(17.88,1.2,9.4,.06,.07,1.54,'#fff').box(17.88,2.25,9.4,.06,.07,1.54,'#fff');
  for(const[x,W]of[[8.3,1.6],[2.2,1.2]]){side.s[1].box(x,1.3,11.9,W,.9,.03,'#7d95c9');side.s[0].box(x,1.25,11.88,W+.14,.07,.06,'#fff').box(x,2.2,11.88,W+.14,.07,.06,'#fff')}

  furn(4.6,.48,2,.75,2.05,q=>{q.box(0,0,0,2,2.05,.75,'#8f5e33').box(-.5,.1,.385,.94,1.85,.02,'#a8713f').box(.5,.1,.385,.94,1.85,.02,'#a8713f').box(-.1,1,.41,.05,.2,.03,'#e5c07a').box(.1,1,.41,.05,.2,.03,'#e5c07a')},'z',{name:'タンス'});
  w.shelf=furn(11.7,.42,1.3,.5,2.1,q=>{q.box(0,0,-.2,1.3,2.1,.06,'#7d5636');for(const a of[-.63,.63])q.box(a,0,0,.05,2.1,.46,'#8f5e33');const cs=['#d9513a','#3f7fc4','#f2b13e','#3aa37a','#8a5fb0','#e8e2d2'];for(let r=0;r<5;r++){q.box(0,r*.5+.03,0,1.26,.05,.46,'#8f5e33');if(r<4)for(let i=0;i<9;i++)q.box(-.54+i*.13,r*.5+.08,.02,.1,.28+((i*7+r)%4)*.03,.3,cs[(i*5+r*3)%6])}},'z',{name:'本だな'});
  furn(17.45,1.5,.9,.95,1.95,q=>{q.soft(0,0,0,.9,1.95,.95,'#dfe6ea').box(-.46,1.2,0,.02,.02,.9,'#9aa7b0').box(-.48,1.35,.32,.03,.4,.05,'#8b979f').box(-.48,.7,.32,.03,.4,.05,'#8b979f').box(-.47,1.6,-.15,.02,.16,.14,'#f2c14e')},'-x',{name:'冷ぞう庫'});
  furn(9.3,.5,1.5,.18,.85,q=>{q.box(0,.46,0,1.5,.85,.07,'#15191c').box(0,.5,.04,1.4,.75,.01,'#3f6d8f').box(0,.44,0,.5,.05,.18,'#15191c')},'z',{name:'テレビ',soft:true});
  furn(17.6,4,.55,1.7,1.9,q=>{q.box(0,0,0,.55,.9,1.7,'#a8713f').box(.05,.9,0,.42,1,1.7,'#8f5e33');for(let i=0;i<5;i++)q.cyl(-.18,1.0,-.65+i*.32,.1,.14,'#fff').cyl(-.18,1.45,-.65+i*.32,.09,.18,i%2?'#7fc3dc':'#fff')},'-x',{name:'食器だな',glass:true});
  scenery(K,st,0);K.end();return K}

// ===== 2階 : 寝室・子ども部屋・ろうか =====
function house2(w,st){const K=kit(w,1,14,9),{g,side,wall,F,furn}=K;K.wc='#eaf0ec';K.wood(0,0,7,6.5,'#c9a27a','#c19870');K.wood(7,0,14,6.5,'#e0bf90','#d9b684');K.wood(0,6.5,14,7.78,'#c18f5c','#b98754');K.wood(0,7.78,1.95,9,'#c18f5c','#b98754');K.wood(5.45,7.78,14,9,'#c18f5c','#b98754');K.outer();
  wall(0,6.5,4.6,6.5);wall(5.7,6.5,8.3,6.5);wall(9.4,6.5,14,6.5);wall(7,0,7,6.5);K.down(2,8.42);
  K.win('n',3,1.9,1.25,1,'#7f93c4');K.win('n',9.1,1.7,1.25,1,'#f2b13e');K.win('w',3.6,1.6);K.win('e',3.4,1.6);K.win('s',11,1.4,1.3,.8);
  g.box(1.55,.08,1.6,1.9,.28,2.7,'#9a6f49').soft(1.55,.3,1.7,1.8,.26,2.4,'#fff').soft(1.55,.42,2.05,1.86,.2,1.75,'#5f8fc4').soft(1.55,.5,.75,1.1,.18,.5,'#fff').box(1.55,.1,.2,1.9,.85,.12,'#7d5636');F(1.55,1.6,1.9,2.75);
  g.box(2.95,0,.55,.6,.55,.6,'#a87a50').cyl(3.12,.55,.42,.06,.22,'#caa').add('cone',3.12,.9,.42,.34,.26,.34,'#ffe9b8');F(2.95,.55,.6,.6);
  g.box(.45,0,5.2,.75,1.5,2.1,'#e8dcc3').box(.84,.05,4.7,.03,1.38,1,'#d3c09a').box(.86,.05,5.7,.03,1.38,1,'#dccba8');F(.45,5.2,.75,2.1);
  g.box(3.6,-.02,3.3,2.2,.03,1.7,'#8f9fd0');g.box(6.62,0,4.3,.5,.72,1.2,'#e3cfae').cyl(6.78,1.35,4.3,.36,.04,'#bfe0ee').soft(6,0,4.3,.4,.42,.4,'#e8839a');F(6.62,4.3,.5,1.2);
  if(st.fam.baby){g.box(2.95,.35,5.1,1,.12,1.7,'#fff').soft(2.95,.45,5.1,.86,.14,1.5,'#ffe3ea');for(let i=0;i<9;i++)for(const a of[-.48,.48])g.box(2.95+a,.3,4.35+i*.19,.035,.5,.035,'#fff');F(2.95,5.1,1.05,1.75)}
  furn(5.75,.48,1.6,.75,2.05,q=>{q.box(0,0,0,1.6,2.05,.75,'#8f5e33').box(-.4,.1,.385,.74,1.85,.02,'#a8713f').box(.4,.1,.385,.74,1.85,.02,'#a8713f').box(-.08,1,.41,.05,.2,.03,'#e5c07a').box(.08,1,.41,.05,.2,.03,'#e5c07a')},'z',{name:'洋服だんす'});
  // 子ども部屋
  g.box(8.7,.7,.5,1.7,.07,.75,'#d9a871');for(const a of[-.76,.76])g.box(8.7+a,0,.5,.07,.7,.7,'#c08d56');g.box(8.7,.77,.3,.5,.34,.04,'#30383e').soft(8.7,.02,1.2,.45,.45,.45,'#3f7fc4');F(8.7,.5,1.7,.75);
  g.soft(13.3,.05,1.6,1.1,.32,2,'#fff').soft(13.3,.26,1.9,1.14,.16,1.45,'#f2c14e').soft(13.3,.3,.85,.7,.14,.36,'#fff');F(13.3,1.6,1.1,2);g.box(10.4,-.02,3.9,2.6,.03,1.8,'#7fb8d8').cyl(10.4,.01,3.9,.6,.02,'#f2c14e');g.box(12.9,0,5.9,1.2,.45,.7,'#e8574a').box(12.9,.45,5.9,1.24,.06,.74,'#fff').add('ball',12.6,.62,5.9,.3,.3,.3,'#3aa37a').add('ball',13.1,.6,5.8,.26,.26,.26,'#f2c14e');F(12.9,5.9,1.2,.7);
  furn(11.2,.42,1.3,.5,1.9,q=>{q.box(0,0,-.2,1.3,1.9,.06,'#c9a27a');for(const a of[-.63,.63])q.box(a,0,0,.05,1.9,.46,'#e0bf90');const cs=['#e8574a','#f2b13e','#3aa37a','#4f8fd6','#8a5fb0'];for(let r=0;r<4;r++){q.box(0,r*.55+.03,0,1.26,.05,.46,'#e0bf90');if(r<3)for(let i=0;i<8;i++)q.box(-.52+i*.14,r*.55+.08,.02,.11,.3+((i*7+r)%4)*.03,.3,cs[(i*3+r*2)%5])}},'z',{name:'子ども部屋の本だな'});
  side.n[0].box(12.6,1.3,.12,.9,.65,.03,'#bfe0ee').box(12.6,1.35,.14,.4,.4,.02,'#f28a2e');g.box(.35,0,7.4,.5,.8,.9,'#d3a876').cyl(.35,.8,7.4,.14,.24,'#fff').add('ico',.35,1.25,7.4,.4,.5,.4,'#5cb070');F(.35,7.4,.5,.9);
  if(st.floors>2)K.up(9.3,8.42);scenery(K,st,1);K.end();return K}
// ===== 3階 : 屋根うらの趣味の部屋 =====
function house3(w,st){const K=kit(w,2,11,8),{g,side,wall,F,furn}=K;K.wc='#e8dcc3';K.wood(0,0,11,6.78,'#a97b50','#a07248');K.wood(0,6.78,1.95,8,'#a97b50','#a07248');K.wood(5.45,6.78,11,8,'#a97b50','#a07248');K.outer();K.down(2,7.42);K.win('n',5.2,1.5,1.35,.8);K.win('e',3,1.6,1.3,.9);K.win('w',3,1.4,1.3,.9);
  for(let i=0;i<4;i++){side.n[0].box(1.4+i*2.75,2.3,.5,.16,.16,1,'#7d5636');side.w[0].box(.5,2.3,1+i*2,1,.16,.16,'#7d5636')}
  g.box(2.2,.72,.55,2.2,.07,.85,'#7d4f2e');for(const a of[-1,1])g.box(2.2+a,0,.55,.08,.72,.75,'#5f3a20');g.box(2.2,.79,.35,.8,.5,.05,'#1d2328').box(3,.79,.6,.3,.1,.4,'#e8e2d2').soft(2.2,.02,1.4,.5,.5,.5,'#5f3a20');F(2.2,.55,2.2,.85);
  g.box(6,-.02,3.6,3.4,.03,2.2,'#8a3f4a').box(6,-.015,3.6,3,.03,1.8,'#a85a60');g.soft(6,.08,4.9,1.8,.42,.8,'#c98d55').soft(6,.35,5.2,1.8,.5,.25,'#b0753e');F(6,4.95,1.8,.85);
  // 天体望遠鏡・ダンボール・模型
  for(const[a,b]of[[-.3,-.2],[.3,-.2],[0,.35]])g.add('cyl6',9.6+a*.6,.5,1.6+b*.6,.05,1.05,.05,'#5d666c',0,b*.7,-a*.7);g.add('cyl',9.6,1.25,1.5,.2,1.1,.2,'#e9efef',0,-1).add('cyl',9.6,1.5,1.1,.25,.12,.25,'#33414c',0,-1);F(9.6,1.6,.7,.7);
  for(const[x,z,h,s]of[[10.4,6.9,.6,.9],[9.4,7.3,.5,.8],[10.4,6,.5,.7]]){g.box(x,0,z,s,h,s*.85,'#c99a66').box(x,h,z,.12,.012,s*.85,'#f1e3c6');F(x,z,s,s*.85)}g.box(10.4,.6,6.9,.7,.4,.6,'#b98754');
  furn(8,.45,1.5,.55,2.1,q=>{q.box(0,0,-.22,1.5,2.1,.06,'#5f3a20');for(const a of[-.73,.73])q.box(a,0,0,.05,2.1,.5,'#7d4f2e');const cs=['#7d3743','#33506b','#8a7a5c','#2f6f5a','#b98754'];for(let r=0;r<5;r++){q.box(0,r*.5+.03,0,1.46,.05,.5,'#7d4f2e');if(r<4)for(let i=0;i<11;i++)q.box(-.64+i*.125,r*.5+.08,.02,.1,.3+((i*5+r)%4)*.03,.32,cs[(i*3+r)%5])}},'z',{name:'大きな本だな'});
  scenery(K,st,2);K.end();return K}

// ===== アパート・マンション : 細長い間取り。ベランダ→LDK→ろうか→玄関 =====
function flat(w,st){const K=kit(w,0,8.5,15,[3.72,4.78]),{g,side,wall,F,furn}=K;K.wc='#eef0f1';g.box(4.25,-.5,7.5,9,.38,15.5,'#8f959a');
  K.wood(0,0,8.5,6,'#ddc7a4','#d6be99');K.wood(3.6,6,4.9,13.5,'#c9ae88','#c2a67f');K.wood(0,6,3.6,10.5,'#cdb79a','#c6af90');K.wood(4.9,6,8.5,10.5,'#cdb79a','#c6af90');K.floor(0,10.5,3.6,15,'#d5e4ea','#c8dae2',[.45,.45]);K.floor(4.9,10.5,8.5,12.7,'#e6e0ea','#d9d1df',[.44,.44]);K.floor(4.9,12.7,8.5,15,'#a7abb0');K.floor(3.6,13.5,4.9,15,'#5d666c','#646e75',[.43,.5]);K.outer();
  wall(0,6,3.7,6);wall(4.8,6,8.5,6);wall(3.6,6,3.6,9);wall(3.6,10.1,3.6,11.6);wall(3.6,12.6,3.6,15);wall(4.9,6,4.9,9);wall(4.9,10.1,4.9,11.2);wall(4.9,12.1,4.9,12.85);wall(4.9,14.1,4.9,15);wall(0,10.5,3.6,10.5);wall(4.9,10.5,8.5,10.5);wall(4.9,12.7,8.5,12.7);
  // ベランダへ出る大きな窓
  K.win('n',5,3.6,.18,2.05,'#9fb0b8');K.win('w',8.6,1.3,1.35,.8);g.box(4.25,-.12,-.85,8.6,.12,1.6,'#b9bfc4').box(4.25,-.1,-1.6,8.6,1.05,.1,'#dfe4e7').cyl(1,0,-.9,.24,.3,'#c4613f').add('ico',1,.55,-.9,.6,.7,.6,'#5cb070').box(7.3,.0,-.8,.9,.7,.45,'#eef2f4');
  // LDK
  g.box(3,-.02,2.4,2.7,.035,2,'#6f9fb0').box(3,-.015,2.4,2.3,.035,1.6,'#8fbccb');g.soft(2.9,.1,3.75,2.4,.42,.95,'#e0a24a').soft(2.9,.35,4.08,2.4,.6,.32,'#c98a35').soft(1.8,.3,3.7,.26,.4,.9,'#c98a35').soft(4,.3,3.7,.26,.4,.9,'#c98a35').soft(2.3,.5,3.8,.42,.3,.3,'#33506b');F(2.9,3.78,2.5,1);g.box(3.1,0,.5,2,.42,.55,'#e8e2d2');F(3.1,.5,2,.55);
  g.box(5.6,.82,2.9,2.2,.09,1.3,'#f3f1ec').box(5.6,.75,2.9,2,.08,1.1,'#c9ae88');for(const[a,b]of[[-.95,-.5],[.95,-.5],[-.95,.5],[.95,.5]]){g.box(5.6+a,0,2.9+b,.12,.78,.12,'#c9ae88');F(5.6+a,2.9+b,.12,.12)}for(const[x,z,r]of[[5.1,1.85,-1],[6.1,4,1]]){g.box(x,.42,z,.42,.06,.42,'#33506b').box(x,.42,z+r*.2,.42,.5,.05,'#33506b');for(const[a,b]of[[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]])g.box(x+a,0,z+b,.04,.42,.04,'#9aa3a8');F(x,z,.42,.42)}
  g.box(8.05,0,3,.8,.85,2.5,'#40505c').box(8.05,.85,3,.84,.06,2.54,'#e8edef').box(8.05,.91,3.55,.6,.05,.95,'#1d2328');for(const a of[-.24,.24])g.cyl(8.05,.95,3.55+a,.16,.03,'#0f1315');g.box(8.05,.87,2.3,.5,.06,.7,'#8b9199').box(8.3,.9,2.3,.06,.35,.06,'#c4ccd2');side.e[0].box(8.25,1.65,3,.4,.6,2.4,'#dfe4e7');F(8.05,3,.85,2.54);
  // 寝室
  g.box(1,.08,9.15,1.7,.25,2.3,'#8b9199').soft(1,.28,9.15,1.6,.24,2.2,'#fff').soft(1,.4,8.85,1.66,.2,1.6,'#c97a6a').soft(1,.46,9.95,1,.18,.45,'#fff');F(1,9.15,1.7,2.35);g.box(2.1,0,10.15,.42,.5,.4,'#d6be99').add('cone',2.1,.68,10.2,.24,.24,.24,'#ffe9b8');F(2.1,10.15,.42,.4);g.box(.4,0,6.7,.6,1.5,1.1,'#dfe4e7').box(.71,.05,6.7,.02,1.38,1,'#c4ccd2');F(.4,6.7,.6,1.1);
  // 仕事・子ども部屋
  g.box(6,.7,6.5,1.6,.06,.7,'#f3f1ec');for(const a of[-.72,.72])g.box(6+a,0,6.5,.06,.7,.6,'#9aa3a8');g.box(6,.76,6.3,.7,.42,.04,'#1d2328').soft(6,.02,7.2,.46,.46,.46,'#40505c');F(6,6.5,1.6,.7);g.box(6.3,-.02,9,1.7,.03,1.3,'#a8c98f');
  if(st.fam.baby){g.box(7.85,.35,7.8,1,.12,1.7,'#fff').soft(7.85,.45,7.8,.86,.14,1.5,'#ffe3ea');for(let i=0;i<9;i++)for(const a of[-.48,.48])g.box(7.85+a,.3,7.05+i*.19,.035,.5,.035,'#fff');F(7.85,7.8,1.05,1.75)}else{g.soft(7.85,.05,7.8,1,.32,1.9,'#fff').soft(7.85,.26,8.05,1.04,.16,1.4,'#7fb8d8').soft(7.85,.3,7.1,.65,.14,.36,'#fff');F(7.85,7.8,1,1.9)}
  // 風呂・洗面・トイレ・物置
  g.soft(1.15,0,14,2,.6,1.5,'#fff').box(1.15,.48,14,1.6,.06,1.1,'#7fd0e6');F(1.15,14,2.05,1.55);g.box(.4,0,11.1,.65,.95,.65,'#fff').cyl(.4,.95,11.1,.24,.03,'#8b9199').box(1.6,0,10.85,.8,.75,.45,'#f3f1ec').box(1.6,1.2,10.62,.7,.6,.03,'#cfe6ee');F(.4,11.1,.65,.65);F(1.6,10.85,.8,.45);
  g.soft(6.6,0,11.75,.55,.42,.75,'#fff').box(6.6,.2,12.35,.6,.7,.26,'#fff').cyl(6.6,.4,11.65,.24,.05,'#e5e0ea');F(6.6,11.95,.6,1.1);
  for(const y of[.35,.85,1.35])g.box(8.1,y,13.9,.6,.05,2,'#8b9199');for(const z of[12.92,14.88])g.box(8.1,0,z,.6,1.5,.05,'#5d666c');F(8.1,13.9,.62,2.1);g.box(6.1,0,14.6,.9,.55,.6,'#c99a66').box(6.1,.55,14.6,.7,.4,.5,'#d9ae7c');F(6.1,14.6,.9,.6);
  // 玄関
  g.box(4.72,0,14.35,.2,.9,.9,'#e8e2d2');for(const a of[0,.2])g.soft(3.98+a,0,13.95,.12,.09,.28,'#3f7fc4');g.box(4.79,1.3,12.55,.05,.4,.45,'#e9edf0');side.w[0].box(.12,1.5,2.4,.04,.7,1,'#8fbccb').box(.13,1.55,2.4,.04,.35,.9,'#e0a24a');
  w.shelf=furn(.95,.42,1.3,.5,2.1,q=>{q.box(0,0,-.2,1.3,2.1,.05,'#fff');for(const a of[-.63,.63])q.box(a,0,0,.05,2.1,.46,'#f3f1ec');const cs=['#33506b','#e0a24a','#c97a6a','#6f9fb0','#8b9199'];for(let r=0;r<5;r++){q.box(0,r*.5+.03,0,1.26,.05,.46,'#f3f1ec');if(r<4)for(let i=0;i<8;i++)q.box(-.52+i*.14,r*.5+.08,.02,.11,.28+((i*7+r)%4)*.03,.3,cs[(i*3+r)%5])}},'z',{name:'本だな'});
  furn(3.1,.5,1.5,.18,.85,q=>{q.box(0,.43,0,1.5,.85,.07,'#15191c').box(0,.47,.04,1.4,.75,.01,'#3f6d8f').box(0,.41,0,.5,.05,.18,'#15191c')},'z',{name:'テレビ',soft:true});
  furn(8,4.9,.8,.8,1.85,q=>{q.soft(0,0,0,.8,1.85,.8,'#33414c').box(-.41,1.1,0,.02,.02,.76,'#5d666c').box(-.43,1.25,.28,.03,.4,.05,'#9aa7b0').box(-.43,.6,.28,.03,.4,.05,'#9aa7b0')},'-x',{name:'冷ぞう庫'});
  furn(8.2,.95,.5,1.2,1.8,q=>{q.box(0,0,0,.5,.9,1.2,'#c9ae88').box(.05,.9,0,.38,.9,1.2,'#b99a70');for(let i=0;i<4;i++)q.cyl(-.16,1,-.45+i*.3,.09,.14,'#fff').cyl(-.16,1.4,-.45+i*.3,.08,.16,i%2?'#7fc3dc':'#fff')},'-x',{name:'食器だな',glass:true});
  furn(2.7,6.48,1.4,.7,1.95,q=>{q.box(0,0,0,1.4,1.95,.7,'#f3f1ec').box(-.35,.08,.36,.66,1.8,.02,'#dfe4e7').box(.35,.08,.36,.66,1.8,.02,'#dfe4e7').box(-.06,.9,.38,.03,.3,.03,'#8b9199').box(.06,.9,.38,.03,.3,.03,'#8b9199')},'z',{name:'洋服だんす'});
  scenery(K,st,0);K.end();return K}

// 場所のデータ : act=日常の行動 [立つ所x,z, 演技のx,z,向き, ゆれが来た時のx,z]
function buildHouse(st){const apt=st.home==='apt',n=apt?1:st.floors,multi=n>1,w=new World(apt?8.5:n>1?n*FL:18,apt?15:12);w.scene.background=new THREE.Color('#2b3f52');w.falls=[];w.fl=[];w.stairs=[];
  const A=FL,B=FL*2;if(apt)flat(w,st);else{house1(w,st,multi);if(n>1)house2(w,st);if(n>2)house3(w,st)}
  if(n>1)w.stairs.push({lo:0,a:[6.75,11.0,Math.PI/2,7.15,11.35],b:[A+5.9,8.35,-Math.PI/2,A+5.4,8.42]});if(n>2)w.stairs.push({lo:1,a:[A+8.85,8.35,Math.PI/2,A+9.3,8.42],b:[B+5.9,7.35,-Math.PI/2,B+5.4,7.42]});
  const door=new THREE.Group(),dw=apt?1:1.5;door.position.set(apt?3.75:15.18,0,apt?15:12);door.add(new Geo().box(dw/2+.01,0,0,dw,1.5,.09,apt?'#4a6a78':'#7d4f2e').box(dw/2,.75,.06,dw*.72,.55,.02,apt?'#3b5663':'#5f3a20').box(dw*.88,.72,.08,.06,.2,.06,'#e5c07a').mesh());door.scale.y=1.4;w.scene.add(door);w.door=door;
  const b2=multi?A:0,b3=n>2?B:b2;
  w.L=apt?{start:[4.25,4.9,Math.PI*.9],table:[4.5,6.7,2.25,3.55],tc:[5.6,2.9],
    act:{cook:[7.25,3.5,7.35,3.5,Math.PI/2,7.25,3.45],bath:[2.2,12.7,1.25,13.8,.6,2.6,12.2],sleep:[2.2,9,1,9.1,Math.PI,2.45,9.55],tv:[2.9,3,2.9,3.6,Math.PI,2.9,2.8],toilet:[6.5,11.05,6.6,11.45,Math.PI,6,11.1]},yaw:{cook:-.5,bath:.5,sleep:.4,tv:.5,toilet:.5,walk:0},pan:[8,3.75],fire:[8,1,3.6],gas:[7.25,2.5],gasV:[7.25,2.4],
    prep:{fix:[.95,1.1],shoes:[2.15,8.3],map:[4.1,6.9],meet:[4.2,2.6],bag:[4.3,14.2],memo:[7.5,4.9],store:[7.2,13.3],phone:[5.6,2.9]},shoes:[4.05,13.95],pshoes:[2.4,9.2],door:[4.25,14.5],exit:[4.25,14.55],breaker:[4.55,12.55],meet:[4,11.2,.5,1.2],glass:[[6.9,1.05,1.2,.9],[4.4,.75,1.5,.7],[6.5,5.55,1.3,.6],[1.6,5.2,1.6,.9],[4.05,7.6,.5,1]],
    fam:{partner:[6.4,4.85,.4],child:[6.9,9.3,2.4],elder:[1.1,3,1],baby:[7.85,7.85],dog:[4.5,1.7]},
    items:[['water',7.6,13.25,.95],['food',7.6,13.9,.95],['toilet',7.6,14.5,.95],['battery',5.6,6.95,.75],['light',3.9,12.85,1],['radio',3.8,.85,.5],['aid',7.55,2.2,.95],['blanket',1.6,9.1,.75],['power',2.1,9.7,.55],['cash',3.2,10.15,.1],['whistle',4.6,13.4,.4],['gloves',5.5,14.4,.6],['mask',1.6,11.3,.85],['bags',7.55,2.9,.95],['rain',3.95,10.8,1],['cards',2.3,3.1,.55],['snack',6.2,2.9,.95],['helmet',4.7,13.6,1.1]],med:[5,2.9,.95],bab:[6.9,8.4,.1],pet:[.6,4.7,.05]}
  :{start:[9.2,5.6,Math.PI*.86],table:[9.9,12.1,3.7,5.1],tc:[11,4.4],
    act:{cook:[16.2,1.35,16.2,1.3,Math.PI,16.2,1.45],bath:[1.7,9.8,1.2,10.75,1.2,2.5,10.4],sleep:[b2+2.75,2.4,b2+1.55,1.95,0,b2+2.9,2.6],tv:[7.6,2.7,7,2.7,Math.PI/2,7.55,2.7],toilet:[5.1,10.45,5.1,11.05,Math.PI,5.1,10.4]},yaw:{cook:.5,bath:2.4,sleep:2.6,tv:2.5,toilet:2.6,walk:0},pan:[16.46,.5],fire:[16.2,1,.55],gas:[16.2,1.4],gasV:[15.5,1.4],
    prep:{fix:[11.7,1.1],shoes:[b2+3.4,1.75],map:[12.9,.95],meet:[10,3.2],bag:[16.6,10.6],memo:[16.9,1.5],store:[11.6,10.3],phone:[11,4.4]},shoes:[15.6,11.35],pshoes:[b2+3.4,2.2],door:[15.95,11.5],exit:[15.9,11.55],breaker:[14.1,8.75],meet:[14.8,8.6,1.6,.8],glass:[[14.9,3.6,1.9,1.5],[9,6.86,1.8,.5],[3.9,5,1.1,1],[15.95,7.3,.85,.8],...(multi?[[A+3.4,3.5,1.3,1],[A+9.3,5.6,1.2,.8]]:[]),...(n>2?[[B+5.2,1.2,1.4,.9]]:[])],
    fam:{partner:[12.9,2.2,.4],child:multi?[A+10.4,3.9,2.4]:[8.3,9.6,2.4],elder:multi?[3.9,3.9,-1]:[3.9,3.6,1],baby:multi?[A+2.95,5.15]:[9.75,9.75],dog:[7.9,1.4]},
    items:[['water',10.95,9.1,.95],['water',13.35,1.35,.1],['food',10.95,9.9,.95],['toilet',10.95,10.7,.95],['light',13.9,10.4,1],['aid',12.75,1.15,.3],['cash',5.5,3.5,.1],['whistle',17.45,9,.3],['gloves',12.8,11.15,1],['mask',13.9,11.2,1],['bags',14.95,.75,.95],['rain',17.4,10.5,.4],['snack',13.5,.75,.95],['helmet',16.9,11.4,.9],
      ...(multi?[['battery',A+9.1,.95,.75],['power',A+2.95,.75,.6],['blanket',A+1.05,5.5,.5],['cards',A+9.9,4.4,.1],...(n>2?[['radio',B+3,.95,.8]]:[['radio',10.35,.7,.55]])]
        :[['battery',7.7,11.3,.75],['radio',10.35,.7,.55],['blanket',1.05,5.5,.5],['power',2.95,.75,.6],['cards',6.8,3.3,.55]])],med:[11,4.35,.95],bab:multi?[A+4.2,5.6,.1]:[9.1,10.9,.1],pet:[8.3,5.9,.05]};
  w.glow={material:{color:{set:c=>w.fl.forEach(K=>K.GM.forEach(m=>m.material.color.set(c)))}}};w.cur=0;w.fl.forEach(K=>K.grp.visible=K.n===0);
  // いまいる階だけを映し、カメラと主人公の間にある物を消す
  w.see=(c,p)=>{const n=Math.min(w.fl.length-1,floorOf(p.x));w.cur=n;w.fl.forEach(K=>K.grp.visible=K.n===n);const K=w.fl[n],V=(k,v)=>K.SM[k].forEach(m=>m.visible=v);V('n',c.z>.05);V('w',c.x-K.ox>.05);V('s',c.z<K.D-.05);V('e',c.x-K.ox<K.W-.05);w.door.visible=n===0&&(c.z<K.D-.05||w.door.rotation.y>1);for(const a of w.actors)a.g.visible=floorOf(a.pos.x)===n;
    for(const f of[...w.falls,...K.occ])f.p.visible=true};  // 1人称なので、前にある家具を消さない
  // 丈夫なテーブルの天板: 立ったままでは通れない。しゃがむと下にもぐれる
  {const T=w.L.table;w.solid((T[0]+T[1])/2,(T[2]+T[3])/2,T[1]-T[0],T[3]-T[2],{crawl:true})}
  return w}

// ===== 家のシーン =====
let Hero0=null;
const House={
  start(){const st=G.st;st.bag=[];st.hearts=3;st.fl={};st.prep=[];st.order=[];st.done={};st.quakeOK=null;st.guardT=null;st.fam0=null;st.checked=new Set();st.plan=null;st.meetPlace=null;st.contact=null;st.foodSwap=null;st.aftOK=st.aftTown=0;CAP=5;
    // 前のプレイの状態を残さない (T13)
    this.fire=null;this.ah=0;this.dark=false;this.pan=null;this.jam=0;this.left=new Set();Town.ad=0;
    const w=this.w=G.world=buildHouse(st);
    const p=new Actor({shirt:'#1fb8a4',pants:'#33506b',hair:'#3a2a22',style:'short'}).set(w.L.start[0],w.L.start[1]);w.addActor(p);Hero0=p;Hero.enter(w,p);Hero.slow=1;G.cine=G.camT=null;p.dir=w.L.start[2];p.g.rotation.y=p.dir;R.pd=0;R.look3(p,w,0,true);
    w.hemi.intensity=.78;w.sun.intensity=.55;
    // 家族
    this.fam=[];const add=(id,n,a,x,z,d,o={})=>{if(typeof d==='object')o=d;a.set(x,z);w.addActor(a);this.fam.push({id,n,a,home:[x,z],...o})};
    const Q=w.L.fam;if(st.fam.partner)add('partner','パートナー',new Actor({shirt:'#e8839a',pants:'#5b5470',style:'bob',hair:'#5a3524',dir:Q.partner[2]}),...Q.partner);
    if(st.fam.child)add('child','ハル',new Actor({scale:.72,shirt:'#f2b13e',pants:'#3f6db0',hair:'#2a1d15',dir:Q.child[2]}),...Q.child);
    if(st.fam.elder)add('elder','おじいちゃん',new Actor({scale:.95,shirt:'#8a7a5c',pants:'#55504a',hair:'#dfe3e6',style:'bald',stick:true,dir:Q.elder[2]}),...Q.elder);
    if(st.fam.baby)add('baby','赤ちゃん',new Actor({scale:.46,shirt:'#ffd9e2',pants:'#ffd9e2',hair:'#8a5a3a'}),...Q.baby,{y:.5});
    if(st.fam.dog)add('dog','コロ',new Dog(),...Q.dog);
    this.fam.forEach(f=>{if(f.y){f.a.pos.y=f.y;f.a.pose='lie'}});
    // 持ち出す物 (災害の後、事前に場所を確かめた物だけが出てくる)
    this.items=w.L.items.slice();if(st.fam.elder)this.items.push(['med',...w.L.med]);if(st.fam.baby)this.items.push(['baby',...w.L.bab]);if(st.fam.dog)this.items.push(['pet',...w.L.pet]);
    this.supply=[...new Set(this.items.map(i=>i[0]))];
    this.stairs();
    this.calm()},
  // 物の場所をたしかめる (NPCに聞く・メモや地図を読む)。T1・T2
  check(ids,how){const st=G.st,nw=ids.filter(i=>this.supply.includes(i)&&!st.checked.has(i));nw.forEach(i=>st.checked.add(i));if(nw.length){Snd.p('ok');UI.toast(`確認済み：${nw.map(i=>ITEMS[i].n).join('・')}`,'yes');this.ptasks()}else UI.toast(how?`${how}：新しく分かった物はない`:'もう確認済みなのだ');if(nw.includes('food')&&st.foodSwap==null)setTimeout(()=>this.rolling(),900);return nw},
  // 非常食のローリングストック (T7)
  async rolling(){const st=G.st;if(G.phase!=='calm'||st.foodSwap!=null)return;if(G.pause||$('panel').className){setTimeout(()=>this.rolling(),500);return}const pl=G.play;const v=await UI.card({kick:'非常食を見てみた',title:'期限が、もうすぐ切れそう。交換しますか？',text:'ふだんから少し多めに買って、古い物から食べ、食べた分を買い足す「ローリングストック」がすすめられています。',opts:[{t:'新しい物と交換する',v:1,cls:'go'},{t:'このままにする',v:0}]});st.foodSwap=!!v;if(v){st.prep.push('food');UI.say('交換したのだ！ 古い方は、ふだんのごはんで食べればいいのだ。','happy')}else UI.say('期限が切れると、いざという時に食べられないかもしれないのだ…。','worry');this.ptasks();G.play=pl||G.phase==='calm'},
  // ---- いつもの夜 (地震の前の備え) ----
  calm(){const w=this.w,st=G.st;G.phase='calm';G.play=true;G.canDrop=false;UI.hud(true);UI.hearts();UI.bag(false);UI.timer(null);Snd.bgm('calm');UI.help('calm');UI.goal('地震の前：備えをしよう');
    const act=(x,z,label,verb,id,y)=>w.add({x,z,label,verb,y,kind:'do',pri:.2,far:8,act:()=>this.doing(id)});
    const L=w.L,ac=L.act,pr=L.prep,solo=this.solo=!st.fam.partner&&!st.fam.child&&!st.fam.elder;act(ac.cook[0],ac.cook[1],'料理','はじめる','cook',1);act(ac.bath[0],ac.bath[1],'お風呂','入る','bath',.8);act(ac.sleep[0],ac.sleep[1],'ベッド','ねる','sleep',.8);act(ac.tv[0],ac.tv[1],'ソファ','テレビを見る','tv',.8);act(ac.toilet[0],ac.toilet[1],'トイレ','入る','toilet',.8);
    // 備え : いくつでもできる (前は2つまでで、ほかの備えが画面から消えていた。T15・T17)
    const prep=(x,z,label,verb,id,fn,y=1.5)=>w.add({x,z,label,verb,y,kind:'prep',far:8,dur:.8,when:()=>!st.prep.includes(id),act:async o=>{const r=await fn(o);if(r===false)return;if(!st.prep.includes(id))st.prep.push(id);Snd.p('ok');this.ptasks()}});
    prep(...pr.fix,'本だな','つっぱり棒で固定する','fix',()=>{this.rods();UI.say('つっぱり棒で天井とのすきまをうめたのだ。これで、たおれにくいのだ！','happy')},1.9);
    prep(...pr.shoes,'まくら元','くつとライトを置く','shoes',()=>UI.say('くつを近くに置いたのだ。ガラスが割れても安心なのだ！','happy'),.4);
    prep(...pr.map,'ハザードマップ','避難場所と道を確かめる','map',()=>this.hazardMap(),1.6);
    prep(...pr.bag,'空の避難袋','玄関に用意する','bag',()=>UI.say('玄関に避難袋を用意したのだ。地震のあと、持ち出せる数が増えるのだ（5個→7個）。本当は、中身も入れておくとよいのだ！','happy',6000),.9);
    if(!solo)prep(...pr.meet,'家族会議','集合場所を決める','meet',()=>this.meeting(),1);
    else prep(...pr.meet,'スマホ','家族との連絡方法を決める','contact',()=>this.contact(),1);
    // 場所を確かめる方法 : メモ・収納マップ・スマホ（だれでも）＋家族がいれば家族に聞く
    const memo=(x,z,label,verb,ids,txt,y=1.3)=>w.add({x,z,label,verb,y,kind:'prep',far:6,dur:.6,act:()=>{this.check(ids,label);UI.say(txt,'happy',4200)}});
    {memo(...pr.memo,solo?'冷蔵庫のチェックリスト':'冷蔵庫の備えメモ','読む',['water','food','toilet','battery','power','mask'],'チェックリストで、水・非常食・トイレ・電池などの置き場所を確かめたのだ！',1.5);memo(...pr.store,'物置の収納マップ','読む',['light','helmet','gloves','bags','rain','whistle','aid'],'物置の収納マップで、懐中電灯やヘルメットの場所が分かったのだ！',1.5);memo(...pr.phone,'スマホのメモ','見る',['radio','blanket','cash','cards','snack','med','pet','baby'],'スマホに保存しておいた「置き場所メモ」を見たのだ！',1)}
    const TALK={partner:[['水と非常食と簡易トイレは、物置のたなにあるよ',['water','food','toilet']],[st.home==='apt'?'懐中電灯は、玄関の近くにかけてあるよ':'懐中電灯は、玄関のくつ箱の上だよ',['light']],['救急セットは台所のたなにしまったよ',['aid']],...(st.fam.baby?[['ミルクとおむつは、赤ちゃんのベッドのそばだよ',['baby']]]:[])],child:[['ヘルメットと軍手は、玄関に置いてあるよ。訓練で習った！',['helmet','gloves']],['おかし、台所にあるよね',['snack']],[st.home==='house'&&st.floors>1?'トランプ、2階のぼくの部屋だよ':'トランプ、ソファの近くだよ',['cards']],['ホイッスル、玄関のわきにかけてあるよ',['whistle']]],elder:[['わしの薬とお薬手帳は、テーブルの上じゃ',['med']],[st.home==='house'&&st.floors>1?'毛布なら、2階のおし入れじゃ':'毛布なら、寝室じゃ',['blanket']],['ラジオは、たなの上に置いてあるぞ',['radio']],['現金と小銭は、引き出しにしまってある',['cash']]],baby:[['ばぶー',[]],['すやすや…',[]]],dog:[['くぅーん（フードは、ろうかの近くのようだ）',['pet']],['ワン！',[]]]};
    for(const f of this.fam){let n=0;w.add({x:f.a.pos.x,z:f.a.pos.z,y:f.y?1.1:1.3,r:1.5,far:5,label:f.n,verb:f.id==='dog'?'なでる':'物の場所を聞く',kind:'fam',act:()=>{if(!f.y&&f.id!=='dog')f.a.face(Hero.a.pos.x-f.a.pos.x,Hero.a.pos.z-f.a.pos.z);const L=TALK[f.id],q=L[n++%L.length];bubble(f.a,q[0]);Snd.p('talk');if(q[1].length)this.check(q[1],f.n);else if(n>=L.length&&f.id!=='dog'&&f.id!=='baby')UI.toast(`${f.n}は、ほかの物の場所は知らないようだ`)}})}
    this.ptasks();this.ct=0;G.tick=dt=>{this.ct+=dt;if(this.ct>150&&G.play&&!Hero.busy&&!st.fl.h1){st.fl.h1=1;UI.say('災害は、いつ来るかわからないのだ。備えができたら、すきなことをえらぶのだ。','talk')}if(this.ct>240&&G.play&&!Hero.busy){this.doing('walk')}};
    setTimeout(()=>G.phase==='calm'&&this.intro(),500)},
  // はじめに : 何のために確かめ、備えるのか (T3)
  async intro(){const st=G.st;G.play=false;if(!G.howDone){G.howDone=1;await G.how();G.play=false}await UI.card({kick:`${MAP.name}・地震の前`,title:'備えの時間',text:'地震は、いつ来るか分かりません。大きなゆれのあとは、暗くて、あわてていて、物をゆっくりさがす時間はありません。',html:`<ul class="pl"><li><b>物の場所を確かめる</b>${this.solo?'チェックリスト・収納マップ・スマホのメモを見る':'家族に「〇〇はどこ？」と聞く・メモ・収納マップ・スマホのメモを見る'}。確かめた物だけ、地震のあとに見つけられます。</li><li><b>備える</b>本だなの固定・まくら元のくつ・ハザードマップ・${this.solo?'連絡方法':'家族会議'}・非常食の交換・避難袋</li><li><b>なぜ？</b>いざという時に、自分を守り、家族やまわりの人を助けられるからです。</li></ul><p class="tx">備えがすんだら、料理やお風呂など、すきなことをえらびましょう。そのあと地震が起きます。</p>`,opts:[{t:'備えを始める',v:1,cls:'go'}]});G.play=G.phase==='calm';UI.say(`${nm()}、まず物の場所を確かめるのだ！ 左上のリストで、何ができたか分かるのだ。${Keys.k1('list')}キーで「備えリスト」も見られるのだ。`,'happy',6500)},
  ptasks(){const st=G.st,P=k=>st.prep.includes(k),n=st.checked?.size||0,N=this.supply.length;if(G.phase!=='calm')return;UI.tasks([{t:`物の場所を確かめる（${n}/${N}）`,done:n>=N},{t:'本だなを固定する',done:P('fix')},{t:'まくら元にくつを置く',done:P('shoes')},{t:'ハザードマップで避難場所を決める',done:P('map')},this.solo?{t:'家族との連絡方法を決める',done:P('contact')}:{t:'家族会議で集合場所を決める',done:P('meet')},{t:'非常食の期限を確かめる',done:st.foodSwap!=null},{t:'避難袋を用意する',done:P('bag')},{t:'終わったら、すきなことをえらぶ',now:1}])},
  // 本だなに、つっぱり棒 (T12 : 前は固定しても何も表示されなかった)
  rods(){const f=this.w.shelf;if(!f||f.rod)return;const g=new Geo(),B=f.D,h=f.h,top=2.66;for(const s of[-1,1])g.box(s*f.W*.36,h,-B/2,.16,.04,.3,'#c4ccd2').cyl(s*f.W*.36,h+.04,-B/2,.045,top-h-.08,'#e9edf0').box(s*f.W*.36,top-.04,-B/2,.18,.04,.32,'#c4ccd2');g.box(0,top,-B/2,f.W+.3,.06,B+.2,'#efe9dc');const m=g.mesh();f.p.add(m);f.rod=m},
  // ハザードマップで避難場所と道を決める (T8)
  async hazardMap(){const st=G.st,v=MAP.v;G.play=false;const S=Object.entries(SHELTER);const c=document.createElement('canvas');c.width=320;c.height=254;MapS.thumb(c);
    let k=await UI.card({wide:1,kick:`${MAP.name}のハザードマップ`,title:'地震のとき、どこへ避難する？',html:`<div class="hz"><img alt="ハザードマップの模式図" src="${c.toDataURL()}"><div><p>${esc(MAP.feat)}</p><ul>${MAP.risk.map(r=>`<li>${esc(r)}</li>`).join('')}</ul><p class="srcs">出典：<a href="${SRC.tsunami[1]}" target="_blank" rel="noopener">${SRC.tsunami[0]}</a>・<a href="${SRC.elev[1]}" target="_blank" rel="noopener">${SRC.elev[0]}</a></p></div></div>`,col:1,opts:S.map(([k,s])=>({t:s.name,s:`${Object.entries(s.marks).map(([a,o])=>a+(o?'○':'×')).join(' ')}${s.el!=null?`　標高${s.el}m・海岸から${s.km}km`:''}`,v:k}))});
    if(!okGoal(v,k)){Snd.p('bad');await UI.card({cls:'over',title:`${SHELTER[k].name}は、えらばない方がいい`,text:`${esc(v.wrong[k]||SHELTER[k].how)}。マークの「×」は、その災害では使えないという意味です。`,opts:[{t:'もう一度えらぶ',v:1,cls:'go'}]});return this.hazardMap()}
    const path=shortest(v,HOME,SHELTER[k].node,false);st.plan={goal:k,path};Snd.p('great');UI.say(`${SHELTER[k].name}に決めたのだ！ ${SHELTER[k].how}。${MAP.lesson}`,'happy',6500);G.play=true},
  // 家族会議 : 家の中の集合と、はなれていた時の集合場所 (T8)
  async meeting(){const st=G.st,v=MAP.v;G.play=false;const ok=v.ok.map(k=>({t:SHELTER[k].name,s:'避難場所で会う',v:k}));const r=await UI.card({kick:'家族会議',title:'家族がはなれていた時、どこで会う？',text:'地震のあと、家の中にいる人は玄関に集まることにしました。では、外出していたり、はなればなれになったときは？',col:1,opts:[...ok,{t:'家の前',s:'いつもの場所',v:'home'},{t:'決めなくていい',s:'電話すればいい',v:'none'}]});
    if(r==='home'||r==='none'){Snd.p('bad');await UI.card({title:r==='home'?'家にもどるのは危ない':'電話はつながりにくい',text:r==='home'?(v.id==='tsunami'?'この家は津波の避難対象地域です。津波警報が出ている間は、家にもどってはいけません（気象庁）。':'家のすぐ前はがけ崩れの警戒区域です。がけの近くで待つのは危険です。'):'大きな災害のあとは、電話がつながりにくくなります。会う場所を、先に決めておきましょう。',opts:[{t:'もう一度えらぶ',v:1,cls:'go'}]});return this.meeting()}
    st.meetPlace=r;Snd.p('great');UI.say(`「家の中なら玄関、はなれていたら${SHELTER[r].name}」と決めたのだ！ 家族みんなに伝わったのだ。`,'happy',5200);G.play=true},
  // ひとり暮らし : 家族との連絡方法 (T8)
  async contact(){const st=G.st;G.play=false;const r=await UI.card({kick:'スマホ',title:'はなれて暮らす家族に、どうやって無事を伝える？',col:1,opts:[{t:'災害用伝言ダイヤル（171）や、災害用伝言板で伝える',v:'171'},{t:'電話がつながるまで、何度もかける',v:'call'},{t:'家族から連絡が来るのを待つ',v:'wait'}]});
    if(r!=='171'){Snd.p('bad');await UI.card({title:'それだと、伝わらないかも',text:'大きな災害のあとは電話がつながりにくくなります。災害用伝言ダイヤル（171）や災害用伝言板など、伝え方を家族と決めておきましょう。',opts:[{t:'もう一度えらぶ',v:1,cls:'go'}]});return this.contact()}
    st.contact=r;Snd.p('great');UI.say('「171か伝言板に書く」と、家族に伝えておいたのだ！ ふだんから練習しておくといいのだ。','happy',5200);G.play=true},
  async doing(id){const w=this.w,a=Hero.a,st=G.st;if(G.phase!=='calm')return;G.phase='doing';st.doing=id;w.inter.forEach(o=>o.on=false);Hero.stop();UI.act(null);G.play=false;UI.hush();
    const C=w.L.act[id],P=id==='walk'?[a.pos.x,a.pos.z,'stand',a.dir,'さて、つぎは何をしよう']:[C[2],C[3],{cook:'cook',bath:'floor',sleep:'lie',tv:'sit',toilet:'sit'}[id],C[4],{cook:'トントントン。今日の夕ごはんは、なにかな',bath:'あったかい。1日のつかれがとれていく',sleep:'おやすみなさい',tv:'今日のニュース、なにかあったかな',toilet:'ふう…'}[id]];
    if(id!=='walk'){a.set(P[0],P[1],id==='sleep'?.45:id==='bath'?.25:id==='tv'?.12:id==='toilet'?.05:0);a.dir=P[3];a.g.rotation.y=P[3]}a.pose=P[2];this.pan=null;
    if(id==='cook'){this.pan=new Geo().cyl(w.L.pan[0],.98,w.L.pan[1],.22,.16,'#d9513a').mesh();w.scene.add(this.pan)}
    if(id==='sleep'){w.hemi.intensity=.4;w.sun.intensity=.2;w.scene.background.set('#101b29')}
    UI.goal(P[4]);R.pd=0;if(id!=='walk'){R.yaw=a.dir+w.L.yaw[id]}await wait(id==='walk'?300:rand(1900,3600));if(G.phase!=='doing')return;this.quake()},
  // ---- 地震 ----
  quake(){const w=this.w,a=Hero.a,st=G.st,id=st.doing;G.phase='quake';UI.help('guard');Snd.bgm(null);UI.tasks([]);UI.goal('揺れを感じたら、すぐに身を守ってください');UI.big('緊急地震速報','alert');Snd.p('warn');setTimeout(()=>Snd.p('warn'),1100);a.pose='stand';
    if(id!=='walk')a.set(w.L.act[id][5],w.L.act[id][6]);a.pos.y=0;
    G.play=true;G.protect=()=>{if(a.pose==='crouch')a.pose='stand';else{Hero.stop();a.pose='crouch';st.guard=st.guard||this.qt;if(st.guardT==null)st.guardT=this.qt}};st.guard=0;st.guardT=null;this.qt=0;this.hit=false;Hero.stop();for(const f of this.fam)if(!f.y){f.a.pose=f.id==='dog'?'stand':'crouch';}const sh=this.fam.find(f=>f.id==='child')||this.fam[0];if(sh)bubble(sh.a,{dog:'ワンワン！',baby:'おぎゃあ！'}[sh.id]||'わっ、地震だ！');
    UI.say({cook:'火はあと！ まず自分の身を守るのだ！',bath:'あわてて外に出ないで、頭を守るのだ！',sleep:'家具からはなれて、頭を守るのだ！',tv:'たおれる物からはなれるのだ！',toilet:'ここは比かく的安全。頭を守るのだ！',walk:'たおれそうな物から、はなれるのだ！'}[id],'shock',4200);
    // 緊急地震速報から強いゆれまでは「数秒から数十秒」(気象庁)。時間の長さではなく、すぐ身を守れたかを見る (T9)
    const BIG=st.diff==='easy'?5.6:4.6,END=BIG+5.2;this.el(0);let boomed=false;
    G.tick=dt=>{this.qt+=dt;const t=this.qt;if(t<BIG){R.shake=.03+t/BIG*.07;this.el(t);for(const f of w.falls)if(!(f===w.shelf&&st.prep.includes('fix'))){f.zm.material.opacity=.2+.2*Math.sin(t*9);f.p.rotation.z=Math.sin(t*23+f.x)*.012*t/BIG}}
      else{if(!boomed){boomed=true;this.el(null);Snd.rumble(5.2,.9);Snd.p('crash');this.judge()}const k=(t-BIG);if(k<4&&Math.random()<.8)for(let i=0;i<3;i++)w.dust.add(w.cur*FL+rand(w.fl[w.cur].W),2.5,rand(w.fl[w.cur].D),rand(-.2,.2),0,rand(-.2,.2),1.3);R.shake=k<3.6?.4:.4*Math.max(0,1-(k-3.6)/1.6);
        for(const f of w.falls){if(f===w.shelf&&st.prep.includes('fix')){f.p.rotation.x=Math.sin(t*20)*.015;continue}f.zm.material.opacity=Math.max(0,.4-k*.5);const q=clamp((k-.25-((f.x*7)%5)*.12)/.55,0,1),e=q*q,A=(f.soft?1.45:f.dir==='z'?1.36:1.36)*e;f.p.rotation.set(f.dir==='z'?A:0,0,f.dir==='-x'?A:0);if(q>=1&&!f.down){f.down=true;Snd.p('crash');for(let i=0;i<4;i++)w.dust.burst(rand(f.zone.x0,f.zone.x1),.15,rand(f.zone.z0,f.zone.z1),9,1);f.s.on=false;if(f.soft){w.solid(f.x,f.z,f.W,f.D)}else{const z=f.zone;w.solid((z.x0+z.x1)/2,(z.z0+z.z1)/2,z.x1-z.x0,z.z1-z.z0,{fall:true})}w.grid=null;this.unstick()}}
        if(k>.5&&!this.dark){this.dark=true;w.hemi.intensity=.3;w.hemi.color.set('#9fb7e0');w.sun.intensity=.14;w.sun.color.set('#9db8ff');w.scene.background.set('#0d1722');w.glow.material.color.set('#4a5a80');w.lamp.intensity=1.15;w.lamp.distance=6.5}
        if(t>END){R.shake=0;G.protect=null;this.after()}}}},
  unstick(){const a=Hero.a,w=this.w;for(const q of[a,...this.fam.filter(f=>!f.y).map(f=>f.a)]){w.crawling=q===a&&a.pose==='crouch';const hit=w.hit(q.pos.x,q.pos.z,w.rad);w.crawling=false;if(hit){w.makeGrid();const c=w.cell,n=w.near(Math.floor(q.pos.x/c),Math.floor(q.pos.z/c));if(n)q.set((n[0]+.5)*c,(n[1]+.5)*c)}}},
  judge(){const w=this.w,p=Hero.a.pos,st=G.st,guard=Hero.a.pose==='crouch',T4=w.L.table,table=p.x>T4[0]&&p.x<T4[1]&&p.z>T4[2]&&p.z<T4[3],bad=w.falls.find(f=>!(f===w.shelf&&st.prep.includes('fix'))&&p.x>f.zone.x0-.2&&p.x<f.zone.x1+.2&&p.z>f.zone.z0-.2&&p.z<f.zone.z1+.2);
    if(bad&&!table){st.quakeOK='hit';setTimeout(()=>hurt(`${bad.name}がたおれてきたのだ！ 家具からはなれるのだ。家具の固定も大事なのだ！`),350)}
    else if(!guard){st.quakeOK='stand';setTimeout(()=>hurt('立ったままだと、ころんだり物が当たったりするのだ。ゆれを感じたら、すぐ低くなって頭を守るのだ！'),350)}
    else{st.quakeOK=table?'table':'safe';const late=st.guardT!=null&&st.guardT>2.5;st.quakeLate=late;setTimeout(()=>{Snd.p('ok');UI.say(late?`身を守れたけれど、${st.guardT.toFixed(1)}秒かかったのだ。緊急地震速報から強いゆれまでは、数秒しかないこともあるのだ。聞いたら、すぐ低くなるのだ！`:table?'テーブルの下、かんぺきなのだ！ 頭を守って、ゆれがおさまるまで動かないのだ。':'その調子なのだ！ 低くなって、頭を守って、動かないのだ。',late?'talk':'happy',late?6200:4200)},500)}},
  // ゆれ始めからの時間 (経過時間)
  el(t){const e=$('timer');if(t==null){e.hidden=true;return}e.hidden=false;e.className=t>2.5?'mid':'';$('tl').textContent='ゆれ始めから';$('tn').textContent=t.toFixed(1)+'秒'},
  // ---- ゆれがおさまった後 ----
  after(){const w=this.w,st=G.st,a=Hero.a;G.phase='scramble';if(a.pose==='crouch')a.pose='stand';CAP=st.prep.includes('bag')?7:5;const tsu=MAP.v.id==='tsunami';UI.big(tsu?'津波のおそれ！ すぐ高い所へ':'ゆれがおさまった',tsu?'alert':'');this.alert(tsu);Snd.bgm('tense');G.canDrop=true;UI.bag();UI.help('pack');a.bag.visible=true;st.shoes=st.prep.includes('shoes')&&st.doing==='sleep';
    // 割れたガラス
    const gl=(x,z,W,D)=>{const g=new Geo();for(let i=0;i<W*D*7;i++)g.add('box',x+rand(-W/2,W/2),.03,z+rand(-D/2,D/2),rand(.06,.2),.02,rand(.06,.2),['#cfeaf5','#9fd0e4','#fff'][i%3],rand(6),0,rand(-.4,.4));w.scene.add(g.mesh());const zn={x0:x-W/2-.06,x1:x+W/2+.06,z0:z-D/2-.06,z1:z+D/2+.06};this.glass.push(zn);const red=new THREE.Mesh(new THREE.PlaneGeometry(W+.12,D+.12),new THREE.MeshBasicMaterial({color:'#ff6a4d',transparent:true,opacity:.2,depthWrite:false}));red.rotation.x=-Math.PI/2;red.position.set(x,.016,z);w.scene.add(red);zn.red=red;
      // くつがなくても、雑誌をしけば通れる
      w.add({x,z,y:.35,r:Math.max(W,D)/2+1,far:3,pri:-.15,label:'われたガラス',verb:'雑誌をしいて道をつくる',kind:'task',dur:.9,when:()=>!st.shoes&&this.glass.includes(zn),act:o=>{o.on=false;this.glass.splice(this.glass.indexOf(zn),1);red.visible=false;const m=new Geo(),cs=['#e8c14a','#7fb8d8','#e58b6b','#cfe3c0'];for(let a=x-W/2+.15,i=0;a<=x+W/2+.05;a+=.42)for(let b=z-D/2+.15;b<=z+D/2+.05;b+=.5,i++)m.add('box',a,.05,b,.44,.02,.54,cs[i%4],rand(-.3,.3));w.scene.add(m.mesh());Snd.p('ok');st.fl.mag=1;UI.say('雑誌やタオルをしけば、ガラスの上も歩けるのだ。いいアイデアなのだ！','happy')}})};
    this.glass=[];w.L.glass.forEach(q=>gl(...q));w.avoid=this.glass;
    // 事前に場所を確かめた物だけ置く。確かめていない物は、画面にも出さない (T2・T4)
    for(const[id,x,z,y]of this.items){if(!st.checked.has(id))continue;const o=w.addItem(id,x,z,y),m=markSprite('！','#ffce1f','#17323b');m.scale.set(.42,.42,1);m.position.set(x,y+.95,z);w.scene.add(m);o.mk=m}
    const un=this.supply.filter(i=>!st.checked.has(i));if(un.length)setTimeout(()=>UI.toast(`未確認の物が${un.length}こ：どこにあるか分からない`,'no'),2600);w.stairs.forEach(q=>q.I.forEach(o=>o.on=true));
    // するべきこと
    const T=st.done={};const once=(k,o)=>w.add({...o,kind:'task',pri:.45,dur:o.dur||.7,act:q=>{q.on=false;T[k]=1;st.order.push(k);Snd.p('ok');o.fn?.();this.tasks()}});
    if(st.doing==='cook'){this.fire=new Fire(...w.L.fire,.62);w.scene.add(this.fire.g);w.fires.push(this.fire);this.ft=0;Snd.p('fire');
      once('gas',{x:w.L.gas[0],z:w.L.gas[1],y:1.2,label:'コンロの火',verb:'火を消す',dur:1.1,fn:()=>{w.fires.length=0;w.scene.remove(this.fire.g);this.fire=null;UI.say('ゆれがおさまってから、落ち着いて消せたのだ！ ガスの元せんもしめたのだ。','happy')}})}
    else once('gas',{x:w.L.gasV[0],z:w.L.gasV[1],y:1.2,label:'ガスの元せん',verb:'しめる',fn:()=>UI.say('ガスもれと火事をふせげるのだ！','happy')});
    if(!st.shoes)once('shoes',{x:w.L.shoes[0],z:w.L.shoes[1],y:.4,label:'くつ',verb:'はく',dur:.5,fn:()=>{st.shoes=true;w.avoid=null;UI.say('これでガラスの上も歩けるのだ！','happy')}});else{T.shoes=1;st.order.push('shoes');w.avoid=null}
    if(st.prep.includes('shoes')&&!T.shoes)once('shoes',{x:w.L.pshoes[0],z:w.L.pshoes[1],y:.4,label:'備えたくつ',verb:'はく',dur:.4,fn:()=>{st.shoes=true;w.avoid=null;w.inter.forEach(q=>{if(q.label==='くつ')q.on=false});UI.say('備えておいて、よかったのだ！','happy')}});
    this.doorI=once('door',{x:w.L.door[0],z:w.L.door[1],y:1.7,label:'玄関のドア',verb:'開けて出口をつくる',dur:.8,fn:()=>{this.openDoor();UI.say('ドアがゆがむと、開かなくなるのだ。先に出口をつくれて、えらいのだ！','happy')}});
    once('breaker',{x:w.L.breaker[0],z:w.L.breaker[1],y:1.6,label:'ブレーカー',verb:'切る',fn:()=>UI.say('電気がもどった時の火事をふせげるのだ。家を出る前に切るのだ！','happy')});
    w.add({x:w.L.exit[0],z:w.L.exit[1],y:1.7,label:'外へ',verb:'ひなんする',kind:'exit',pri:-.25,when:()=>T.door&&this.jam!==1,act:()=>this.leave()});
    this.left=new Set();for(const f of this.fam){f.a.pose='stand';if(st.prep.includes('meet')){f.a.set(w.L.meet[0]+Math.random()*w.L.meet[2],w.L.meet[1]+Math.random()*w.L.meet[3]);f.a.pos.y=0;f.follow=true;if(f.y){f.held=true;f.a.pose='stand'}if(!st.order.includes('fam'))st.order.push('fam');continue}f.a.pose=f.y?'lie':f.id==='dog'?'stand':'crouch';this.left.add(f.id);f.o=w.add({x:f.a.pos.x,z:f.a.pos.z,y:f.y?1.1:1.3,r:1.6,label:f.n,verb:f.y?'だっこする':'声をかける',kind:'fam',pri:.35,act:o=>{o.on=false;f.follow=true;f.a.pose='stand';f.a.pos.y=0;this.left.delete(f.id);st.order.push('fam');Snd.p('call');bubble(f.a,{partner:'うん、いっしょに行こう！',child:'こわかった…！',elder:'おお、助かったよ',baby:'おぎゃあ！',dog:'ワン！'}[f.id]);if(!this.left.size)UI.say('家族みんなそろったのだ！','happy',2600);this.tasks();if(f.id==='baby'){f.held=true}}})}
    if(st.fam.partner||st.fam.child)0;
    const base=Math.round(MAP.time.house*{easy:1.4,normal:1,hard:.8}[st.diff])+(w.fl.length-1)*(st.diff==='hard'?12:18);Clock.set(base,tsu?'津波がせまっている':'余震が続いている',()=>G.over('家の中で時間切れ。にげおくれてしまった。',VARIANTS[st.vi].id==='tsunami'?'海の近くで強くゆれたら、荷物より先ににげるのだ。だから、ふだんから袋にまとめておくのだ！':'全部は持っていけないのだ。大事な物は、ふだんから1つの袋にまとめておくのだ！'));
    this.aft=base*.6;this.aftDone=0;this.jam=0;this.gt=0;this.tasks();UI.say(tsu?'ゆれがおさまったのだ。津波のおそれがあるのだ！ 情報を集めるより、すぐ高い所へにげるのだ。くつをはいて、出口へ！ 持ち出しは、黄色い「！」の物だけでいいのだ。':st.doing==='cook'?'ゆれがおさまったのだ。火がついたままなのだ！ 小さい火なら、落ち着いて消すのだ。':w.cur>0?`ここは${w.cur+1}階なのだ。赤いガラスをよけて、階段で1階へおりるのだ。玄関にくつがあるのだ！`:st.shoes?'停電したのだ。火の元と出口を確かめるのだ！':'赤い所は、われたガラスなのだ。よけて歩くか、雑誌をしいて通るのだ。玄関にくつがあるのだ！',st.doing==='cook'?'shock':'worry',5200);
    G.onTake=id=>{st.order.push('item');if(this.fire&&!st.fl.f1){st.fl.f1=1;UI.say('荷物より、火を消すのが先なのだ！','shock')}else if(!T.door&&!st.fl.d1&&st.bag.length>=2){st.fl.d1=1;UI.say('荷物の前に、出口を開けておくのだ。閉じこめられたら大変なのだ！')}else if(id==='food'&&!st.foodSwap&&!st.fl.fo){st.fl.fo=1;UI.say('この非常食は、期限が切れていたのだ…。ふだんから食べて買い足す「ローリングストック」をしておくのだ。','worry')}else if(tsu&&st.bag.length>=3&&!st.fl.t3){st.fl.t3=1;UI.say('津波のおそれがあるのだ！ 荷物はここまでにして、すぐ高い所へにげるのだ！','shock')}else if(id==='light'&&!has('battery')&&!st.fl.lb){st.fl.lb=1;UI.say('懐中電灯は、電池がないとつかないのだ。電池も探すのだ！')}
      this.lampUp();this.tasks()};
    G.tick=dt=>this.scramble(dt)},
  // ---- 階段 : 本当に上り下りする ----
  stairs(){const w=this.w,busy=()=>['calm','scramble'].includes(G.phase)&&!Hero.climb;for(const s of w.stairs)s.I=[[s.a,1,s.lo+2],[s.b,-1,s.lo+1]].map(([p,d,to])=>w.add({x:p[0],z:p[1],y:1.3,r:1.25,far:4.5,pri:.1,label:'階段',verb:`${to}階へ${d>0?'上がる':'おりる'}`,kind:'exit',when:busy,act:()=>this.climb(s,d)}))},
  climb(s,d){const w=this.w,a=Hero.a,from=d>0?s.a:s.b,to=d>0?s.b:s.a;Hero.stop();G.play=false;a.dir=from[2];a.pose='stand';const x0=a.pos.x,z0=a.pos.z;let sw=false;UI.act(null);
    Hero.climb={t:0,f:(t,dt)=>{a.speed=3;if(t<.28){const k=t/.28;a.pos.x=lerp(x0,from[3],k);a.pos.z=lerp(z0,from[4],k)}else if(!sw){const k=(t-.28)/.95;a.pos.x=from[3]+d*k*1.9;a.pos.y=d*k*1.5;a.pos.z=from[4]}
      if(t>.75&&!sw)$('fade').className='on';if(t>1.2&&!sw){sw=true;a.set(to[0],to[1]);a.dir=-to[2];a.g.rotation.y=a.dir;R.look3(a,w,0,true);let i=0;for(const f of this.fam)if(f.follow&&!f.held){f.a.set(to[0]+(i%2?.3:-.1),to[1]-.1*i);f.path=null;i++}this.unstick();const n=floorOf(to[0])+1;UI.toast(`${n}階`)}if(sw&&t>1.3){$('fade').className='';a.speed=0;Hero.climb=null;G.play=true;if(G.st.fl)G.st.fl['f'+floorOf(to[0])]=1}}}},
  // 津波のときは、持ち物の「！」より目立つように避難の指示を出す (T4)
  alert(on){let e=$('alert');if(!e){e=document.createElement('div');e.id='alert';document.body.append(e)}e.hidden=!on;if(on)e.innerHTML='<b>津波のおそれ</b><span>荷物より避難が先。すぐ高い所へ。もどらない。</span>'},
  lampUp(){const on=has('light')&&has('battery');this.w.lamp.distance=on?12:6.5;this.w.lamp.intensity=on?1.45:1.15;if(on&&!G.st.fl.lon){G.st.fl.lon=1;UI.toast('懐中電灯がついた！','yes')}},
  openDoor(){this.w.door.rotation.y=1.9;Snd.p('door')},
  tasks(){const T=G.st.done,st=G.st;UI.goal('ひなんの準備をして、玄関から外へ');UI.tasks([{t:st.doing==='cook'?'火を消す':'火の元を確かめる',done:T.gas},{t:'くつをはく',done:T.shoes},{t:'出口をつくる',done:T.door},...(this.fam.length?[{t:`家族に声をかける（${this.left.size?this.fam.filter(f=>this.left.has(f.id)).map(f=>f.n+(floorOf(f.a.pos.x)?` ${floorOf(f.a.pos.x)+1}階`:'')).join('・'):'そろった'}）`,done:!this.left.size}]:[]),(MAP.v.id==='tsunami'?{t:`持ち物はすぐ取れる物だけ（任意・${st.bag.length}/${CAP}）`,done:st.bag.length>0}:{t:`必要な物をえらぶ（${st.bag.length}/${CAP}）`,done:st.bag.length>=CAP}),{t:'ブレーカーを切る',done:T.breaker}])},
  scramble(dt){const w=this.w,st=G.st,p=Hero.a.pos;Clock.tick(dt);if(G.phase!=='scramble')return;
    // 火が広がる
    if(this.fire){this.ft+=dt;const s=.62+this.ft*.028;this.fire.size=s;if(this.ft>18&&!st.fl.f2){st.fl.f2=1;UI.say('火が大きくなってきたのだ！ 急いで消すのだ！','shock')}if(this.ft>38){G.over('コンロの火が燃え広がってしまった。','ゆれがおさまったら、すぐに火を消すのだ。天井まで火がとどいたら、消さずににげるのだ！');return}}
    // ガラス
    this.gt-=dt;const on=this.glass.some(g=>p.x>g.x0&&p.x<g.x1&&p.z>g.z0&&p.z<g.z1);Hero.slow=on&&!st.shoes?.55:1;if(on&&!st.shoes&&Hero.a.speed>.1&&this.gt<0){this.gt=9;if(!st.fl.gw){st.fl.gw=1;Snd.p('bad');Hero.stop();UI.say('そこはガラスなのだ！ もどって、赤い所をよけるのだ。近くで '+Keys.k1('act')+' をおすと、雑誌をしけるのだ！','shock',5200)}else hurt('いたい！ ガラスをふんだのだ！ 赤い所はよけるか、雑誌をしくのだ！')}
    // 家族がついてくる
    let q=0;for(const f of this.fam)if(f.follow){if(f.held){f.a.g.visible=true;f.a.pos.set(p.x+Math.sin(Hero.a.dir)*.3,p.y+.42,p.z+Math.cos(Hero.a.dir)*.3);f.a.dir=Hero.a.dir;f.a.pose='stand';f.a.speed=0;continue}followStep(w,f,p,dt,.95+q*.75);q++}
    // 余震
    if(!this.aftDone&&Clock.left<this.aft){this.aftDone=1;this.at=0;UI.say('余震なのだ！ たおれる物からはなれて、身を守るのだ！','shock',3400);UI.big('余震だ！','alert');Snd.p('warn');G.protect=()=>{Hero.stop();Hero.a.pose=Hero.a.pose==='crouch'?'stand':'crouch'}}
    if(this.aftDone===1){this.at+=dt;R.shake=this.at<2.6?.05:.25*Math.max(0,1-(this.at-2.6)/2.4);if(this.at>2.6&&!this.ah){this.ah=1;Snd.rumble(2.4,.7);if(Hero.a.pose!=='crouch')hurt('余震でころんだのだ！ ゆれたら、すぐ低くなるのだ！');else{st.aftOK=1;UI.toast('余震から身を守れた！','yes');Snd.p('ok')}if(!st.done.door){this.jam=1;UI.say('ドアがゆがんで、開きにくくなったのだ！ 先に開けておけばよかったのだ…。','worry');this.doorI.dur=4.5;this.doorI.verb='力いっぱい押す';const act=this.doorI.act;this.doorI.act=o=>{this.jam=0;act(o)}}}
      if(this.at>5.1){this.aftDone=2;R.shake=0;G.protect=null;if(Hero.a.pose==='crouch')Hero.a.pose='stand'}}},
  // ---- 家を出る ----
  async leave(){const st=G.st;if(this.left.size){const n=this.fam.filter(f=>this.left.has(f.id)).map(f=>f.n).join('と');Snd.p('bad');UI.say(`待つのだ！ ${n}を忘れているのだ！`,'shock');return}
    if(this.fire){UI.say('火がついたままなのだ！ 消してから出るのだ！','shock');return}if(!st.shoes){UI.say('はだしで外は歩けないのだ。くつをはくのだ！','shock');return}
    if(!st.done.breaker&&!st.fl.br){st.fl.br=1;UI.say('ブレーカーを切ると、火事をふせげるのだ。すぐそこの壁にあるのだ！ 急ぐなら、このまま出てもいいのだ。','talk');return}
    this.ask()},
  // にげ方をえらぶ。まちがえると「もしも」のムービー → GAME OVER → ここへもどれる
  async ask(){const st=G.st,apt=st.home==='apt'&&st.floor>1,tsu=VARIANTS[st.vi].id==='tsunami';G.phase='leave';Clock.on=false;this.alert(false);UI.help(null);$('big').className='';
    const v=await UI.card({kick:'外へ出る',title:apt?`${st.floor}階から、どうやっておりる？`:'どうやって、にげる？',text:apt?'エレベーターは動いているように見える。':'車のかぎは、手もとにある。',time:st.diff==='hard'?9:16,opts:apt?[{t:'エレベーター',s:'はやく1階に着きそう',v:'lift'},{t:'階段',s:'自分の足でおりる',v:'o'}]:[{t:'歩いてにげる',s:'家族といっしょに歩く',v:'o'},{t:'車でにげる',s:'荷物もたくさんのせられる',v:'car'},...(st.floors>1&&tsu?[{t:`家の${st.floors}階で待つ`,s:'高い所にいれば、だいじょうぶ？',v:'up'}]:[])]});
    if(v==='o'){st.leaveOK=1;st.famCount=this.fam.length;Snd.p('ok');G.toMap();return}
    const M={lift:['余震でエレベーターが止まり、閉じこめられてしまった。','地震のときは、エレベーターを使わないのだ。階段で、あわてずおりるのだ！'],car:['道がじゅうたいして、車が動かなくなってしまった。','みんなが車でにげると、道がつまるのだ。令和6年能登半島地震のとき、高岡市のアンケートでは避難した人の67.6%が車を使い、道がこんだのだ。津波のときも、歩いてにげるのが原則なのだ！'],up:['津波の力は強く、家ごと流されるおそれがある。','木の家の2階は、津波では安全とはいえないのだ。すぐに高台や津波避難ビルへ行くのだ！'],timeout:['まよっている間に、にげおくれてしまった。','まよったら「歩いて・早く・安全な方へ」。先に決めておけば、まよわないのだ！']}[v];
    st.misL=(st.misL||0)+1;await Movie.play(v);G.over(M[0],M[1],{back:()=>this.back()})},
  // えらぶ直前にもどる
  back(){const st=G.st,w=this.w,a=Hero0;G.world=w;Hero.enter(w,a);Hero.slow=1;G.cine=G.camT=null;st.hearts=Math.max(1,st.hearts);G.play=false;UI.hud(true);UI.hearts();UI.bag();this.tasks();G.tick=dt=>this.scramble(dt);R.shake=0;R.look3(a,w,0,true);UI.timer(Clock.left,Clock.label);this.ask()}
};
// 仲間がついてくる動き
function followStep(w,f,p,dt,gap){const a=f.a,dx=p.x-a.pos.x,dz=p.z-a.pos.z,l=Math.hypot(dx,dz);if(l>gap){const s=Math.min(l-gap+.02,(4.6+(l>4?3:0))*dt);const ox=a.pos.x,oz=a.pos.z;w.move(a.pos,dx/l*s,dz/l*s,.16);const m=Math.hypot(a.pos.x-ox,a.pos.z-oz);if(m<s*.25||f.path){f.rt=(f.rt||0)-dt;if(!f.path||f.rt<0){f.rt=.8;f.path=w.path(a.pos.x,a.pos.z,p.x,p.z)?.slice(1)}const t=f.path&&f.path[0];if(t){const ex=t[0]-a.pos.x,ez=t[1]-a.pos.z,e=Math.hypot(ex,ez);if(e<.15)f.path.shift();else{w.move(a.pos,ex/e*s,ez/e*s,.16);a.face(ex,ez)}}if(l<gap+.5||!f.path||!f.path.length)f.path=null}else a.face(dx,dz);a.speed=4}else{a.speed=0;f.path=null}
  if(w.h)a.pos.y=w.y(a.pos.x,a.pos.z);if(l>14)a.pos.copy(p)}

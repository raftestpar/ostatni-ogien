// Obraz gry: bajkowe figury i kamienne pola na ścianie jaskini (Canvas 2D). Nic tu nie zna zasad poza układem pól z G.
// Świat: x w szerokościach pola, z w głąb mapy, y = uniesienie nad skałę. Skala U = piksele na jedno pole.
const Scene3=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,cv=document.getElementById('world'),c=cv.getContext('2d',{alpha:false});
class V3{constructor(x,y,z){this.x=x;this.y=y;this.z=z}clone(){return new V3(this.x,this.y,this.z)}setY(y){this.y=y;return this}}
const F=G.HX[G.FIRE],K=1,pos=G.HX.map(h=>new V3((h.x-F.x)/100,0,(h.r-F.r)*.866));
/* ---- animacje ---- */
const tws=new Set();let speed=1,time=0;
const ease={io:t=>t<.5?2*t*t:1-(2-2*t)**2/2,out:t=>1-(1-t)**3,back:t=>1+2.7*(t-1)**3+1.7*(t-1)**2,lin:t=>t,in:t=>t*t};
const tw=(d,f,e='io',delay=0)=>new Promise(r=>{tws.add({t:-delay,d:calm?Math.min(d,.12):d,f,e:ease[e],r})}),wait=d=>tw(d,()=>{});
const mk=(w,h)=>{const o=document.createElement('canvas');o.width=w;o.height=h;return o};
/* ---- pola: nierówne krawędzie wspólne dla sąsiadów ---- */
const COR=[0,1,2,3,4,5].map(k=>[Math.sin(k*Math.PI/3)*.577,Math.cos(k*Math.PI/3)*.577]);
const bend=(x,z)=>[x+(vn(x*2.6+50,z*2.6+50)-.5)*.13,(z+(vn(x*2.6+90,z*2.6+20)-.5)*.13)*K];
const side=(v,k)=>{const a=COR[k],b=COR[(k+1)%6],o=[];for(let i=0;i<=5;i++)o.push(bend(v.x+a[0]+(b[0]-a[0])*i/5,v.z+a[1]+(b[1]-a[1])*i/5));return o};
const poly=(i,s=1)=>{const v=pos[i],q=new Path2D();for(let k=0;k<6;k++)side(v,k).forEach(([x,y],j)=>{x=v.x+(x-v.x)*s;y=v.z*K+(y-v.z*K)*s;k||j?q.lineTo(x,y):q.moveTo(x,y)});q.closePath();return q};
const HEX=pos.map((_,i)=>poly(i));
// kamienna płyta: mniejsza niż pole, z zaokrąglonymi rogami, żeby sąsiednie pola się nie zlewały
const plyta=(i,s,dy=-.03)=>{const v=pos[i],q=new Path2D(),A=COR.map(([a,b])=>[v.x+a*s,v.z*K+b*s*K+dy]),t=(p,o,m)=>{const l=Math.hypot(o[0]-p[0],o[1]-p[1]);return[p[0]+(o[0]-p[0])*m/l,p[1]+(o[1]-p[1])*m/l]};A.forEach((a,k)=>{const z=t(a,A[(k+5)%6],.1),n=t(a,A[(k+1)%6],.1);k?q.lineTo(...z):q.moveTo(...z);q.quadraticCurveTo(...a,...n)});q.closePath();return q};
const TOP=pos.map((_,i)=>plyta(i,.9)),BOK=pos.map((_,i)=>plyta(i,.9,.03)),INN=pos.map((_,i)=>plyta(i,.8)),SZKIC=pos.map((_,i)=>plyta(i,.86,0));
const nearT=(i,dx,dz)=>pos.findIndex(q=>Math.abs(q.x-pos[i].x-dx)<.1&&Math.abs(q.z-pos[i].z-dz)<.1);
/* ---- skała: nieznana, zimna, oświetlona ---- */
const RU=150,PU=300,BX=4,BY=4.3,BW=BX*2*PU,BH=Math.round(BY*2*PU);
const scianaT=wall(512,512,'#a2632c','#dfac66',{per:1}),rockCold=wall(BX*2*RU,Math.round(BY*2*RU),'#7b878e','#a5b0b4',{seed:31}),rockGold=wall(BX*2*RU,Math.round(BY*2*RU),'#e0a94f','#f6d283',{seed:3});
const board=mk(BW,BH),bc=board.getContext('2d');
const tiles=pos.map(()=>({key:'',seen:false,lit:false,sk:0,lk:0,props:[],pk:1,dirty:true,sq:1}));
// barwy krain nakładane na te same skały; lód i gorące kamienie to osobne płyty
const KRAJ={dolina:null,las:{g:['#7fa03c',.52],c:['#3f6250',.62],b:['#3f5a1e','#22352b'],t:['#2f4a20',.74]},jezioro:{g:['#f2f4e6',.5],c:['#7fb4d4',.5],b:['#8a8a70','#456b84'],t:['#4f86a8',.6]},mroz:{g:['#f0f4f8',.6],c:['#6d8fbd',.58],b:['#7f8ba0','#334a72'],t:['#3f5c86',.72]},wulkan:{g:['#8a4a38',.7],c:['#332a33',.8],b:['#4a1e16','#191318'],t:['#24100f',.84]}};
let kraj='dolina';function kraina(k){if(!(k in KRAJ))k='dolina';if(k===kraj)return;kraj=k;tiles.forEach(t=>{t.dirty=true;t.key=''});const K=KRAJ[k],o=mk(512,512),g=o.getContext('2d');g.drawImage(scianaT,0,0);if(K){g.globalAlpha=K.t[1];g.fillStyle=K.t[0];g.fillRect(0,0,512,512)}pat=c.createPattern(o,'repeat')}
const RYSY=['M-.3 -.12L-.08 .02L-.14 .22M-.08 .02L.16 -.1L.32 .04M.16 -.1L.1 -.32','M-.28 .16L-.06 .06L.02 -.22M-.06 .06L.14 .2L.34 .14M.02 -.22L.24 -.28'].map(d=>new Path2D(d));
/* ---- ozdoby malowane wprost na skale: blade, bez konturu i bez kredowej obwódki, więc nie wyglądają jak cel ---- */
const OZDOBY={
 trawa(g,d,j){g.strokeStyle=d;g.lineWidth=.016;for(const[a,h]of[[-.05,.07],[-.025,.1],[0,.12],[.028,.095],[.055,.065]]){g.beginPath();g.moveTo(a*.4,0);g.quadraticCurveTo(a*.6,-h*.6,a*1.5,-h);g.stroke()}},
 kwiatki(g,d,j){OZDOBY.trawa(g,d,j);g.fillStyle=j;for(const[x,y]of[[-.07,-.08],[.005,-.135],[.075,-.075]])kolo(g,x,y,.018)},
 kamyki(g,d,j){for(const[x,y,q]of[[-.06,0,.045],[.03,-.012,.056],[.095,.02,.03]]){g.fillStyle=d;kolo(g,x,y,q,.7);g.fillStyle=j;kolo(g,x-q*.2,y-q*.25,q*.55,.5)}},
 zaspa(g,d,j){g.fillStyle=d;kolo(g,.01,.02,.15,.3);g.fillStyle=j;g.beginPath();g.moveTo(-.15,.02);g.quadraticCurveTo(-.1,-.06,-.03,-.045);g.quadraticCurveTo(.03,-.1,.08,-.035);g.quadraticCurveTo(.14,-.03,.16,.02);g.quadraticCurveTo(0,.045,-.15,.02);g.fill()},
 kosc(g,d,j){g.rotate(-.45);g.strokeStyle=j;g.lineWidth=.026;g.beginPath();g.moveTo(-.06,0);g.lineTo(.06,0);g.stroke();g.fillStyle=j;for(const x of[-.068,.068])for(const y of[-.016,.016])kolo(g,x,y,.02)},
 paproc(g,d,j){for(const[a,f]of[[-1,d],[-.45,j],[.1,d],[.6,j],[1.1,d]]){g.strokeStyle=f;g.lineWidth=.014;const x=Math.sin(a)*.15,y=-Math.cos(a)*.13;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(x*.35,y*1.05,x,y*.8);g.stroke();for(let i=1;i<5;i++){const t=i/5,u=2*(1-t)*t*.35+t*t,v=2*(1-t)*t*1.05+t*t*.8,l=.035*(1.1-t);g.beginPath();g.moveTo(x*u-l,y*v-l*.4);g.lineTo(x*u,y*v+l*.3);g.lineTo(x*u+l,y*v-l*.4);g.stroke()}}},
 grzyby(g,d,j,o){for(const[x,y,q]of[[-.03,0,.05],[.055,.015,.034]]){g.fillStyle=j;g.fillRect(x-q*.24,y-q*.9,q*.48,q);g.fillStyle=o;g.beginPath();g.ellipse(x,y-q*.85,q,q*.8,0,Math.PI,0);g.fill()}},
 galaz(g,d){g.strokeStyle=d;g.lineWidth=.024;g.beginPath();g.moveTo(-.13,.03);g.lineTo(.12,-.03);g.moveTo(-.02,0);g.lineTo(.04,-.07);g.moveTo(.05,-.013);g.lineTo(.1,.035);g.stroke()},
 liscie(g,d,j,o){[[-.08,.01,.5],[-.01,-.035,-.6],[.06,.015,.2],[.1,-.04,1]].forEach(([x,y,a],i)=>{g.fillStyle=[d,o,j,d][i];g.beginPath();g.ellipse(x,y,.027,.013,a,0,7);g.fill()})},
 trzcina(g,d,j){for(const[x,h]of[[-.05,.13],[0,.18],[.045,.12]]){g.strokeStyle=d;g.lineWidth=.013;g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x,-h*.6,x+.015,-h);g.stroke();g.lineWidth=.028;g.beginPath();g.moveTo(x+.012,-h*.78);g.lineTo(x+.015,-h);g.stroke()}g.fillStyle=j;kolo(g,0,.008,.09,.2)},
 szron(g,d,j){g.strokeStyle=j;g.lineWidth=.013;for(let i=0;i<3;i++){const a=i*1.047+.3,x=Math.cos(a)*.075,y=Math.sin(a)*.065;g.beginPath();g.moveTo(-x,-y);g.lineTo(x,y);g.stroke()}},
 szczelina(g,d,j,o){const q=new Path2D('M-.17 .03L-.08 -.03L-.02 .02L.06 -.045L.17 -.005M-.02 .02L.02 .08');g.strokeStyle=d;g.lineWidth=.042;g.stroke(q);g.translate(0,.018);g.strokeStyle=j;g.globalAlpha*=.6;g.lineWidth=.01;g.stroke(q)},
 popiol(g,d,j){g.fillStyle=d;kolo(g,0,.01,.14,.36);g.fillStyle=j;kolo(g,-.02,-.012,.07,.24);kolo(g,.09,.03,.018);kolo(g,-.13,.035,.014)},
 kikut(g,d,j,o){g.strokeStyle=d;g.lineWidth=.032;g.beginPath();g.moveTo(0,.02);g.lineTo(.006,-.12);g.moveTo(.003,-.055);g.lineTo(.055,-.1);g.stroke();g.lineWidth=.018;g.beginPath();g.moveTo(.004,-.085);g.lineTo(-.045,-.13);g.stroke();g.fillStyle=o;kolo(g,.006,-.122,.013)}};
const kolo=(g,x,y,q,s=1)=>{g.beginPath();g.ellipse(x,y,q,q*s,0,0,7);g.fill()};
// [ciemny, jasny, akcent] w świetle i w cieniu
const TON={dolina:[['#a86e2a','#fff0c0','#c46a3a'],['#5f6e77','#e8eff0','#8f9aa0']],las:[['#48641f','#d5dc86','#c4603a'],['#24433a','#8fb09a','#8a6a5a']],jezioro:[['#97a08c','#ffffff','#7fb4d4'],['#47758f','#eaf6fb','#a9d3ea']],mroz:[['#8fa3b8','#ffffff','#8fd0ee'],['#48699a','#eef8ff','#bfe6f7']],wulkan:[['#2a1412','#b98268','#ff8a35'],['#120c10','#75636c','#d2502a']]};
const PULA={mroz:['szron','zaspa','szron','kosc','zaspa','szron','kikut'],dolina:['trawa','kwiatki','kamyki','trawa','zaspa','kosc','trawa'],las:['paproc','grzyby','paproc','galaz','liscie','trawa','paproc'],jezioro:['zaspa','szron','trzcina','zaspa','kamyki','szron'],wulkan:['szczelina','popiol','kikut','szczelina','kamyki','kosc','popiol']};
const MIEJ=[[-.27,-.2],[.27,-.21],[-.31,.13],[.3,.15],[-.12,.32],[.14,.33],[.02,-.35]];
function ozdoby(i,L,a){const k=L.key,v=pos[i];if(!k||/^(lod|goracy|fire|o_|lake)/.test(k))return;const pusto=/^snow/.test(k)||/^(wood|berry)0/.test(k),los=j=>RN[(i*131+j*17+7)&65535],P=PULA[kraj],T=TON[kraj][L.lk>.5?0:1],ile=pusto?4+(los(1)>.5):2,od=Math.floor(los(2)*7);
 if(kraj!=='wulkan'&&(L.lk<.5||kraj==='jezioro')&&los(3)>.35){bc.globalAlpha=a*.4;bc.fillStyle=T[1];const z=los(4)>.5?1:-1;bc.beginPath();bc.ellipse(v.x+z*.3,v.z*K+.27,.3,.13,-z*.5,0,7);bc.fill()}
 for(let j=0;j<ile;j++){const[mx,my]=pusto?MIEJ[(od+j*(j%2?3:2))%7]:MIEJ[4+j],n=P[Math.floor(los(j+10)*P.length)],q=(1.15+los(j+20)*.45)*(pusto?1:.8);bc.save();bc.globalAlpha=a*(kraj==='wulkan'?.85:kraj==='las'?.8:.7);bc.translate(v.x+mx+(los(j+30)-.5)*.07,v.z*K-.02+my+(los(j+40)-.5)*.06);bc.scale(los(j+50)>.5?q:-q,q);bc.lineCap=bc.lineJoin='round';OZDOBY[n](bc,...T);bc.restore()}}
// nieznane pola: jednakowy dla wszystkich zarys krainy, więc niczego nie zdradza
const ZARYS={dolina:'M-.36 .2Q-.24 -.02 -.1 .1Q.06 -.16 .2 .08Q.29 .02 .36 .2Z',las:'M-.36 .24L-.23 -.12L-.13 .13L0 -.27L.12 .13L.23 -.1L.36 .24Z',jezioro:'M-.36 .16Q-.2 .02 -.04 .1Q.16 -.04 .36 .16Q0 .24 -.36 .16Z',mroz:'M-.36 .22L-.24 -.14L-.14 .08L-.02 -.24L.1 .06L.22 -.16L.36 .22Z',wulkan:'M-.36 .22L-.13 -.16L-.05 -.11L.05 -.12L.12 -.18L.36 .22Z'},ZAR={};for(const k in ZARYS)ZAR[k]=new Path2D(ZARYS[k]);
let szk=true;const szkic=v=>{if(szk!==v){szk=v;tiles.forEach(t=>t.dirty=true)}};
function paintTile(i){const L=tiles[i];L.dirty=false;bc.setTransform(PU,0,0,PU,BX*PU,BY*PU);bc.save();bc.clip(HEX[i]);const v=pos[i],im=(s,a)=>{if(a<=0)return;bc.globalAlpha=Math.min(1,a);const x=Math.max(0,Math.round((v.x-.7+BX)*RU)),y=Math.max(0,Math.round((v.z*K-.7+BY)*RU)),w=Math.round(1.4*RU);bc.drawImage(s,x,y,w,w,x/RU-BX,y/RU-BY,w/RU,w/RU)};
 bc.clearRect(v.x-.7,v.z*K-.7,1.4,1.4);bc.lineJoin='round';const a=L.sk;
 if(a<1&&szk){bc.globalAlpha=1-a;bc.fillStyle='rgba(52,26,14,.5)';bc.fill(SZKIC[i]);bc.strokeStyle='rgba(36,18,12,.75)';bc.lineWidth=.028;bc.setLineDash([.1,.07]);bc.stroke(SZKIC[i]);bc.setLineDash([]);bc.save();bc.translate(v.x,v.z*K);if(i%2)bc.scale(-1,1);const m=.86+(i%3)*.1;bc.scale(m,m);bc.globalAlpha=(1-a)*(kraj==='las'?.5:.34);bc.fillStyle=kraj==='las'?'#142012':'#24120c';bc.fill(ZAR[kraj]);bc.restore()}
 if(a>0&&/^o_.*\D0$/.test(L.key)){bc.globalAlpha=a*.3;bc.fillStyle='#fff0c8';bc.fill(SZKIC[i]);bc.globalAlpha=a*.8;bc.strokeStyle='#3a2012';bc.lineWidth=.024;bc.setLineDash([.09,.06]);bc.stroke(SZKIC[i]);bc.setLineDash([])}else if(a>0){bc.globalAlpha=a;bc.strokeStyle='#f7ecd2';bc.lineWidth=.075;bc.stroke(TOP[i]);bc.stroke(BOK[i]);const Q=KRAJ[kraj],go=L.key.startsWith('goracy'),lo=L.key.startsWith('lod');bc.fillStyle=go?'#5a1f12':lo?'#4f87a4':L.lk>.5?Q?Q.b[0]:'#8f6226':Q?Q.b[1]:'#4c575e';bc.fill(BOK[i]);bc.strokeStyle=KON;bc.lineWidth=.034;bc.stroke(BOK[i]);bc.save();bc.clip(TOP[i]);im(rockCold,a);im(rockGold,L.lk*a);if(Q){const T=(q,m)=>{if(m>0){bc.globalAlpha=q[1]*m;bc.fillStyle=q[0];bc.fill(TOP[i])}};T(Q.c,a*(1-L.lk));T(Q.g,a*L.lk)}if(lo||go){bc.globalAlpha=a*(lo?.72:.86);bc.fillStyle=lo?L.lk>.5?'#d3eef6':'#9fcfe6':'#4a2a26';bc.fill(TOP[i]);bc.translate(v.x,v.z*K);bc.lineCap='round';bc.globalAlpha=a;for(const[f,w]of lo?[['#fff',.03]]:[['#d8391c',.075],['#ffc93c',.03]]){bc.strokeStyle=f;bc.lineWidth=w;bc.stroke(RYSY[i%2])}bc.strokeStyle=KON;bc.lineWidth=.034}else ozdoby(i,L,a);bc.globalAlpha=a;bc.restore();bc.strokeStyle=KON;bc.lineWidth=.034;bc.stroke(TOP[i])}
 bc.globalAlpha=1;bc.restore()}
/* ---- co stoi na polu ---- */
const PK={tree:.0064,swierk:.0066,stump:.0072,bush:.0068,rock:.0078,cave:.0085,dziupla:.0092,lake:.0082,hut:.0092,torch:.0088,smoke:.0086,basket:.0062,snare:.0092,stos:.0092,warsztat:.0088,plot:.0092,b_oslona:.0076,b_szalas:.0086,b_sidla:.0084,b_znicz:.0082,b_dol:.0086,b_totem:.0074,kozly:.0084,wieza:.0072,kociol:.0086,wedz:.0082,kukla:.0082,stragan:.0082};
// budowle osady: każdy poziom coś dostawia, a niezbudowane widać jako blady zarys
const DOMY={o_drewno:[['stos',0,.02,1],['stos',-.2,-.2,.72],['stos',.22,-.2,.72]],o_jedzenie:[['smoke',0,0,1],['smoke',-.02,-.27,.72],['basket',.26,.2,1]],o_chata:[['hut',0,-.02,1],['hut',.24,-.2,.66]],o_warsztat:[['warsztat',0,.04,1],['torch',-.3,-.06,.7],['torch',.3,-.06,.7]],o_zagroda:[['plot',0,-.05,1]],o_gosc:[['hut',-.1,-.08,1],['pole',.0,0,0]],o_ciesla:[['kozly',0,.06,1],['b_szalas',.22,-.2,.6]],o_wieza:[['wieza',0,.08,1],['torch',.32,.06,.7]],o_zielarnia:[['kociol',0,.04,1],['bush',-.3,.1,.55]],o_wedzarnia:[['wedz',0,.05,1],['smoke',.27,.08,.6]],o_plac:[['kukla',0,.06,1],['kukla',.27,-.06,.75]],o_targ:[['stragan',0,.04,1],['basket',-.27,.2,.9]]};
const SPOT={wood:[[-.01,-.09],[-.25,.08],[.25,.09]],berry:[[-.17,-.06],[.18,.06]]};
function build(i,t,n){const P=[];if(t==='wood')SPOT.wood.forEach(([x,z],k)=>P.push({n:k<n?(kraj==='las'?'swierk':'tree'):'stump',x,z,s:1,rot:0,b:(i+k)%2,m:.92+((i+k)%3)*.07}));else if(t==='berry')SPOT.berry.forEach(([x,z],k)=>k<n&&P.push({n:'bush',x,z,s:1,rot:0,b:k,m:1}));else if(DOMY[t]){const D=DOMY[t];(n?D.slice(0,n):[D[0]]).forEach(([q,x,z,m])=>P.push({n:q,x,z,s:1,rot:0,b:0,m,a:n?1:.38}))}else if(PK[t])P.push({n:t,x:0,z:-.04,s:1,rot:0,b:0,m:1});tiles[i].props=P}
function tile(i,s,delay=0,quick){const L=tiles[i],key=s.t+s.n;if(L.key!==key){if(s.t!=='fire')build(i,s.t,s.n);L.dirty=true}L.key=key;const sk=s.seen?1:0,lk=s.lit?1:0,s0=L.sk,l0=L.lk;
 if(quick){L.sk=sk;L.lk=lk;L.pk=1;L.dirty=true}else{if(L.lit!==s.lit&&s.seen&&L.seen)tw(.5,k=>{L.lk=l0+(lk-l0)*k;L.dirty=true},'out',delay);if(L.seen!==s.seen){L.lk=lk;L.pk=0;tw(.45,k=>{L.sk=s0+(sk-s0)*k;L.dirty=true},'out',delay);tw(.5,k=>L.pk=Math.max(0,k),'back',delay+.12)}}
 L.seen=s.seen;L.lit=s.lit}
async function fell(i,n){const o=tiles[i].props[n];if(!o)return;const at=new V3(pos[i].x+o.x,.35,pos[i].z+o.z);for(let k=0;k<2;k++){burst(at,8,INK.zielen,1.3);await tw(.09,k=>o.rot=Math.sin(k*3.14)*.12)}await tw(.32,k=>o.rot=(o.x<0?-1:1)*k*1.5,'in');burst(at.setY(.05),14,INK.kreda,1.6);await tw(.12,k=>o.s=1-k||.01)}
async function squash(i){const L=tiles[i];await tw(.28,k=>L.sq=1+Math.sin(k*9.4)*.15*(1-k),'lin');L.sq=1}
/* ---- granica światła ---- */
let edgeP=null;function border(lit){const q=new Path2D();let any=false;pos.forEach((v,i)=>{if(lit[i])for(let k=0;k<6;k++){const a=COR[k],b=COR[(k+1)%6],j=nearT(i,a[0]+b[0],a[1]+b[1]);if(j>=0&&lit[j])continue;any=true;side(v,k).forEach(([x,y],m)=>m?q.lineTo(x,y):q.moveTo(x,y))}});edgeP=any?q:null}
/* ---- znaczniki pól ---- */
const mark=pos.map(()=>({on:false,kind:'',col:'#000'})),clearMarks=()=>mark.forEach(m=>m.on=false);
/* ---- postacie ---- */
const AK={kor:.0088,mila:.008,una:.0082,bor:.0092,deer:.0078,wolf:.0082,mammoth:.0072,saber:.0084,wilczek:.0056,mamucik:.0042,dzik:.0078,foka:.0072,salamandra:.0066,gmamut:.0108,gmroz:.0106,mrozik:.0062,gmis:.0104,gmors:.0098,gkrol:.0112};
const actor=kind=>({kind,k:AK[kind],size:kind==='mammoth'||kind==='saber'||kind[0]==='g'?1.45:1.1,x:0,y:0,z:0,sq:1,rot:0,tint:0,cold:0,q:0,flip:false,seed:Math.random()*9,face(d){this.flip=d<0}});
const foot=i=>({x:pos[i].x,z:pos[i].z+.24}),put=(a,i)=>{const f=foot(i);a.x=f.x;a.z=f.z;a.y=0};
const dabs=[];const track=(x0,z0,x1,z1)=>{const d=Math.hypot(x1-x0,z1-z0)||1,nx=-(z1-z0)/d*.05,nz=(x1-x0)/d*.05;for(let i=0;i<4;i++){const k=.2+i*.2,s=i%2?1:-1;dabs.push([x0+(x1-x0)*k+nx*s,(z0+(z1-z0)*k+nz*s)*K])}while(dabs.length>140)dabs.shift()};
let stepN=0;async function walk(a,path,run){for(const i of path){const x=a.x,z=a.z,f=foot(i);if(Math.abs(f.x-x)>.05)a.face(f.x-x);const s=stepN++;await tw(run?.2:.34,k=>{a.x=x+(f.x-x)*k;a.z=z+(f.z-z)*k;a.y=Math.abs(Math.sin(k*6.28))*.07;a.q=k<.5===!(s%2)?1:2},'lin');a.y=0;burst(new V3(a.x,.03,a.z),5,'#cdb894',.7);track(x,z,a.x,a.z)}a.q=0}
async function lunge(a,i,hit){const x=a.x,z=a.z,f=pos[i];if(Math.abs(f.x-x)>.05)a.face(f.x-x);const s=G.WHO[a.kind]?3:1;await tw(.16,k=>{a.x=x-(f.x-x)*.18*k;a.sq=1-.12*k});a.q=s;await tw(.1,k=>{a.x=x-(f.x-x)*.18+(f.x-x)*.78*k;a.z=z+(f.z-z)*.5*k;a.sq=.88+.2*k},'in');hit&&hit();await wait(.09);await tw(.2,k=>{a.x=x+(f.x-x)*.6*(1-k);a.z=z+(f.z-z)*.5*(1-k);a.sq=1.08-.08*k},'out');a.q=0}
const hurtFx=a=>{shake(.16);if(W3[a.kind]){a.q=7;wait(.6).then(()=>{if(a.q===7)a.q=0})}tw(.5,k=>{a.tint=1-k;a.rot=Math.sin(k*22)*.2*(1-k)},'lin')};
let spear=null;async function throwSpear(a,i,done){const f=pos[i],x=a.x,z=a.z;if(Math.abs(f.x-x)>.05)a.face(f.x-x);a.q=3;await tw(.34,k=>{a.rot=-.06*k*(a.flip?-1:1);a.sq=1-.05*k});a.q=0;const P=k=>[x+(f.x-x)*k,(z+(f.z-z)*k)*K-.5+.15*k-Math.sin(k*3.14)*.35];await tw(.26,k=>{a.rot*=.8;a.sq=.92+.08*k;const p=P(k),q=P(Math.min(1,k+.05)),o=P(Math.max(0,k-.05));spear={x:p[0],y:p[1],r:Math.atan2(q[1]-o[1],q[0]-o[0])}},'lin');spear=null;a.rot=0;a.q=0;done&&done()}
/* ---- plakietki ---- */
const bt={},badges=[];
function badge(i,key,draw,y=.98,w=1.5,mini){let b=badges.find(b=>!b.on);if(!b)badges.push(b={});if(!bt[key]){const o=mk(256,128),g=o.getContext('2d',{willReadFrequently:true});g.translate(128,64);draw(g);bt[key]=o}if(mini&&!bt['m'+mini.k]){const o=mk(128,128),g=o.getContext('2d',{willReadFrequently:true});g.translate(64,64);mini.f(g);bt['m'+mini.k]=o}Object.assign(b,{on:true,im:bt[key],mi:mini&&bt['m'+mini.k],off:false,tile:i,y,w,born:time});return b}
const clearBadges=()=>badges.forEach(b=>b.on=false);
const tag=k=>bt['t'+k]||(bt['t'+k]=(()=>{const o=mk(300,128),g=o.getContext('2d',{willReadFrequently:true});g.font='64px Ognisko';const n=W3[k].name,w=g.measureText(n).width+44;g.translate(150,0);tabl(g,-w/2,12,w,74,INK.kreda);p(g,INK.kreda,'M-17 80L17 80L0 108Z');ln(g,KON,8,'M-20 87L0 110L20 87');g.fillStyle=HC[k];g.textAlign='center';g.textBaseline='alphabetic';g.fillText(n,0,72);return o})());
/* ---- cząsteczki: grudki barwnika ---- */
const parts=[];const spawn=o=>{if(parts.length<340)parts.push(Object.assign({x:0,y:0,z:0,vx:0,vy:0,vz:0,g:4,l:0,d:.7,s:.05,c:INK.kreda,a:Math.random()*3},o))};
function burst(v,n,col,pw=1.5,o={}){for(let i=0;i<(calm?n/3:n*.8);i++){const a=Math.random()*6.28,u=Math.random();spawn({x:v.x,y:v.y,z:v.z,vx:Math.cos(a)*pw*u,vz:Math.sin(a)*pw*u,vy:pw*(.5+Math.random()),s:.03+Math.random()*.05,d:.4+Math.random()*.5,c:col,...o})}}
const FC=[INK.zolc,'#d9601a',INK.czerwien,INK.kreda],sparks=n=>{for(let i=0;i<n;i++)spawn({x:(Math.random()-.5)*.3,y:.3,z:.1,vx:(Math.random()-.5)*1.6,vz:(Math.random()-.5),vy:1.3+Math.random()*2.4,g:.7,d:.6+Math.random()*.8,s:.025+Math.random()*.035,c:FC[Math.random()*4|0]})};
const flakes=Array.from({length:110},()=>[Math.random(),Math.random(),.5+Math.random()*.6,1+Math.random()*1.8]);
let wave=null;const ripple=(r=4,col=INK.zolc)=>tw(.8,k=>wave=k<1?{r:.3+r*k,a:1-k,col}:null,'out');
/* ---- kamera ---- */
// na wyprawie postać ma zawsze ok. 60% wysokości pola, przy każdym przybliżeniu; w osadzie rzeczy są większe
const FK=u=>boxK&&boxK.os?Math.min(1.05,Math.pow(90/u,.29)):.6;
// najdalszy widok: pole nigdy nie jest mniejsze niż 1/5 szerokości telefonu
const DALEKO=()=>Math.min(W,H*.8)/5;
// przybliżenie ustawia tylko gracz (palcami, przyciskiem albo w „?”); gra najwyżej przesuwa mapę
const zoomU=()=>Math.max(DALEKO(),Math.min(460,Math.min(W,H*.8)/2.6*palcem));let nowa=true;
const view={x:0,y:0,u:60},goal={x:0,y:0,u:60};let sh=0,sx=0,sy=0,pad={t:130,b:170},W=1,H=1,R=1,titleK=1,boxK=null,titleMode=true;
const shake=a=>{if(!calm)sh=Math.max(sh,a)},cyy=()=>titleMode?H/2:(pad.t+H-pad.b)/2;
function frameBox(b){const b0=b;pvx=pvy=0;reka=false;if(b)boxK=b;if(!boxK)return;b=boxK;const h0=H-pad.t-pad.b;
 if(!b.os){const u=goal.u=zoomU(),mx=W/2/u,my=h0/2/u,ix=mx-Math.min(.8,mx*.45),iy=my-Math.min(1.36,my*.55);
  if(!nowa&&b.p.every(q=>Math.abs(q.x-goal.x)<ix&&Math.abs(q.z*K-.12-goal.y)<iy))return;const lx=Math.max(0,3.72-mx),X1=nowa||b.p.length>1?b.at.x:Math.abs(b.at.x-goal.x)<ix?goal.x:b.at.x,cy=b.at.z*K-.12,Y1=nowa||b.p.length>1?cy:Math.max(cy-iy,Math.min(cy+iy,goal.y));if(b0)nowa=false;
  goal.x=Math.max(-lx,Math.min(lx,X1));goal.y=Math.max(Math.min(0,-4.3+my),Math.min(Math.max(0,4.1-my),Y1));return}
 const top=b.z0*K-.3,h=b.z1*K+.02-top;goal.u=Math.min(b.max||200,W*.985/(b.x1-b.x0),(h0-6)/h);if(b.min)goal.u=Math.max(goal.u,Math.min(b.min,200));goal.x=(b.x0+b.x1)/2;goal.y=top+h/2;}
// etykieta celu leży na jego polu; cel spoza kadru ma przy krawędzi tylko okrągły znak ze strzałką
let reka=false;const bu=()=>Math.min(view.u,138),szer=b=>(b.z?b.w*bu():Math.max(b.w*bu(),b.w*96))*st.bk,ZN=21;
function rozstaw(){const N=[],Z=[],T0=pad.t+12,B0=H-pad.b-20;
 for(const b of badges){if(!b.on)continue;const q=screen(pos[b.tile].x,b.z?b.y*FK(view.u):b.y,pos[b.tile].z),w=szer(b)*(b.w>.9&&!b.z?.48:.37);b.px=q[0];b.py=q[1];b.dir=null;b.off=false;b.hw=w;if(b.z||st.bk>1)continue;
  const m=screen(pos[b.tile].x,0,pos[b.tile].z),x=Math.max(w+4,Math.min(W-w-4,q[0])),y=Math.max(T0,Math.min(B0,q[1])),d=Math.hypot(x-q[0],y-q[1]);
  if(d<.4*view.u&&m[0]>-.1*view.u&&m[0]<W+.1*view.u){if(!reka){b.px=x;b.py=y}N.push(b)}else if(b.mi){b.off=true;b.dl=d;Z.push([b,m]);b.px=-999}}
 if(reka)return;const P=N.map(b=>[b.px,b.py,b.hw,b.hw*.48]);if(st.sel&&st.actors[st.sel]){const a=st.actors[st.sel],q=screen(a.x,.45*FK(view.u),a.z),f=FK(view.u)*view.u;P.push([q[0],q[1],f*.3,f*.5])}
 Z.sort((a,b)=>a[0].dl-b[0].dl);const G0=[];for(const[b,m]of Z){const x=Math.max(ZN+9,Math.min(W-ZN-9,m[0])),y=Math.max(T0+4,Math.min(B0-4,m[1])),bok=x!==m[0];if(G0.some(o=>o.mi===b.mi&&Math.hypot(o.px-x,o.py-y)<110))continue;
  for(let k=0;k<11;k++){const s=(k%2?-1:1)*Math.ceil(k/2)*26,X=bok?x:Math.max(ZN+9,Math.min(W-ZN-9,x+s)),Y=bok?Math.max(T0+4,Math.min(B0-4,y+s)):y;if(P.some(p=>Math.abs(p[0]-X)<p[2]+ZN+3&&Math.abs(p[1]-Y)<p[3]+ZN+3))continue;b.px=X;b.py=Y;b.dir=Math.atan2(m[1]-Y,m[0]-X);P.push([X,Y,ZN,ZN]);G0.push(b);break}}}
// dotknięcie znaku przy krawędzi albo prośba z gry: kamera jedzie do tego pola
const znak=(x,y)=>{const b=badges.find(b=>b.on&&b.off&&Math.hypot(b.px-x,b.py-y)<ZN+9);return b?b.tile:-1},jedz=i=>{pvx=pvy=0;const a=Math.max(1.2,4.6-W/2/view.u);goal.x=Math.max(-a,Math.min(a,pos[i].x));goal.y=pos[i].z*K;reka=true};
const miejsce=b=>[b.px,b.py],where=i=>{const b=badges.find(b=>b.on&&!b.z&&b.tile===i);return b&&b.px!=null?[b.px,b.py]:screen(pos[i].x,0,pos[i].z)};
const screen=(x,y,z)=>[(x-view.x)*view.u+W/2+sx,(z*K-y-view.y)*view.u+cyy()+sy],tileXY=(i,y=0)=>screen(pos[i].x,y,pos[i].z),unit=()=>view.u*FK(view.u);
// przesuwanie palcem: zawsze można dojechać do brzegu mapy i kawałek dalej
let pvx=0,pvy=0,palcem=1;const doBrzegu=()=>{if(boxK&&boxK.os){const b=boxK,mx=(b.x0+b.x1)/2,t=b.z0*K-.3,h=b.z1*K+.02-t,a=Math.max(.1,(b.x1-b.x0)/2-W/2/view.u+.15),d=Math.max(.1,h/2-(H-pad.t-pad.b)/2/view.u+.15);view.x=goal.x=Math.max(mx-a,Math.min(mx+a,goal.x));view.y=goal.y=Math.max(t+h/2-d,Math.min(t+h/2+d,goal.y));return}const a=Math.max(1.2,4.6-W/2/view.u),b=Math.max(1.2,5-(H-pad.t-pad.b)/2/view.u);goal.x=Math.max(-a,Math.min(a,goal.x));goal.y=Math.max(-b,Math.min(b,goal.y));view.x=goal.x;view.y=goal.y};
function pan(dx,dy){reka=true;goal.x=view.x-dx/view.u;goal.y=view.y-dy/view.u;doBrzegu()}
const sun=(x,y)=>{const m=1800;pvx=calm?0:Math.max(-m,Math.min(m,x));pvy=calm?0:Math.max(-m,Math.min(m,y))};
function skala(k,x,y){const u=Math.max(DALEKO(),Math.min(460,view.u*k)),f=1/view.u-1/u;goal.x=view.x+(x-W/2)*f;goal.y=view.y+(y-cyy())*f;goal.u=view.u=u;if(boxK&&!boxK.os)palcem=u/(Math.min(W,H*.8)/2.6);doBrzegu()}
// pokaż pole, na którym coś się dzieje, jeśli jest poza ekranem
const widac=(i,m=0)=>{const q=screen(pos[i].x,.2,pos[i].z);return q[0]>30+m&&q[0]<W-30-m&&q[1]>pad.t+20+m&&q[1]<H-pad.b-10},pokaz=async(i,duzy)=>{st.foc=i;if(!widac(i,duzy?Math.min(view.u*.55,W*.2):0)){jedz(i);await wait(.45)}};
function resize(){W=innerWidth;H=innerHeight;R=Math.min(2,devicePixelRatio||1)*ratio;cv.width=W*R;cv.height=H*R;titleBg=null;frameBox();if(!titleMode)Object.assign(view,goal)}
let ratio=1;addEventListener('resize',resize);
async function toPlay(quick){titleMode=false;frameBox();Object.assign(view,goal);if(quick){titleK=0;return}const u=goal.u;swoop=true;await tw(1.1,k=>{titleK=1-k;view.u=u},'io');swoop=false}
let swoop=false;const toTitle=()=>{titleMode=true;titleK=1};
function pickTile(x,y){let b=null,m=30;for(const s of badges)if(s.on&&!s.z&&!s.off){const q=miejsce(s),hw=szer(s)*.37,dx=Math.abs(q[0]-x),dy=Math.abs(q[1]-y),d=dx<hw+6&&dy<Math.max(20,hw*.42)?dx/hw*10+dy*.5:99;if(d<m){m=d;b=s.tile}}if(b!=null)return b;
 {let q=null;m=view.u*.36*FK(view.u);for(const id in st.actors){const a=st.actors[id],o=screen(a.x,.42*FK(view.u),a.z),d=Math.hypot(o[0]-x,(o[1]-y)*.8);if(d<m){m=d;q=a}}if(q){let i=-1,e=9;pos.forEach((o,k)=>{const d=Math.hypot(o.x-q.x,o.z-q.z+.24);if(d<e){e=d;i=k}});return i}}
 const wx=(x-W/2)/view.u+view.x,wz=((y-cyy())/view.u+view.y)/K;let i=-1;m=.62;pos.forEach((o,k)=>{const d=Math.hypot(o.x-wx,o.z-wz);if(d<m){m=d;i=k}});return i}
/* ---- stan i klatka ---- */
const W3=G.WHO,st={bk:1,edge:1,night:0,thaw:0,fire:6,rad:2,storm:false,ember:null,sel:null,dark:0,actors:{}},live={fire:6,rad:2,night:0};
let poles=0,ringOn=false,torchL=[],selWas=null,selAt=0;const torches=l=>torchL=l;
const blob=(g,x,y,r,s)=>{g.beginPath();for(let i=0;i<72;i++){const a=i*.08727,q=r*(.95+vn(Math.cos(a)*5+20+s*3.7,Math.sin(a)*5+20+s)*.07+vn(Math.cos(a)*15+60+s*2,Math.sin(a)*15+60)*.035);g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()};
const night=mk(4,4),ng=night.getContext('2d');
// ciemność z wyciętymi kręgami światła: trzy twarde pasma, jak pochodnia na skale
function darkness(a,L,col='#0e0a0c'){maska(a,L,col,[[1.22,.34],[1,.5],[.68,.8]]);c.drawImage(night,0,0,W,H)}
function maska(a,L,col,B,q=.5){const w=Math.ceil(W*q),h=Math.ceil(H*q);if(night.width!==w||night.height!==h){night.width=w;night.height=h}ng.globalCompositeOperation='source-over';ng.globalAlpha=1;ng.clearRect(0,0,w,h);ng.fillStyle=col;ng.globalAlpha=a;ng.fillRect(0,0,w,h);ng.globalCompositeOperation='destination-out';for(const[k,e]of B)for(const o of L){ng.globalAlpha=Math.min(1,e*(o[4]||1));blob(ng,o[0]*q,o[1]*q,o[2]*k*q,o[3])}ng.globalAlpha=1}
// noc na wyprawie: granat na wszystkim, jaśniej w kręgu ognia, a pełne barwy tylko tuż przy płomieniu
const PASMA=[[1.12,.2],[.92,.24],[.72,.32],[.52,.5],[.33,.8]];
function noc(n,L){maska(n*.86,L,'#101a4c',PASMA,.25);c.drawImage(night,0,0,W,H)}
const lunaT=mk(128,128);{const g=lunaT.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,150,50,1)');q.addColorStop(.45,'rgba(255,110,30,.45)');q.addColorStop(1,'rgba(255,90,20,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}
const luna=(x,y,q,a)=>{c.save();c.globalAlpha=a;c.drawImage(lunaT,x-q,y-q,q*2,q*2);c.restore()};
// para oczu: mruga, a co jakiś czas znika
const slepia=(x,y,w,f)=>{for(const s of[-1,1]){c.fillStyle='#ffd23c';c.beginPath();c.ellipse(x+s*w*1.6,y,w,w*.62,s*.35,0,7);c.fill();c.fillStyle='#1a1020';c.beginPath();c.ellipse(x+s*w*1.6+f*w*.3,y,w*.26,w*.5,0,0,7);c.fill()}};
function flameAt(x,y,k,t,seed=0,n='flame'){const q=calm?0:Math.floor(t*8+seed)%4;stamp(c,n,x,y,k*(1+(calm?0:Math.sin(t*9+seed)*.04)),{q,halo:4})}
let pat=c.createPattern(scianaT,'repeat');
// blade ślady dawnych malarzy poza mapą
const old=(()=>{const o=mk(1300,1450),g=o.getContext('2d',{willReadFrequently:true});g.translate(650,725);const f=(n,x,y,k,z)=>stamp(g,n,x,y,k,{halo:0,flip:z});[[-540,-430,.95,-.3,'#a3200f'],[-300,-600,.8,.1,'#5a3018'],[500,-520,.9,.35,'#5a3018',1],[-545,60,.85,.2,'#5a3018'],[540,-60,.9,-.2,'#a3200f',1],[-480,560,.9,.25,'#a3200f'],[470,600,.95,-.3,'#5a3018',1],[60,640,.8,.1,'#a3200f']].forEach(a=>handStencil(g,...a));f('m_mammoth',150,-560,1.5);f('m_deer',-560,-150,1.2);f('m_deer',560,330,1.3,1);f('m_deer',480,350,1,1);f('m_wolf',-540,330,1.2);f('m_mammoth',-190,660,1.3);return o})();
function frame(ms){requestAnimationFrame(frame);let dt=Math.min(.1,(ms-last)/1000||0);last=ms;if(document.hidden)return;
 if(++frames>40&&frames<500&&!locked){slow+=dt>.04?1:-.5;slow=Math.max(0,slow);if(slow>25&&ratio>.6){slow=0;ratio*=.75;resize()}}
 dt*=speed;time+=dt;const t=calm?1:time;for(const a of[...tws]){a.t+=dt;if(a.t<0)continue;const k=Math.min(1,a.t/a.d);a.f(a.e(k));if(k>=1){tws.delete(a);a.r()}}
 const q=1-Math.exp(-dt*4);live.fire+=(st.fire-live.fire)*q;live.rad+=(st.rad-live.rad)*q;live.night=st.night*(1-st.thaw);
 if(pvx||pvy){pan(pvx*dt/speed,pvy*dt/speed);const z=Math.exp(-dt*5);pvx*=z;pvy*=z;if(Math.hypot(pvx,pvy)<12)pvx=pvy=0}
 if(!titleMode&&!swoop){const z=1-Math.exp(-dt*5);for(const k of['x','y','u'])view[k]+=(goal[k]-view[k])*z}
 sx=(Math.random()-.5)*sh*60;sy=(Math.random()-.5)*sh*60;sh=sh<.004?0:sh*Math.exp(-dt*7);
 c.setTransform(R,0,0,R,0,0);if(titleK<1)drawMap(t,dt);if(titleK>0){c.globalAlpha=titleK;drawTitle(t);c.globalAlpha=1}S3.onFrame&&S3.onFrame()}
let last=0,frames=0,slow=0,locked=false;
function drawMap(t,dt){const u0=view.u;const U=view.u,F=FK(U),ox=-view.x*U+W/2+sx,oy=-view.y*U+cyy()+sy,n=live.night,S=(x,y)=>[x*U+ox,y*U+oy];
 for(let i=0;i<tiles.length;i++)if(tiles[i].dirty)paintTile(i);
 c.save();c.translate(ox,oy);c.fillStyle=pat;c.fillRect(-ox,-oy,W,H);c.scale(U,U);c.globalAlpha=.8;c.drawImage(old,-5.2,-5.8,10.4,11.6);c.globalAlpha=1;c.drawImage(board,-BX,-BY,BX*2,BH/PU);
 // odciski stóp
 c.fillStyle='rgba(40,22,12,.36)';for(const[x,y]of dabs){c.beginPath();c.ellipse(x,y,.022,.03,0,0,7);c.fill()}
 // znaczniki
 c.lineJoin=c.lineCap='round';const pu=.5+.5*Math.sin(t*4);
 for(let i=0;i<mark.length;i++){const m=mark[i];if(!m.on)continue;if(m.kind==='far'){c.fillStyle='rgba(36,18,12,.34)';c.fill(TOP[i]);continue}
  if(m.kind==='move'){c.fillStyle='rgba(255,250,232,.2)';c.fill(TOP[i]);c.strokeStyle='#fffaf0';c.lineWidth=.045;c.stroke(INN[i]);continue}
  c.fillStyle=m.kind==='hit'?'rgba(190,30,14,.45)':'rgba(255,250,232,.5)';c.fill(TOP[i]);c.strokeStyle='#fffaf0';c.lineWidth=.105;c.stroke(INN[i]);c.strokeStyle=m.kind==='hit'?KON:m.col;c.lineWidth=.062+.016*pu;c.stroke(INN[i])}
 if(edgeP&&live.fire>.1){c.globalAlpha=Math.max(n,st.edge)*(1-st.thaw);c.strokeStyle=KON;c.lineWidth=.1;c.stroke(edgeP);c.strokeStyle='#ff8a1f';c.lineWidth=.052;c.stroke(edgeP);c.globalAlpha=1}
 if(wave){c.globalAlpha=wave.a;c.strokeStyle=wave.col;c.lineWidth=.09;c.beginPath();for(let i=0;i<=40;i++){const a=i*.157,r=wave.r*(.95+vn(i*.7,3)*.1);c.lineTo(Math.cos(a)*r,Math.sin(a)*r*K)}c.stroke();c.globalAlpha=1}
 // krąg pod wybraną osobą
 const a=st.sel&&st.actors[st.sel];if(st.sel!==selWas){selWas=st.sel;selAt=time}const pp=calm?1:Math.max(.01,ease.back(Math.min(1,(time-selAt)*3.5)));
 if(a){c.fillStyle=HC[st.sel];c.beginPath();c.ellipse(a.x,a.z*K-.02,.42*pp*F,.17*pp*F,0,0,7);c.fill();c.strokeStyle='#fffaf0';c.lineWidth=.055;c.setLineDash([.17,.09]);c.lineDashOffset=-t*.25;c.beginPath();c.ellipse(a.x,a.z*K-.02,.48*pp*F,.22*pp*F,0,0,7);c.stroke();c.setLineDash([])}
 c.restore();
 // wszystko, co stoi, od tyłu do przodu
 const SPI=[],L=[];tiles.forEach((T,i)=>{if(!T.seen||T.pk<=0)return;for(const o of T.props)L.push([pos[i].z+o.z,()=>{const[x,y]=S(pos[i].x+o.x,(pos[i].z+o.z)*K+(o.n==='tree'||o.n==='swierk'||o.n==='stump'||o.n==='bush'?.16*F:0)),k=PK[o.n]*U*F*(boxK&&boxK.os?1:1.12)*o.m*o.s*Math.max(.01,T.pk);if(o.a<1){const w=wegiel(o.n),m=k/w.k;c.drawImage(w,x-w.ox*m,y-w.oy*m,w.width*m,w.height*m);return}stamp(c,o.n,x,y,k*(2-T.sq),{b:o.b,sq:T.sq/(2-T.sq),halo:3,rot:o.rot+((o.n==='tree'||o.n==='swierk')&&!o.rot&&!calm?Math.sin(t*1.2+i+o.x*5)*(st.storm?.07:.02):0)});c.globalAlpha=1;if(o.n==='torch'&&!(o.a<1))flameAt(x,y-34*k,k*.6,t,i,'flamka')}])});
 {const T=tiles[G.FIRE];L.push([pos[G.FIRE].z-.05,()=>{const[x,y]=S(0,.02);if(ringOn)stamp(c,'stones',x,y-.02*U,.0088*U*F,{halo:4});for(let i=0;i<poles;i++)stamp(c,'pole',...S([-.36,.36,-.24,.24][i],-.02-(i>1?.2:0)),.0062*U*F,{halo:4,sq:T.sq});stamp(c,'logs',x,y+.1*U*F,.0088*U*F*(2-T.sq),{halo:4})}])}
 for(const id in st.actors){const o=st.actors[id];L.push([o.z,()=>{const on=id===st.sel,b=calm?0:Math.floor(t*(on?6:2.5)+o.seed)%2,[x,y]=S(o.x+(o.cold?Math.sin(t*38)*.018:0),o.z*K-o.y),k=o.k*U*F,Q=o.q||o.poza||0,spi=Q&&(W3[o.kind]?Q===4:o.kind[0]==='g'&&Q===5),dech=spi&&!calm?1+Math.sin(t*1.7+o.seed)*.022:1;if(spi)SPI.push([x,y,k,W3[o.kind]?-62:104,W3[o.kind]?-118:-128,o.flip,o.seed]);if(!on&&(o.tired&&!spi||st.sel&&W3[id]))c.globalAlpha=o.tired?.72:.92;stamp(c,o.kind,x,y,k*(2-o.sq),{q:Q,b:spi?0:b,flip:o.flip,rot:o.rot,sq:o.sq/(2-o.sq)*dech,halo:on?10:5,hc:o.tint>.3?'#e23a1e':o.cold?'#a9d3ea':undefined});c.globalAlpha=1}])}
 L.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
 if(st.thaw)herd(t,U,S);
 // noc
 const on=Math.min(1,live.fire/.6),fs=calm?0:Math.floor(t*7);
 if(n>.01||st.dark>0){const Z=[];if(st.dark<1&&on>0){const[x,y]=S(0,0);Z.push([x,y,(live.rad+.75)*U*on*(1-st.dark)*(1+(calm?0:Math.sin(t*11)*.02)),fs%3])}for(const i of torchL){const[x,y]=S(pos[i].x,pos[i].z*K);Z.push([x,y,1.05*U,(fs+i)%3])}if(st.ember){const[x,y]=S(st.ember.x,st.ember.z*K);Z.push([x,y,.95*U,(fs+1)%3])}if(st.foc!=null&&n>.3){const[x,y]=S(pos[st.foc].x,pos[st.foc].z*K);Z.push([x,y,1.25*U,(fs+2)%3,.75])}
  if(st.dark>0)darkness(Math.max(n*.74,st.dark*.95),Z);else{if(on>0)Z[0][2]*=(live.rad*.66+.8)/(live.rad+.75);noc(n,Z);if(!calm||1){const m=1+(calm?0:Math.sin(t*9)*.05);if(on>0){const[x,y]=S(0,0);luna(x,y,Math.min(2.2,live.rad*.55+.9)*U*m,.34*n*on)}for(const i of torchL){const[x,y]=S(pos[i].x,pos[i].z*K);luna(x,y,.9*U*m,.26*n)}}
   if(n>.45&&!st.thaw){let ile=0;for(let k=0;k<pos.length&&ile<7;k++){const i=(k*23+11)%pos.length;if(tiles[i].lit||tiles[i].props.length&&tiles[i].seen||RN[i*7+3]<.35)continue;const[x,y]=S(pos[i].x+(RN[i*5]-.5)*.3,pos[i].z*K+(RN[i*3]-.5)*.25);if(x<0||x>W||y<pad.t||y>H)continue;ile++;const f=(t*.55+i*1.37)%4;if(!calm&&(f<.9||f>2.4&&f<2.52))continue;c.globalAlpha=Math.min(1,(n-.45)*3);slepia(x,y,.042*U,Math.sin(t*.6+i));c.globalAlpha=1}}}
  if(st.dark>.6)for(let i=0;i<5;i++){const[x,y]=S([-2,1.4,-.7,2.3,.4][i],[-1.6,-2.2,1.9,1,-.6][i]),w=.045*U;if((t*.7+i*1.3)%3>.25)for(const s of[-1,1]){c.fillStyle=INK.zolc;c.beginPath();c.ellipse(x+s*w*1.7,y,w,w*.6,s*.3,0,7);c.fill()}}}
 else if(st.storm&&!st.thaw){c.fillStyle='rgba(170,195,215,.09)';c.fillRect(0,0,W,H)}
 if(live.fire>.06){const[x,y]=S(0,.16*F);flameAt(x,y,(.0052+live.fire*.00036)*(1+(st.lyk||0))*U*F*Math.min(1,live.fire*2),t,0,st.mina||'flame');if(!calm&&Math.random()<dt*(3+live.fire*.6))sparks(1)}
 if(spear){const[x,y]=S(spear.x,spear.y);c.save();c.translate(x,y);c.rotate(spear.r);c.scale(U*.011*F,U*.011*F);for(const[f,w]of[[INK.kreda,11],[INK.czern,6]]){ln(c,f,w,'M-34 0L26 0M-34 0L-44 -8M-34 0L-44 8');c.lineWidth=w/2;c.fillStyle=f;const z=pth('M24 -8L44 0L24 8Z');c.stroke(z);c.fill(z)}ln(c,'#d8391c',4,'M-28 0L-38 -7M-28 0L-38 7');c.restore()}
 // grudki barwnika
 for(let i=parts.length;i--;){const o=parts[i];o.l+=dt;if(o.l>o.d){parts.splice(i,1);continue}o.vy-=o.g*dt;o.x+=o.vx*dt;o.y=Math.max(.01,o.y+o.vy*dt);o.z+=o.vz*dt;const[x,y]=S(o.x,o.z*K-o.y),r=o.s*U*(1-o.l/o.d*.6);c.fillStyle=o.c;c.beginPath();c.ellipse(x,y,r,r*.72,o.a,0,7);c.fill()}
 if(!calm&&!st.thaw){const m=st.storm?3.6:1,N=st.storm?110:26;c.fillStyle=INK.kreda;c.globalAlpha=st.storm?.85:.6;for(let i=0;i<N;i++){const f=flakes[i];if(kraj==='wulkan')c.fillStyle=i%3?'#8d7f80':'#ff8a35';else if(kraj==='las'&&!st.storm)c.fillStyle=i%3?INK.kreda:'#c9a23c';f[1]+=f[2]*dt*.13*m;f[0]-=dt*(st.storm?.7:.03);if(f[1]>1)f[1]=0;if(f[0]<0)f[0]+=1;const x=f[0]*W,y=f[1]*H,r=f[3]*(st.storm?1.3:1);c.beginPath();c.ellipse(x,y,r*(st.storm?2.2:1.1),r*.8,-.4,0,7);c.fill()}c.globalAlpha=1}
 if(st.zorza&&n>.4&&!st.thaw)zorza(t,Math.min(1,(n-.4)*2));
 if(st.thaw>.25)kwiaty(t,U,F,S);
 // chrapanie: litery Z unoszą się nad śpiącymi
 for(const[x,y,k,dx,dy,fl,sd]of SPI)for(let i=0;i<3;i++){const f=calm?i/3:(t*.36+sd+i/3)%1,z=(9+f*13)*k*.75;c.globalAlpha=Math.min(1,f*5,(1-f)*3);c.font=`${Math.max(9,z*1.5)}px Ognisko`;c.textAlign='center';c.lineJoin='round';const X=x+(fl?-1:1)*(dx*.4*k+(f*26+Math.sin(f*7+i)*4)*k*.6),Y=y+dy*.4*k-f*34*k;c.strokeStyle=KON;c.lineWidth=5;c.strokeText('Z',X,Y);c.fillStyle='#fff6e0';c.fillText('Z',X,Y);c.globalAlpha=1}
 // plakietki i imię na wierzchu
 rozstaw();for(const b of badges)if(b.on){const g=calm?1:ease.back(Math.min(1,(time-b.born)*4)),w=szer(b)*g,[x,y]=miejsce(b);if(b.off){if(b.px<0)continue;c.save();c.translate(x,y);c.rotate(b.dir);c.beginPath();c.moveTo(ZN-4,-13);c.lineTo(ZN+11,0);c.lineTo(ZN-4,13);c.closePath();c.fillStyle='#ffb52c';c.strokeStyle=KON;c.lineWidth=5;c.lineJoin='round';c.stroke();c.fill();c.restore();const r=ZN*1.25*g;c.drawImage(b.mi,x-r,y-r,r*2,r*2);continue}if(w>1)c.drawImage(b.im,x-w/2,y-w/4,w,w/2)}
 if(a){const w=Math.min(145,Math.max(.62*U,74))*pp,[x,y]=S(a.x,a.z*K-a.y-.95*F-(calm?0:Math.abs(Math.sin(t*3.2))*.05));if(w>1)c.drawImage(tag(st.sel),x-w/2,y-w*.3,w,w*128/300)}
 view.u=u0}
// zorza: świetlne smugi nad górnym brzegiem mapy, z jednego gotowego paska
const zorT=['#5cf0a0','#58c8ff','#c58bff'].map(k=>{const o=mk(4,128),g=o.getContext('2d'),q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,k+'00');q.addColorStop(.3,k+'cc');q.addColorStop(1,k+'00');g.fillStyle=q;g.fillRect(0,0,4,128);return o});
function zorza(t,a){c.save();c.globalCompositeOperation='lighter';const N=Math.ceil(W/3),w=W/N,zq=v=>Math.round(v*R)/R;for(let k=0;k<3;k++)for(let i=0;i<=N;i++){const f=i/N,y=pad.t-60+k*34+Math.sin(f*5+t*.5+k*2)*26+Math.sin(f*11-t*.35)*9;c.globalAlpha=a*(.2+.14*Math.sin(f*9+t*.9+k*1.7));c.drawImage(zorT[k],zq(i*w),y,zq((i+1)*w)-zq(i*w),H*.2+Math.sin(f*7+t*.6)*18)}c.restore()}
// wiosna: na odtajałych polach wyrastają kwiaty
const KW=['#fff6e6','#e8619a','#f6c244','#7ec7ee'];function kwiaty(t,U,F,S){for(let i=0;i<pos.length;i++){if(i===G.FIRE)continue;const[a,b]=S(pos[i].x,pos[i].z*K);if(a<-U||a>W+U||b<-U||b>H+U)continue;for(let j=0;j<4;j++){const L=n=>RN[(i*57+j*19+n)&65535],q=Math.max(0,Math.min(1,(st.thaw-.25-L(1)*.45)*4));if(!q)continue;c.save();c.translate(a+(L(2)-.5)*.72*U,b+(L(3)-.5)*.6*U);c.scale(U*.0042*ease.back(q),U*.0042*ease.back(q));c.rotate(Math.sin(t*1.6+i+j)*.1);ln(c,'#2f7a3a',7,'M0 0L0 22');kwiat(c,0,0,KW[Math.floor(L(4)*4)]);c.restore()}}}
// odwilż: stado wraca do doliny
function herd(t,U,S){const w=W/U+5;[['mammoth',0,-2.9,1.25],['deer',2.2,-2.7,1],['deer',3.2,-2.95,1],['mammoth',1.4,2.95,1.5],['deer',3.6,3.1,1.1],['deer',4.5,2.9,1.1],['mammoth',5.4,3,1.15]].forEach(([n,x,z,k],i)=>{const X=view.x-w/2+((x+t*.55)%w),[a,b]=S(X,z*K);c.globalAlpha=Math.min(1,st.thaw*1.4);stamp(c,n,a,b,AK[n]*U*k,{q:1+Math.floor(t*4+i)%2,halo:4})});c.globalAlpha=1}
/* ---- ekran tytułowy: polowanie na ścianie ---- */
let titleBg=null;
function drawTitle(t){const tall=H>W,m=Math.min(W,H),cx=W/2,k=tall?W/250:Math.min(H/330,W/560),lo=tall&&H/W<1.95,gy=tall?Math.min(H*.66,H-205-44*k):H*.72;
 if(!titleBg){titleBg=mk(Math.ceil(W),Math.ceil(H));const g=titleBg.getContext('2d',{willReadFrequently:true});g.drawImage(wall(Math.ceil(W),Math.ceil(H),'#b87430','#efc67c',{seed:12}),0,0);const s=m/420;handStencil(g,W*.08,H*.36,s*.85,-.35,INK.czerwien);handStencil(g,W*.94,H*.4,s*.75,.3,'#5a3018',true);handStencil(g,W*.06,gy+m*.2,s*.75,.2,'#5a3018');handStencil(g,W*.95,gy+m*.22,s*.8,-.25,INK.czerwien,true);stamp(g,'m_deer',W*.86,H*(tall?.335:.36),s*.62,{halo:0,flip:true});stamp(g,'m_deer',W*.95,H*(tall?.345:.38),s*.46,{halo:0,flip:true});stamp(g,'m_wolf',W*.12,H*(tall?.5:.6),s*.6,{halo:0})}
 c.drawImage(titleBg,0,0,W,H);const f=(o=0,s=3)=>calm?0:Math.floor(t*s+o),A=(n,x,y,z,o={})=>stamp(c,n,cx+x*k,gy+y*k,z*k,{S:tall?1.5:1,halo:5,...o}),dr=calm?0:Math.sin(t*.5)*4,hop=o=>calm?0:Math.abs(Math.sin(t*2+o))*3;
 A('mammoth',tall?26+dr:60+dr,tall&&!lo?-46:-18,lo?1:tall?1.16:1.3,{q:f(0,2)%3,flip:true});A('kor',-72,-hop(0),.86,{q:[0,0,3,3,0,0,0,0][f(0,1.6)%8]});A('mila',84,2-hop(1),.86,{b:f(1)%2,flip:true});
 A('una',tall?42:172,(tall?42:4)-hop(2),tall?.72:.86,{b:f(2)%2,flip:true});A('bor',tall?-92:-165,(tall?46:4)-hop(3),tall?.74:.86,{b:f(0)%2});
 const x=cx-22*k,y=gy+44*k;stamp(c,'logs',x,y-10*k,.8*k,{halo:5});flameAt(x,y-4*k,.8*k,t);
 darkness(.62,[[cx,H*(tall?.52:.52),Math.hypot(W,H)*(tall?.46:.52),calm?0:Math.floor(t*6)%3]],'#2a140a')}
let gT=0;const grzej=L=>{clearTimeout(gT);const Q=[];for(const n of L)for(const q of W3[n]?[4,8,9,6,7,5]:[4,5])for(const b of q===4&&W3[n]||q===5&&!W3[n]?[0]:[0,1])Q.push([n,q,b]);const krok=()=>{const a=Q.shift();if(!a)return;haloed(a[0],a[1],a[2],5);gT=setTimeout(krok,90)};gT=setTimeout(krok,500)};
const zajete=(x,y)=>badges.some(b=>b.on&&!b.z&&Math.abs(b.px-x)<48&&Math.abs(b.py-y)<36);
const S3={zajete,grzej,kraina,szkic,G3:{Vector3:V3},st,live,view,goal,tw,wait,tile,fell,squash,border,mark,clearMarks,actor,put,walk,lunge,hurtFx,badge,clearBadges,burst,sparks,ripple,shake,frameBox,znak,jedz,pan,sun,skala,resize,toPlay,toTitle,screen,tileXY,pan,unit,HC,torches,throwSpear,pickTile,where,pos,tiles,calm,
 punch(){},nowaMapa(){nowa=true},pokaz,totems:n=>poles=n,ring:v=>ringOn=v,hi(){locked=true},drop(id){delete st.actors[id]},setPad:p=>{pad=p;frameBox()},forget(){for(const k in bt)delete bt[k];dabs.length=0},wipe(){dabs.length=0},
 async thaw(){edgeP=null;pos.forEach((v,i)=>tile(i,{t:tiles[i].key.replace(/\d+$/,'')||'snow',n:+(tiles[i].key.match(/\d+$/)||[0])[0],seen:true,lit:true},Math.hypot(v.x,v.z)*.3));await tw(3.2,k=>st.thaw=k)},
 set speed(v){speed=v},get speed(){return speed},get title(){return titleMode},get palcem(){return palcem},set palcem(v){palcem=Math.max(.52,Math.min(2.2,v||1));if(!titleMode)frameBox()},start(){resize();requestAnimationFrame(frame)}};
return S3})();

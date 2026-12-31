// Zasady gry. Czysta logika bez rysowania, stan S jest zwykłym JSON-em.
// Dwie części: zima (jedna partia na mapie) i osada (stały postęp między zimami).
if(typeof Tx==='undefined'){require('./jezyk-pl.js');require('./teksty.js')}
const G=(()=>{
const ROWS=9,HX=[];
for(let r=0;r<ROWS;r++)for(let c=0;c<(r&1?6:7);c++)HX.push({r,c,q:c-(r-(r&1))/2,x:50+c*100+(r&1)*50,y:50+r*75});
const dist=(a,b)=>{const A=HX[a],B=HX[b],q=A.q-B.q,r=A.r-B.r;return(Math.abs(q)+Math.abs(r)+Math.abs(q+r))/2};
const NB=HX.map((_,i)=>HX.map((_,j)=>j).filter(j=>dist(i,j)===1)),ALL=HX.map((_,i)=>i);
const FIRE=HX.findIndex(h=>h.r===4&&h.c===3),MAXFIRE=12;
const WHO={
 kor:{name:Tx('kor.imie'),acc:Tx('kor.kogo'),role:Tx('kor.rola')},
 mila:{name:Tx('mila.imie'),acc:Tx('mila.kogo'),role:Tx('mila.rola'),f:1},
 una:{name:Tx('una.imie'),acc:Tx('una.kogo'),role:Tx('una.rola'),f:1},
 bor:{name:Tx('bor.imie'),acc:Tx('bor.kogo'),role:Tx('bor.rola')}};
/* ---- osada: siedem miejsc, każde z jednym prostym skutkiem na poziom ---- */
const RING=NB[FIRE],pole=(r,c)=>HX.findIndex(h=>h.r===r&&h.c===c);
const OSADA={
 ogien:{at:FIRE,name:Tx('osada.ogien'),lv:[[4,Tx('osada.ogien.1')],[9,Tx('osada.ogien.2')],[16,Tx('osada.ogien.3')]]},
 drewno:{at:RING[0],name:Tx('osada.drewno'),lv:[[3,Tx('osada.drewno.1')],[7,Tx('osada.drewno.2')],[13,Tx('osada.drewno.3')]]},
 jedzenie:{at:RING[1],name:Tx('osada.jedzenie'),lv:[[3,Tx('osada.jedzenie.1')],[7,Tx('osada.jedzenie.2')],[13,Tx('osada.jedzenie.3')]]},
 chata:{at:RING[2],name:Tx('osada.chata'),lv:[[5,Tx('osada.chata.1')],[14,Tx('osada.chata.2')]]},
 warsztat:{at:RING[3],name:Tx('osada.warsztat'),lv:[[6,Tx('osada.warsztat.1')],[11,Tx('osada.warsztat.2')],[17,Tx('osada.warsztat.3')]]},
 zagroda:{at:RING[4],name:Tx('osada.zagroda'),lv:[[8,Tx('osada.zagroda.1')],[13,Tx('osada.zagroda.2')],[20,Tx('osada.zagroda.3')]]},
 gosc:{at:RING[5],name:Tx('osada.gosc'),lv:[[10,Tx('osada.gosc.1')]]},
 ciesla:{at:pole(2,2),nowe:1,name:Tx('osada.ciesla'),lv:[[6,Tx('osada.ciesla.1')],[12,Tx('osada.ciesla.2')]]},
 wieza:{at:pole(2,3),nowe:1,name:Tx('osada.wieza'),lv:[[5,Tx('osada.wieza.1')],[13,Tx('osada.wieza.2')]]},
 zielarnia:{at:pole(2,4),nowe:1,name:Tx('osada.zielarnia'),lv:[[7,Tx('osada.zielarnia.1')],[14,Tx('osada.zielarnia.2')]]},
 wedzarnia:{at:pole(6,2),nowe:1,name:Tx('osada.wedzarnia'),lv:[[6,Tx('osada.wedzarnia.1')],[12,Tx('osada.wedzarnia.2')]]},
 plac:{at:pole(6,3),nowe:1,name:Tx('osada.plac'),lv:[[8,Tx('osada.plac.1')],[15,Tx('osada.plac.2')]]},
 targ:{at:pole(6,4),nowe:1,name:Tx('osada.targ'),lv:[[8,Tx('osada.targ.1')],[16,Tx('osada.targ.2')]]}};
// drugi krąg osady odsłania się od zimy 3, żeby na początku wybór był mały
const miejsca=o=>Object.keys(OSADA).filter(k=>!OSADA[k].nowe||o.zima>2||lvl(o.up,k)>0);
const lvl=(up,k)=>(up&&up[k])||0;
const nowaOsada=()=>({v:1,kosci:0,up:{},zima:1,wygrane:0,fl:{},sc:[]});
const cena=(o,k)=>{const l=OSADA[k].lv[lvl(o.up,k)];return l?l[0]:null};
const buduj=(o,k)=>{const c=cena(o,k);if(c==null||o.kosci<c)return false;o.kosci-=c;o.up[k]=lvl(o.up,k)+1;return true};
/* ---- rzeczy i poziomy: x to osada albo trwająca zima, obie mają x.rz (rzeczy) i x.lv (poziomy) ----
   Każda rzecz jest jedna jedyna, ma jedno miejsce na ciele i prosty skutek. p: 1 od początku, 2 od zimy 3, 0 tylko z olbrzyma. */
const MIEJSCA={bron:Tx('miejsce.bron'),amulet:Tx('miejsce.amulet'),kurtka:Tx('miejsce.kurtka'),buty:Tx('miejsce.buty')};
const RZECZY={
 maczuga:{m:'bron',n:Tx('rzecz.maczuga'),sila:1,p:1},siekiera:{m:'bron',n:Tx('rzecz.siekiera'),drewno:1,p:1},harpun:{m:'bron',n:Tx('rzecz.harpun'),jedzenie:1,p:1},mlot:{m:'bron',n:Tx('rzecz.mlot'),sila:2,p:2},kiel:{m:'bron',n:Tx('rzecz.kiel'),sila:3,p:0},
 zab:{m:'amulet',n:Tx('rzecz.zab'),sila:1,p:1},muszla:{m:'amulet',n:Tx('rzecz.muszla'),jedzenie:1,p:1},bursztyn:{m:'amulet',n:Tx('rzecz.bursztyn'),hp:1,p:2},slonce:{m:'amulet',n:Tx('rzecz.slonce'),cieplo:1,p:2},lza:{m:'amulet',n:Tx('rzecz.lza'),sila:1,cieplo:1,p:0},kly:{m:'amulet',n:Tx('rzecz.kly'),hp:1,sila:1,p:0},
 skora:{m:'kurtka',n:Tx('rzecz.skora'),hp:1,p:1},kozuch:{m:'kurtka',n:Tx('rzecz.kozuch'),cieplo:1,p:1},kamizela:{m:'kurtka',n:Tx('rzecz.kamizela'),drewno:1,p:2},futro:{m:'kurtka',n:Tx('rzecz.futro'),hp:2,p:0},welna:{m:'kurtka',n:Tx('rzecz.welna'),hp:2,cieplo:1,p:0},
 lapcie:{m:'buty',n:Tx('rzecz.lapcie'),krok:1,p:1},walonki:{m:'buty',n:Tx('rzecz.walonki'),cieplo:1,p:1},kozaki:{m:'buty',n:Tx('rzecz.kozaki'),krok:1,hp:1,p:2}};
const SKUTKI=Object.fromEntries(['sila','hp','drewno','jedzenie','krok','cieplo'].map(k=>[k,n=>Tx('skutek.'+k,{n})])),skutek=id=>Object.keys(SKUTKI).filter(k=>RZECZY[id][k]).map(k=>SKUTKI[k](RZECZY[id][k])).join(', ');
const ma=(x,kto,k)=>(x.rz||[]).reduce((n,q)=>n+(q.kto===kto&&RZECZY[q.id][k]||0),0),nosi=(x,kto)=>(x.rz||[]).filter(q=>q.kto===kto).map(q=>q.id);
const lv=(x,kto)=>(x.lv&&x.lv[kto])||{x:0,s:0,h:0,z:0},poziom=(x,kto)=>{const l=lv(x,kto);return 1+l.s+l.h+l.z},prog=(x,kto)=>8+6*poziom(x,kto),MAXLV=9;
const awansuje=(x,kto)=>poziom(x,kto)<MAXLV&&lv(x,kto).x>=prog(x,kto),mozeWziac=(x,kto,k)=>lv(x,kto)[k]<(k==='z'?2:3);
const maxHp=(x,kto)=>4+lvl(x.up,'chata')+lv(x,kto).h+ma(x,kto,'hp');
const silaB=(x,kto)=>({kor:2,bor:3}[kto]||1)+(lvl(x.up,'warsztat')>1?1:0)+lv(x,kto).s+ma(x,kto,'sila');
// swiez: rzecz dopiero co zdobyta albo awans, wtedy nowe serca są od razu pełne
const przelicz=(x,swiez)=>{for(const h of x.heroes||[]){const m=maxHp(x,h.id),d=m-h.max;h.max=m;if(!h.dead)h.hp=Math.max(1,Math.min(m,h.hp+(swiez===h.id&&d>0?d:0)))}};
function zaloz(x,id,kto,swiez){const q=(x.rz||[]).find(q=>q.id===id);if(!q)return false;if(q.kto===kto)q.kto=null;else{for(const o of x.rz)if(o.kto===kto&&RZECZY[o.id].m===RZECZY[id].m)o.kto=null;q.kto=kto}przelicz(x,swiez&&kto);return true}
function awans(x,kto,k){if(!awansuje(x,kto)||!mozeWziac(x,kto,k))return false;const l=x.lv[kto];l.x-=prog(x,kto);l[k]++;przelicz(x,kto);return true}
const doswiadczenie=(x,kto,n)=>{x.lv=x.lv||{};const l=x.lv[kto]=x.lv[kto]||{x:0,s:0,h:0,z:0};if(poziom(x,kto)<MAXLV)l.x+=n};
// nowa rzecz: olbrzym daje swoją, reszta losuje z tych, których jeszcze nie macie
const ZDOBYCZ={gmis:'futro',gmors:'kly',gkrol:'kiel',gmamut:'welna',gmroz:'lza'};
function nagroda(x,zima,los,konkret){x.rz=x.rz||[];const wolne=k=>!x.rz.some(q=>q.id===k),L=Object.keys(RZECZY).filter(k=>wolne(k)&&RZECZY[k].p>0&&RZECZY[k].p<=(zima>2?2:1)),id=konkret&&wolne(konkret)?konkret:L[Math.floor(los*L.length)];if(!id)return null;x.rz.push({id,kto:null});(x.nowe=x.nowe||[]).push(id);return id}
// osada z wcześniejszych wersji: trofea stają się rzeczami, a na dobry początek jest kilka prostych
function doposaz(o){if(!o||o.rz)return false;o.rz=[];o.lv={};o.nowe=[];if(!(o.zima>1||(o.tr||[]).length))return false;for(const[t,kto]of[['gmis','una'],['gmors','mila'],['gkrol','kor'],['gmamut','bor']])if((o.tr||[]).includes(t))o.rz.push({id:ZDOBYCZ[t],kto:kto==='bor'&&!lvl(o.up,'gosc')?null:kto});
 for(const id of['maczuga','skora','lapcie'].slice(0,Math.min(3,o.zima-1)))o.rz.push({id,kto:null});return true}
/* ---- ściana wspomnień: jeden rysunek po każdej wyprawie, stroje za wyczyny (tylko ozdoba) ---- */
const STROJE=[{id:'wianek',kto:'mila',co:Tx('stroj.wianek'),jak:Tx('stroj.wianek.jak'),ok:(o,t)=>o.wygrane>0},{id:'piora',kto:'kor',co:Tx('stroj.piora'),jak:Tx('stroj.piora.jak'),ok:(o,t)=>o.wygrane>1},
 
 {id:'korona',kto:'kor',co:Tx('stroj.korona'),jak:Tx('stroj.korona.jak'),ok:(o,t)=>t.includes('gkrol')},{id:'ciosy',kto:'bor',co:Tx('stroj.ciosy'),jak:Tx('stroj.ciosy.jak'),ok:(o,t)=>t.includes('gmamut')}];
const stroje=(o,s)=>{const t=[...(o.tr||[]),...(s&&s.tr||[])];return STROJE.filter(q=>q.ok(o,t))};
const sciana=o=>o.sciana||(o.wygrane>0?Array.from({length:Math.min(12,o.zima-1)},(_,i)=>{const z=o.zima-Math.min(12,o.zima-1)+i;return{z,kr:kraina(z),w:1,d:dniZimy(z),tr:[]}}):[]);
const koniecZimy=(o,s)=>{const wyg=s.over==='win',prem=wyg?4+Math.min(6,s.zima)+[0,3,7][lvl(o.up,'targ')]:0;o.sciana=[...sciana(o),{z:s.zima,kr:s.kr||kraina(s.zima),w:wyg?1:0,d:wyg?s.dni:s.day-1,tr:[...(s.tr||[])]}].slice(-24);o.kosci+=s.kosci+prem;o.pech=wyg?0:(o.pech||0)+1;o.fl={...s.fl};o.sc=[...(s.sc||[])];o.tr=[...(o.tr||[]),...(s.tr||[])];if(wyg&&s.zima>=o.zima){o.zima=s.zima+1;o.wygrane++}o.rz=(s.rz||o.rz||[]).map(q=>({...q}));o.lv=JSON.parse(JSON.stringify(s.lv||o.lv||{}));o.nowe=[...(s.nowe||[])];if(wyg)nagroda(o,s.zima,rnd(s));return prem};
/* ---- zima ---- */
const dniZimy=z=>Math.min(10,4+z);
const BEAST={deer:1,wolf:2,mammoth:5,saber:7,dzik:3,foka:1,salamandra:2,gmamut:12,gmis:12,gmors:12,gkrol:12,gmroz:12},MIESO={deer:3,wolf:1,mammoth:7,saber:5,dzik:5,foka:4,salamandra:0},KOSCI={deer:1,wolf:1,mammoth:4,saber:6,dzik:2,foka:1,salamandra:2},olb=k=>k[0]==='g',big=k=>k==='mammoth'||k==='saber'||k==='dzik'||olb(k);
/* ---- budowle na wyprawie: stawia je postać na polu, na którym stoi, za drewno i jedną akcję ---- */
const BUDOWLE={
 oslona:{n:Tx('bud.oslona'),d:Tx('bud.oslona.opis'),c:4,od:1},
 szalas:{n:Tx('bud.szalas'),d:Tx('bud.szalas.opis'),c:3,od:1},
 sidla:{n:Tx('bud.sidla'),d:Tx('bud.sidla.opis'),c:2,od:1},
 znicz:{n:Tx('bud.znicz'),d:Tx('bud.znicz.opis'),c:2,od:2},
 dol:{n:Tx('bud.dol'),d:Tx('bud.dol.opis'),c:3,od:2},
 totem:{n:Tx('bud.totem'),d:Tx('bud.totem.opis'),c:3,od:3}},ILE=2,DOL=5;
const stoi=(s,k)=>ALL.filter(i=>s.hex[i].t==='b_'+k),koszt=(s,k)=>BUDOWLE[k].c-(lvl(s.up,'ciesla')>0?1:0);
const pusteP=(s,i)=>{const t=s.hex[i];return t.t==='snow'||(t.t==='wood'||t.t==='berry')&&!t.n};
const doBudowy=s=>Object.keys(BUDOWLE).filter(k=>BUDOWLE[k].od<=s.zima);
// '' = można, inaczej powód
const czemuNie=(s,h,k)=>h.dead||h.ap<1?'akcja':!pusteP(s,h.at)?'pole':k&&stoi(s,k).length>=ILE?'ile':k&&s.wood<koszt(s,k)?'drewno':'';
function postaw(s,h,k){if(!doBudowy(s).includes(k)||czemuNie(s,h,k))return false;s.wood-=koszt(s,k);h.ap--;s.hex[h.at]={t:'b_'+k,n:0,seen:1};if(k==='znicz')see(s,h.at,2);doswiadczenie(s,h.id,1);return true}
const mieso=(s,k)=>MIESO[k]+(MIESO[k]&&lvl(s.up,'wedzarnia')?2:0);
/* ---- krainy: każda ma własne zwierzę, jedną niespodziankę i swojego olbrzyma ---- */
const KRAINY={
 dolina:{name:Tx('kraina.dolina'),olb:'gmamut'},
 las:{name:Tx('kraina.las'),olb:'gmis',nowe:[['dziupla',Tx('nowe.dziupla')],['dzik',Tx('nowe.dzik')]]},
 jezioro:{name:Tx('kraina.jezioro'),olb:'gmors',nowe:[['lod',Tx('nowe.lod')],['foka',Tx('nowe.foka')]]},
 wulkan:{name:Tx('kraina.wulkan'),olb:'gkrol',nowe:[['goracy',Tx('nowe.goracy')],['salamandra',Tx('nowe.salamandra')]]},
 mroz:{name:Tx('kraina.mroz'),olb:'gmroz',nowe:[['lod',Tx('nowe.mroz1')],['gmroz',Tx('nowe.mroz2')]]}};
let FINAL=7;const setFinal=n=>{FINAL=n},kraina=z=>z<3?'dolina':z===FINAL?'mroz':['las','jezioro','wulkan','dolina'][(z<FINAL?z-3:z-FINAL-1)%4],iskry=o=>Math.max(0,Math.min(4,o.zima-3));
const OLBRZYM={gmamut:Tx('olbrzym.gmamut'),gmis:Tx('olbrzym.gmis'),gmors:Tx('olbrzym.gmors'),gkrol:Tx('olbrzym.gkrol'),gmroz:Tx('olbrzym.gmroz')},TROFEUM=15;
const NOWOSC={1:Tx('zima.1'),2:Tx('zima.2'),3:Tx('zima.3'),4:Tx('zima.4')};
const CAVES={
 wiew:{t:Tx('jama.wiew'),d:Tx('jama.wiew.opis'),o:[[Tx('jama.wiew.1'),Tx('jama.wiew.1.skutek'),s=>{s.food+=4}],[Tx('jama.wiew.2'),Tx('jama.wiew.2.skutek'),s=>{s.wood+=4}]]},
 sowa:{t:Tx('jama.sowa'),d:Tx('jama.sowa.opis'),o:[[Tx('jama.sowa.1'),Tx('jama.sowa.1.skutek'),s=>s.hex.forEach(h=>{h.seen=1})],[Tx('jama.sowa.2'),Tx('jama.sowa.2.skutek'),s=>{s.kosci+=4}]]},
 miod:{t:Tx('jama.miod'),d:Tx('jama.miod.opis'),o:[[Tx('jama.miod.1'),Tx('jama.miod.1.skutek'),s=>live(s).forEach(h=>{h.hp=h.max})],[Tx('jama.miod.2'),Tx('jama.miod.2.skutek'),s=>{s.food+=5}]]},
 niedz:{t:Tx('jama.niedz'),d:Tx('jama.niedz.opis'),o:[[Tx('jama.niedz.1'),Tx('jama.niedz.1.skutek'),s=>{s.food+=4}],[Tx('jama.niedz.2'),Tx('jama.niedz.2.skutek'),s=>{s.kosci+=3}]]},
 starzec:{t:Tx('jama.starzec'),d:Tx('jama.starzec.opis'),o:[[Tx('jama.starzec.1'),Tx('jama.starzec.1.skutek'),s=>live(s).forEach(h=>{h.hp=h.max})],[Tx('jama.starzec.2'),Tx('jama.starzec.2.skutek'),s=>{s.wood+=4}]]},
 kosci:{t:Tx('jama.kosci'),d:Tx('jama.kosci.opis'),o:[[Tx('jama.kosci.1'),Tx('jama.kosci.1.skutek'),s=>{s.wood+=5}],[Tx('jama.kosci.2'),Tx('jama.kosci.2.skutek'),s=>{s.kosci+=4}]]},
 zrodlo:{t:Tx('jama.zrodlo'),d:Tx('jama.zrodlo.opis'),o:[[Tx('jama.zrodlo.1'),Tx('jama.zrodlo.1.skutek'),s=>{s.food+=4}],[Tx('jama.zrodlo.2'),Tx('jama.zrodlo.2.skutek'),s=>live(s).forEach(h=>{h.hp=h.max})]]},
 oboz:{t:Tx('jama.oboz'),d:Tx('jama.oboz.opis'),o:[[Tx('jama.oboz.1'),Tx('jama.oboz.1.skutek'),s=>{s.wood+=5}],[Tx('jama.oboz.2'),Tx('jama.oboz.2.skutek'),s=>{s.food+=4}]]}};
/* ---- wieczorne przygody: scenka, dwa wyjścia, skutek i puenta; `gdy` pilnuje, żeby historie układały się po kolei ---- */
const lecz=(s,n)=>live(s).forEach(h=>{h.hp=Math.min(h.max,h.hp+n)}),jeden=(s,id,n)=>{const h=s.heroes.find(h=>h.id===id);if(h&&!h.dead)h.hp=Math.min(h.max,h.hp+n)},fl=(s,k)=>(s.fl&&s.fl[k])||0;
const WIECZOR={
 slady:{t:Tx('wieczor.slady'),d:Tx('wieczor.slady.opis'),gdy:s=>s.zima>1,o:[[Tx('wieczor.slady.1'),Tx('wieczor.slady.1.skutek'),s=>{s.kosci+=2},Tx('wieczor.slady.1.puenta')],[Tx('wieczor.slady.2'),Tx('wieczor.slady.2.skutek'),s=>see(s,FIRE,4),Tx('wieczor.slady.2.puenta')]]},
 szept:{t:Tx('wieczor.szept'),d:Tx('wieczor.szept.opis'),gdy:s=>s.zima>2,o:[[Tx('wieczor.szept.1'),Tx('wieczor.szept.1.skutek'),s=>{s.fire=Math.min(MAXFIRE,s.fire+2)},Tx('wieczor.szept.1.puenta')],[Tx('wieczor.szept.2'),Tx('wieczor.szept.2.skutek'),s=>{s.wood+=3},Tx('wieczor.szept.2.puenta')]]},
 balwan:{t:Tx('wieczor.balwan'),d:Tx('wieczor.balwan.opis'),gdy:s=>s.zima>3,o:[[Tx('wieczor.balwan.1'),Tx('wieczor.balwan.1.skutek'),s=>lecz(s,2),Tx('wieczor.balwan.1.puenta')],[Tx('wieczor.balwan.2'),Tx('wieczor.balwan.2.skutek'),s=>{s.food+=3},Tx('wieczor.balwan.2.puenta')]]},
 lzy:{t:Tx('wieczor.lzy'),d:Tx('wieczor.lzy.opis'),gdy:s=>s.zima>4,o:[[Tx('wieczor.lzy.1'),Tx('wieczor.lzy.1.skutek'),s=>lecz(s,1),Tx('wieczor.lzy.1.puenta')],[Tx('wieczor.lzy.2'),Tx('wieczor.lzy.2.skutek'),s=>{s.kosci+=3},Tx('wieczor.lzy.2.puenta')]]},
 jez:{t:Tx('wieczor.jez'),d:Tx('wieczor.jez.opis'),o:[[Tx('wieczor.jez.1'),Tx('wieczor.jez.1.skutek'),s=>{s.wood+=2},Tx('wieczor.jez.1.puenta')],[Tx('wieczor.jez.2'),Tx('wieczor.jez.2.skutek'),s=>lecz(s,1),Tx('wieczor.jez.2.puenta')]]},
 farba:{t:Tx('wieczor.farba'),d:Tx('wieczor.farba.opis'),o:[[Tx('wieczor.farba.1'),Tx('wieczor.farba.1.skutek'),s=>{s.kosci+=2},Tx('wieczor.farba.1.puenta')],[Tx('wieczor.farba.2'),Tx('wieczor.farba.2.skutek'),s=>lecz(s,1),Tx('wieczor.farba.2.puenta')]]},
 krzem:{t:Tx('wieczor.krzem'),d:Tx('wieczor.krzem.opis'),gdy:s=>s.wood>=1,o:[[Tx('wieczor.krzem.1'),Tx('wieczor.krzem.1.skutek'),s=>{s.wood--;s.fire=Math.min(MAXFIRE,s.fire+3)},Tx('wieczor.krzem.1.puenta')],[Tx('wieczor.krzem.2'),Tx('wieczor.krzem.2.skutek'),s=>{s.kosci+=2},Tx('wieczor.krzem.2.puenta')]]},
 ksiezyc:{t:Tx('wieczor.ksiezyc'),d:Tx('wieczor.ksiezyc.opis'),gdy:s=>s.heroes.some(h=>h.id==='bor'&&!h.dead),o:[[Tx('wieczor.ksiezyc.1'),Tx('wieczor.ksiezyc.1.skutek'),s=>{s.food+=3},Tx('wieczor.ksiezyc.1.puenta')],[Tx('wieczor.ksiezyc.2'),Tx('wieczor.ksiezyc.2.skutek'),s=>jeden(s,'bor',9),Tx('wieczor.ksiezyc.2.puenta')]]},
 mam1:{t:Tx('wieczor.mam1'),d:Tx('wieczor.mam1.opis'),gdy:s=>!fl(s,'mam')&&s.food>=2,o:[[Tx('wieczor.mam1.1'),Tx('wieczor.mam1.1.skutek'),s=>{s.food-=2;s.fl.mam=1},Tx('wieczor.mam1.1.puenta')],[Tx('wieczor.mam1.2'),Tx('wieczor.mam1.2.skutek'),s=>{s.wood+=2;s.fl.mam=2},Tx('wieczor.mam1.2.puenta')]]},
 mam2:{t:Tx('wieczor.mam2'),d:Tx('wieczor.mam2.opis'),gdy:s=>fl(s,'mam')===1,o:[[Tx('wieczor.mam2.1'),Tx('wieczor.mam2.1.skutek'),s=>{s.kosci+=4;s.fl.mam=3},Tx('wieczor.mam2.1.puenta')],[Tx('wieczor.mam2.2'),Tx('wieczor.mam2.2.skutek'),s=>{lecz(s,2);s.fl.mam=3},Tx('wieczor.mam2.2.puenta')]]},
 mam3:{t:Tx('wieczor.mam3'),d:Tx('wieczor.mam3.opis'),gdy:s=>fl(s,'mam')===2,o:[[Tx('wieczor.mam3.1'),Tx('wieczor.mam3.1.skutek'),s=>{s.food=Math.max(0,s.food-1);s.kosci+=3;s.fl.mam=3},Tx('wieczor.mam3.1.puenta')],[Tx('wieczor.mam3.2'),Tx('wieczor.mam3.2.skutek'),s=>{s.wood+=3;s.fl.mam=3},Tx('wieczor.mam3.2.puenta')]]},
 wilk1:{t:Tx('wieczor.wilk1'),d:Tx('wieczor.wilk1.opis'),gdy:s=>!fl(s,'wilk')&&s.food>=1,o:[[Tx('wieczor.wilk1.1'),Tx('wieczor.wilk1.1.skutek'),s=>{s.food--;s.fl.wilk=1},Tx('wieczor.wilk1.1.puenta')],[Tx('wieczor.wilk1.2'),Tx('wieczor.wilk1.2.skutek'),s=>{s.spokoj=s.day;s.fl.wilk=2},Tx('wieczor.wilk1.2.puenta')]]},
 wilk2:{t:Tx('wieczor.wilk2'),d:Tx('wieczor.wilk2.opis'),gdy:s=>fl(s,'wilk')===1,o:[[Tx('wieczor.wilk2.1'),Tx('wieczor.wilk2.1.skutek'),s=>{s.kosci+=4;s.fl.wilk=3},Tx('wieczor.wilk2.1.puenta')],[Tx('wieczor.wilk2.2'),Tx('wieczor.wilk2.2.skutek'),s=>{lecz(s,1);s.fl.wilk=3},Tx('wieczor.wilk2.2.puenta')]]},
 chrap:{t:Tx('wieczor.chrap'),d:Tx('wieczor.chrap.opis'),o:[[Tx('wieczor.chrap.1'),Tx('wieczor.chrap.1.skutek'),s=>lecz(s,1),Tx('wieczor.chrap.1.puenta')],[Tx('wieczor.chrap.2'),Tx('wieczor.chrap.2.skutek'),s=>{s.spokoj=s.day},Tx('wieczor.chrap.2.puenta')]]},
 wasy:{t:Tx('wieczor.wasy'),d:Tx('wieczor.wasy.opis'),o:[[Tx('wieczor.wasy.1'),Tx('wieczor.wasy.1.skutek'),s=>lecz(s,1),Tx('wieczor.wasy.1.puenta')],[Tx('wieczor.wasy.2'),Tx('wieczor.wasy.2.skutek'),s=>see(s,FIRE,4),Tx('wieczor.wasy.2.puenta')]]},
 zupa:{t:Tx('wieczor.zupa'),d:Tx('wieczor.zupa.opis'),o:[[Tx('wieczor.zupa.1'),Tx('wieczor.zupa.1.skutek'),s=>lecz(s,1),Tx('wieczor.zupa.1.puenta')],[Tx('wieczor.zupa.2'),Tx('wieczor.zupa.2.skutek'),s=>{s.food+=2},Tx('wieczor.zupa.2.puenta')]]},
 gwiazda:{t:Tx('wieczor.gwiazda'),d:Tx('wieczor.gwiazda.opis'),o:[[Tx('wieczor.gwiazda.1'),Tx('wieczor.gwiazda.1.skutek'),s=>{const k=pick(s,['wood','food','kosci']);s[k]+=3},Tx('wieczor.gwiazda.1.puenta')],[Tx('wieczor.gwiazda.2'),Tx('wieczor.gwiazda.2.skutek'),s=>{s.kosci+=2},Tx('wieczor.gwiazda.2.puenta')]]},
 echo:{t:Tx('wieczor.echo'),d:Tx('wieczor.echo.opis'),o:[[Tx('wieczor.echo.1'),Tx('wieczor.echo.1.skutek'),s=>{s.wood+=3},Tx('wieczor.echo.1.puenta')],[Tx('wieczor.echo.2'),Tx('wieczor.echo.2.skutek'),s=>{s.kosci+=2},Tx('wieczor.echo.2.puenta')]]},
 ptak:{t:Tx('wieczor.ptak'),d:Tx('wieczor.ptak.opis'),gdy:s=>s.food>=1&&s.wood>=1,o:[[Tx('wieczor.ptak.1'),Tx('wieczor.ptak.1.skutek'),s=>{s.food--;s.kosci+=3},Tx('wieczor.ptak.1.puenta')],[Tx('wieczor.ptak.2'),Tx('wieczor.ptak.2.skutek'),s=>{s.wood--;s.food+=3},Tx('wieczor.ptak.2.puenta')]]},
 kolo:{t:Tx('wieczor.kolo'),d:Tx('wieczor.kolo.opis'),o:[[Tx('wieczor.kolo.1'),Tx('wieczor.kolo.1.skutek'),s=>jeden(s,'kor',9),Tx('wieczor.kolo.1.puenta')],[Tx('wieczor.kolo.2'),Tx('wieczor.kolo.2.skutek'),s=>{s.fire=Math.min(MAXFIRE,s.fire+2)},Tx('wieczor.kolo.2.puenta')]]},
 taniec:{t:Tx('wieczor.taniec'),d:Tx('wieczor.taniec.opis'),o:[[Tx('wieczor.taniec.1'),Tx('wieczor.taniec.1.skutek'),s=>{s.fire=Math.min(MAXFIRE,s.fire+2)},Tx('wieczor.taniec.1.puenta')],[Tx('wieczor.taniec.2'),Tx('wieczor.taniec.2.skutek'),s=>lecz(s,1),Tx('wieczor.taniec.2.puenta')]]},
 kes:{t:Tx('wieczor.kes'),d:Tx('wieczor.kes.opis'),o:[[Tx('wieczor.kes.1'),Tx('wieczor.kes.1.skutek'),s=>{jeden(s,'kor',2);jeden(s,'mila',2)},Tx('wieczor.kes.1.puenta')],[Tx('wieczor.kes.2'),Tx('wieczor.kes.2.skutek'),s=>{s.food+=2},Tx('wieczor.kes.2.puenta')]]},
 sniezki:{t:Tx('wieczor.sniezki'),d:Tx('wieczor.sniezki.opis'),o:[[Tx('wieczor.sniezki.1'),Tx('wieczor.sniezki.1.skutek'),s=>lecz(s,1),Tx('wieczor.sniezki.1.puenta')],[Tx('wieczor.sniezki.2'),Tx('wieczor.sniezki.2.skutek'),s=>{s.kosci+=2},Tx('wieczor.sniezki.2.puenta')]]},
 bor:{t:Tx('wieczor.bor'),d:Tx('wieczor.bor.opis'),gdy:s=>s.heroes.some(h=>h.id==='bor'&&!h.dead),o:[[Tx('wieczor.bor.1'),Tx('wieczor.bor.1.skutek'),s=>jeden(s,'bor',9),Tx('wieczor.bor.1.puenta')],[Tx('wieczor.bor.2'),Tx('wieczor.bor.2.skutek'),s=>lecz(s,1),Tx('wieczor.bor.2.puenta')]]},
 zab:{t:Tx('wieczor.zab'),d:Tx('wieczor.zab.opis'),gdy:s=>!!saber(s),o:[[Tx('wieczor.zab.1'),Tx('wieczor.zab.1.skutek'),s=>{s.kosci+=5},Tx('wieczor.zab.1.puenta')],[Tx('wieczor.zab.2'),Tx('wieczor.zab.2.skutek'),s=>{s.lagodny=1},Tx('wieczor.zab.2.puenta')]]}};
const rnd=s=>{s.rng=s.rng+0x6D2B79F5|0;let t=Math.imul(s.rng^s.rng>>>15,1|s.rng);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=(s,a)=>a[Math.floor(rnd(s)*a.length)];
const live=s=>s.heroes.filter(h=>!h.dead);
const heroAt=(s,i)=>s.heroes.find(h=>!h.dead&&h.at===i),beastAt=(s,i)=>s.beasts.find(b=>b.at===i);
const storm=s=>s.day===s.dni,saber=s=>s.beasts.find(b=>b.k==='saber');
// od zimy 3 mróz jest ostrzejszy: ogień zjada więcej od pierwszej nocy
// ile drewna ogień zjada na starcie zimy (0 nieużywane); s.lag: po przegranej następna próba jest łagodniejsza
const ZLOSC=[3,3,4,6,6,7,6,6,7,7],base=(s,d)=>Math.min(MAXFIRE-1,Math.max(1,Math.min(s.lag==null?10:12,(s.lag==null?s.mroz&&s.zima>2?s.zima>5?5:4:3:ZLOSC[Math.min(s.zima,9)]-s.lag)+Math.floor((d-1)*Math.min(.94,.36+s.zima*.048)))+(d===s.dni?1:0)-(lvl(s.up,'ogien')>2?1:0)-stoi(s,'oslona').length));
const menace=s=>{const b=saber(s);return b&&!s.lagodny&&dist(b.at,FIRE)<=3?2:0},burn=s=>base(s,s.day)+menace(s);
const radius=s=>s.fire<=0?0:s.fire<4?1:s.fire<8?2:3;
const roof=(s,h)=>['cave','dziupla','b_szalas'].includes(s.hex[h.at].t);
const lit=(s,i)=>dist(i,FIRE)<=radius(s)||s.hex[i].t==='goracy'||s.hex[i].t==='b_znicz'||NB[i].some(j=>s.hex[j].t==='b_znicz'),litMap=s=>ALL.map(i=>lit(s,i)),safe=(s,h)=>roof(s,h)||lit(s,h.at),cieplo=(s,h)=>safe(s,h)||!!ma(s,h.id,'cieplo');
const see=(s,i,k)=>ALL.forEach(j=>{if(dist(i,j)<=k)s.hex[j].seen=1});
const open=(s,i)=>!['rock','fire','b_oslona','b_szalas','b_sidla','b_znicz','b_totem'].includes(s.hex[i].t)&&!heroAt(s,i)&&!beastAt(s,i);
const spawn=(s,k,lo,hi=99)=>{const c=ALL.filter(i=>['snow','lod'].includes(s.hex[i].t)&&!heroAt(s,i)&&!beastAt(s,i)&&dist(i,FIRE)>=lo&&dist(i,FIRE)<=hi&&live(s).every(h=>dist(h.at,i)>1));if(c.length){const b={id:s.nid++,k,at:pick(s,c),hp:BEAST[k]};s.beasts.push(b);return b}};
// olbrzym rośnie razem z plemieniem: im dalej i im silniejsi jesteście, tym jest twardszy
const olbHp=s=>{const K=['kor','mila','una'].concat(lvl(s.up,'gosc')?['bor']:[]);return Math.min(s.zima===FINAL?46:40,(s.zima===FINAL?17:11)+Math.min(8,2*(s.zima-3))+(K.length>3?5:0)+Math.round(1.6*K.reduce((n,k)=>n+lv(s,k).s+ma(s,k,'sila'),0)))};
function create(seed,zima=1,up={},pam={}){
 const kr=kraina(zima),L=k=>lvl(up,k),s={rz:(pam.rz||[]).map(q=>({...q})),lv:JSON.parse(JSON.stringify(pam.lv||{})),mroz:1,lag:Math.min(2,pam.pech||0),nowe:[],v:4,zima,kr,dni:dniZimy(zima),up:{...up},rng:seed|0,day:1,fire:Math.min(MAXFIRE,6+2*Math.min(2,L('ogien'))),wood:3+[0,2,4,7][L('drewno')],food:5+[0,2,4,7][L('jedzenie')],kosci:0,over:null,ask:[],nid:1,stat:{kills:0},fl:{...(pam.fl||{})},sc:[...(pam.sc||[])],hex:[],heroes:[],beasts:[]};
 const mniej=zima>4?1:0,las=kr==='las',jez=kr==='jezioro',mro=kr==='mroz',wul=kr==='wulkan';
 for(;;){
  s.hex=HX.map(()=>({t:'snow',n:0,seen:0}));s.beasts=[];s.hex[FIRE]={t:'fire',n:0,seen:1};
  const put=(t,n,k,lo,hi)=>{while(k--){const f=ALL.filter(i=>s.hex[i].t==='snow'&&!beastAt(s,i)&&dist(i,FIRE)>=lo&&dist(i,FIRE)<=hi);if(!f.length)return;const i=pick(s,f);if(BEAST[t])s.beasts.push({id:s.nid++,k:t,at:i,hp:BEAST[t]});else s.hex[i]={t,n,seen:0}}};
  put('wood',3,1,1,1);if(jez){put('lod',0,4,2,2);put('lod',0,12,3,9)}if(mro)put('lod',0,4,2,2),put('lod',0,10,3,9);if(wul)put('goracy',0,1,2,2),put('goracy',0,5,3,9);put('wood',3,3-mniej,2,2);put('berry',2,1,2,2);put('lake',0,1,2,2);put('deer',0,1,2,3);
  put('wood',3,(zima>2?5:6)-mniej+(las?2:0),3,9);put('berry',2,zima>2?2:3,3,9);put('lake',0,1,3,9);if(las)put('dziupla',1,1,2,2),put('dziupla',1,2,3,9);else put('cave',1,3,3,9);if(jez)put('lake',0,2,2,9);put('rock',0,wul?6:jez?2:5,2,9);put('deer',0,1,3,9);if(las)put('dzik',0,1,2,3),put('dzik',0,1,3,9);if(jez)put('foka',0,1,2,3),put('foka',0,2,3,9);if(mro)put('deer',0,1,3,9);if(wul)put('salamandra',0,1,2,3),put('salamandra',0,2,3,9);if(zima>1&&!las)put('mammoth',0,1,3,4);if(zima>2)put(KRAINY[kr].olb,0,1,3,3);
  const q=[FIRE],v=new Set(q);while(q.length)for(const j of NB[q.shift()])if(!v.has(j)&&s.hex[j].t!=='rock'){v.add(j);q.push(j)}
  {const g=s.beasts.find(b=>olb(b.k));if(zima>2&&!g)continue;if(g){g.hp=g.max=olbHp(s);if(NB[g.at].filter(i=>s.hex[i].t!=='rock'&&!beastAt(s,i)).length<4)continue}}
  if(v.size===s.hex.filter(h=>h.t!=='rock').length)break}
 let ids=las?['wiew','sowa','miod']:['niedz','starzec','kosci','zrodlo','oboz'];s.hex.forEach(h=>{if(h.t==='cave'||h.t==='dziupla'){h.ev=pick(s,ids);ids=ids.filter(x=>x!==h.ev)}});
 const spots=NB[FIRE].filter(i=>s.hex[i].t==='snow');
 s.heroes=['kor','mila','una'].concat(L('gosc')?['bor']:[]).map(id=>[id,maxHp(s,id)]).map(([id,hp],k)=>({id,hp,max:hp,dead:0,ap:2,at:spots[[0,Math.floor(spots.length/2),spots.length-1,1][k]]}));
 see(s,FIRE,[2,3,9][L('wieza')]);if(L('ciesla')>1){const c=ALL.filter(i=>dist(i,FIRE)===2&&s.hex[i].t==='snow'&&!heroAt(s,i)&&!beastAt(s,i)),i=c.length?pick(s,c):null;if(i!=null)s.hex[i]={t:'b_szalas',n:0,seen:1}}return s}
// zapis z wcześniejszych wersji gry: trwająca zima toczy się dalej na prostszych zasadach
function upgrade(s){if(s&&s.v===4){s.kr=s.kr||'dolina';s.fl=s.fl||{};s.sc=s.sc||[];s.lv=s.lv||{};s.nowe=s.nowe||[];return s}if(!s)return s;if(s.v!==1&&s.v!==3)return null;
 try{const n={v:4,kr:'dolina',zima:3,dni:10,up:{},rng:s.rng,day:s.day,fire:s.fire,wood:s.wood,food:s.food,kosci:s.day-1+((s.stat&&s.stat.kills)||0),over:s.over,ask:[],fl:{},sc:[],nid:s.nid,stat:{kills:0},
  hex:s.hex.map(h=>({t:['hut','torch','smoke','snare'].includes(h.t)?'snow':h.t,n:h.n||0,seen:h.seen,...(h.ev?{ev:CAVES[h.ev]?h.ev:'oboz'}:{})})),
  heroes:s.heroes.map(h=>({id:h.id,hp:Math.max(h.dead?0:1,h.hp),max:h.max,dead:h.dead?1:0,ap:h.ap,at:h.at})),beasts:s.beasts.map(b=>({id:b.id,k:b.k,at:b.at,hp:b.hp}))};return n}catch(e){return null}}
const steps=(h,s)=>2+(s?ma(s,h.id,'krok'):0);
// pole -> droga; wejście na lód kosztuje pół kroku
function reach(s,h){const out={},D={[h.at]:0},q=[[0,h.at,[]]];if(h.dead||h.ap<1)return out;
 while(q.length){q.sort((a,b)=>a[0]-b[0]);const[c,i,p]=q.shift();if(c>D[i])continue;if(p.length&&!heroAt(s,i))out[i]=p;for(const j of NB[i]){const t=s.hex[j],n=c+(t.t==='lod'?.5:1);if(n<=steps(h,s)&&t.seen&&!['rock','fire'].includes(t.t)&&!beastAt(s,j)&&(D[j]==null||n<D[j])){D[j]=n;q.push([n,j,[...p,j]])}}}
 return out}
// wspólne łowy: każda kolejna osoba, która tego dnia trafi olbrzyma, bije mocniej
const razem=(s,h,b)=>{if(!olb(b.k))return 0;const L=b.dz===s.day?b.kto:[],i=L.indexOf(h.id);return i<0?L.length:i};
const power=(h,s,at=h.at)=>silaB(s,h.id)+(stoi(s,'totem').some(i=>dist(i,at)<=2)?1:0);
const yieldOf=(s,h,i=h.at)=>{const t=s.hex[i],z=(h.id==='mila'?1:0)+lv(s,h.id).z,md=z+ma(s,h.id,'drewno'),m=z+ma(s,h.id,'jedzenie'),w=lvl(s.up,'warsztat');
 if(t.t==='wood'&&t.n)return['wood',2+md+(w>0?1:0)];
 if(t.t==='berry'&&t.n)return['food',2+m+(w>2?1:0)];
 if(t.t==='lake')return['food',1+m+(w>2?1:0)]};
// Cele do dotknięcia na mapie: jedno dotknięcie = idź i zrób
function targets(s,h){
 const T={};if(h.dead||h.ap<1)return T;const R=reach(s,h),y0=yieldOf(s,h);
 for(const k in R){const i=+k,t=s.hex[i],y=h.ap>1&&yieldOf(s,h,i);T[i]=t.ev?{k:'cave',to:i}:y?{k:'take',to:i,res:y[0],n:y[1]}:{k:'move',to:i}}
 if(y0)T[h.at]={k:'take',res:y0[0],n:y0[1]};
 for(const b of s.beasts){if(!s.hex[b.at].seen)continue;let to=null;const d=dist(b.at,h.at),ck=['deer','foka'].includes(b.k),thr=h.id==='kor'&&d===2;let pw=power(h,s),n=ck?mieso(s,b.k):pw+razem(s,h,b);
  if(thr){T[b.at]={k:'throw',id:b.id,b:b.k,n};continue}
  if(d>1){if(h.ap<2)continue;const c=NB[b.at].filter(j=>R[j]).sort((a,c)=>(lit(s,c)-lit(s,a))*.5+R[a].length-R[c].length);if(!c.length)continue;to=c[0];pw=power(h,s,to);if(!ck)n=pw+razem(s,h,b)}
  T[b.at]={k:'hit',to,id:b.id,b:b.k,n,risk:big(b.k)&&b.hp>pw+razem(s,h,b)&&h.id!=='bor'}}
 return T}
const nightsLeft=s=>{let f=s.fire,n=0;for(let d=s.day;d<=s.dni;d++){f-=base(s,d)+(d===s.day?menace(s):0);if(f<=0)break;n++}return n};
// bez serc człowiek wraca do osady i wypoczywa do następnej zimy
function hurt(s,h,n){h.hp-=n;if(h.hp>0)return'';if(lvl(s.up,'zielarnia')>1&&!s.ziola){s.ziola=1;h.hp=Math.min(2,h.max);return''}h.hp=0;h.dead=1;if(!live(s).length){s.over='lose';s.why='ranni'}return'dead'}
function move(s,h,to){const p=reach(s,h)[to];if(!p)return null;h.ap--;h.at=to;see(s,to,2);const t=s.hex[to];if(t.ev){s.ask.push({k:'cave',ev:t.ev,h:h.id});t.ev=null}return p}
const lup=(s,b,r)=>{s.beasts.splice(s.beasts.indexOf(b),1);r.food=olb(b.k)?8:mieso(s,b.k);r.kosci=olb(b.k)?TROFEUM:KOSCI[b.k];if(olb(b.k)){r.trofeum=b.k;(s.tr=s.tr||[]).push(b.k);if(b.k==='gmroz')s.over='win'}if(b.k==='salamandra'){r.ogien=Math.min(3,MAXFIRE-s.fire);s.fire+=r.ogien;see(s,FIRE,radius(s))}s.food+=r.food;s.kosci+=r.kosci;s.stat.kills++;return r};
const lupRz=(s,b)=>{if(olb(b.k)){for(const x of live(s))doswiadczenie(s,x.id,4);nagroda(s,s.zima,rnd(s),ZDOBYCZ[b.k])}else if((b.k==='mammoth'||b.k==='saber')&&!s.lupB){s.lupB=1;nagroda(s,s.zima,rnd(s))}};
function act(s,h,id,arg){
 if(h.dead||h.ap<1)return null;
 if(id==='hit'||id==='throw'){const b=s.beasts.find(b=>b.id===arg);if(!b)return null;const d=dist(b.at,h.at);if(id==='hit'?d!==1:h.id!=='kor'||d!==2)return null;h.ap--;const n=power(h,s)+razem(s,h,b),r={n,food:0,kosci:0};if(olb(b.k)){if(b.dz!==s.day){b.dz=s.day;b.kto=[]}if(!b.kto.includes(h.id))b.kto.push(h.id)}b.hp-=n;doswiadczenie(s,h.id,1);
  if(b.hp<=0){lup(s,b,r);doswiadczenie(s,h.id,big(b.k)?3:1);lupRz(s,b)}else if(id==='hit'&&big(b.k)&&h.id!=='bor'){const z0=s.ziola;r.fate=hurt(s,h,1);r.ziola=s.ziola&&!z0;r.back=1}
  return r}
 const y=yieldOf(s,h),t=s.hex[h.at];if(id!=='take'||!y)return null;h.ap--;s[y[0]]+=y[1];doswiadczenie(s,h.id,1);if(t.t!=='lake')t.n--;return{res:y[0],n:y[1]}}
function answer(s,i){const a=s.ask[0],o=(a.k==='wieczor'?WIECZOR:CAVES)[a.ev].o[i];if(!o)return false;s.ask.shift();o[2](s);if(a.k==='cave'){if(a.h)doswiadczenie(s,a.h,2);if(!s.lupJ){s.lupJ=1;nagroda(s,s.zima,rnd(s))}}return true}
// wieczorna przygoda: od drugiego dnia, bez powtórek, dopóki są nowe; dalszy ciąg zaczętej historii ma pierwszeństwo
function wieczor(s){if(s.day<2||s.wd===s.day||s.over)return false;s.wd=s.day;s.sc=s.sc||[];s.fl=s.fl||{};const mog=Object.keys(WIECZOR).filter(k=>!WIECZOR[k].gdy||WIECZOR[k].gdy(s));let L=mog.filter(k=>!s.sc.includes(k));if(!L.length){const o=s.sc.slice(-4);s.sc=o;L=mog.filter(k=>!o.includes(k))}
 const ciag=L.filter(k=>['mam2','mam3','wilk2','zab'].includes(k));const ev=ciag.length&&rnd(s)<.6?pick(s,ciag):pick(s,L);if(!ev)return false;s.sc.push(ev);s.ask.push({k:'wieczor',ev});return true}
// pogłaskanie zwierzaka: raz dziennie dodaje otuchy najbardziej rannej osobie
function glask(s){if(s.gl===s.day)return null;s.gl=s.day;const h=live(s).filter(h=>h.hp<h.max).sort((a,b)=>a.hp-b.hp)[0];if(h)h.hp++;return h?h.id:''}
function feed(s){if(s.wood<1||s.fire>=MAXFIRE)return false;s.wood--;s.fire++;see(s,FIRE,radius(s));return true}
/* ---- olbrzym nocą: idzie do 2 pól, dopada kogoś, kto nie śpi tuż przy ognisku ani pod dachem; bez ofiary plądruje obóz ---- */
const PLADRUJE={gmis:['food',4],gmors:['fire',2],gkrol:['food',4],gmamut:['wood',5],gmroz:['fire',3]},BIJE={gmroz:1,gmis:2,gmors:2,gkrol:2,gmamut:2};
const olbrzym=s=>s.beasts.find(b=>olb(b.k)),zbudzony=(s,b)=>!!b&&(s.day>1||b.dz!=null);
// jeśli droga prowadzi przez wilczy dół, olbrzym w niego wpada i tej nocy już nic nie robi
function plan(s){const p=planB(s),i=p?p.path.findIndex(i=>s.hex[i].t==='b_dol'):-1;return i<0?p:{b:p.b,path:p.path.slice(0,i+1),dol:1}}
function planB(s){const b=olbrzym(s);if(!b||!zbudzony(s,b)||s.spokoj===s.day)return null;const D={[b.at]:[]},q=[b.at];while(q.length){const i=q.shift();if(D[i].length<2)for(const j of NB[i])if(!D[j]&&open(s,j)&&dist(j,FIRE)>1){D[j]=[...D[i],j];q.push(j)}}
 const L=live(s).filter(h=>!roof(s,h)&&dist(h.at,FIRE)>1);let best=null;for(const h of L)for(const i in D)if(dist(+i,h.at)===1&&(!best||D[i].length<best.path.length||D[i].length===best.path.length&&h.hp<best.ofiara.hp))best={path:D[i],ofiara:h};
 if(best)return{b,...best};const c=Object.keys(D).map(Number).sort((x,y)=>dist(x,FIRE)-dist(y,FIRE)||D[x].length-D[y].length)[0],path=dist(c,FIRE)<dist(b.at,FIRE)?D[c]:[],kon=path.length?path[path.length-1]:b.at;return{b,path,lup:dist(kon,FIRE)<=2?PLADRUJE[b.k]:null}}
const forecast=s=>({burn:burn(s),dies:s.fire<=burn(s),eat:s.day===1&&lvl(s.up,'wedzarnia')>1?0:live(s).length,cold:live(s).filter(h=>!cieplo(s,h)),storm:storm(s)});
function night(s){ // zwraca zdarzenia nocy w kolejności, żeby ekran mógł je odegrać
 const R=[],hit=(h,n,why)=>{const z0=s.ziola,fate=hurt(s,h,n);R.push({e:'hurt',ziola:s.ziola&&!z0,who:h.id,n,why,fate,at:h.at,hp:h.hp,max:h.max})};
 const f=forecast(s),L=litMap(s),ok=h=>roof(s,h)||L[h.at];let fireLoss=base(s,s.day);
 const left=s.food-f.eat;s.food=Math.max(0,left);if(f.eat)R.push({e:'eat',who:live(s).map(h=>h.id),food:s.food,lack:Math.max(0,-left)});
 const wpadl=b=>{if(s.hex[b.at].t!=='b_dol')return false;const e={e:'dol',id:b.id,k:b.k,at:b.at,n:DOL};s.hex[b.at]={t:'snow',n:0,seen:1};b.hp-=DOL;if(b.hp<=0){e.dead=1;lup(s,b,e);lupRz(s,b)}R.push(e);return true};
 if(left<0)live(s).sort((a,b)=>b.hp-a.hp).slice(0,-left).forEach(h=>hit(h,1,'hunger'));
 for(const h of live(s))if(!ok(h)&&!ma(s,h.id,'cieplo'))hit(h,1,'cold');
 {const p=!s.over&&plan(s);if(p){const b=p.b;for(const i of p.path){b.at=i;s.hex[i].seen=1}if(p.path.length||p.ofiara)R.push({e:'wolf',id:b.id,path:p.path,prey:p.ofiara&&p.ofiara.at,olb:b.k});if(p.dol)wpadl(b);else if(p.ofiara)hit(p.ofiara,BIJE[b.k],b.k);else if(p.lup){const[co,ile]=p.lup;if(co==='fire'){fireLoss+=ile;R.push({e:'lup',id:b.id,co,n:ile})}else{const n=Math.min(ile+(s.zima>6?2:0),s[co]);s[co]-=n;if(n)R.push({e:'lup',id:b.id,co,n})}}}}
 for(const b of s.beasts.filter(b=>b.k==='wolf'&&s.spokoj!==s.day)){const path=[];let pr=null;
  for(let k=0;k<3&&!pr;k++){const p=live(s).filter(h=>!ok(h)).sort((a,c)=>dist(a.at,b.at)-dist(c.at,b.at))[0],goal=p?p.at:FIRE;
   if(p&&dist(p.at,b.at)===1){pr=p;break}
   const run=L[b.at],free=NB[b.at].filter(j=>open(s,j)&&(!L[j]||run));
   free.sort((x,y)=>run?dist(y,FIRE)-dist(x,FIRE):dist(x,goal)-dist(y,goal));if(free.length&&(run||dist(free[0],goal)<dist(b.at,goal))){b.at=free[0];path.push(b.at);if(s.hex[b.at].t==='b_dol')break}}
  if(path.length||pr)R.push({e:'wolf',id:b.id,path,prey:pr&&pr.at});if(!pr&&wpadl(b))continue;if(pr)hit(pr,1,'wolf')}
 const sb=saber(s);if(sb){const path=[];for(let k=0;k<2&&dist(sb.at,FIRE)>1;k++){const c=NB[sb.at].filter(j=>open(s,j)&&dist(j,FIRE)<=dist(sb.at,FIRE)).sort((a,b)=>dist(a,FIRE)-dist(b,FIRE));if(!c.length)break;sb.at=c[0];path.push(sb.at);s.hex[sb.at].seen=1;if(s.hex[sb.at].t==='b_dol')break}
  const wp=s.hex[sb.at].t==='b_dol';if(wp){R.push({e:'wolf',id:sb.id,path,saber:1});wpadl(sb)}else{const p=live(s).filter(h=>!roof(s,h)&&dist(h.at,sb.at)===1).sort((a,b)=>a.hp-b.hp)[0],snuff=!s.lagodny&&dist(sb.at,FIRE)===1;R.push({e:'wolf',id:sb.id,path,prey:p&&p.at,saber:1});if(p)hit(p,1,'saber');if(snuff){fireLoss+=2;R.push({e:'snuff',id:sb.id})}}}
 s.fire=Math.max(0,s.fire-fireLoss);R.push({e:'burn',n:fireLoss,fire:s.fire,storm:f.storm});
 if(s.over)return R;
 if(s.fire<=0){s.over='lose';s.why='ogien';return R}
 s.kosci++;R.push({e:'kosc'});
 if(s.day===s.dni){s.over='win';return R}
 for(const h of live(s))doswiadczenie(s,h.id,1+lvl(s.up,'plac'));
 const una=s.heroes[2];if(!una.dead){const w=live(s).filter(h=>h.hp<h.max&&ok(h));n=1+(lvl(s.up,'zielarnia')?1:0);w.forEach(h=>h.hp=Math.min(h.max,h.hp+n));if(w.length)R.push({e:'heal',n,who:w.map(h=>h.id)})}
 {const w=live(s).filter(h=>h.hp<h.max&&s.hex[h.at].t==='b_szalas');w.forEach(h=>h.hp++);if(w.length)R.push({e:'heal',n:1,who:w.map(h=>h.id)})}
 const wilki=s.beasts.filter(b=>b.k==='wolf').length;if(wilki<Math.min(4,1+Math.floor(s.zima/2))&&(s.day%2===0||s.zima>3)&&spawn(s,'wolf',4))R.push({e:'howl'});
 if(!s.beasts.some(b=>b.k==='deer'||b.k==='foka'))spawn(s,s.kr==='jezioro'?'foka':'deer',2);
 for(const b of s.beasts)if(olb(b.k))b.hp=Math.min(b.max,b.hp+4);
 s.day++;s.heroes.forEach(h=>h.ap=2);
 {const at=stoi(s,'sidla');if(at.length){s.food+=2*at.length;R.push({e:'sidla',at,food:2*at.length})}}
 const z=lvl(s.up,'zagroda');if(z){const dar={food:z>2?2:1,wood:z>1?z>2?2:1:0},nie=ALL.filter(i=>!s.hex[i].seen),las=ALL.filter(i=>s.hex[i].t==='wood'&&s.hex[i].n&&s.hex[i].seen&&!beastAt(s,i)).sort((a,b)=>dist(a,FIRE)-dist(b,FIRE))[0];
  const trop=nie.length?nie.sort((a,b)=>dist(a,FIRE)-dist(b,FIRE))[0]:pick(s,ALL.filter(i=>dist(i,FIRE)===3));see(s,trop,1);if(las==null)dar.wood=0;s.food+=dar.food;s.wood+=dar.wood;R.push({e:'dar',...dar,trop,las})}
 if(s.zima>2&&s.day===s.dni-2){const b=spawn(s,'saber',4)||spawn(s,'saber',3);if(b){b.hp=Math.min(9,BEAST.saber+Math.max(0,s.zima-5));s.hex[b.at].seen=1;R.push({e:'saber',id:b.id})}}
 return R}
return{MIEJSCA,RZECZY,ZDOBYCZ,skutek,ma,nosi,lv,poziom,prog,MAXLV,awansuje,mozeWziac,maxHp,silaB,przelicz,zaloz,awans,nagroda,doposaz,plan,olbrzym,zbudzony,cieplo,BIJE,STROJE,stroje,sciana,KRAINY,kraina,get FINAL(){return FINAL},setFinal,iskry,OLBRZYM,olb,razem,WIECZOR,wieczor,glask,OSADA,NOWOSC,lvl,nowaOsada,cena,buduj,koniecZimy,targets,nightsLeft,storm,burn,HX,NB,FIRE,MAXFIRE,WHO,CAVES,BEAST,create,upgrade,reach,move,act,answer,feed,forecast,night,lit,litMap,radius,dist,live,safe,heroAt,beastAt,roof,power,menace,steps,miejsca,BUDOWLE,ILE,doBudowy,czemuNie,postaw,koszt,stoi,mieso}})();
if(typeof module!=='undefined')module.exports=G;

// Teksty gry: jeden plik jezyk-xx.js na język, tu tylko wybór języka i wstawianie wartości.
// {n} wstawia wartość, {n|one:noc|few:noce|other:nocy} wybiera formę według liczby, {p|f:zmarzła|m:zmarzł} według słowa.
(()=>{
const W=globalThis,KLUCZ='ostatni-ogien-jezyk',P=W.JEZYKI=W.JEZYKI||{};let zap=null;try{zap=localStorage.getItem(KLUCZ)}catch(e){}
const tag=l=>P[l]?l:Object.keys(P).find(k=>k.split('-')[0]===String(l).split('-')[0]);
const prosba=W.location&&/[?&]lang=([\w-]+)/.exec(W.location.search),moje=typeof navigator==='undefined'?[]:navigator.languages||[navigator.language];
const kolej=[prosba&&prosba[1],zap,...(W.document?moje:['pl']),'en','pl'].filter(Boolean).map(l=>tag(String(l).toLowerCase())),J=kolej.find(Boolean)||'pl';
const S=P[J]||{},PL=P.pl||{},ile=new Intl.PluralRules(J);let lista=null;try{lista=new Intl.ListFormat(J,{type:'conjunction'})}catch(e){}
W.JEZYK=J;W.JEZYK_ZMIEN=l=>{try{localStorage.setItem(KLUCZ,l)}catch(e){}W.location.reload()};
W.Li=L=>L.length<2?L.join(''):lista?lista.format(L):L.join(', ');
W.Tx=(k,v={})=>{const s=S[k]??PL[k];if(s==null){console.error('brak tekstu',k);return k}return s.replace(/\{(\w+)(?:\|([^{}]*))?\}/g,(_,n,f)=>{const x=v[n]??'';if(f==null)return x;const F={};for(const q of f.split('|')){const i=q.indexOf(':');F[q.slice(0,i)]=q.slice(i+1)}return String(F[x]??(typeof x==='number'?F[ile.select(Math.abs(x))]:null)??F.other??Object.values(F)[0]).replace(/#/g,x)})};
if(W.document){document.documentElement.lang=J;if(S._rtl)document.documentElement.dir='rtl'}
})();
if(typeof module!=='undefined')module.exports=globalThis.Tx;

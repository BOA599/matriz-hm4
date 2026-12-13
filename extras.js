/* sol e lua (cálculo no aparelho, sem internet) e pontos de abastecimento BR Aviation (cifrados) */
(function(){
const R=Math.PI/180,E=23.4397*R,{sin,cos,tan,asin,atan2,acos,PI}=Math;
const dias=t=>t/864e5-10957.5;
const eq=(l,b)=>({ra:atan2(sin(l)*cos(E)-tan(b)*sin(E),cos(l)),dec:asin(sin(b)*cos(E)+cos(b)*sin(E)*sin(l))});
function sol(d){const M=R*(357.5291+.98560028*d),C=R*(1.9148*sin(M)+.02*sin(2*M)+.0003*sin(3*M));return eq(M+C+R*102.9372+PI,0)}
function lua(d){const L=R*(218.316+13.176396*d),M=R*(134.963+13.064993*d),F=R*(93.272+13.22935*d);
  return{...eq(L+R*6.289*sin(M),R*5.128*sin(F)),dist:385001-20905*cos(M)}}
const alt=(c,d,lat,lon)=>{const H=R*(280.16+360.9856235*d)+R*lon-c.ra;return asin(sin(R*lat)*sin(c.dec)+cos(R*lat)*cos(c.dec)*cos(H))/R};
/* horários em que o astro cruza a altura h, entre os instantes a e b */
function cruza(f,h,lat,lon,a,b){const o=[],v=t=>{const d=dias(t);return alt(f(d),d,lat,lon)-h};let t0=a,y0=v(a);
  for(let t=a+6e5;t<=b;t+=6e5){const y=v(t);if((y0<0)!==(y<0))o.push({t:t0+(t-t0)*y0/(y0-y),sobe:y>y0});t0=t;y0=y}return{lista:o,acima:v(a)>0}}
const hz=t=>{const d=new Date(t),p=n=>String(n).padStart(2,'0');return p(d.getUTCHours())+p(d.getUTCMinutes())+'Z ('+p(d.getHours())+':'+p(d.getMinutes())+')'};
const memo=new Map();
function astro(data,lat,lon){
  if(!/^\d{4}-\d\d-\d\d$/.test(data||'')||lat==null||lon==null)return null;
  const k=data+lat+','+lon;if(memo.has(k))return memo.get(k);
  /* meio-dia local do ponto, pela longitude */
  const meio=Date.parse(data+'T12:00:00Z')-lon/15*36e5;
  const s=cruza(sol,-.833,lat,lon,meio,meio+864e5).lista,por=s.find(x=>!x.sobe),nasce=s.find(x=>x.sobe&&por&&x.t>por.t);
  if(!por||!nasce){memo.set(k,null);return null}
  const d=dias(por.t+(nasce.t-por.t)/2),a=sol(d),m=lua(d);
  const phi=acos(sin(a.dec)*sin(m.dec)+cos(a.dec)*cos(m.dec)*cos(a.ra-m.ra)),inc=atan2(149598000*sin(phi),m.dist-149598000*cos(phi));
  const c=cruza(lua,.133,lat,lon,por.t,nasce.t),ev=c.lista.map(x=>(x.sobe?'nasce ':'põe ')+hz(x.t));
  const r={por:hz(por.t),nascer:hz(nasce.t),lua:Math.round((1+cos(inc))*50)+'% · '+(ev.join(', ')||(c.acima?'acima a noite toda':'ausente na noite'))};
  memo.set(k,r);return r}
let pontos=new Map();
async function abrir(){
  try{const chave=localStorage.getItem('hm4chave');if(!chave)return false;
    const bytes=b=>Uint8Array.from(atob(b.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
    const r=await fetch('abast.bin');if(!r.ok)return false;const b=new Uint8Array(await r.arrayBuffer());
    const k=await crypto.subtle.importKey('raw',bytes(chave),'AES-GCM',false,['decrypt']);
    const j=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12))));
    pontos=new Map(j.pontos.map(p=>[p.icao,p]));return pontos.size>0}catch(_){return false}}
window.HM4X={astro,abrir,posto:nome=>pontos.get(String(nome||'').trim().split(' ')[0].toUpperCase())};
})();

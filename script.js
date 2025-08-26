// Statický nadpis + plynulý ticker s menami
const TZ = "Europe/Bratislava";
const FILE = "meniny-sk.json";

const $title  = document.getElementById("title");
const $t1     = document.getElementById("t1");
const $t2     = document.getElementById("t2");
const $track  = document.getElementById("ticker");
const $state  = document.getElementById("state");

function skDate(){
  const now=new Date();
  const p=new Intl.DateTimeFormat("sk-SK",{timeZone:TZ,month:"numeric",day:"numeric"}).formatToParts(now);
  return { m:+p.find(x=>x.type==="month").value, d:+p.find(x=>x.type==="day").value };
}
function norm(v){
  if(!v) return [];
  if(Array.isArray(v)) return v.map(s=>String(s).trim()).filter(Boolean);
  if(typeof v==="string") return v.split(",").map(s=>s.trim()).filter(Boolean);
  return [];
}
function fromFlat(data,m,d){
  const mm=String(m).padStart(2,"0"), dd=String(d).padStart(2,"0");
  for(const k of [`${mm}-${dd}`,`${m}-${d}`,`${mm}-${d}`,`${m}-${dd}`]){
    if(data?.[k]!=null) return norm(data[k]);
  } return null;
}
function fromNested(data,m,d){
  const mo=data?.[String(m-1)] ?? data?.[m-1];
  if(!mo) return null;
  const v=mo[String(d)] ?? mo[d];
  return norm(v);
}
function getNames(data,m,d){ return fromFlat(data,m,d) ?? fromNested(data,m,d) ?? []; }
const verb=(n)=>n===1?"má":"majú";

async function render(){
  try{
    $state.textContent="Načítavam…";
    const res=await fetch(FILE,{cache:"no-cache"});
    if(!res.ok) throw new Error("HTTP "+res.status);
    const data=await res.json();

    const {m,d}=skDate();
    const names=getNames(data,m,d);

    const v=verb(names.length);
    $title.textContent=`Dnes meniny ${v}:`;

    const text=names.length?names.join(" • "):"—";
    $t1.textContent=text;
    $t2.textContent=text;

    // nastaviť rýchlosť podľa dĺžky textu
    const chars=text.length;
    const sec=Math.max(8,Math.min(40,Math.round(chars/4)));
    $track.style.animationDuration=`${sec}s`;

    document.title=names.length?`Meniny dnes: ${names.join(", ")}`:"Meniny dnes";
    $state.textContent="";
  }catch(e){
    console.error(e);
    $state.textContent="Chyba načítania menín.";
    $title.textContent="Dnes meniny má:";
    $t1.textContent=$t2.textContent="—";
  }
}

render();
let last=JSON.stringify(skDate());
setInterval(()=>{
  const cur=JSON.stringify(skDate());
  if(cur!==last){ last=cur; render(); }
},60_000);

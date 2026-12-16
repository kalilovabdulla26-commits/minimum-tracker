"use strict";
/* ===== Жалпы эсептөөлөр: отчёт менен сан барагы ушуну колдонот ===== */
const ITEMS=[
 {k:"kk",n:"Курани Карим",min:5,u:"бет"},{k:"jvsh",n:"Жевшен",min:1,u:"бап"},
 {k:"rus",n:"Рисале-и Нур",min:21,u:"бет"},{k:"prt",n:"Пырланта",min:35,u:"бет"},
 {k:"thj",n:"Тахажжуд",min:2,u:"жолу"},{k:"orz",n:"Орозо",min:1,u:"күн"},
 {k:"kino",n:"Уаз",min:30,u:"мүн"},{k:"avb",n:"Авабин намазы",min:3,u:"жолу"},
 {k:"kn",n:"Каза намаз",min:1,u:"күндүк"},{k:"adb",n:"Адабият",min:30,u:"бет"},
 {k:"jto",n:"Жаттоо",min:1,u:""},{k:"sbk",n:"Сабак кароо",min:5,u:""},
];
const ZK=[{k:"z_istg",n:"Истигфар",u:"жолу"},{k:"z_slv",n:"Салават",u:"жолу"},{k:"z_tsb",n:"Тасбихат",u:"жолу"}];
const FIELDS=["kk","jvsh","rus","prt","thj","orz","kino","mzk","avb","kn","adb","jto","sbk","z_istg","z_slv","z_tsb"];
const API=String(window.SHEET_API||"").trim();
const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,"0");
const iso=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const fromIso=s=>{const[a,b,c]=s.split("-").map(Number);return new Date(a,b-1,c)};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const weekStartOf=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
const fmt=d=>d.getDate()+"."+pad(d.getMonth()+1);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const nf=n=>Math.round(n).toLocaleString("ru-RU");
const cls=p=>p>=100?"g":p>=50?"y":"r";
const proper=s=>String(s||"").trim().replace(/\s+/g," ").toLocaleLowerCase("ru").replace(/(^|[^a-zа-яёөүң])([a-zа-яёөүң])/gi,(m,a,b)=>a+b.toLocaleUpperCase("ru"));
const pidOf=(n,h)=>proper(n)+"|"+String(h||"").trim();
const houseName=h=>h===OUT?"Үйдө жашабагандар":h;
const MED=["🥇","🥈","🥉"];
const LOGO='<svg viewBox="0 0 512 512" aria-hidden="true"><g fill="currentColor"><circle cx="256" cy="120" r="30"/><circle cx="170" cy="150" r="30"/><circle cx="342" cy="150" r="30"/><circle cx="120" cy="225" r="30"/><circle cx="392" cy="225" r="30"/><circle cx="130" cy="310" r="30"/><circle cx="382" cy="310" r="30"/><circle cx="185" cy="380" r="30"/><circle cx="327" cy="380" r="30"/></g><path d="M256 395v70" stroke="currentColor" stroke-width="22" stroke-linecap="round"/><circle cx="256" cy="395" r="26" fill="#e6bb57"/></svg>';

let E={},P=new Map(),R=null;
/* бир үйдүн өз барагы: ?uy=ХБК */
const UY=(()=>{try{const v=new URLSearchParams(location.search).get("uy")||"";return v.trim()}catch(e){return ""}})();
const inUy=p=>!UY||String(p.house||"")===UY;
const selfPath=()=>location.pathname.replace(/\.html$/,"");
const uyUrl=(base,h)=>location.origin+(base||selfPath())+(h?"?uy="+encodeURIComponent(h):"");
let TAB=(location.hash||"").replace("#","")==="sandar"?"num":"rep";
function tabsHTML(){return `<div class="tabs2">
  <button data-tab="rep" class="${TAB==="rep"?"on":""}">🏆 Отчёт</button>
  <button data-tab="num" class="${TAB==="num"?"on":""}">🔢 Сандар</button></div>`}
document.addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(!b)return;
  TAB=b.dataset.tab;history.replaceState(null,"",location.pathname+location.search+(TAB==="num"?"#sandar":""));renderAll()});
addEventListener("hashchange",()=>{const t=(location.hash||"").replace("#","")==="sandar"?"num":"rep";if(t!==TAB){TAB=t;renderAll()}});
const allHouses=()=>{const s=new Set();P.forEach(p=>{if(p.house)s.add(p.house)});return houseOrder([...s].sort((a,b)=>a.localeCompare(b,"ky")))};

function build(rows,users){
  E={};P=new Map();
  const add=id=>{if(hidden(id))return;if(!P.has(id)){const[n,h]=id.split("|");P.set(id,{id,name:n,house:h||""})}};
  const put=(pid,d,vals)=>{const k=pid+"_"+d,e=E[k]||(E[k]={person:pid,date:d,values:{}});
    for(const f in vals){const x=+vals[f]||0;if(!x)continue;const g=f==="mzk"?"z_tsb":f;e.values[g]=(e.values[g]||0)+x}};
  rows.forEach(r=>{
    const raw=pidOf(r.n,r.h),pid=canon(raw);if(hidden(pid))return;add(pid);
    if(r.k&&raw===pid&&r.j)put(pid,r.d,r.j);
    else{const v={};FIELDS.forEach((f,i)=>{v[f]=+(r.v||[])[i]||0});put(pid,r.d,v)}
  });
  (users||[]).forEach(u=>add(canon(u.id)));
}
const valsOn=(pid,ds)=>E[pid+"_"+ds]?.values||{};
function weekSums(pid,ws){const t={};for(let i=0;i<7;i++){const v=valsOn(pid,iso(addDays(ws,i)));for(const k in v)t[k]=(t[k]||0)+(+v[k]||0)}return t}
const weekPct=(pid,ws)=>{const t=weekSums(pid,ws);return Math.round(ITEMS.reduce((a,it)=>a+Math.min(1,(t[it.k]||0)/it.min),0)/ITEMS.length*100)};
const dayHas=(pid,ds)=>Object.values(valsOn(pid,ds)).some(x=>+x>0);
const activeIn=(pid,ws)=>{for(let i=0;i<7;i++)if(dayHas(pid,iso(addDays(ws,i))))return true;return false};
function allWeeks(){
  const today=iso(new Date()),wk=new Map();
  for(const k in E){const e=E[k];if(e.date>today||!Object.values(e.values).some(x=>+x>0))continue;
    const w=iso(weekStartOf(fromIso(e.date)));if(!wk.has(w))wk.set(w,new Set());wk.get(w).add(e.person)}
  const ks=[...wk.keys()].sort();if(!ks.length)return[];
  const start=ks.find(w=>wk.get(w).size>=2)||ks[0];
  const out=[];let w=fromIso(start);const end=weekStartOf(new Date());
  while(w<=end){out.push(new Date(w));w=addDays(w,7)}return out;
}
function personAll(pid,weeks){
  const allP=weeks.map(w=>weekPct(pid,w)),allA=weeks.map(w=>activeIn(pid,w));
  const i0=allA.indexOf(true),done=weeks.length-1,cut=i0>=0&&i0<done?done:weeks.length;
  const pcts=i0<0?[]:allP.slice(i0,cut),act=i0<0?[]:allA.slice(i0,cut),n=pcts.length||1;
  return{span:pcts.length,avg:Math.round(pcts.reduce((a,b)=>a+b,0)/n),full:pcts.filter(p=>p>=100).length,activeN:act.filter(Boolean).length};
}


/* маалыматты жүктөө (кэш менен) */
async function loadData(cacheKey){
  const ck=cacheKey||"mt_report";
  let had=false;
  try{const c=JSON.parse(localStorage.getItem(ck)||"null");if(c&&c.rows){build(c.rows,c.users);had=true}}catch(e){}
  if(had&&typeof onData==="function")onData(true);
  try{
    const r=await fetch(API+(API.includes("?")?"&":"?")+"days=all&t="+Date.now()).then(r=>r.json());
    if(!r||!r.ok)throw 0;
    build(r.rows,r.users);
    try{localStorage.setItem(ck,JSON.stringify({rows:r.rows,users:r.users}))}catch(e){}
    if(typeof onData==="function")onData(false);
  }catch(e){if(!had&&typeof onFail==="function")onFail()}
}

/* ---- үйлөрдүн шилтемелери (ар бир үйдүн өз барагы) ---- */
function houseLinks(){
  const base=location.pathname;
  const hs=allHouses();if(!hs.length)return "";
  return `<div class="sec"><h2>🏠 Ар бир үйдүн өз барагы</h2></div>
  <div class="panel hl">
    <div class="hl-chips">
      <a class="${UY?"":"on"}" href="${base}${TAB==="num"?"#sandar":""}">Баары</a>
      ${hs.map(h=>`<a class="${UY===h?"on":""}" href="${base}?uy=${encodeURIComponent(h)}${TAB==="num"?"#sandar":""}">${esc(houseName(h))}</a>`).join("")}
    </div>
    <button class="wbtn" data-copyuy="1">🔗 ${UY?"Ушул үйдүн шилтемесин көчүрүү":"Ушул барактын шилтемесин көчүрүү"}</button>
  </div>`;
}
function toastMsg(m){const t=$("toast");if(!t)return;t.innerHTML=`<span>${m}</span>`;t.hidden=false;clearTimeout(toastMsg.t);toastMsg.t=setTimeout(()=>t.hidden=true,2600)}
document.addEventListener("click",async e=>{
  const b=e.target.closest("[data-copyuy]");if(!b)return;
  const u=uyUrl("",UY);
  if(navigator.share){try{await navigator.share({title:UY?"Минимум — "+houseName(UY):"Минимум",url:u});return}catch(x){if(x&&x.name==="AbortError")return}}
  try{await navigator.clipboard.writeText(u);toastMsg("Шилтеме көчүрүлдү ✓")}catch(x){prompt("Шилтеме:",u)}
});

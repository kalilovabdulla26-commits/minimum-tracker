"use strict";
/* ============ Минимум — жалпы отчёт (кирүүсүз, окуу үчүн гана) ============
   Эсептөөлөр тиркемедегидей: жума дүйшөмбүдөн, % — 12 иш, МЗК = Тасбихат,
   жалпы % — ар бир адамдын биринчи жумасынан бери бүткөн жумаларынын орточосу. */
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

function build(rows,users){
  E={};P=new Map();
  const add=id=>{if(!P.has(id)){const[n,h]=id.split("|");P.set(id,{id,name:n,house:h||""})}};
  const put=(pid,d,vals)=>{const k=pid+"_"+d,e=E[k]||(E[k]={person:pid,date:d,values:{}});
    for(const f in vals){const x=+vals[f]||0;if(!x)continue;const g=f==="mzk"?"z_tsb":f;e.values[g]=(e.values[g]||0)+x}};
  rows.forEach(r=>{
    const raw=pidOf(r.n,r.h),pid=canon(raw);add(pid);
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

function compute(){
  const weeks=allWeeks();if(!weeks.length)return null;
  const from=weeks[0],f0=iso(from),today=iso(new Date());
  const ppl=[...P.values()].filter(p=>weeks.some(w=>activeIn(p.id,w)));
  const rank=ppl.map(p=>({p,...personAll(p.id,weeks)})).sort((x,y)=>y.avg-x.avg||y.full-x.full||y.activeN-x.activeN||x.p.name.localeCompare(y.p.name,"ky"));
  const hm=new Map();rank.forEach(x=>{const h=x.p.house||"—";const o=hm.get(h)||{s:0,n:0,full:0};o.s+=x.avg;o.n++;o.full+=x.full;hm.set(h,o)});
  const houses=[...hm.entries()].map(([h,o])=>({h,avg:Math.round(o.s/o.n),n:o.n})).sort((a,b)=>b.avg-a.avg);
  const tot={};for(const k in E){const e=E[k];if(e.date<f0||e.date>today)continue;for(const f in e.values)tot[f]=(tot[f]||0)+e.values[f]}
  const wk=weeks.map((w,i)=>{const act=ppl.filter(p=>activeIn(p.id,w));return{w,cur:i===weeks.length-1,n:act.length,avg:act.length?Math.round(act.reduce((a,p)=>a+weekPct(p.id,w),0)/act.length):0}});
  const done=wk.filter(x=>!x.cur);
  const groupAvg=rank.length?Math.round(rank.reduce((a,x)=>a+x.avg,0)/rank.length):0;
  return{weeks,from,ppl,rank,houses,tot,wk,doneN:done.length,groupAvg,fullTotal:rank.reduce((a,x)=>a+x.full,0)};
}

function render(){
  const root=$("rp");
  if(!R){root.innerHTML='<div class="rp-load">Азырынча маалымат жок.</div>';return}
  const{from,ppl,rank,houses,tot,wk,doneN,groupAvg,fullTotal}=R;
  const totRow=it=>`<div class="tot"><span>${esc(it.n)}</span><b>${nf(tot[it.k]||0)}</b><small>${esc(it.u)}</small></div>`;
  const mx=Math.max(1,...wk.map(x=>x.avg));
  root.innerHTML=`
  <header class="rp-hero">${LOGO}<h1>Минимум — жалпы отчёт</h1><p>${fmt(from)}.${from.getFullYear()} – ${fmt(new Date())}.${new Date().getFullYear()}</p>
    <div class="rp-kpis"><div><b>${ppl.length}</b><span>адам</span></div><div><b>${doneN}</b><span>бүткөн жума</span></div><div><b>${groupAvg}%</b><span>орточо</span></div><div><b>${fullTotal}</b><span>100% жума</span></div></div></header>
  <div class="rp-act"><button class="btn pri" id="share">🔗 Шилтемени жөнөтүү</button><button class="btn" id="copy">📋 Текст катары</button></div>

  <div class="sec"><h2>🏆 Жалпы рейтинг</h2><span class="muted sm">${rank.length} адам</span></div>
  <div class="panel">${rank.map((x,i)=>`<div class="rk rk4${i<3&&x.avg>0?" top":""}"><span class="pl">${i<3&&x.avg>0?MED[i]:i+1}</span><div><b>${esc(x.p.name)}</b> <span class="hs">${esc(x.p.house===OUT?"үйдө жашабайт":x.p.house)}</span><div class="bar" style="margin-top:6px"><div style="width:${x.avg}%;background:var(--accent)"></div></div></div><span class="chip ${cls(x.avg)}">${x.avg}%</span><span class="dl eq">${x.activeN}/${x.span} жума</span></div>`).join("")}</div>

  <div class="sec"><h2>🏠 Үйлөр</h2></div>
  <div class="panel">${houses.map((x,i)=>`<div class="rk rk4"><span class="pl">${i<3?MED[i]:i+1}</span><div><b>${esc(houseName(x.h))}</b><div class="bar" style="margin-top:6px"><div style="width:${x.avg}%;background:var(--prog)"></div></div></div><span class="chip ${cls(x.avg)}">${x.avg}%</span><span class="dl eq">${x.n} адам</span></div>`).join("")}</div>

  <div class="sec"><h2>📈 Жума сайын</h2><span class="muted sm">катышкандардын орточосу</span></div>
  <div class="panel rp-wk"><div class="bar2">${wk.map(x=>`<div class="col${x.cur?" cur":""}"><b>${x.avg}%</b><i style="height:${Math.max(4,x.avg/mx*90)}px"></i><small>${fmt(x.w)}</small><small>${x.n} адам</small></div>`).join("")}</div>
    ${wk.length&&wk[wk.length-1].cur?'<p class="muted sm" style="margin:0">Акыркы мамыча — ушул жума, ал азырынча бүтө элек.</p>':""}</div>

  <div class="sec"><h2>📖 Бардыгы бирге</h2><span class="muted sm">${fmt(from)}-дан бери</span></div>
  <div class="panel"><div class="tots">${ITEMS.map(totRow).join("")}${ZK.map(totRow).join("")}</div></div>

  <p class="rp-note">% — ар бир адамдын биринчи жумасынан бери бүткөн жумаларынын орточосу (12 иш; катышпаган жума — 0%). «4/5 жума» — 5 жуманын 4үндө катышкан.</p>
  <div class="rp-foot">Белги коюу үчүн: <a href="/">minimum-tracker.vercel.app</a><br>Отчёт өзү жаңыланып турат.</div>`;
  $("share").onclick=share;$("copy").onclick=copyText;
}
function toast(m){const t=$("toast");t.innerHTML=`<span>${m}</span>`;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,3000)}
const URL0=location.origin+"/report";
async function share(){
  const data={title:"Минимум — жалпы отчёт",text:"Минимум: жалпы рейтинг жана статистика",url:URL0};
  if(navigator.share){try{await navigator.share(data);return}catch(e){if(e&&e.name==="AbortError")return}}
  try{await navigator.clipboard.writeText(URL0);toast("Шилтеме көчүрүлдү ✓")}catch(e){prompt("Шилтеме:",URL0)}
}
async function copyText(){
  const{from,ppl,rank,houses,tot,doneN}=R;
  const L=[`📊 Минимум — жалпы отчёт (${fmt(from)} – ${fmt(new Date())})`,`👥 ${ppl.length} адам · ${doneN} бүткөн жума`,"","🏆 Жалпы рейтинг:"];
  rank.slice(0,15).forEach((x,i)=>L.push(`${i<3&&x.avg>0?MED[i]:(i+1)+"."} ${x.p.name} (${x.p.house===OUT?"сырттан":x.p.house}) — ${x.avg}%`));
  if(rank.length>15)L.push(`… дагы ${rank.length-15} адам`);
  L.push("","🏠 Үйлөр:");houses.forEach((x,i)=>L.push(`${i<3?MED[i]:(i+1)+"."} ${houseName(x.h)} — ${x.avg}% (${x.n} адам)`));
  L.push("","📖 Бардыгы бирге:");[...ITEMS,...ZK].forEach(it=>{if(tot[it.k])L.push(`• ${it.n} — ${nf(tot[it.k])}${it.u?" "+it.u:""}`)});
  L.push("",`Толук отчёт: ${URL0}`);
  const txt=L.join("\n");
  try{await navigator.clipboard.writeText(txt);toast("Отчёт көчүрүлдү — WhatsApp/Telegram'га коюңуз ✓")}catch(e){prompt("Көчүрүңүз:",txt)}
}

(async function(){
  if(!API){$("rp").innerHTML='<div class="rp-load">Таблица туташкан эмес.</div>';return}
  try{const c=JSON.parse(localStorage.getItem("mt_report")||"null");if(c&&c.rows){build(c.rows,c.users);R=compute();render()}}catch(e){}
  try{
    const r=await fetch(API+(API.includes("?")?"&":"?")+"days=all&t="+Date.now()).then(r=>r.json());
    if(!r||!r.ok)throw 0;
    build(r.rows,r.users);R=compute();render();
    try{localStorage.setItem("mt_report",JSON.stringify({rows:r.rows,users:r.users}))}catch(e){}
  }catch(e){if(!R)$("rp").innerHTML='<div class="rp-load">Интернет жок же таблица жооп берген жок. Бетти кайра ачып көрүңүз.</div>'}
})();

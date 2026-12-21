"use strict";
/* ===== Админка: бардык рейтинг, дата/жума/аралык тандоо, үйлөр, сандар ===== */
let mode="all";                 // all | week | range
let ws=weekStartOf(new Date()); // тандалган жума
let dFrom=iso(addDays(new Date(),-27)), dTo=iso(new Date());
let houseF="";                  // үй чыпкасы
let tab="rep";                  // rep | house | num
let q="";                       // аты боюнча издөө
let R0=null;

const DAYS_L=["Дүй","Шей","Шар","Бей","Жум","Ише","Жек"];

function weeksCur(){
  const WK=allWeeks();
  if(mode==="week")return [ws];
  if(mode==="range"){const a=iso(weekStartOf(fromIso(dFrom)));return WK.filter(w=>iso(w)>=a&&iso(w)<=dTo)}
  return WK;
}
function daysCur(){
  if(mode==="week")return Array.from({length:7},(_,i)=>iso(addDays(ws,i)));
  if(mode==="range"){const out=[];let d=fromIso(dFrom),e=fromIso(dTo);while(d<=e){out.push(iso(d));d=addDays(d,1)}return out}
  return null; // бардык убакыт
}
const okHouse=p=>!houseF||String(p.house||"")===houseF;
const okQ=p=>!q||p.name.toLowerCase().includes(q.toLowerCase());

function ratingRows(){
  const weeks=weeksCur(),ALL=allWeeks(),rows=[];
  P.forEach(p=>{ if(!okHouse(p)||!okQ(p))return;
    let pct,span,full,active;
    if(mode==="all"){const a=personAll(p.id,ALL);pct=a.avg;span=a.span;full=a.full;active=a.activeN;}
    else{const ps=[];full=0;active=0;weeks.forEach(w=>{if(activeIn(p.id,w)){const pc=weekPct(p.id,w);ps.push(pc);active++;if(pc>=100)full++}});
      pct=ps.length?Math.round(ps.reduce((x,y)=>x+y,0)/ps.length):0;span=weeks.length;}
    if(mode!=="all"&&active===0)return;
    rows.push({p,pct,span,full,active});
  });
  rows.sort((a,b)=>b.pct-a.pct||a.p.name.localeCompare(b.p.name,"ky"));
  return rows;
}
function houseRows(){
  const weeks=weeksCur(),ALL=allWeeks(),map={};
  P.forEach(p=>{ if(!p.house||p.house===OUT)return; if(houseF&&p.house!==houseF)return;
    let pct,active;
    if(mode==="all"){const a=personAll(p.id,ALL);pct=a.avg;active=a.span>0;}
    else{const ps=[];weeks.forEach(w=>{if(activeIn(p.id,w))ps.push(weekPct(p.id,w))});active=ps.length>0;pct=ps.length?ps.reduce((x,y)=>x+y,0)/ps.length:0;}
    if(!active)return;(map[p.house]=map[p.house]||[]).push(pct);
  });
  return Object.keys(map).map(h=>({h,avg:Math.round(map[h].reduce((a,b)=>a+b,0)/map[h].length),n:map[h].length}))
    .sort((a,b)=>b.avg-a.avg);
}
function numberRows(){
  const days=daysCur(),rows=[];
  P.forEach(p=>{ if(!okHouse(p)||!okQ(p))return;
    const t={};let sum=0;
    if(days){days.forEach(ds=>{const v=valsOn(p.id,ds);for(const k in v){t[k]=(t[k]||0)+(+v[k]||0);sum+=+v[k]||0}})}
    else{for(const k in E){const e=E[k];if(e.person!==p.id)continue;for(const f in e.values){t[f]=(t[f]||0)+(+e.values[f]||0);sum+=+e.values[f]||0}}}
    rows.push({p,t,sum});
  });
  return rows.sort((a,b)=>b.sum-a.sum||a.p.name.localeCompare(b.p.name,"ky"));
}

function periodLabel(){
  if(mode==="week")return "Жума: "+fmt(ws)+" – "+fmt(addDays(ws,6));
  if(mode==="range")return "Аралык: "+fmt(fromIso(dFrom))+" – "+fmt(fromIso(dTo));
  return "Бардык убакыт";
}
function bar(){
  const he=allHouses();
  return `<div class="ad-bar">
    <div class="ad-modes">
      <button data-m="all" class="${mode==="all"?"on":""}">Бардык убакыт</button>
      <button data-m="week" class="${mode==="week"?"on":""}">Жума</button>
      <button data-m="range" class="${mode==="range"?"on":""}">Аралык</button>
    </div>
    ${mode==="week"?`<div class="ad-wk"><button data-wk="-1">‹</button><b>${fmt(ws)} – ${fmt(addDays(ws,6))}</b><button data-wk="1" ${iso(ws)>=iso(weekStartOf(new Date()))?"disabled":""}>›</button></div>`:""}
    ${mode==="range"?`<div class="ad-range"><label>Баштан<input type="date" id="adFrom" value="${dFrom}" max="${dTo}"></label><label>Аягы<input type="date" id="adTo" value="${dTo}" max="${iso(new Date())}"></label>
      <div class="ad-quick"><button data-q="7">7 күн</button><button data-q="30">30 күн</button><button data-q="month">Бул ай</button></div></div>`:""}
    <div class="ad-filters">
      <select id="adHouse"><option value="">Бардык үйлөр</option>${he.map(h=>`<option value="${esc(h)}" ${houseF===h?"selected":""}>${esc(houseName(h))}</option>`).join("")}</select>
      <input id="adQ" placeholder="🔎 Аты боюнча" value="${esc(q)}">
    </div>
  </div>`;
}
function tabsBar(){
  return `<div class="ad-tabs">
    <button data-t="rep" class="${tab==="rep"?"on":""}">🏆 Рейтинг</button>
    <button data-t="house" class="${tab==="house"?"on":""}">🏠 Үйлөр</button>
    <button data-t="num" class="${tab==="num"?"on":""}">🔢 Сандар</button></div>`;
}
function repView(){
  const rows=ratingRows();if(!rows.length)return `<p class="ad-empty">Бул аралыкта маалымат жок.</p>`;
  return `<div class="ad-card ad-scroll"><table class="ad-t"><thead><tr><th>#</th><th class="l">Аты</th><th class="l">Үй</th><th>%</th><th>Жума</th><th>100%</th></tr></thead><tbody>
    ${rows.map((r,i)=>`<tr><td>${i<3?MED[i]:i+1}</td><td class="l nm">${esc(r.p.name)}</td><td class="l hs">${esc(houseName(r.p.house))}</td>
      <td><span class="pc ${cls(r.pct)}">${r.pct}</span></td><td>${r.active}${mode==="all"?"/"+r.span:""}</td><td>${r.full}</td></tr>`).join("")}
  </tbody></table></div>
  <p class="ad-note">${rows.length} адам · ${periodLabel()}</p>`;
}
function houseView(){
  const rows=houseRows();if(!rows.length)return `<p class="ad-empty">Маалымат жок.</p>`;
  return `<div class="ad-card ad-scroll"><table class="ad-t"><thead><tr><th>#</th><th class="l">Үй</th><th>Орточо %</th><th>Адам</th></tr></thead><tbody>
    ${rows.map((r,i)=>`<tr><td>${i<3?MED[i]:i+1}</td><td class="l nm">${esc(houseName(r.h))}</td><td><span class="pc ${cls(r.avg)}">${r.avg}</span></td><td>${r.n}</td></tr>`).join("")}
  </tbody></table></div><p class="ad-note">${periodLabel()}</p>`;
}
function numView(){
  const rows=numberRows().filter(r=>r.sum>0);if(!rows.length)return `<p class="ad-empty">Бул аралыкта сан жок.</p>`;
  const cols=[...ITEMS,...ZK];
  const tot={};cols.forEach(c=>tot[c.k]=0);rows.forEach(r=>cols.forEach(c=>tot[c.k]+=(r.t[c.k]||0)));
  return `<div class="ad-card ad-scroll"><table class="ad-t ad-num"><thead><tr><th class="l stick">Аты</th>${cols.map(c=>`<th title="${esc(c.n)}">${esc(c.n)}</th>`).join("")}</tr></thead><tbody>
    ${rows.map(r=>`<tr><td class="l stick nm">${esc(r.p.name)}<small>${esc(houseName(r.p.house))}</small></td>${cols.map(c=>`<td>${r.t[c.k]?nf(r.t[c.k]):"·"}</td>`).join("")}</tr>`).join("")}
    <tr class="ad-sum"><td class="l stick">БААРЫ</td>${cols.map(c=>`<td>${tot[c.k]?nf(tot[c.k]):"·"}</td>`).join("")}</tr>
  </tbody></table></div><p class="ad-note">${rows.length} адам · ${periodLabel()}</p>`;
}

function renderAll(){
  const el=$("ad");if(!el)return;
  el.innerHTML=`<header class="ad-head"><div class="ad-logo">${LOGO}</div><div><h1>Админ · Минимум</h1><p>${periodLabel()}</p></div></header>
    ${bar()}${tabsBar()}
    <div class="ad-body">${tab==="rep"?repView():tab==="house"?houseView():numView()}</div>`;
  const f=$("adFrom");if(f)f.onchange=()=>{dFrom=f.value;if(dFrom>dTo)dTo=dFrom;renderAll()};
  const t=$("adTo");if(t)t.onchange=()=>{dTo=t.value;if(dTo<dFrom)dFrom=dTo;renderAll()};
  const hs=$("adHouse");if(hs)hs.onchange=()=>{houseF=hs.value;renderAll()};
  const qq=$("adQ");if(qq)qq.oninput=()=>{q=qq.value;const pos=qq.selectionStart;renderAll();const n=$("adQ");if(n){n.focus();n.setSelectionRange(pos,pos)}};
}

document.addEventListener("click",e=>{
  const m=e.target.closest("[data-m]");if(m){mode=m.dataset.m;if(mode==="week"){const W=allWeeks();if(W.length)ws=W[W.length-1]}renderAll();return}
  const w=e.target.closest("[data-wk]");if(w){ws=addDays(ws,+w.dataset.wk*7);if(iso(ws)>iso(weekStartOf(new Date())))ws=weekStartOf(new Date());renderAll();return}
  const t=e.target.closest(".ad-tabs [data-t]");if(t){tab=t.dataset.t;renderAll();return}
  const Q=e.target.closest("[data-q]");if(Q){const v=Q.dataset.q;const now=new Date();
    if(v==="month"){dFrom=iso(new Date(now.getFullYear(),now.getMonth(),1));dTo=iso(now)}
    else{dTo=iso(now);dFrom=iso(addDays(now,-(+v-1)))}renderAll();return}
});

window.onData=function(){R0=1;renderAll()};
window.onFail=function(){const el=$("ad");if(el)el.innerHTML=`<p class="ad-empty">Интернет жок. Кайра ачып көрүңүз.</p>`};
loadData("mt_admin");

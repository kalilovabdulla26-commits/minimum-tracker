"use strict";
/* ===== Минимум — жалпы отчёт (кирүүсүз, окуу үчүн гана) ===== */
function compute(){
  const weeks=allWeeks();if(!weeks.length)return null;
  const from=weeks[0],f0=iso(from),today=iso(new Date());
  const ppl=[...P.values()].filter(p=>inUy(p)&&weeks.some(w=>activeIn(p.id,w)));
  const rank=ppl.map(p=>({p,...personAll(p.id,weeks)})).sort((x,y)=>y.avg-x.avg||y.full-x.full||y.activeN-x.activeN||x.p.name.localeCompare(y.p.name,"ky"));
  const hm=new Map();rank.forEach(x=>{const h=x.p.house||"—";const o=hm.get(h)||{s:0,n:0,full:0};o.s+=x.avg;o.n++;o.full+=x.full;hm.set(h,o)});
  const houses=[...hm.entries()].map(([h,o])=>({h,avg:Math.round(o.s/o.n),n:o.n})).sort((a,b)=>b.avg-a.avg);
  const ids=new Set(ppl.map(p=>p.id));
  const tot={};for(const k in E){const e=E[k];if(e.date<f0||e.date>today||!ids.has(e.person))continue;for(const f in e.values)tot[f]=(tot[f]||0)+e.values[f]}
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
  <header class="rp-hero">${LOGO}<h1>${UY?esc(houseName(UY)):"Минимум — жалпы отчёт"}</h1><p>${fmt(from)}.${from.getFullYear()} – ${fmt(new Date())}.${new Date().getFullYear()}</p>
    <div class="rp-kpis"><div><b>${ppl.length}</b><span>адам</span></div><div><b>${doneN}</b><span>бүткөн жума</span></div><div><b>${groupAvg}%</b><span>орточо</span></div><div><b>${fullTotal}</b><span>100% жума</span></div></div></header>
  <div class="rp-act"><button class="btn pri" id="share">🔗 Шилтемени жөнөтүү</button><button class="btn" id="copy">📋 Текст катары</button></div>
  <a class="btn wide" href="/numbers${UY?"?uy="+encodeURIComponent(UY):""}" style="padding:14px;text-align:center">🔢 Ар бир адам — сан менен</a>

  <div class="sec"><h2>🏆 ${UY?"Үйдүн рейтинги":"Жалпы рейтинг"}</h2><span class="muted sm">${rank.length} адам</span></div>
  <div class="panel">${rank.map((x,i)=>`<div class="rk rk4${i<3&&x.avg>0?" top":""}"><span class="pl">${i<3&&x.avg>0?MED[i]:i+1}</span><div><b>${esc(x.p.name)}</b> <span class="hs">${esc(x.p.house===OUT?"үйдө жашабайт":x.p.house)}</span><div class="bar" style="margin-top:6px"><div style="width:${x.avg}%;background:var(--accent)"></div></div></div><span class="chip ${cls(x.avg)}">${x.avg}%</span><span class="dl eq">${x.activeN}/${x.span} жума</span></div>`).join("")}</div>

  ${UY?"":`<div class="sec"><h2>🏠 Үйлөр</h2></div>
  <div class="panel">${houses.map((x,i)=>`<div class="rk rk4"><span class="pl">${i<3?MED[i]:i+1}</span><div><b>${esc(houseName(x.h))}</b><div class="bar" style="margin-top:6px"><div style="width:${x.avg}%;background:var(--prog)"></div></div></div><span class="chip ${cls(x.avg)}">${x.avg}%</span><span class="dl eq">${x.n} адам</span></div>`).join("")}</div>`}
  ${houseLinks("/report")}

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
const URL0=uyUrl("/report",UY);
async function share(){
  const data={title:UY?"Минимум — "+houseName(UY):"Минимум — жалпы отчёт",text:UY?houseName(UY)+": рейтинг жана статистика":"Минимум: жалпы рейтинг жана статистика",url:URL0};
  if(navigator.share){try{await navigator.share(data);return}catch(e){if(e&&e.name==="AbortError")return}}
  try{await navigator.clipboard.writeText(URL0);toast("Шилтеме көчүрүлдү ✓")}catch(e){prompt("Шилтеме:",URL0)}
}
async function copyText(){
  const{from,ppl,rank,houses,tot,doneN}=R;
  const L=[`📊 Минимум — ${UY?houseName(UY):"жалпы отчёт"} (${fmt(from)} – ${fmt(new Date())})`,`👥 ${ppl.length} адам · ${doneN} бүткөн жума`,"","🏆 Жалпы рейтинг:"];
  rank.slice(0,15).forEach((x,i)=>L.push(`${i<3&&x.avg>0?MED[i]:(i+1)+"."} ${x.p.name} (${x.p.house===OUT?"сырттан":x.p.house}) — ${x.avg}%`));
  if(rank.length>15)L.push(`… дагы ${rank.length-15} адам`);
  if(!UY){L.push("","🏠 Үйлөр:");houses.forEach((x,i)=>L.push(`${i<3?MED[i]:(i+1)+"."} ${houseName(x.h)} — ${x.avg}% (${x.n} адам)`))}
  L.push("","📖 Бардыгы бирге:");[...ITEMS,...ZK].forEach(it=>{if(tot[it.k])L.push(`• ${it.n} — ${nf(tot[it.k])}${it.u?" "+it.u:""}`)});
  L.push("",`Толук отчёт: ${URL0}`);
  const txt=L.join("\n");
  try{await navigator.clipboard.writeText(txt);toast("Отчёт көчүрүлдү — WhatsApp/Telegram'га коюңуз ✓")}catch(e){prompt("Көчүрүңүз:",txt)}
}

function onData(){R=compute();render()}
function onFail(){if(!R)$("rp").innerHTML='<div class="rp-load">Интернет жок же таблица жооп берген жок. Бетти кайра ачып көрүңүз.</div>'}
if(!API)$("rp").innerHTML='<div class="rp-load">Таблица туташкан эмес.</div>';else loadData();

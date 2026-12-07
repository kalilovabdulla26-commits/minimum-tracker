"use strict";
/* ===== Ар бир адам сан менен (кирүүсүз, окуу үчүн гана) ===== */
let seg="week", wOff=0, q="";   // seg: week | prev | all
const ALL=[...ITEMS.map(it=>({k:it.k,n:it.n,s:short(it.n),min:it.min,u:it.u})),
           ...ZK.map(z=>({k:z.k,n:z.n,s:short(z.n),u:z.u,zik:true}))];
function short(n){
  const m={"Курани Карим":"Куран","Рисале-и Нур":"Рисале","Авабин намазы":"Авабин","Каза намаз":"Каза",
           "Сабак кароо":"Сабак","Уаз":"Уаз","Пырланта":"Пырланта","Тахажжуд":"Тахажжуд","Адабият":"Адабият",
           "Жаттоо":"Жаттоо","Жевшен":"Жевшен","Орозо":"Орозо","Истигфар":"Истигфар","Салават":"Салават","Тасбихат":"Тасбихат"};
  return m[n]||n;
}
function weeksList(){return allWeeks()}
function curWeek(){const w=weeksList();if(!w.length)return null;return w[Math.min(w.length-1,Math.max(0,w.length-1+wOff))]}
function sumsAll(pid){const t={},today=iso(new Date());for(const k in E){const e=E[k];if(e.person!==pid||e.date>today)continue;for(const f in e.values)t[f]=(t[f]||0)+e.values[f]}return t}

function rowsFor(){
  const weeks=weeksList();if(!weeks.length)return{rows:[],label:"",ws:null};
  if(seg==="all"){
    const ppl=[...P.values()].filter(p=>inUy(p)&&weeks.some(w=>activeIn(p.id,w)));
    const rows=ppl.map(p=>({p,t:sumsAll(p.id),pct:personAll(p.id,weeks).avg}))
      .sort((a,b)=>b.pct-a.pct||a.p.name.localeCompare(b.p.name,"ky"));
    return{rows,label:fmt(weeks[0])+" – "+fmt(new Date()),ws:null};
  }
  const ws=curWeek();
  const ppl=[...P.values()].filter(p=>inUy(p)&&activeIn(p.id,ws));
  const rows=ppl.map(p=>({p,t:weekSums(p.id,ws),pct:weekPct(p.id,ws)}))
    .sort((a,b)=>b.pct-a.pct||a.p.name.localeCompare(b.p.name,"ky"));
  return{rows,label:fmt(ws)+" – "+fmt(addDays(ws,6)),ws};
}

function render(){
  const root=$("np"),weeks=weeksList();
  if(!weeks.length){root.innerHTML='<div class="np-load">Азырынча маалымат жок.</div>';return}
  const{rows,label,ws}=rowsFor();
  const qq=q.trim().toLocaleLowerCase("ru");
  const vis=qq?rows.filter(r=>r.p.name.toLocaleLowerCase("ru").includes(qq)||String(r.p.house||"").toLocaleLowerCase("ru").includes(qq)):rows;
  const isWeek=seg!=="all";
  const head=`<tr><th class="nm">Аты</th>${ALL.map(c=>`<th class="${c.zik?"zc":""}" title="${esc(c.n)}">${esc(c.s)}${isWeek&&c.min?`<small>мин. ${c.min}</small>`:c.u?`<small>${esc(c.u)}</small>`:"<small>&nbsp;</small>"}</th>`).join("")}<th>%</th></tr>`;
  const body=vis.map(r=>`<tr><td class="nm">${esc(r.p.name)}<small>${esc(r.p.house===OUT?"үйдө жашабайт":r.p.house||"")}</small></td>${ALL.map(c=>{
      const v=Math.round(r.t[c.k]||0);
      const cl=c.zik?"zc":(isWeek&&c.min?(v>=c.min?"g":v>0?"y":"z"):(v?"":"z"));
      return `<td class="${cl}${!v?" z":""}">${v?nf(v):"·"}</td>`}).join("")}<td class="pc"><span class="chip ${cls(r.pct)}">${r.pct}</span></td></tr>`).join("");
  const tot={};rows.forEach(r=>ALL.forEach(c=>tot[c.k]=(tot[c.k]||0)+(r.t[c.k]||0)));
  const foot=rows.length?`<tr><td class="nm">Баары бирге<small>${rows.length} адам</small></td>${ALL.map(c=>`<td class="${c.zik?"zc":""}">${nf(tot[c.k]||0)}</td>`).join("")}<td></td></tr>`:"";
  root.innerHTML=`
  <header class="np-hero"><h1>${UY?esc(houseName(UY))+" — сан менен":"Ар бир адам — сан менен"}</h1><p>${label}</p></header>
  <div class="np-ctl">
    <div class="np-seg">
      <button data-m="week" class="${seg==="week"?"on":""}">Ушул жума</button>
      <button data-m="prev" class="${seg==="prev"?"on":""}">Мурунку жума</button>
      <button data-m="all" class="${seg==="all"?"on":""}">Бардык убакыт</button>
    </div>
    ${isWeek?`<div class="weekbar"><button class="btn" data-wk="-1">‹</button><b>${label}</b><button class="btn" data-wk="1">›</button></div>`:""}
    <input class="field" id="npQ" placeholder="🔍 Ат же үй боюнча издөө" value="${esc(q)}" autocomplete="off">
  </div>
  <div class="np-wrap"><table class="np-t"><thead>${head}</thead><tbody>${body||`<tr><td class="nm">—</td><td colspan="${ALL.length+1}" class="empty">Табылган жок</td></tr>`}</tbody>${foot?`<tfoot>${foot}</tfoot>`:""}</table></div>
  <button class="btn pri wide" data-act="csv" style="padding:14px">⬇ Excel'ге жүктөө</button>
  ${houseLinks("/numbers")}
  <p class="np-note">${isWeek?"Жашыл — жумалык минимум толду, сары — башталган. «мин.» — жумалык минимум.":"Бардык сан — башынан бери кошулган. % — бүткөн жумалардын орточосу."}<br>
    <a href="/report${UY?"?uy="+encodeURIComponent(UY):""}">🏆 ${UY?"Ушул үйдүн отчёту":"Жалпы отчёт"}</a> · <a href="/">Белги коюу</a></p>`;
  const i=$("npQ");i.oninput=()=>{q=i.value;const pos=i.selectionStart;render();const n=$("npQ");n.focus();n.setSelectionRange(pos,pos)};
}
function csvDownload(){
  const{rows,label}=rowsFor(),isWeek=seg!=="all";
  const qt=x=>`"${String(x).replace(/"/g,'""')}"`;
  const L=[[`Минимум — ${UY?houseName(UY)+" · ":""}${label}`].map(qt).join(";"),
    ["Аты","Үй",...ALL.map(c=>c.n+(isWeek&&c.min?` (мин. ${c.min})`:"")),"%"].map(qt).join(";")];
  rows.forEach(r=>L.push([r.p.name,r.p.house||"",...ALL.map(c=>Math.round(r.t[c.k]||0)),r.pct].map(qt).join(";")));
  const b=new Blob(["﻿"+L.join("\r\n")],{type:"text/csv;charset=utf-8"});
  const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=`minimum_${UY?UY.replace(/\s+/g,"_")+"_":""}sandar_${isWeek?"juma":"bardygy"}.csv`;
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
  toastMsg("Файл жүктөлдү ✓");
}
document.addEventListener("click",e=>{
  const m=e.target.closest("[data-m]");
  if(m){const v=m.dataset.m;seg=v;wOff=v==="prev"?-1:0;render();return}
  const w=e.target.closest("[data-wk]");
  if(w){const n=weeksList().length;wOff=Math.min(0,Math.max(-(n-1),wOff+ +w.dataset.wk));seg=wOff===0?"week":"prev";render();return}
  if(e.target.closest('[data-act="csv"]'))csvDownload();
});
let inited=false;
function initWeek(){
  const w=weeksList();
  for(let i=w.length-1;i>=0;i--)if([...P.values()].some(p=>inUy(p)&&activeIn(p.id,w[i]))){wOff=i-(w.length-1);break}
  seg=wOff===0?"week":"prev";
}
function onData(){if(!inited&&weeksList().length){inited=true;initWeek()}render()}
function onFail(){if(!$("npQ"))$("np").innerHTML='<div class="np-load">Интернет жок же таблица жооп берген жок. Бетти кайра ачып көрүңүз.</div>'}
if(!API)$("np").innerHTML='<div class="np-load">Таблица туташкан эмес.</div>';else loadData();

"use strict";
/* ============ «Тесбих» — кооз визуалдык санагыч (өзүнчө кыстырма) ============ */
(function(){
  const N=33;                       // бир айлампа = 33 данек
  const STEP=360/N;
  const cx=180, R=210, cyBig=430;   // данектер жайгашкан чоң тегерек
  const beadR=22;

  // Таш түрлөрү (данектин түсү)
  const MAT={
    feroza:{n:"Фероза", g:["#cdeeea","#4fb9c0","#1c6d74"], vein:"#0d4a52"},
    jade:  {n:"Жадеит",g:["#dff3d6","#5fae63","#245f2d"], vein:"#163f1c"},
    amber: {n:"Кумор", g:["#ffe0ad","#e8922f","#8a3f0e"], vein:"#5c2606"},
    pearl: {n:"Бермет",g:["#ffffff","#e7e8f2","#b7bccf"], vein:"#9aa0b6"},
    gold:  {n:"Алтын", g:["#ffeaa6","#e4b955","#8a6a1e"], vein:"#5e4713"}
  };
  const ZIKRS=["سبحان الله","الحمد لله","الله أكبر","لا إله إلا الله"];

  const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
  const lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};

  let count=Math.max(0,parseInt(lsGet("mt_tes")||"0",10)||0);
  let mat=MAT[lsGet("mt_bead")]?lsGet("mt_bead"):"feroza";

  function defs(){
    let g="";
    for(const k in MAT){const c=MAT[k].g;
      g+=`<radialGradient id="bg_${k}" cx="38%" cy="33%" r="75%">
        <stop offset="0%" stop-color="${c[0]}"/><stop offset="55%" stop-color="${c[1]}"/><stop offset="100%" stop-color="${c[2]}"/></radialGradient>`;}
    g+=`<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0b2a3a"/><stop offset="55%" stop-color="#0c1f3c"/><stop offset="100%" stop-color="#0a1430"/></linearGradient>
      <radialGradient id="glow" cx="50%" cy="38%" r="60%"><stop offset="0%" stop-color="#1f4a5e" stop-opacity=".55"/><stop offset="100%" stop-color="#0a1430" stop-opacity="0"/></radialGradient>
      <linearGradient id="tas" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${MAT[mat].g[1]}"/><stop offset="100%" stop-color="${MAT[mat].g[2]}"/></linearGradient>`;
    return `<defs>${g}</defs>`;
  }
  function stars(){
    const pts=[[40,70,1.3],[72,120,1],[110,60,1.6],[150,100,1],[300,60,1.4],[330,110,1],[270,95,1.1],[210,70,1],[55,170,1],[315,160,1.2],[25,120,1],[340,200,1]];
    return pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="#dfe8ff" opacity="${0.4+0.5*Math.random()}"/>`).join("");
  }
  function moon(){
    return `<g transform="translate(305,74)"><circle r="20" fill="#f3e6b8"/><circle r="20" cx="8" cy="-4" fill="#0c1f3c"/></g>`;
  }
  function tassel(){
    // жип: төмөндө түйүн, андан өйдө назик жиптер фан болуп, учунда топ
    const knotY=196, fanY=118, headY=104;
    let strands="";
    for(let i=-7;i<=7;i++){const x=cx+i*2.9, sway=i*1.1;
      strands+=`<path d="M${cx} ${knotY} C ${cx+sway} ${knotY-28}, ${x+sway} ${fanY+8}, ${x} ${fanY}" stroke="url(#tas)" stroke-width="2" fill="none" stroke-linecap="round" opacity=".92"/>`;}
    return `<g>
      ${strands}
      <ellipse cx="${cx}" cy="${headY}" rx="13" ry="10" fill="url(#tas)"/>
      <ellipse cx="${cx-4}" cy="${headY-4}" rx="4" ry="3" fill="#ffffff" opacity=".4"/>
      <path d="M${cx-9} ${knotY-6} q9 7 18 0 q-2 8 -9 8 q-7 0 -9 -8z" fill="${MAT[mat].g[2]}"/>
      <ellipse cx="${cx}" cy="${knotY+6}" rx="8" ry="5" fill="url(#bg_${mat})"/>
    </g>`;
  }
  function beads(){
    let s="";
    for(let i=0;i<N;i++){
      const a=(-90+i*STEP)*Math.PI/180;
      const x=cx+R*Math.cos(a), y=cyBig+R*Math.sin(a);
      s+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
        <circle r="${beadR}" fill="url(#bg_${mat})"/>
        <circle r="${beadR}" fill="none" stroke="${MAT[mat].vein}" stroke-width="1" opacity=".25"/>
        <ellipse cx="-6.5" cy="-7.5" rx="7" ry="4.5" fill="#ffffff" opacity=".45"/>
      </g>`;
    }
    return `<g id="neck" style="transition:transform .26s cubic-bezier(.34,1.26,.5,1)" transform="rotate(${(-count*STEP).toFixed(3)} ${cx} ${cyBig})">${s}</g>`;
  }
  function scene(){
    const z=ZIKRS[Math.floor(count/N)%ZIKRS.length];
    return `<svg id="beadSvg" viewBox="0 0 360 430" preserveAspectRatio="xMidYMid meet">
      ${defs()}
      <rect x="0" y="0" width="360" height="430" fill="url(#sky)"/>
      <rect x="0" y="0" width="360" height="430" fill="url(#glow)"/>
      ${stars()}${moon()}
      <text id="beadZikr" x="${cx}" y="54" text-anchor="middle" font-family="'Golos Text',system-ui" font-size="22" font-weight="600" fill="#eaf3f2" opacity=".95">${z}</text>
      ${beads()}
      ${tassel()}
      <text id="beadNum" x="${cx}" y="372" text-anchor="middle" font-family="Unbounded,system-ui" font-size="${count>999?44:58}" font-weight="600" fill="#ffffff">${count}</text>
      <text id="beadCyc" x="${cx}" y="398" text-anchor="middle" font-family="'Golos Text',system-ui" font-size="14" font-weight="700" fill="#9fd6d0">${count%N||(count?N:0)} / ${N}</text>
    </svg>`;
  }
  function swatches(){
    return Object.keys(MAT).map(k=>`<button class="bsw${k===mat?" on":""}" data-mat="${k}" title="${MAT[k].n}" style="background:radial-gradient(circle at 38% 33%, ${MAT[k].g[0]}, ${MAT[k].g[1]} 55%, ${MAT[k].g[2]})"></button>`).join("");
  }

  window.viewBeads=function(){
    const logged=(typeof me!=="undefined"&&me);
    return `<div class="beadsWrap">
      <button class="beadStage" id="beadStage" aria-label="Санау">${scene()}</button>
      <div class="bsws">${swatches()}</div>
      <div class="bctrl">
        <button class="pill" id="beadUndo">↶ −1</button>
        <button class="pill" id="beadReset">Нөлгө</button>
      </div>
      ${logged?`<button class="wbtn pri beadPush" id="beadPush">Бүгүнкү Тасбихатка кош${count?" (+"+count+")":""}</button>`:""}
      <p class="bhint">Экранды басып санаңыз. Сан бул телефондо өзүнчө сакталат, башка статистикага тийбейт — даяр болгондо «кош» баскычы менен бүгүнкүгө кошосуз.</p>
    </div>`;
  };

  function setNum(){
    const n=document.getElementById("beadNum");if(n){n.textContent=count;n.setAttribute("font-size",count>999?44:58);}
    const c=document.getElementById("beadCyc");if(c)c.textContent=(count%N||(count?N:0))+" / "+N;
    const nk=document.getElementById("neck");if(nk)nk.setAttribute("transform",`rotate(${(-count*STEP).toFixed(3)} ${cx} ${cyBig})`);
    const z=document.getElementById("beadZikr");if(z)z.textContent=ZIKRS[Math.floor(count/N)%ZIKRS.length];
    const pb=document.getElementById("beadPush");if(pb)pb.textContent="Бүгүнкү Тасбихатка кош"+(count?" (+"+count+")":"");
  }
  function save(){lsSet("mt_tes",String(count));}
  function inc(){
    const was=count;count++;save();setNum();
    const st0=document.getElementById("beadStage");if(st0){st0.classList.remove("tp");void st0.offsetWidth;st0.classList.add("tp")}
    const nm=document.getElementById("beadNum");if(nm){nm.classList.remove("pop");void nm.getBBox;nm.setAttribute("class","pop")}
    try{navigator.vibrate&&navigator.vibrate(count%N===0?[40,30,40]:10)}catch(e){}
    if(typeof beep==="function"&&typeof sound!=="undefined"&&sound)try{beep()}catch(e){}
    if(was>0&&count%N===0){const st=document.getElementById("beadStage");if(st){st.classList.remove("cyc");void st.offsetWidth;st.classList.add("cyc")}}
  }

  window.initBeads=function(){
    const stage=document.getElementById("beadStage");if(!stage)return;
    let lock=false;
    stage.addEventListener("pointerdown",e=>{e.preventDefault();if(lock)return;lock=true;inc();setTimeout(()=>lock=false,45)});
    document.querySelectorAll(".bsw").forEach(b=>b.onclick=()=>{mat=b.dataset.mat;lsSet("mt_bead",mat);
      const svg=document.getElementById("beadSvg");if(svg)svg.outerHTML=scene();document.querySelectorAll(".bsw").forEach(x=>x.classList.toggle("on",x.dataset.mat===mat));
      window.initBeads();});
    const u=document.getElementById("beadUndo");if(u)u.onclick=()=>{if(count>0){count--;save();setNum()}};
    const r=document.getElementById("beadReset");if(r)r.onclick=()=>{if(r.dataset.c){count=0;save();setNum();delete r.dataset.c;r.textContent="Нөлгө"}else{r.dataset.c="1";r.textContent="Ырастоо?";setTimeout(()=>{delete r.dataset.c;r.textContent="Нөлгө"},2500)}};
    const p=document.getElementById("beadPush");if(p)p.onclick=()=>{
      if(typeof me==="undefined"||!me){if(typeof toast==="function")toast("Алгач кириңиз");return}
      if(count<1){if(typeof toast==="function")toast("Саналган сан жок");return}
      const n=count;count=0;save();
      try{bump("z_tsb",n,today())}catch(e){}
      if(typeof toast==="function")toast("Бүгүнкү Тасбихатка +"+n+" кошулду 🤲");
    };
  };
})();

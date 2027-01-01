/* abertura LifeOS v48: breve, 1x por sessao, toque pula, sem dashboard novo */
(()=>{const APP="lifeos";try{if(sessionStorage.getItem(APP+"-entered"))return;sessionStorage.setItem(APP+"-entered","1")}catch(e){}
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const now=new Date(new Date().toLocaleString("en-US",{timeZone:"America/Bahia"}));const h=now.getHours();
const greet=h<5?"Boa madrugada":h<12?"Bom dia":h<18?"Boa tarde":"Boa noite";
const date=now.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"});
const e=document.createElement("div");e.className="bz-entry";e.setAttribute("role","status");e.setAttribute("aria-label","lifeOS");
e.innerHTML=`<div class="bz-in"><div class="bz-logo" aria-hidden="true"><svg viewBox="0 0 512 512"><defs><linearGradient id="bzbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#081411"/><stop offset="1" stop-color="#123528"/></linearGradient><linearGradient id="bzarc" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#2dd4bf"/><stop offset="1" stop-color="#f5a623"/></linearGradient></defs><rect width="512" height="512" rx="128" fill="url(#bzbg)"/><circle cx="256" cy="256" r="192" fill="none" stroke="url(#bzarc)" stroke-width="30" stroke-dasharray="1106 100" transform="rotate(-38 256 256)"/><path d="M190 150 V362 H338" fill="none" stroke="#fff" stroke-width="58" stroke-linecap="round" stroke-linejoin="round"/><circle cx="392" cy="112" r="34" fill="#f5a623"/></svg></div><p class="bz-app">lifeOS</p><h1>${greet}, Bernardo</h1><p>${date} · 1% melhor hoje</p><div class="bz-bar" aria-hidden="true"><i></i></div></div>`;
const show=()=>{if(!document.body)return setTimeout(show,30);document.body.appendChild(e);
 const close=()=>{e.classList.add("out");setTimeout(()=>e.remove(),reduced?0:480)};
 e.addEventListener("click",close,{once:true});setTimeout(close,reduced?500:1650)};
show();})();

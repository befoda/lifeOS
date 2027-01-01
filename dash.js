/* abertura LifeOS v48: breve, 1x por sessao, toque pula, sem dashboard novo */
(()=>{const APP="lifeos";try{if(sessionStorage.getItem(APP+"-entered"))return;sessionStorage.setItem(APP+"-entered","1")}catch(e){}
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const now=new Date(new Date().toLocaleString("en-US",{timeZone:"America/Bahia"}));const h=now.getHours();
const greet=h<5?"Boa madrugada":h<12?"Bom dia":h<18?"Boa tarde":"Boa noite";
const date=now.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"});
const e=document.createElement("div");e.className="bz-entry";e.setAttribute("role","status");e.setAttribute("aria-label","lifeOS");
e.innerHTML=`<div class="bz-in"><div class="bz-logo" aria-hidden="true"><svg viewBox="0 0 512 512"><rect width="512" height="512" rx="128" fill="#111"/><circle cx="256" cy="256" r="132" fill="none" stroke="#fff" stroke-width="52" stroke-linecap="round" stroke-dasharray="700 130" transform="rotate(-55 256 256)"/><circle cx="372" cy="150" r="34" fill="#f5a623"/></svg></div><p class="bz-app">lifeOS</p><h1>${greet}, Bernardo</h1><p>${date} · 1% melhor hoje</p><div class="bz-bar" aria-hidden="true"><i></i></div></div>`;
const show=()=>{if(!document.body)return setTimeout(show,30);document.body.appendChild(e);
 const close=()=>{e.classList.add("out");setTimeout(()=>e.remove(),reduced?0:480)};
 e.addEventListener("click",close,{once:true});setTimeout(close,reduced?500:1650)};
show();})();

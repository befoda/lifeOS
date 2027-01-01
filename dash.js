/* abertura LifeOS v48: breve, 1x por sessao, toque pula, sem dashboard novo */
(()=>{const APP="lifeos";try{if(sessionStorage.getItem(APP+"-entered"))return;sessionStorage.setItem(APP+"-entered","1")}catch(e){}
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const now=new Date(new Date().toLocaleString("en-US",{timeZone:"America/Bahia"}));const h=now.getHours();
const greet=h<5?"Boa madrugada":h<12?"Bom dia":h<18?"Boa tarde":"Boa noite";
const date=["DOMINGO","SEGUNDA","TERÇA","QUARTA","QUINTA","SEXTA","SÁBADO"][now.getDay()]+" · "+now.toLocaleDateString("pt-BR",{day:"2-digit",month:"short",year:"numeric"}).replace(/\./g,"").replace(/ de /g," ").toUpperCase();
const e=document.createElement("div");e.className="bz-entry bz-tipo-entry";e.setAttribute("role","status");e.setAttribute("aria-label","lifeOS");
e.innerHTML=`<div class="bz-tipo"><p class="bz-tipo-app">lifeOS</p><div class="bz-tipo-main"><div class="bz-tipo-num" aria-hidden="true"><span>1</span><span>%</span></div><div class="bz-tipo-melhor">MELHOR</div><div class="bz-tipo-dias">TODOS OS DIAS</div><div class="bz-tipo-line" aria-hidden="true"></div><p class="bz-tipo-greet">${greet}, Bernardo</p></div><p class="bz-tipo-date">${date}</p></div>`;
const show=()=>{if(!document.body)return setTimeout(show,30);document.body.appendChild(e);
 const close=()=>{e.classList.add("out");setTimeout(()=>e.remove(),reduced?0:580)};
 e.addEventListener("click",close,{once:true});setTimeout(close,reduced?500:2150)};
show();})();

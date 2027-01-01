/* abertura LifeOS v48: breve, 1x por sessao, toque pula, sem dashboard novo */
(()=>{const APP="lifeos";try{if(sessionStorage.getItem(APP+"-entered"))return;sessionStorage.setItem(APP+"-entered","1")}catch(e){}
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches||document.body?.dataset.motion==="reduced";
const now=new Date(new Date().toLocaleString("en-US",{timeZone:"America/Bahia"}));const h=now.getHours();
const greet=h<5?"Boa madrugada":h<12?"Bom dia":h<18?"Boa tarde":"Boa noite";
const date=["DOMINGO","SEGUNDA","TERÇA","QUARTA","QUINTA","SEXTA","SÁBADO"][now.getDay()]+" · "+now.toLocaleDateString("pt-BR",{day:"2-digit",month:"short",year:"numeric"}).replace(/\./g,"").replace(/ de /g," ").toUpperCase();
const e=document.createElement("div");e.className="bz-entry bz-tipo-entry";e.setAttribute("role","status");e.setAttribute("aria-label","lifeOS");
e.innerHTML=`<div class="bz-tipo"><p class="bz-tipo-app">lifeOS</p><div class="bz-tipo-main"><div class="bz-tipo-num" aria-hidden="true"><span>1</span><span>%</span></div><div class="bz-tipo-melhor">MELHOR</div><div class="bz-tipo-dias">TODOS OS DIAS</div><div class="bz-tipo-line" aria-hidden="true"></div><p class="bz-tipo-greet">${greet}, Bernardo</p></div><p class="bz-tipo-date">${date}</p></div>`;
const show=()=>{if(!document.body)return setTimeout(show,30);document.body.appendChild(e);
 let done=false;const close=()=>{if(done)return;done=true;clearTimeout(timer);document.removeEventListener("keydown",close);e.classList.add("out");setTimeout(()=>e.remove(),reduced?0:580)};
 e.addEventListener("click",close,{once:true});document.addEventListener("keydown",close);const timer=setTimeout(close,reduced?500:2150)};
show();})();

/* v55: Escuro + Widgets só nos Ajustes, sem observer/intervalo e sem
   Resumo rápido/Atalhos. Mesmas chaves de sempre: lifeos-mode,
   lifeos-widgets, lifeos-widgets-cards. */
(()=>{const W='lifeos-widgets',slug=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const prefs=()=>{try{return JSON.parse(localStorage.getItem(W)||'{}')}catch(e){return{}}};
const cards=()=>[...document.querySelectorAll('#panel-hoje .card')].map(c=>{const h=c.querySelector('h2,h3');const name=h?h.textContent.trim():'';return{el:c,id:slug(name),name}}).filter(x=>x.id&&x.name);
function apply(){const p=prefs();cards().forEach(({el,id})=>{if(p[id]===false)el.dataset.lgHidden='1';else delete el.dataset.lgHidden})}
const list=cards().map(({id,name})=>({id,name}));
try{localStorage.setItem(W+'-cards',JSON.stringify(list));
  const p=prefs();if('extra-resumo' in p||'extra-atalhos' in p){delete p['extra-resumo'];delete p['extra-atalhos'];localStorage.setItem(W,JSON.stringify(p))}}catch(e){}
apply();
const panel=document.getElementById('panel-ajustes');if(!panel)return;
let mode=document.body.dataset.mode==='dark'?'dark':'light';
const bar=document.createElement('div');bar.className='lg-tools';
const title=document.createElement('span');title.className='lg-tools-title';title.textContent='Aparência e widgets';
const modeBtn=document.createElement('button');modeBtn.type='button';modeBtn.className='btn-ghost';
const wBtn=document.createElement('button');wBtn.type='button';wBtn.className='btn-ghost';wBtn.textContent='Widgets da tela inicial';
wBtn.setAttribute('aria-expanded','false');wBtn.setAttribute('aria-controls','lgWidgetPanel');
const box=document.createElement('div');box.className='lg-widget-panel';box.id='lgWidgetPanel';box.hidden=true;
const paintMode=()=>{modeBtn.textContent=mode==='dark'?'Modo claro':'Modo escuro';modeBtn.setAttribute('aria-pressed',mode==='dark'?'true':'false')};
modeBtn.addEventListener('click',()=>{mode=mode==='dark'?'light':'dark';
  document.documentElement.dataset.mode=mode;document.body.dataset.mode=mode;
  try{localStorage.setItem('lifeos-mode',mode)}catch(e){}
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta){const bg=getComputedStyle(document.body).getPropertyValue('--cream').trim();if(bg)meta.setAttribute('content',bg)}
  paintMode()});
paintMode();
function renderBox(){const p=prefs();box.innerHTML='<h3>Widgets da tela inicial</h3><p class="muted small-note">Ligue ou desligue os cartões da aba Hoje.</p>';
  list.forEach(({id,name})=>{const l=document.createElement('label');l.className='lg-widget-row';
    const s=document.createElement('span');s.textContent=name;
    const c=document.createElement('input');c.type='checkbox';c.checked=p[id]!==false;
    c.addEventListener('change',()=>{const q=prefs();q[id]=c.checked;try{localStorage.setItem(W,JSON.stringify(q))}catch(e){}apply()});
    l.append(s,c);box.appendChild(l)})}
wBtn.addEventListener('click',()=>{box.hidden=!box.hidden;wBtn.setAttribute('aria-expanded',box.hidden?'false':'true');if(!box.hidden)renderBox()});
bar.append(title,modeBtn,wBtn);
const hero=panel.querySelector('.hero');hero.after(box);hero.after(bar);})();

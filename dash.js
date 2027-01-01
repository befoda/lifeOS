
/* dash-entrada lifeos-v35 */
(()=>{const APP="lifeos";const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function nums(){let out=[];
 if(APP==='nutrios'){document.querySelectorAll('.stat').forEach(s=>{const l=s.querySelector('.stat-head span')?.textContent.trim();const v=parseFloat((s.querySelector('.stat-value')?.textContent||'').replace(',','.'));if(l&&isFinite(v))out.push([l,v])})}
 else{[['Prioridades','todoCount'],['Cuidados','careCount'],['Água','waterCount'],['Decisões','decisionCount']].forEach(([l,id])=>{const t=document.getElementById(id)?.textContent||'';const m=t.match(/(\d+)(?:\/(\d+))?/);if(m)out.push([l,+m[1],m[2]?+m[2]:null])})}
 return out.slice(0,4)}
function pct(n){let d=0,t=0;n.forEach(x=>{if(x[2]){d+=x[1];t+=x[2]}});return t?Math.round(d/t*100):0}
function count(el,to){if(reduced){el.textContent=to;return}const t0=performance.now();const f=t=>{const p=Math.min(1,(t-t0)/700);el.textContent=Math.round(to*p);if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
function cobrancas(){if(APP!=='nutrios')return'';let list=[];try{list=JSON.parse(localStorage.getItem('nutrios-cobrancas')||'[]')}catch(e){}
 const open=list.filter(x=>!x.paid),total=open.reduce((s,x)=>s+(+x.value||0),0);
 return `<details class="bz-cob"><summary>Cobranças · ${open.length} aberta(s) · R$ ${total.toFixed(2).replace('.',',')}</summary>
 <ul>${list.map((x,i)=>`<li>${x.name} — R$ ${(+x.value).toFixed(2).replace('.',',')} ${x.paid?'· paga':`<button data-bz-pay="${i}">Marcar paga</button>`}</li>`).join('')||'<li>Nenhuma cobrança registrada.</li>'}</ul>
 <div class="row"><input id="bz-cob-name" placeholder="Paciente/pacote" aria-label="Paciente ou pacote"><input id="bz-cob-val" type="number" min="0" step="0.01" placeholder="Valor" aria-label="Valor"><button id="bz-cob-add">Adicionar</button></div></details>`}

function health(){const g=id=>document.getElementById(id)?.textContent||'';
 const pair=t=>{const m=t.match(/(\d+)\/(\d+)/);return m?[+m[1],+m[2]]:null};
 const items=[];const w=pair(g('waterCount'));if(w)items.push(['Água',w[0]+'/'+w[1]+' copos',w[1]?w[0]/w[1]*100:0]);
 const c=pair(g('careCount'));if(c)items.push(['Cuidados',c[0]+'/'+c[1],c[1]?c[0]/c[1]*100:0]);
 const tw=g('trainWeekCount').match(/(\d+)/);if(tw)items.push(['Treino',tw[1]+' na semana',Math.min(100,+tw[1]/3*100)]);
 const msg=g('trainMsg');if(msg)items.push(['Hoje',msg.startsWith('Hoje:')?msg.slice(6):'Descanso/sem registro',msg.startsWith('Hoje:')?100:0]);
 if(!items.length)return'';
 return `<div class="health"><div class="label">Saúde · hoje</div><div class="rings">${items.map(x=>`<div class="ring" style="--p:${Math.round(x[2])}"><span>${Math.round(x[2])}%</span><small>${x[0]}<br>${x[1]}</small></div>`).join('')}</div><p class="hnote">Sem sono/peso automático aqui: entra quando houver registro real.</p></div>`}
function render(){const host=APP==='nutrios'?document.querySelector('.dash'):document.querySelector('#panel-hoje');
 if(!host||host.querySelector('.bz-dash'))return;const n=nums();if(!n.length)return;
 const max=Math.max(1,...n.map(x=>x[1]));const p=pct(n);
 const el=document.createElement('section');el.className='bz-dash';el.setAttribute('aria-label','Dashboard');
 el.innerHTML=`<div class="top"><div><div class="label">${APP==='nutrios'?'nutriOS':'LifeOS'} · hoje</div><div class="hero" data-bz-hero>0</div><div class="label">${n[0][0]}</div></div>
 <div class="gauge" style="--p:${p}"><span>${p}%</span></div></div>
 <svg class="spark" viewBox="0 0 100 36" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="var(--accent,#3b82f6)" stroke-width="2" points="${n.map((x,i)=>`${n.length>1?i/(n.length-1)*100:50},${34-(x[1]/max)*30}`).join(' ')}"/></svg>
 <div class="grid">${n.map(x=>`<div class="cell"><span class="label">${x[0]}</span><b data-bz-n="${x[1]}">0</b></div>`).join('')}</div>
 <div class="bars" aria-hidden="true">${n.map((x,i)=>`<i style="height:${Math.max(6,x[1]/max*100)}%;animation-delay:${i*70}ms"></i>`).join('')}</div>${health()}${cobrancas()}`;
 host.prepend(el);count(el.querySelector('[data-bz-hero]'),n[0][1]);
 el.querySelectorAll('[data-bz-n]').forEach(e=>count(e,+e.dataset.bzN));
 el.querySelector('#bz-cob-add')?.addEventListener('click',()=>{const name=el.querySelector('#bz-cob-name').value.trim(),value=parseFloat(el.querySelector('#bz-cob-val').value);if(!name||!(value>0))return;let list=[];try{list=JSON.parse(localStorage.getItem('nutrios-cobrancas')||'[]')}catch(e){}list.push({name,value,paid:false});localStorage.setItem('nutrios-cobrancas',JSON.stringify(list));el.remove();render();el.querySelector('details')?.setAttribute('open','')});
 el.querySelectorAll('[data-bz-pay]').forEach(b=>b.addEventListener('click',()=>{let list=JSON.parse(localStorage.getItem('nutrios-cobrancas')||'[]');list[+b.dataset.bzPay].paid=true;localStorage.setItem('nutrios-cobrancas',JSON.stringify(list));el.remove();render()}));
}
function entry(){if(sessionStorage.getItem(APP+'-entered'))return;sessionStorage.setItem(APP+'-entered','1');
 const e=document.createElement('div');e.className='bz-entry';e.innerHTML=`<div><div class="logo">${APP==='nutrios'?'n':'L'}</div><h1>Welcome back, Bernardo</h1><p>${APP==='nutrios'?'nutriOS':'LifeOS'} · 1% melhor hoje</p></div>`;
 document.body.appendChild(e);setTimeout(()=>{e.classList.add('out');setTimeout(()=>e.remove(),500)},reduced?300:1400)}
entry();render();new MutationObserver(()=>render()).observe(document.documentElement,{childList:true,subtree:true});
})();

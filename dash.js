
/* dash-entrada lifeos-v40 */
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
 el.innerHTML=`<div class="top"><div><div class="label">${APP==='nutrios'?'nutriOS':'LifeOS'} · hoje</div><div class="bz-hero-num" data-bz-hero>0</div><div class="label">${n[0][0]}</div></div>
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
/* v36 health: relógio Bahia, check-in manual, Apple Health snapshot real 2027-01-01 */
(()=>{const TZ='America/Bahia';const day=()=>new Intl.DateTimeFormat('en-CA',{timeZone:TZ}).format(new Date());
const K='lifeos-checkin-'+day();const load=()=>{try{return JSON.parse(localStorage.getItem(K)||'{}')}catch(e){return{}}};
function build(){const host=document.querySelector('.bz-dash');if(!host||host.querySelector('.bz-check'))return;const s=load();
const el=document.createElement('div');el.className='bz-check';
el.innerHTML=`<div class="label">Relógio · America/Bahia</div><div class="bz-clock" aria-live="off">--:--:--</div>
<div class="label">Check-in de hoje · meta 90 kg · sono 6–7h</div>
<div class="bz-grid">
<label>Água (copos)<input type="number" min="0" data-k="agua" value="${s.agua??''}" placeholder="—"></label>
<label>Proteína (g)<input type="number" min="0" data-k="proteina" value="${s.proteina??''}" placeholder="—"></label>
<label>Creatina/suplemento<select data-k="creatina"><option value="">—</option><option ${s.creatina==='sim'?'selected':''}>sim</option><option ${s.creatina==='não'?'selected':''}>não</option></select></label>
<label>Energia (1–5)<input type="number" min="1" max="5" data-k="energia" value="${s.energia??''}" placeholder="—"></label>
<label>Hora de dormir<input type="time" data-k="dormir" value="${s.dormir||''}"></label>
<label>Sono ontem (h)<input type="number" min="0" step="0.5" data-k="sono" value="${s.sono??''}" placeholder="—"></label></div>
<p class="hnote">Apple Watch/Health (último sync conferido 01/01/2027): passos 31/12: 5.028 · treinos registrados até 29/12 · HRV 57 ms e FC repouso 78 bpm em 29/12. Sono: sem registro sincronizado — fica em branco, não é zero. Readiness: sem score até haver sono/HRV recentes reais.</p>`;
host.appendChild(el);
const tick=()=>{const c=el.querySelector('.bz-clock');if(c)c.textContent=new Intl.DateTimeFormat('pt-BR',{timeZone:TZ,hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(new Date())};tick();setInterval(tick,1000);
el.querySelectorAll('[data-k]').forEach(i=>i.addEventListener('change',()=>{const o=load();o[i.dataset.k]=i.value;localStorage.setItem(K,JSON.stringify(o))}));}
build();new MutationObserver(build).observe(document.documentElement,{childList:true,subtree:true});})();
/* lifeos-v40 locked in: tudo manual/real, localStorage */
(()=>{const TZ='America/Bahia',K='lifeos-locked-v1';
const fmt=d=>new Intl.DateTimeFormat('en-CA',{timeZone:TZ}).format(d);
const today=()=>fmt(new Date());
const shift=(ds,n)=>{const d=new Date(ds+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const load=()=>{try{return JSON.parse(localStorage.getItem(K)||'{}')}catch(e){return{}}};
const save=s=>localStorage.setItem(K,JSON.stringify(s));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function streak(s){let n=0,d=today();const done=x=>(s.quests?.[x]||[]).some(q=>q.done)||(s.habits||[]).some(h=>h.days?.[x])||s.protected?.[x];
 if(!done(d))d=shift(d,-1);while(done(d)){n++;d=shift(d,-1)}return n}
function build(){const host=document.querySelector('.bz-dash');if(!host||host.querySelector('.bz-locked'))return;
 const el=document.createElement('div');el.className='bz-locked';host.appendChild(el);
 let timer=null,left=25*60,dur=25;
 function render(){const s=load(),t=today();s.quests=s.quests||{};s.habits=s.habits||[];s.money=s.money||{saved:'',goal:2000};s.work=s.work||{};s.focus=s.focus||{};
  const dayN=Math.min(365,Math.max(1,Math.round((new Date(t)-new Date('2027-01-01'))/864e5)+1));
  const qs=s.quests[t]||[],qdone=qs.filter(q=>q.done).length;
  const chk=(()=>{try{return JSON.parse(localStorage.getItem('lifeos-checkin-'+t)||'{}')}catch(e){return{}}})();
  const agua=+chk.agua||0,aguaGoal=s.aguaGoal||8;
  const foc=s.focus[t]||0,habDone=s.habits.filter(h=>h.days?.[t]).length;
  const rings=[['Quests',qs.length?qdone/qs.length*100:0,qdone+'/'+qs.length],['Água',Math.min(100,agua/aguaGoal*100),agua+'/'+aguaGoal],['Foco',Math.min(100,foc/30*100),foc+' min'],['Hábitos',s.habits.length?habDone/s.habits.length*100:0,habDone+'/'+s.habits.length]];
  const week=[...Array(7)].map((_,i)=>{const d=shift(t,i-6);const q=s.quests[d]||[];return{d,q:q.filter(x=>x.done).length+'/'+q.length,h:s.habits.filter(x=>x.days?.[d]).length}});
  const moneyPct=s.money.goal?Math.min(100,(+s.money.saved||0)/s.money.goal*100):0;
  el.innerHTML=`
  <div class="lk-head"><div><div class="label">Locked in · 2027</div><div class="lk-day">Dia ${dayN}<small>/365</small></div>
  <div class="hnote">1% melhor hoje · composto matemático até aqui: ×${Math.pow(1.01,dayN).toFixed(2)} (conta, não promessa)</div></div>
  <div class="lk-streak"><b>${streak(s)}</b><span>dias streak</span><span>🛡 ${s.shields||0} escudo(s)</span>
  <button data-a="shield">Usar escudo ontem</button><button data-a="addshield">+ escudo ganho</button></div></div>
  <div class="lk-bar"><i style="width:${dayN/365*100}%"></i></div>
  <div class="rings">${rings.map(r=>`<div class="ring" style="--p:${Math.round(r[1])}"><span>${Math.round(r[1])}%</span><small>${r[0]}<br>${r[2]}</small></div>`).join('')}</div>
  <h3>Quests de hoje</h3><ul class="lk-list">${qs.map((q,i)=>`<li><label><input type="checkbox" data-q="${i}" ${q.done?'checked':''}> <span class="${q.done?'done':''}">${esc(q.t)}</span></label><button data-delq="${i}" aria-label="Apagar quest">×</button></li>`).join('')||'<li class="hnote">Nenhuma quest ainda. Adiciona a primeira.</li>'}</ul>
  <div class="row"><input id="lk-quest" placeholder="Nova quest de hoje" maxlength="90"><button data-a="addquest">Adicionar</button></div>
  <div class="lk-cols">
   <div><h3>Água · frasco</h3><div class="lk-bottle"><i style="height:${Math.min(100,agua/aguaGoal*100)}%"></i><span>${agua}/${aguaGoal} copos</span></div>
   <div class="row"><button data-a="water-">− copo</button><button data-a="water+">+ copo</button><label>Meta <input id="lk-aguagoal" type="number" min="1" value="${aguaGoal}"></label></div></div>
   <div><h3>Timer de foco</h3><div class="lk-timer">${String(Math.floor(left/60)).padStart(2,'0')}:${String(left%60).padStart(2,'0')}</div>
   <div class="row"><button data-min="15">15</button><button data-min="25">25</button><button data-min="50">50</button><button data-a="timer">${timer?'Pausar':'Começar'}</button><button data-a="timerreset">Zerar</button></div>
   <p class="hnote">Foco registrado hoje: ${foc} min (meta 30)</p></div>
  </div>
  <h3>Hábitos · streak</h3><ul class="lk-list">${s.habits.map((h,i)=>{let n=0,d=t;if(!h.days?.[d])d=shift(d,-1);while(h.days?.[d]){n++;d=shift(d,-1)}return `<li><label><input type="checkbox" data-h="${i}" ${h.days?.[t]?'checked':''}> ${esc(h.name)}</label><span>${n} dia(s)</span><button data-delh="${i}" aria-label="Apagar hábito">×</button></li>`}).join('')||'<li class="hnote">Nenhum hábito ainda.</li>'}</ul>
  <div class="row"><input id="lk-habit" placeholder="Novo hábito (ex.: creatina)" maxlength="60"><button data-a="addhabit">Adicionar</button></div>
  <h3>Treino por músculo · bater a última vez</h3>
  <div class="bz-grid"><label>Músculo<input id="lk-muscle" placeholder="Peito, perna, costas…" maxlength="40"></label>
  <label>Exercício<input id="lk-ex" placeholder="Supino, agachamento…" maxlength="60"></label>
  <label>Carga hoje (kg)<input id="lk-kg" type="number" min="0" step="0.5"></label>
  <label>Reps hoje<input id="lk-reps" type="number" min="0"></label></div>
  <div class="row"><button data-a="work">Registrar treino</button><span class="hnote" id="lk-workmsg"></span></div>
  <ul class="lk-list">${Object.entries(s.work).map(([k,w])=>`<li><span><b>${esc(k)}</b><br><small>última: ${w.kg} kg × ${w.reps} · ${w.date}${w.prev?` · anterior: ${w.prev.kg} kg × ${w.prev.reps}`:''}</small></span></li>`).join('')||'<li class="hnote">Sem registro ainda — primeira vez vira a marca a bater.</li>'}</ul>
  <h3>Grana · meta</h3><div class="lk-bar"><i style="width:${moneyPct}%"></i></div>
  <div class="row"><label>Guardado R$ <input id="lk-saved" type="number" min="0" step="0.01" value="${s.money.saved??''}" placeholder="—"></label>
  <label>Meta R$ <input id="lk-goal" type="number" min="1" step="1" value="${s.money.goal||2000}"></label><button data-a="money">Salvar</button>
  <span>${Math.round(moneyPct)}% da meta</span></div>
  <h3>Semana</h3><div class="lk-week">${week.map(w=>`<div class="${w.d===t?'today':''}"><b>${'DSTQQSS'[new Date(w.d+'T12:00:00Z').getUTCDay()]}</b><span>${w.d.slice(8)}/${w.d.slice(5,7)}</span><span>quests ${w.q}</span><span>hábitos ${w.h}</span></div>`).join('')}</div>
  <p class="hnote">Tudo manual neste aparelho: sem registro, fica em branco/zero — nada inventado.</p>`;
  const upd=fn=>{const x=load();fn(x);save(x);render()};
  el.querySelectorAll('[data-q]').forEach(c=>c.onchange=()=>upd(x=>{x.quests[t][+c.dataset.q].done=c.checked}));
  el.querySelectorAll('[data-delq]').forEach(b=>b.onclick=()=>upd(x=>x.quests[t].splice(+b.dataset.delq,1)));
  el.querySelectorAll('[data-h]').forEach(c=>c.onchange=()=>upd(x=>{x.habits[+c.dataset.h].days=x.habits[+c.dataset.h].days||{};x.habits[+c.dataset.h].days[t]=c.checked}));
  el.querySelectorAll('[data-delh]').forEach(b=>b.onclick=()=>upd(x=>x.habits.splice(+b.dataset.delh,1)));
  el.querySelectorAll('[data-min]').forEach(b=>b.onclick=()=>{dur=+b.dataset.min;left=dur*60;render()});
  el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a;
   if(a==='addquest'){const v=el.querySelector('#lk-quest').value.trim();if(v)upd(x=>{(x.quests=x.quests||{});(x.quests[t]=x.quests[t]||[]).push({t:v,done:false})})}
   if(a==='addhabit'){const v=el.querySelector('#lk-habit').value.trim();if(v)upd(x=>{(x.habits=x.habits||[]).push({name:v,days:{}})})}
   if(a==='addshield')upd(x=>x.shields=(x.shields||0)+1);
   if(a==='shield')upd(x=>{if((x.shields||0)>0){x.shields--;x.protected=x.protected||{};x.protected[shift(t,-1)]=true}});
   if(a.startsWith('water')){const c=(()=>{try{return JSON.parse(localStorage.getItem('lifeos-checkin-'+t)||'{}')}catch(e){return{}}})();c.agua=Math.max(0,(+c.agua||0)+(a==='water+'?1:-1));localStorage.setItem('lifeos-checkin-'+t,JSON.stringify(c));const g=+el.querySelector('#lk-aguagoal').value;if(g>0){const x=load();x.aguaGoal=g;save(x)}render()}
   if(a==='money')upd(x=>x.money={saved:el.querySelector('#lk-saved').value,goal:+el.querySelector('#lk-goal').value||2000});
   if(a==='work'){const m=el.querySelector('#lk-muscle').value.trim(),ex=el.querySelector('#lk-ex').value.trim(),kg=+el.querySelector('#lk-kg').value,reps=+el.querySelector('#lk-reps').value;
     if(!m||!ex||!(kg>0)||!(reps>0)){el.querySelector('#lk-workmsg').textContent='Preenche músculo, exercício, carga e reps.';return}
     const key=m+' · '+ex,old=(load().work||{})[key];const beat=old&&(kg>old.kg||(kg===old.kg&&reps>old.reps));
     upd(x=>{(x.work=x.work||{})[key]={kg,reps,date:t,prev:old?{kg:old.kg,reps:old.reps}:null}});
     const msg=el.querySelector('#lk-workmsg');if(msg)msg.textContent=!old?'Marca registrada. Próxima: bater essa.':beat?'Bateu a última vez.':'Não bateu a última — placar honesto.'}
   if(a==='timer'){if(timer){clearInterval(timer);timer=null;render()}else{timer=setInterval(()=>{left--;if(left<=0){clearInterval(timer);timer=null;left=0;const x=load();x.focus=x.focus||{};x.focus[t]=(x.focus[t]||0)+dur;save(x)}render()},1000);render()}}
   if(a==='timerreset'){clearInterval(timer);timer=null;dur=25;left=25*60;render()}
  });}
 render()}
build();new MutationObserver(build).observe(document.documentElement,{childList:true,subtree:true});})();

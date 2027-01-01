/* lifeos-v43 locked in enxuto + harmonia iPhone */
(()=>{const TZ='America/Bahia',K='lifeos-locked-v1';
const fmt=d=>new Intl.DateTimeFormat('en-CA',{timeZone:TZ}).format(d),today=()=>fmt(new Date());
const shift=(ds,n)=>{const d=new Date(ds+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const load=()=>{try{return JSON.parse(localStorage.getItem(K)||'{}')}catch(e){return{}}},save=s=>localStorage.setItem(K,JSON.stringify(s));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const aguaHoje=t=>{try{return +JSON.parse(localStorage.getItem('lifeos-checkin-'+t)||'{}').agua||0}catch(e){return 0}};
function streak(s){let n=0,d=today();const done=x=>(s.quests?.[x]||[]).some(q=>q.done)||(s.habits||[]).some(h=>h.days?.[x])||s.protected?.[x];if(!done(d))d=shift(d,-1);while(done(d)){n++;d=shift(d,-1)}return n}
function build(){const host=document.querySelector('#panel-hoje');if(!host||host.querySelector('.bz-dash'))return;
 const el=document.createElement('section');el.className='bz-dash lk42';host.prepend(el);
 let timer=null,left=25*60,dur=25,msg='';
 function render(){const s=load(),t=today();s.quests=s.quests||{};s.habits=s.habits||[];s.money=s.money||{saved:'',goal:2000};s.work=s.work||{};s.focus=s.focus||{};
  const dayN=Math.min(365,Math.max(1,Math.round((new Date(t)-new Date('2027-01-01'))/864e5)+1));
  const qs=s.quests[t]||[],qd=qs.filter(q=>q.done).length,agua=aguaHoje(t),ag=s.aguaGoal||8,foc=s.focus[t]||0,hd=s.habits.filter(h=>h.days?.[t]).length;
  const rings=[['Quests',qs.length?qd/qs.length*100:0,qd+'/'+qs.length],['Água',Math.min(100,agua/ag*100),agua+'/'+ag],['Foco',Math.min(100,foc/30*100),foc+'m'],['Hábitos',s.habits.length?hd/s.habits.length*100:0,hd+'/'+s.habits.length]];
  const week=[...Array(7)].map((_,i)=>{const d=shift(t,i-6),q=s.quests[d]||[];return{d,q:q.filter(x=>x.done).length+'/'+q.length,h:s.habits.filter(x=>x.days?.[d]).length}});
  const mp=s.money.goal?Math.min(100,(+s.money.saved||0)/s.money.goal*100):0;
  el.innerHTML=`
  <div class="lk-head"><div><div class="label">Locked in · 1%</div><div class="lk-day">Dia ${dayN}<small>/365</small></div></div>
  <div class="lk-streak"><b>${streak(s)}</b><span>streak · 🛡${s.shields||0}</span><span><button data-a="shield" title="Usar escudo ontem">usar</button> <button data-a="addshield" title="Escudo ganho">+🛡</button></span></div></div>
  <div class="lk-bar"><i style="width:${dayN/365*100}%"></i></div>
  <div class="rings">${rings.map(r=>`<div class="ring" style="--p:${Math.round(r[1])}"><span>${Math.round(r[1])}%</span><small>${r[0]} ${r[2]}</small></div>`).join('')}</div>
  <h3>Quests</h3><ul class="lk-list">${qs.map((q,i)=>`<li><label><input type="checkbox" data-q="${i}" ${q.done?'checked':''}> <span class="${q.done?'done':''}">${esc(q.t)}</span></label><button data-delq="${i}">×</button></li>`).join('')}</ul>
  <div class="row"><input id="lk-quest" placeholder="+ quest" maxlength="90"><button data-a="addquest">OK</button></div>
  <div class="lk-cols">
   <div><h3>Água</h3><div class="lk-bottle"><i style="height:${Math.min(100,agua/ag*100)}%"></i><span>${agua}/${ag}</span></div>
   <div class="row"><button data-a="water-">−</button><button data-a="water+">+</button><input id="lk-aguagoal" type="number" min="1" value="${ag}" aria-label="Meta de copos"></div></div>
   <div><h3>Foco</h3><div class="lk-timer">${String(Math.floor(left/60)).padStart(2,'0')}:${String(left%60).padStart(2,'0')}</div>
   <div class="row"><button data-min="15">15</button><button data-min="25">25</button><button data-min="50">50</button><button data-a="timer">${timer?'❚❚':'▶'}</button><button data-a="timerreset">↺</button></div></div>
  </div>
  <h3>Hábitos</h3><ul class="lk-list">${s.habits.map((h,i)=>{let n=0,d=t;if(!h.days?.[d])d=shift(d,-1);while(h.days?.[d]){n++;d=shift(d,-1)}return `<li><label><input type="checkbox" data-h="${i}" ${h.days?.[t]?'checked':''}> ${esc(h.name)}</label><span>${n}d</span><button data-delh="${i}">×</button></li>`}).join('')}</ul>
  <div class="row"><input id="lk-habit" placeholder="+ hábito" maxlength="60"><button data-a="addhabit">OK</button></div>
  <h3>Treino · bater a última</h3>
  <div class="bz-grid"><input id="lk-muscle" placeholder="Músculo" maxlength="40"><input id="lk-ex" placeholder="Exercício" maxlength="60">
  <input id="lk-kg" type="number" min="0" step="0.5" placeholder="kg"><input id="lk-reps" type="number" min="0" placeholder="reps"></div>
  <div class="row"><button data-a="work">Registrar</button><span class="hnote">${esc(msg)}</span></div>
  <ul class="lk-list">${Object.entries(s.work).map(([k,w])=>`<li><span><b>${esc(k)}</b> <small>${w.kg}kg×${w.reps}${w.prev?` · ant. ${w.prev.kg}×${w.prev.reps}`:''}</small></span></li>`).join('')}</ul>
  <h3>Grana</h3><div class="lk-bar"><i style="width:${mp}%"></i></div>
  <div class="row"><input id="lk-saved" type="number" min="0" step="0.01" value="${s.money.saved??''}" placeholder="Guardado R$">
  <input id="lk-goal" type="number" min="1" value="${s.money.goal||2000}" aria-label="Meta R$"><button data-a="money">Salvar</button><b>${Math.round(mp)}%</b></div>
  <h3>Semana</h3><div class="lk-week">${week.map(w=>`<div class="${w.d===t?'today':''}"><b>${'DSTQQSS'[new Date(w.d+'T12:00:00Z').getUTCDay()]}</b><span>${w.d.slice(8)}/${w.d.slice(5,7)}</span><span>${w.q}·${w.h}</span></div>`).join('')}</div>`;
  const upd=fn=>{const x=load();fn(x);save(x);render()};
  el.querySelectorAll('[data-q]').forEach(c=>c.onchange=()=>upd(x=>x.quests[t][+c.dataset.q].done=c.checked));
  el.querySelectorAll('[data-delq]').forEach(b=>b.onclick=()=>upd(x=>x.quests[t].splice(+b.dataset.delq,1)));
  el.querySelectorAll('[data-h]').forEach(c=>c.onchange=()=>upd(x=>{x.habits[+c.dataset.h].days=x.habits[+c.dataset.h].days||{};x.habits[+c.dataset.h].days[t]=c.checked}));
  el.querySelectorAll('[data-delh]').forEach(b=>b.onclick=()=>upd(x=>x.habits.splice(+b.dataset.delh,1)));
  el.querySelectorAll('[data-min]').forEach(b=>b.onclick=()=>{dur=+b.dataset.min;left=dur*60;render()});
  el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a;
   if(a==='addquest'){const v=el.querySelector('#lk-quest').value.trim();if(v)upd(x=>{(x.quests=x.quests||{});(x.quests[t]=x.quests[t]||[]).push({t:v,done:false})})}
   if(a==='addhabit'){const v=el.querySelector('#lk-habit').value.trim();if(v)upd(x=>(x.habits=x.habits||[]).push({name:v,days:{}}))}
   if(a==='addshield')upd(x=>x.shields=(x.shields||0)+1);
   if(a==='shield')upd(x=>{if((x.shields||0)>0){x.shields--;x.protected=x.protected||{};x.protected[shift(t,-1)]=true}});
   if(a.startsWith('water')){let c={};try{c=JSON.parse(localStorage.getItem('lifeos-checkin-'+t)||'{}')}catch(e){}c.agua=Math.max(0,(+c.agua||0)+(a==='water+'?1:-1));localStorage.setItem('lifeos-checkin-'+t,JSON.stringify(c));const g=+el.querySelector('#lk-aguagoal').value;if(g>0){const x=load();x.aguaGoal=g;save(x)}render()}
   if(a==='money')upd(x=>x.money={saved:el.querySelector('#lk-saved').value,goal:+el.querySelector('#lk-goal').value||2000});
   if(a==='work'){const m=el.querySelector('#lk-muscle').value.trim(),ex=el.querySelector('#lk-ex').value.trim(),kg=+el.querySelector('#lk-kg').value,reps=+el.querySelector('#lk-reps').value;
    if(!m||!ex||!(kg>0)||!(reps>0)){msg='Falta campo.';render();return}
    const key=m+' · '+ex,old=(load().work||{})[key],beat=old&&(kg>old.kg||(kg===old.kg&&reps>old.reps));
    msg=!old?'Marca registrada.':beat?'Bateu a última.':'Não bateu.';
    upd(x=>{(x.work=x.work||{})[key]={kg,reps,date:t,prev:old?{kg:old.kg,reps:old.reps}:null}})}
   if(a==='timer'){if(timer){clearInterval(timer);timer=null;render()}else{timer=setInterval(()=>{left--;if(left<=0){clearInterval(timer);timer=null;left=0;const x=load();x.focus=x.focus||{};x.focus[t]=(x.focus[t]||0)+dur;save(x)}render()},1000);render()}}
   if(a==='timerreset'){clearInterval(timer);timer=null;dur=25;left=25*60;render()}
  });}
 render()}
build();new MutationObserver(build).observe(document.documentElement,{childList:true,subtree:true});})();

/* LifeOS Leitura+ (v59) — camada aditiva inspirada em padrões de apps de leitura:
   sessão com timer foco, consistência, insights e conquistas. Sem marca de terceiros.
   Não altera o estado principal: lê meu-cantinho-bernardo-v1 e guarda o seu em
   lifeos-leitura-plus-v1. O +5% e o +10 min existentes ficam intactos. */
(function () {
  'use strict';
  var KEY = 'lifeos-leitura-plus-v1', STATE_KEY = 'meu-cantinho-bernardo-v1';
  var panel = document.getElementById('panel-leitura');
  if (!panel || document.getElementById('leituraPlus')) return;

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  var db = load();
  db.sessions = db.sessions || []; db.insights = db.insights || []; db.goalMin = db.goalMin || 30;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function mainState() { try { return JSON.parse(localStorage.getItem(STATE_KEY)) || {}; } catch (e) { return {}; } }
  function booksOnShelf() {
    var out = [], seen = {};
    panel.querySelectorAll('#readingNow [data-id], #bookGrid [data-id]').forEach(function (el) {
      var id = el.getAttribute('data-id'), t = el.querySelector('h3');
      if (id && t && !seen[id]) { seen[id] = 1; out.push({ id: id, title: t.textContent.trim() }); }
    });
    return out;
  }
  function minutesOn(date) {
    var st = mainState(), total = 0;
    ((st.reading || {}).sessions || []).forEach(function (s) { if (s.date === date) total += Number(s.minutes) || 0; });
    db.sessions.forEach(function (s) { if (s.date === date) total += Number(s.minutes) || 0; });
    return total;
  }

  var card = document.createElement('div');
  card.className = 'card leitura-plus'; card.id = 'leituraPlus';
  card.innerHTML =
    '<div class="card-head"><h2 class="card-title">Sessão de leitura</h2><span class="count-chip" id="lpGoalChip"></span></div>' +
    '<div class="lp-week" id="lpWeek" aria-label="Consistência dos últimos 7 dias"></div>' +
    '<div class="bar" aria-hidden="true"><span id="lpGoalBar"></span></div>' +
    '<p class="muted small-note" id="lpGoalText"></p>' +
    '<label class="field-label" for="lpBook">Livro da sessão</label>' +
    '<select class="input" id="lpBook"></select>' +
    '<div class="chip-row" id="lpDurations" role="group" aria-label="Duração da sessão">' +
    [15, 25, 30].map(function (m) { return '<button type="button" class="chip-btn' + (m === 25 ? ' active' : '') + '" data-min="' + m + '">' + m + ' min</button>'; }).join('') +
    '</div>' +
    '<p class="lp-timer" id="lpTimer" aria-live="off">25:00</p>' +
    '<div class="data-actions">' +
    '<button type="button" class="btn-primary-soft" id="lpStart">Começar foco</button>' +
    '<button type="button" class="chip-btn" id="lpFinish" disabled>Encerrar e registrar</button></div>' +
    '<div id="lpWrap" hidden>' +
    '<label class="field-label" for="lpPages">Páginas lidas (opcional)</label>' +
    '<input class="input" id="lpPages" type="number" min="0" max="2000" inputmode="numeric" placeholder="Ex.: 18" />' +
    '<label class="field-label" for="lpInsight">Insight da sessão — o que ficou?</label>' +
    '<textarea class="input" id="lpInsight" rows="3" maxlength="600" placeholder="Uma ideia nomeada vale mais que 30 páginas esquecidas"></textarea>' +
    '<div class="data-actions"><button type="button" class="btn-primary-soft" id="lpSave">Salvar sessão</button></div></div>' +
    '<p class="muted small-note" id="lpMsg" aria-live="polite"></p>' +
    '<div class="card-head" style="margin-top:18px"><h2 class="card-title">Insights guardados</h2><span class="count-chip" id="lpInsightCount">0</span></div>' +
    '<div id="lpInsights"></div>' +
    '<div class="card-head" style="margin-top:18px"><h2 class="card-title">Conquistas</h2></div>' +
    '<div class="chip-row" id="lpBadges"></div>';

  var hero = panel.querySelector('.hero');
  if (hero && hero.nextSibling) panel.insertBefore(card, hero.nextSibling); else panel.prepend(card);

  /* Ordenação + grade/lista na estante (padrão biblioteca em grade) */
  var grid = document.getElementById('bookGrid');
  if (grid) {
    var tools = document.createElement('div');
    tools.className = 'chip-row lp-shelf-tools';
    tools.innerHTML = '<label class="muted small-note" for="lpSort">Ordenar</label>' +
      '<select class="input lp-sort" id="lpSort"><option value="">Padrão</option>' +
      '<option value="progresso">Progresso</option><option value="titulo">Título</option></select>' +
      '<button type="button" class="chip-btn" id="lpView" aria-pressed="false">Lista</button>';
    grid.parentNode.insertBefore(tools, grid);
    tools.querySelector('#lpSort').addEventListener('change', function (e) {
      var cards = Array.prototype.slice.call(grid.children);
      if (e.target.value === 'titulo') cards.sort(function (a, b) { return a.textContent.localeCompare(b.textContent); });
      if (e.target.value === 'progresso') cards.sort(function (a, b) {
        var pa = parseInt((a.querySelector('.book-pct') || {}).textContent) || 0;
        var pb = parseInt((b.querySelector('.book-pct') || {}).textContent) || 0;
        return pb - pa;
      });
      cards.forEach(function (c) { grid.appendChild(c); });
    });
    tools.querySelector('#lpView').addEventListener('click', function (e) {
      var list = grid.classList.toggle('lp-list');
      e.target.textContent = list ? 'Grade' : 'Lista';
      e.target.setAttribute('aria-pressed', list ? 'true' : 'false');
    });
  }

  var duration = 25, left = 25 * 60, timer = null, startedAt = null;
  var timerEl = card.querySelector('#lpTimer');
  function paintTimer() { timerEl.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0'); }
  card.querySelector('#lpDurations').addEventListener('click', function (e) {
    var b = e.target.closest('[data-min]'); if (!b || timer) return;
    duration = Number(b.dataset.min); left = duration * 60; paintTimer();
    card.querySelectorAll('#lpDurations .chip-btn').forEach(function (x) { x.classList.toggle('active', x === b); });
  });
  card.querySelector('#lpStart').addEventListener('click', function (e) {
    if (timer) { clearInterval(timer); timer = null; e.target.textContent = 'Retomar foco'; return; }
    if (!startedAt) startedAt = Date.now();
    e.target.textContent = 'Pausar';
    card.querySelector('#lpFinish').disabled = false;
    timer = setInterval(function () {
      left = Math.max(0, left - 1); paintTimer();
      if (left === 0) { clearInterval(timer); timer = null; if (navigator.vibrate) navigator.vibrate(120); finish(); }
    }, 1000);
  });
  function elapsedMin() { return Math.max(1, Math.round((duration * 60 - left) / 60)); }
  function finish() {
    if (timer) { clearInterval(timer); timer = null; }
    card.querySelector('#lpWrap').hidden = false;
    card.querySelector('#lpMsg').textContent = elapsedMin() + ' min de foco. Registra páginas e o insight pra não esquecer.';
    card.querySelector('#lpInsight').focus();
  }
  card.querySelector('#lpFinish').addEventListener('click', finish);
  card.querySelector('#lpSave').addEventListener('click', function () {
    var sel = card.querySelector('#lpBook');
    var insight = card.querySelector('#lpInsight').value.trim();
    var pages = Math.max(0, Math.floor(Number(card.querySelector('#lpPages').value) || 0));
    db.sessions.push({ id: 'lp' + Date.now(), date: dayKey(), bookId: sel.value, title: sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : '', minutes: elapsedMin(), pages: pages });
    if (insight) db.insights.unshift({ id: 'li' + Date.now(), date: dayKey(), bookId: sel.value, title: sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : '', text: insight });
    save(db);
    card.querySelector('#lpWrap').hidden = true;
    card.querySelector('#lpInsight').value = ''; card.querySelector('#lpPages').value = '';
    left = duration * 60; startedAt = null; paintTimer();
    card.querySelector('#lpStart').textContent = 'Começar foco';
    card.querySelector('#lpFinish').disabled = true;
    card.querySelector('#lpMsg').textContent = 'Sessão registrada. Placar atualizado abaixo e na semana.';
    render();
  });
  card.querySelector('#lpInsights').addEventListener('click', function (e) {
    var b = e.target.closest('[data-del]'); if (!b) return;
    db.insights = db.insights.filter(function (i) { return i.id !== b.dataset.del; });
    save(db); render();
  });

  function render() {
    var sel = card.querySelector('#lpBook'), cur = sel.value;
    var books = booksOnShelf();
    sel.innerHTML = books.length ? books.map(function (b) { return '<option value="' + esc(b.id) + '">' + esc(b.title) + '</option>'; }).join('') : '<option value="">Nenhum livro na estante</option>';
    if (cur) sel.value = cur;
    var today = minutesOn(dayKey()), week = 0, daysRead = 0, dots = '';
    for (var i = 6; i >= 0; i--) {
      var d = new Date(); d.setDate(d.getDate() - i);
      var m = minutesOn(dayKey(d)); week += m; if (m > 0) daysRead++;
      dots += '<span class="lp-dot' + (m >= db.goalMin ? ' full' : m > 0 ? ' some' : '') + '" title="' + dayKey(d) + ': ' + m + ' min">' + 'DSTQQSS'[d.getDay()] + '</span>';
    }
    card.querySelector('#lpWeek').innerHTML = dots;
    card.querySelector('#lpGoalChip').textContent = today + '/' + db.goalMin + ' min hoje';
    card.querySelector('#lpGoalBar').style.width = Math.min(100, Math.round(today / db.goalMin * 100)) + '%';
    card.querySelector('#lpGoalText').textContent = week + ' min nos últimos 7 dias · ' + daysRead + '/7 dias com leitura. Meta diária: ' + db.goalMin + ' min (estudo/leitura).';
    card.querySelector('#lpInsightCount').textContent = String(db.insights.length);
    card.querySelector('#lpInsights').innerHTML = db.insights.length ? db.insights.slice(0, 8).map(function (i) {
      return '<article class="lp-insight"><p>' + esc(i.text) + '</p><p class="muted small-note">' + esc(i.title) + ' · ' + esc(i.date) +
        ' <button type="button" class="chip-btn" data-del="' + esc(i.id) + '">apagar</button></p></article>';
    }).join('') : '<p class="empty-state">Nenhum insight ainda. Encerra uma sessão e nomeia o que ficou.</p>';
    var st = mainState(), done = Object.values((st.reading || {}).books || {}).filter(function (b) { return b.status === 'lido'; }).length;
    var badges = [
      ['Primeira sessão', db.sessions.length >= 1], ['3 dias na semana', daysRead >= 3],
      ['100 min na semana', week >= 100], ['5 insights', db.insights.length >= 5],
      ['Livro terminado', done >= 1], ['Meta do dia', today >= db.goalMin]
    ];
    card.querySelector('#lpBadges').innerHTML = badges.map(function (b) {
      return '<span class="chip-btn lp-badge' + (b[1] ? ' won' : '') + '">' + (b[1] ? '✓ ' : '') + esc(b[0]) + '</span>';
    }).join('');
  }
  render();
  /* Estante rerenderiza ao buscar/filtrar: mantém o seletor de livro em dia */
  if (grid && window.MutationObserver) new MutationObserver(function () { render(); }).observe(grid, { childList: true });
})();

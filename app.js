(() => {
  'use strict';

  /* Life OS v10 — opção B + Estudos e Leitura: Hoje · Semana · Conteúdo · Estudos · Leitura · Ajustes.
     Dashboard fundido no Hoje. Fora: Spotify, Notas, Ideias como aba, calendário
     editável, busca+atalhos, ciclos/corações, XP/streak/badges.
     Chaves de localStorage da v8 preservadas; estado v8 migra sem perder dado. */
  const STORAGE_KEY = 'meu-cantinho-bernardo-v1';
  const SETTINGS_KEY = 'meu-cantinho-bernardo-settings-v1';
  const SYNC_META_KEY = 'lifeos-sync-meta-v1';
  const BACKUP_KEY = 'meu-cantinho-bernardo-backup-before-import';
  const THEMES = ['inicial','finexy','noite-laranja','dropify','wise','skillset','webdesign','anjey','pulsetrack','fusion','saude-azul']; /* v13: todos os temas do nutriOS de volta */
  const WATER_GOAL = 8;
  const COLIRIO_TIMES = ['11h', '14h', '17h', '20h', '23h'];
  const CARE_BASICS = [
    { id: 'comer', label: 'Comer bem' },
    { id: 'dormir', label: 'Dormir bem' },
    { id: 'mobilidade', label: 'Mobilidade' }
  ];
  const TRAIN_TYPES = ['Peito', 'Costas', 'Perna', 'Braço', 'Cardio', 'Mobilidade', 'Outro'];
  const DAY_NAMES = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
  const DAY_SHORT = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  const QUOTES = [
    'Um passo de cada vez já é progresso.',
    'Você não precisa dar conta de tudo hoje.',
    'Cuidar de você também é produtividade.',
    'O básico bem feito já é muita coisa.',
    'Seja gentil com você no caminho.',
    'Pequenas rotinas constroem dias leves.',
    'Descansar também faz parte do plano.'
  ];
  /* Áreas da revisão semanal. "Mente" da v8 vira "Conteúdo" (faltava);
     as partes antigas de Mente ficam preservadas em legacyParts. */
  const DEFAULT_AREAS = [
    { id: 'estudos', name: 'Estudos', parts: [
      { id: 'est-revisar', text: 'Revisar conteúdo', type: 'check' },
      { id: 'est-flashcards', text: 'Flashcards', type: 'check' },
      { id: 'est-ler', text: 'Ler material', type: 'check' }
    ]},
    { id: 'trabalho', name: 'Trabalho', parts: [
      { id: 'tra-demandas', text: 'Fechar demandas', type: 'check' },
      { id: 'tra-futsal', text: 'Preparar futsal', type: 'check' },
      { id: 'tra-registro', text: 'Registrar relatório', type: 'check' }
    ]},
    { id: 'corpo', name: 'Corpo', parts: [
      { id: 'cor-treino', text: 'Treinar 3x', type: 'training', target: 3 },
      { id: 'cor-alimentacao', text: 'Comer bem 5 dias', type: 'nutrition', target: 5 },
      { id: 'cor-sono', text: 'Dormir bem', type: 'check' }
    ]},
    { id: 'financas', name: 'Finanças', parts: [
      { id: 'fin-gastos', text: 'Registrar gastos', type: 'check' },
      { id: 'fin-orcamento', text: 'Revisar orçamento', type: 'check' },
      { id: 'fin-impulso', text: 'Sem gasto por impulso', type: 'check' }
    ]},
    { id: 'familia', name: 'Família', parts: [
      { id: 'fam-mavie', text: 'Tempo com Mavie', type: 'check' },
      { id: 'fam-conversa', text: 'Conversa com família', type: 'check' },
      { id: 'fam-casa', text: 'Ajudar em casa', type: 'check' }
    ]},
    { id: 'conteudo', name: 'Conteúdo', parts: [
      { id: 'con-carrossel', text: 'Carrossel 1/dia 19h30', type: 'check' },
      { id: 'con-video', text: 'Vídeo editado', type: 'check' },
      { id: 'con-comentarios', text: 'Responder comentários', type: 'check' }
    ]}
  ];
  const CLOSING_FIELDS = [
    { id: 'treino', label: 'Treino', options: [['sim', 'Treinei'], ['descanso', 'Descanso'], ['nao', 'Não']] },
    { id: 'estudo', label: 'Estudo', options: [['sim', 'Estudei'], ['nao', 'Não']] },
    { id: 'conteudo', label: 'Conteúdo', options: [['sim', 'Postei/gravei'], ['nao', 'Não']] },
    { id: 'gasto', label: 'Gasto', options: [['registrado', 'Registrei'], ['sem-gasto', 'Sem gasto'], ['nao', 'Não registrei']] },
    { id: 'energiaSono', label: 'Energia/sono', options: [['boa', 'Boa'], ['media', 'Média'], ['ruim', 'Ruim']] }
  ];


  /* ---------- catálogo de leitura (Kindle do Bernardo, conferido na memória) ----------
     shelf: kindle = ele já tem / está lendo · conferir = enviado sem confirmação
     de chegada · fila = repertório ainda não comprado/enviado. Status/progresso
     editáveis vivem em state.reading.books[id]; o catálogo não guarda dado dele. */
  const BOOK_CATALOG = [
    { id:'guerra-da-arte', title:'A Guerra da Arte', author:'Steven Pressfield', shelf:'kindle', status:'lendo', tag:'Resistência × Comparecer', cover:'https://books.google.com/books/content?id=SAMBEQAAQBAJ&printsec=frontcover&img=1&zoom=1' },
    { id:'arte-da-guerra', title:'A Arte da Guerra', author:'Sun Tzu', shelf:'kindle', status:'lendo', tag:'Terreno e custo antes de lutar', cover:'https://covers.openlibrary.org/b/id/13200497-L.jpg' },
    { id:'responsabilidade-extrema', title:'Responsabilidade Extrema', author:'Jocko Willink e Leif Babin', shelf:'kindle', status:'quero', tag:'Assumir o resultado, sem culpado', cover:'' },
    { id:'cinco-aneis', title:'O Livro dos Cinco Anéis', author:'Miyamoto Musashi', shelf:'kindle', status:'quero', tag:'Ritmo e duas espadas', cover:'https://books.google.com/books/content?id=LpXcDwAAQBAJ&printsec=frontcover&img=1&zoom=1' },
    { id:'o-principe', title:'O Príncipe', author:'Maquiavel (comentado por Napoleão)', shelf:'kindle', status:'quero', tag:'Construir base própria', cover:'https://covers.openlibrary.org/b/id/14819860-L.jpg' },
    { id:'meditacoes', title:'Meditações', author:'Marco Aurélio', shelf:'kindle', status:'quero', tag:'Fato × interpretação', cover:'https://books.google.com/books/content?id=n2DBDwAAQBAJ&printsec=frontcover&img=1&zoom=1' },
    { id:'nada-pode-me-ferir', title:'Nada Pode Me Ferir', author:'David Goggins', shelf:'kindle', status:'quero', tag:'Contra a desculpa, nunca contra lesão/sono', cover:'https://covers.openlibrary.org/b/id/15120813-L.jpg' },
    { id:'habitos-atomicos', title:'Hábitos Atômicos', author:'James Clear', shelf:'kindle', status:'quero', tag:'Sistema e placar de processo', cover:'https://covers.openlibrary.org/b/id/15087154-L.jpg' },
    { id:'influencia', title:'Influência', author:'Robert Cialdini', shelf:'kindle', status:'quero', tag:'Persuasão só com indício verdadeiro', cover:'https://books.google.com/books/content?id=hjA4EAAAQBAJ&printsec=frontcover&img=1&zoom=1' },
    { id:'psicologia-financeira', title:'A Psicologia Financeira', author:'Morgan Housel', shelf:'kindle', status:'quero', tag:'Margem e “suficiente”', cover:'https://covers.openlibrary.org/b/id/15258725-L.jpg' },
    { id:'essencialismo', title:'Essencialismo', author:'Greg McKeown', shelf:'kindle', status:'quero', tag:'Toda entrada nomeia a saída', cover:'https://covers.openlibrary.org/b/id/10401970-L.jpg' },
    { id:'homem-mais-rico', title:'O Homem Mais Rico da Babilônia', author:'George S. Clason', shelf:'kindle', status:'quero', tag:'Pague-se primeiro', cover:'https://covers.openlibrary.org/b/id/12907574-L.jpg' },
    { id:'nunca-divida', title:'Nunca Divida a Diferença', author:'Chris Voss', shelf:'kindle', status:'quero', tag:'Ouvir e perguntar calibrado', cover:'' },
    { id:'manual-epicteto', title:'Manual de Epicteto', author:'Epicteto', shelf:'conferir', status:'quero', tag:'Dicotomia do controle', cover:'https://books.google.com/books/content?id=cowdEAAAQBAJ&printsec=frontcover&img=1&zoom=1' },
    { id:'aforismos-schopenhauer', title:'Aforismos para a Sabedoria de Vida', author:'Arthur Schopenhauer', shelf:'conferir', status:'quero', tag:'Tédio e dor; opinião alheia como prisão', cover:'https://covers.openlibrary.org/b/id/9444800-L.jpg' },
    { id:'pdf-desempregado', title:'PDF do Desempregado', author:'Documento enviado ao Kindle', shelf:'conferir', status:'quero', tag:'Referência da novelinha', cover:'' },
    { id:'comparacoes', title:'Comparações Consolidadas', author:'Documento do Bernardo · 21 comparações', shelf:'conferir', status:'quero', tag:'Enviado em PDF e EPUB', cover:'' },
    { id:'elite-da-tropa', title:'Elite da Tropa', author:'Luiz Eduardo Soares e outros', shelf:'fila', status:'quero', tag:'Falta o arquivo — último da lista guerreira', cover:'' },
    { id:'genealogia-da-moral', title:'Genealogia da Moral', author:'Friedrich Nietzsche', shelf:'fila', status:'quero', tag:'Ressentimento, amor fati na fonte', cover:'https://books.google.com/books/content?id=TVi29FH1Ou8C&printsec=frontcover&img=1&zoom=1' },
    { id:'cartas-a-lucilio', title:'Cartas a Lucílio', author:'Sêneca', shelf:'fila', status:'quero', tag:'Tempo como moeda', cover:'https://books.google.com/books/content?id=nolbEAAAQBAJ&printsec=frontcover&img=1&zoom=1' },
    { id:'em-busca-de-sentido', title:'Em Busca de Sentido', author:'Viktor Frankl', shelf:'fila', status:'quero', tag:'Sentido no sofrimento', cover:'https://books.google.com/books/content?id=JIQ3c2eR5PAC&printsec=frontcover&img=1&zoom=1' },
    { id:'por-que-dormimos', title:'Por que Dormimos', author:'Matthew Walker', shelf:'fila', status:'quero', tag:'Sono, performance e pauta direta', cover:'https://covers.openlibrary.org/b/id/12946356-L.jpg' },
    { id:'corpo-guarda-marcas', title:'O Corpo Guarda as Marcas', author:'Bessel van der Kolk', shelf:'fila', status:'quero', tag:'Trauma no corpo — leitura densa', cover:'' },
    { id:'sapiens', title:'Sapiens', author:'Yuval Noah Harari', shelf:'fila', status:'quero', tag:'Evolução, comida e mitos', cover:'https://covers.openlibrary.org/b/id/14648792-L.jpg' },
    { id:'heroi-de-mil-faces', title:'O Herói de Mil Faces', author:'Joseph Campbell', shelf:'fila', status:'quero', tag:'Jornada do herói e arquétipos', cover:'' },
    { id:'mostre-seu-trabalho', title:'Mostre o Seu Trabalho', author:'Austin Kleon', shelf:'fila', status:'quero', tag:'Documentar o processo', cover:'' },
    { id:'story-mckee', title:'Story', author:'Robert McKee', shelf:'fila', status:'quero', tag:'Estrutura de cena: desejo × obstáculo', cover:'' },
    { id:'como-fazer-amigos', title:'Como Fazer Amigos e Influenciar Pessoas', author:'Dale Carnegie', shelf:'fila', status:'quero', tag:'Escuta e interesse genuíno', cover:'https://covers.openlibrary.org/b/id/14830233-L.jpg' },
    { id:'antifragil', title:'Antifrágil', author:'Nassim Nicholas Taleb', shelf:'fila', status:'quero', tag:'Ganhar com o caos, pele em jogo', cover:'https://books.google.com/books/content?id=h1bgDwAAQBAJ&printsec=frontcover&img=1&zoom=1' },
    { id:'rapido-e-devagar', title:'Rápido e Devagar', author:'Daniel Kahneman', shelf:'fila', status:'quero', tag:'Sistema 1/2 e vieses', cover:'https://covers.openlibrary.org/b/id/15120821-L.jpg' },
    { id:'a-unica-coisa', title:'A Única Coisa', author:'Gary Keller', shelf:'fila', status:'quero', tag:'Foco em dominó', cover:'' },
    { id:'trabalho-focado', title:'Trabalho Focado', author:'Cal Newport', shelf:'fila', status:'quero', tag:'Profundidade contra distração', cover:'' }
  ];
  const BOOK_STATUS = { quero:'Quero ler', lendo:'Lendo', lido:'Lido' };
  const BOOK_SHELF = { kindle:'No Kindle', conferir:'Conferir chegada', fila:'Fila de repertório', meu:'Minha estante' };
  const STUDY_SEED_TASKS = [
    'Escolher as matérias da UNEX — 05/01 às 10h',
    'Confirmar o resultado de Morfofisiologia',
    'Atualidades em Foco (veteranos) — começa 18/01'
  ];

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function keyOf(d) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
  function todayKey() { return keyOf(new Date()); }
  function isDateKey(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s); }
  function weekStartOf(dateKey) {
    const [y, m, d] = (isDateKey(dateKey) ? dateKey : todayKey()).split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const diff = (dt.getDay() === 0 ? -6 : 1) - dt.getDay();
    dt.setDate(dt.getDate() + diff);
    return keyOf(dt);
  }
  function weekStartKey() { return weekStartOf(todayKey()); }
  function dateForWeekIndex(idx) {
    const [y, m, d] = weekStartKey().split('-').map(Number);
    return new Date(y, m - 1, d + idx);
  }
  function todayWeekIndex() { const g = new Date().getDay(); return g === 0 ? 6 : g - 1; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function asArray(v) { return Array.isArray(v) ? v : []; }
  function asText(v, max) { return typeof v === 'string' ? v.slice(0, max || 500) : ''; }
  function hashString(str) { let h = 0; for (const ch of String(str)) h = ((h << 5) - h + ch.charCodeAt(0)) | 0; return String(h); }
  function fmtDate(key) {
    if (!isDateKey(key)) return key || '';
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace(/\./g, '');
  }
  function fmtBRL(v) { return Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }

  /* ---------- estado: normalização defensiva (nuvem/import incompleto não derruba) ---------- */
  function normItems(raw, max) {
    return asArray(raw).filter(isObj).map(i => ({
      id: asText(i.id, 40) || uid(),
      text: asText(i.text, max || 200),
      done: !!i.done
    })).filter(i => i.text);
  }
  function normAreas(raw) {
    const list = asArray(raw);
    return DEFAULT_AREAS.map(def => {
      let old = list.find(a => isObj(a) && a.id === def.id);
      let legacyParts;
      if (!old && def.id === 'conteudo') {
        const mente = list.find(a => isObj(a) && a.id === 'mente');
        if (mente) { old = { parts: def.parts }; legacyParts = asArray(mente.parts); }
      }
      const oldParts = old && asArray(old.parts).length ? asArray(old.parts) : null;
      const parts = def.parts.map(dp => {
        const op = oldParts ? oldParts.find(p => isObj(p) && p.id === dp.id) : null;
        const out = { id: dp.id, text: (op && asText(op.text, 80)) || dp.text, type: dp.type };
        if (dp.type === 'check') out.done = !!(op && op.done);
        if (dp.target) out.target = Math.max(1, Number(op && op.target) || dp.target);
        return out;
      });
      /* partes personalizadas da v8 fora do padrão: preservadas, exibidas também */
      if (oldParts) oldParts.forEach(p => {
        if (isObj(p) && p.id && !parts.some(x => x.id === p.id) && asText(p.text, 80)) {
          parts.push({ id: asText(p.id, 40), text: asText(p.text, 80), type: 'check', done: !!p.done });
        }
      });
      const area = { id: def.id, name: def.name, parts };
      if (legacyParts && legacyParts.length) area.legacyParts = legacyParts;
      if (old && Array.isArray(old.legacyParts)) area.legacyParts = old.legacyParts;
      return area;
    });
  }
  function freshState() {
    return {
      version: 11,
      today: { date: todayKey(), items: [] },
      water: { date: todayKey(), cups: 0 },
      week: { start: weekStartKey(), selected: todayWeekIndex(), days: Array.from({ length: 7 }, () => []) },
      care: { date: todayKey(), colirio: {}, basics: {}, legacyItems: [] },
      training: { sessions: [] },
      life: { week: weekStartKey(), areas: normAreas(null) },
      nutrition: { byDate: {} },
      energy: { date: todayKey(), level: '' },
      rotation: { date: null, currentPath: '', log: [], read: [] },
      captures: [], decisions: [],
      study: { goalMin: 0, sessions: [], tasks: STUDY_SEED_TASKS.map(t => ({ id: uid(), text: t, done: false })) },
      reading: { books: {}, custom: [], sessions: [] },
      history: { days: {}, weeks: {} },
      counters: { novelinha: { week: weekStartKey(), count: 0 }, carrossel: { date: todayKey(), count: 0 } },
      content: { followers: null, followersGoal: 10000, followersLog: [], followersUpdatedAt: null, followersSource: '', couponBalance: null, couponGoal: 100, couponLog: [], couponUpdatedAt: null, couponSource: '', postTitle: '', postStatus: '', queue: [], queueSeeded: false },
      notes: '', suggestions: [], calendar: { byDate: {} },
      ui: { lastVisit: todayKey() },
      updatedAt: null
    };
  }

  /* Fila de conteúdo: carrosséis da lista (pedido 02/01/2027). Semeia uma
     vez em estado antigo; depois quem manda é a fila salva + inbox do Jarvis. */
  const CONTENT_QUEUE_SEED = [
    { id: 'carrossel-2027-01-01-dois-dias', title: '2 dias bem feitos vencem 6 dias largados', kind: 'Carrossel', date: '2027-01-01', time: '19:30', status: 'publicado', detail: 'Story de apoio publicado 19h45', url: 'https://www.instagram.com/p/Dhne0Uhj03V/' },
    { id: 'carrossel-2027-01-02-creatina', title: 'Creatina não seca', kind: 'Carrossel', date: '2027-01-02', time: '19:30', status: 'agendado', detail: 'Story de apoio 19h32', url: '' },
    { id: 'carrossel-2027-01-03-whey', title: 'WHEY ou PLANTA? A USP testou', kind: 'Carrossel', date: '2027-01-03', time: '19:30', status: 'agendado', detail: 'Story de apoio 19h32', url: '' }
  ];
  function normQueueItem(x) {
    if (!isObj(x)) return null;
    const title = asText(x.title || x.text, 160).trim(); if (!title) return null;
    return { id: asText(x.id, 60) || uid(), title, kind: asText(x.kind, 30) || 'Conteúdo',
      date: isDateKey(x.date) ? x.date : '', time: /^\d{2}:\d{2}$/.test(x.time || '') ? x.time : '',
      status: ['ideia','aguardando','aprovado','agendado','publicado'].includes(x.status) ? x.status : 'ideia',
      detail: asText(x.detail, 200), url: /^https:\/\//.test(x.url || '') ? asText(x.url, 300) : '' };
  }
  /* Normaliza qualquer estado (v8, nuvem parcial, import) para o formato v9.
     Nunca lança: campo errado vira padrão, dado válido é preservado. */
  function normalizeState(raw) {
    const s = isObj(raw) ? raw : {};
    const out = freshState();
    out.version = 11;
    out.updatedAt = typeof s.updatedAt === 'string' ? s.updatedAt : null;
    if (isObj(s.today)) out.today = { date: isDateKey(s.today.date) ? s.today.date : todayKey(), items: normItems(s.today.items, 200) };
    if (isObj(s.water)) out.water = { date: isDateKey(s.water.date) ? s.water.date : todayKey(), cups: Math.max(0, Math.min(WATER_GOAL, Math.floor(Number(s.water.cups) || 0))) };
    if (isObj(s.week)) {
      const days = asArray(s.week.days);
      out.week = {
        start: isDateKey(s.week.start) ? s.week.start : weekStartKey(),
        selected: Math.min(6, Math.max(0, Number(s.week.selected) || 0)),
        days: Array.from({ length: 7 }, (_, i) => normItems(days[i], 200))
      };
    }
    /* Cuidados v8 (lista livre) -> enxuto v9; o que não mapear fica em legacyItems. */
    if (isObj(s.care)) {
      const care = { date: isDateKey(s.care.date) ? s.care.date : todayKey(), colirio: {}, basics: {}, legacyItems: [] };
      if (isObj(s.care.colirio)) COLIRIO_TIMES.forEach(t => { care.colirio[t] = !!s.care.colirio[t]; });
      if (isObj(s.care.basics)) CARE_BASICS.forEach(b => { care.basics[b.id] = !!s.care.basics[b.id]; });
      if (Array.isArray(s.care.legacyItems)) care.legacyItems = s.care.legacyItems;
      asArray(s.care.items).filter(isObj).forEach(item => {
        const text = asText(item.text, 120); if (!text) return;
        const low = text.toLowerCase();
        if (low.includes('comer') || low.includes('alimenta')) care.basics.comer = care.basics.comer || !!item.done;
        else if (low.includes('dormir') || low.includes('sono')) care.basics.dormir = care.basics.dormir || !!item.done;
        else if (low.includes('mobilidade') || low.includes('alongar') || low.includes('mexer')) care.basics.mobilidade = care.basics.mobilidade || !!item.done;
        else if (low.includes('água') || low.includes('agua')) { /* água tem card próprio; não duplica */ }
        else if (!care.legacyItems.some(x => isObj(x) && x.text === text)) care.legacyItems.push({ id: asText(item.id, 40) || uid(), text, done: !!item.done });
      });
      out.care = care;
    }
    if (isObj(s.training)) {
      out.training = { sessions: asArray(s.training.sessions).filter(isObj).map(x => ({ ...x, id: asText(x.id, 40) || uid(), date: isDateKey(x.date) ? x.date : todayKey(), type: asText(x.type, 40) || 'Outro' })) };
      if (Array.isArray(s.training.badges)) out.training.badges = s.training.badges; /* legado preservado, sem UI */
    }
    if (isObj(s.life)) out.life = { week: isDateKey(s.life.week) ? s.life.week : weekStartKey(), areas: normAreas(s.life.areas) };
    if (isObj(s.nutrition) && isObj(s.nutrition.byDate)) out.nutrition = { byDate: s.nutrition.byDate };
    if (isObj(s.energy)) out.energy = { date: isDateKey(s.energy.date) ? s.energy.date : todayKey(), level: ['baixa', 'media', 'alta'].includes(s.energy.level) ? s.energy.level : '' };
    if (isObj(s.rotation)) out.rotation = {
      date: isDateKey(s.rotation.date) ? s.rotation.date : null,
      currentPath: asText(s.rotation.currentPath, 300),
      log: asArray(s.rotation.log).filter(isObj),
      read: asArray(s.rotation.read).filter(x => typeof x === 'string')
    };
    out.captures = asArray(s.captures).filter(isObj).map(c => ({
      id: asText(c.id, 40) || uid(), text: asText(c.text, 2000),
      route: ['prioridade', 'conteudo', 'gasto', 'obsidian', 'arquivo'].includes(c.route) ? c.route : 'obsidian',
      status: asText(c.status, 30) || 'pendente', date: isDateKey(c.date) ? c.date : todayKey(),
      source: asText(c.source, 30) || 'app', hash: asText(c.hash, 30) || undefined, result: asText(c.result, 200) || undefined, processedAt: asText(c.processedAt, 40) || undefined
    })).filter(c => c.text);
    out.decisions = asArray(s.decisions).filter(isObj).map(d => ({
      id: asText(d.id, 40) || uid(), title: asText(d.title, 200), detail: asText(d.detail, 1000),
      status: ['aguardando', 'aprovado', 'ajustar', 'agendado', 'publicado'].includes(d.status) ? d.status : 'aguardando',
      source: asText(d.source, 30) || 'jarvis', createdAt: asText(d.createdAt, 40) || null, decidedAt: asText(d.decidedAt, 40) || null
    })).filter(d => d.title);
    if (isObj(s.history)) out.history = {
      days: isObj(s.history.days) ? s.history.days : {},
      weeks: isObj(s.history.weeks) ? s.history.weeks : {}
    };
    if (isObj(s.counters)) {
      if (isObj(s.counters.novelinha)) out.counters.novelinha = { week: isDateKey(s.counters.novelinha.week) ? s.counters.novelinha.week : weekStartKey(), count: Math.max(0, Math.floor(Number(s.counters.novelinha.count) || 0)) };
      if (isObj(s.counters.carrossel)) out.counters.carrossel = { date: isDateKey(s.counters.carrossel.date) ? s.counters.carrossel.date : todayKey(), count: Math.max(0, Math.floor(Number(s.counters.carrossel.count) || 0)) };
    }
    if (isObj(s.content)) {
      const c = s.content;
      out.content = {
        followers: Number.isFinite(Number(c.followers)) && c.followers !== null && c.followers !== '' ? Math.max(0, Math.floor(Number(c.followers))) : null,
        followersGoal: Math.max(1, Math.floor(Number(c.followersGoal) || 10000)),
        followersLog: asArray(c.followersLog).filter(isObj),
        followersUpdatedAt: typeof c.followersUpdatedAt === 'string' ? c.followersUpdatedAt : null,
        followersSource: asText(c.followersSource, 80),
        couponBalance: Number.isFinite(Number(c.couponBalance)) && c.couponBalance !== null && c.couponBalance !== '' ? Math.max(0, Number(c.couponBalance)) : null,
        couponGoal: Math.max(1, Number(c.couponGoal) || 100),
        couponLog: asArray(c.couponLog).filter(isObj),
        couponUpdatedAt: typeof c.couponUpdatedAt === 'string' ? c.couponUpdatedAt : null,
        couponSource: asText(c.couponSource, 80),
        postTitle: asText(c.postTitle, 120),
        postStatus: ['aguardando', 'aprovado', 'agendado', 'publicado'].includes(c.postStatus) ? c.postStatus : '',
        queue: Array.isArray(c.queue) ? c.queue.map(normQueueItem).filter(Boolean) : CONTENT_QUEUE_SEED.map(normQueueItem),
        queueSeeded: true
      };
    }

    /* Estudos + Leitura (v10): ausente vira padrão com sementes; vazio de
       propósito (ele apagou tudo) continua vazio — nada ressuscita. */
    if (isObj(s.study)) {
      out.study = {
        goalMin: Math.max(0, Math.floor(Number(s.study.goalMin) || 0)),
        sessions: asArray(s.study.sessions).filter(isObj).map(x => ({
          id: asText(x.id, 40) || uid(), date: isDateKey(x.date) ? x.date : todayKey(),
          minutes: Math.max(1, Math.min(600, Math.floor(Number(x.minutes) || 0))),
          subject: asText(x.subject, 80)
        })).filter(x => x.minutes > 0),
        tasks: Array.isArray(s.study.tasks) ? normItems(s.study.tasks, 140) : out.study.tasks
      };
    }
    if (isObj(s.reading)) {
      const books = {};
      if (isObj(s.reading.books)) Object.keys(s.reading.books).forEach(id => {
        const b = s.reading.books[id]; if (!isObj(b)) return;
        books[asText(id, 60)] = {
          status: ['quero', 'lendo', 'lido'].includes(b.status) ? b.status : 'quero',
          progress: Math.max(0, Math.min(100, Math.floor(Number(b.progress) || 0))),
          note: asText(b.note, 1000),
          minutes: Math.max(0, Math.floor(Number(b.minutes) || 0)),
          lastRead: isDateKey(b.lastRead) ? b.lastRead : null
        };
      });
      out.reading = {
        books,
        custom: asArray(s.reading.custom).filter(isObj).map(b => ({
          id: asText(b.id, 60) || ('meu-' + uid()), title: asText(b.title, 120),
          author: asText(b.author, 80), shelf: 'meu', status: 'quero', tag: '', cover: ''
        })).filter(b => b.title),
        sessions: asArray(s.reading.sessions).filter(isObj).map(x => ({
          id: asText(x.id, 40) || uid(), date: isDateKey(x.date) ? x.date : todayKey(),
          bookId: asText(x.bookId, 60), minutes: Math.max(1, Math.min(600, Math.floor(Number(x.minutes) || 0)))
        })).filter(x => x.minutes > 0)
      };
    }
    /* Notas e Ideias da v8 viram captura arquivada/roteada — nada se perde. */
    const notesText = asText(s.notes, 20000).trim();
    if (notesText) {
      const hash = 'notes-' + hashString(notesText);
      if (!out.captures.some(c => c.hash === hash)) {
        out.captures.unshift({ id: uid(), text: notesText, route: 'arquivo', status: 'arquivado', date: todayKey(), source: 'notas-v8', hash });
      }
    }
    asArray(s.suggestions).filter(isObj).forEach(sug => {
      const text = asText(sug.text, 500).trim(); if (!text) return;
      const hash = 'idea-' + hashString(text + '|' + asText(sug.date, 20));
      if (!out.captures.some(c => c.hash === hash)) {
        out.captures.push({ id: asText(sug.id, 40) || uid(), text, route: 'conteudo', status: 'pendente', date: isDateKey(sug.date) ? sug.date : todayKey(), source: 'ideias-v8', hash });
      }
    });
    out.notes = ''; out.suggestions = [];
    if (isObj(s.calendar) && isObj(s.calendar.byDate)) out.calendar = { byDate: s.calendar.byDate }; /* legado arquivado, sem UI */
    if (isObj(s.ui)) out.ui = { lastVisit: isDateKey(s.ui.lastVisit) ? s.ui.lastVisit : todayKey() };
    return out;
  }

  /* Viradas arquivam snapshot ANTES de zerar (semana/áreas/dia não se apagam). */
  function archiveDay(state, date) {
    if (!isDateKey(date) || date === todayKey()) return;
    const prev = isObj(state.history.days[date]) ? state.history.days[date] : {};
    state.history.days[date] = {
      ...prev,
      priorities: state.today.date === date ? { done: state.today.items.filter(i => i.done).length, total: state.today.items.length, items: state.today.items } : (prev.priorities || null),
      water: state.water.date === date ? state.water.cups : (prev.water ?? null),
      colirio: state.care.date === date ? { ...state.care.colirio } : (prev.colirio || null),
      basics: state.care.date === date ? { ...state.care.basics } : (prev.basics || null),
      training: state.training.sessions.filter(x => x.date === date).map(x => x.type),
      archivedAt: new Date().toISOString()
    };
  }
  function archiveWeek(state, start) {
    if (!isDateKey(start) || start === weekStartKey()) return;
    const prev = isObj(state.history.weeks[start]) ? state.history.weeks[start] : {};
    state.history.weeks[start] = {
      ...prev,
      days: state.week.start === start ? state.week.days : (prev.days || null),
      areas: state.life.week === start ? state.life.areas.map(a => ({ id: a.id, name: a.name, score: areaScore(state, a), parts: a.parts })) : (prev.areas || null),
      novelinha: state.counters.novelinha.week === start ? state.counters.novelinha.count : (prev.novelinha ?? null),
      archivedAt: new Date().toISOString()
    };
  }
  function rollover(state) {
    const today = todayKey(), ws = weekStartKey();
    if (state.today.date !== today) { archiveDay(state, state.today.date); state.today = { date: today, items: state.today.items.map(i => ({ ...i, done: false })) }; }
    if (state.water.date !== today) { archiveDay(state, state.water.date); state.water = { date: today, cups: 0 }; }
    if (state.care.date !== today) { archiveDay(state, state.care.date); state.care = { ...state.care, date: today, colirio: {}, basics: {} }; }
    if (state.energy.date !== today) state.energy = { date: today, level: '' };
    if (state.counters.carrossel.date !== today) state.counters.carrossel = { date: today, count: 0 };
    if (state.week.start !== ws) { archiveWeek(state, state.week.start); state.week = { start: ws, selected: todayWeekIndex(), days: Array.from({ length: 7 }, () => []) }; }
    if (state.life.week !== ws) {
      archiveWeek(state, state.life.week);
      state.life.week = ws;
      state.life.areas.forEach(a => a.parts.forEach(p => { if (p.type === 'check') p.done = false; }));
    }
    if (state.counters.novelinha.week !== ws) { archiveWeek(state, state.counters.novelinha.week); state.counters.novelinha = { week: ws, count: 0 }; }
    return state;
  }
  function prepareState(raw) {
    try { return rollover(normalizeState(raw)); }
    catch (e) { return rollover(freshState()); }
  }

  /* ---------- persistência: abrir/migrar/render NÃO grava updatedAt ----------
     Bug v8: migrate() chamava save() antes do pull, então abrir o app num
     aparelho velho o fazia parecer "mais novo" e sobrescrever o outro.
     Agora: persistLocal() grava sem tocar updatedAt e sem agendar sync;
     save() é só edição de verdade do usuário. */
  let localEditSeq = 0;
  function persistLocal() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }
  function save() {
    localEditSeq++;
    state.updatedAt = new Date().toISOString();
    persistLocal();
    if (window.__lifeScheduleSync) window.__lifeScheduleSync();
  }
  function loadRawState() {
    try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) : null; }
    catch (e) { return null; }
  }
  let state = prepareState(loadRawState());
  persistLocal(); /* grava a migração localmente, sem fingir edição nova */

  /* ---------- ajustes: 3 temas, migração sem quebrar o resto ---------- */
  const DEFAULT_SETTINGS = {
    v: 5, name: '', theme: 'inicial', font: 'normal', reading: false,
    reduceMotion: null, contrast: false, glass: true
  };
  function normalizeSettings(raw) {
    const parsed = isObj(raw) ? raw : {};
    const merged = { ...DEFAULT_SETTINGS, ...parsed }; /* chaves legadas (tabs, spotifyUrl) preservadas */
    if (!THEMES.includes(merged.theme)) merged.theme = 'inicial'; /* tema antigo -> Inicial */
    if (!['normal', 'grande', 'maior'].includes(merged.font)) merged.font = 'normal';
    if (typeof merged.glass !== 'boolean') merged.glass = true;
    merged.reading = !!merged.reading;
    merged.contrast = !!merged.contrast;
    if (merged.reduceMotion !== null && typeof merged.reduceMotion !== 'boolean') merged.reduceMotion = null;
    merged.name = asText(merged.name, 24);
    merged.v = 5;
    return merged;
  }
  function loadSettings() {
    try { return normalizeSettings(JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null')); }
    catch (e) { return normalizeSettings(null); }
  }
  let settings = loadSettings();
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) { /* ignore */ }
  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) { /* ignore */ }
    localEditSeq++;
    if (window.__lifeScheduleSync) window.__lifeScheduleSync();
  }
  function systemPrefersReducedMotion() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  }
  function applySettings() {
    const body = document.body;
    body.dataset.theme = THEMES.includes(settings.theme) ? settings.theme : 'inicial';
    if (settings.font !== 'normal') body.dataset.font = settings.font; else delete body.dataset.font;
    if (settings.reading) body.dataset.reading = 'comfort'; else delete body.dataset.reading;
    const reduce = settings.reduceMotion === null ? systemPrefersReducedMotion() : !!settings.reduceMotion;
    if (reduce) body.dataset.motion = 'reduced'; else delete body.dataset.motion;
    if (settings.contrast) body.dataset.contrast = 'high'; else delete body.dataset.contrast;
    body.dataset.glass = settings.glass === false ? 'off' : 'on';
    const name = (settings.name || '').trim() || 'Bernardo';
    const sideName = document.getElementById('sideName'); if (sideName) sideName.textContent = name;
    const footer = document.getElementById('footerText'); if (footer) footer.textContent = `lifeOS · ${name}`;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && window.getComputedStyle) {
      const bg = getComputedStyle(body).getPropertyValue('--cream').trim();
      if (bg) meta.setAttribute('content', bg);
    }
  }
  function syncSettingsUI() {
    const nameInput = document.getElementById('setName'); if (nameInput) nameInput.value = settings.name || '';
    document.querySelectorAll('#themeChoices .choice-btn').forEach(b => { const on=b.dataset.theme===settings.theme; b.classList.toggle('active',on); b.setAttribute('aria-pressed',on?'true':'false'); });
    document.querySelectorAll('#fontChoices .choice-btn').forEach(b => { const on=b.dataset.font===settings.font; b.classList.toggle('active',on); b.setAttribute('aria-pressed',on?'true':'false'); });
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.checked = !!v; };
    set('setDyslexia', settings.reading);
    set('setMotion', settings.reduceMotion === null ? systemPrefersReducedMotion() : settings.reduceMotion);
    set('setContrast', settings.contrast);
    set('setGlass', settings.glass !== false);
  }

  /* ---------- navegação: 4 abas ---------- */
  const tabs = Array.from(document.querySelectorAll('.tab'));
  const panels = Array.from(document.querySelectorAll('.panel'));
  const navPill = document.getElementById('navPill');
  const SECTION_NAMES = { hoje: 'Hoje', semana: 'Semana', conteudo: 'Conteúdo', estudos: 'Estudos', leitura: 'Leitura', ajustes: 'Ajustes' };
  function movePill(animate) {
    if (!navPill) return;
    const active = document.querySelector('.side-nav .tab.active');
    if (!active) { navPill.style.opacity = '0'; return; }
    if (animate === false) navPill.style.transition = 'none';
    navPill.style.height = active.offsetHeight + 'px';
    navPill.style.transform = 'translateY(' + active.offsetTop + 'px)';
    navPill.style.opacity = '1';
    if (animate === false) requestAnimationFrame(() => { navPill.style.transition = ''; });
  }
  function closeDrawer(returnFocus) {
    const wasOpen = document.body.classList.contains('drawer-open');
    document.body.classList.remove('drawer-open');
    if (returnFocus && wasOpen) { const mb = document.getElementById('menuBtn'); if (mb) mb.focus(); }
    const btn = document.getElementById('menuBtn');
    if (btn) { btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Abrir menu'); }
  }
  function selectTab(target, opts) {
    tabs.forEach(t => {
      const on = t.dataset.tab === target;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach(p => { const on = p.id === 'panel-' + target; p.classList.toggle('active', on); p.hidden = !on; });
    const ms = document.getElementById('mobileSection');
    if (ms) ms.textContent = SECTION_NAMES[target] || 'lifeOS';
    activePanel=target; if(typeof PANEL_RENDER!=='undefined'&&PANEL_RENDER[target]) PANEL_RENDER[target]();
    movePill(true);
    try { sessionStorage.setItem('lifeos-tab', target); } catch (e) {}
    if (!(opts && opts.keepDrawer)) closeDrawer(!!(opts && opts.returnFocus));
    window.scrollTo({ top: 0 });
  }
  const menuBtn = document.getElementById('menuBtn');
  if (menuBtn) menuBtn.addEventListener('click', () => {
    const open = document.body.classList.toggle('drawer-open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    if (open) requestAnimationFrame(() => movePill(false));
  });
  const drawerOverlay = document.getElementById('drawerOverlay');
  if (drawerOverlay) drawerOverlay.addEventListener('click', () => closeDrawer(true));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(true); });
  const mobileSettingsBtn = document.getElementById('mobileSettingsBtn');
  if (mobileSettingsBtn) mobileSettingsBtn.addEventListener('click', () => selectTab('ajustes'));
  let resizeRaf=0; window.addEventListener('resize', () => { if(resizeRaf) return; resizeRaf=requestAnimationFrame(()=>{resizeRaf=0; movePill(false);}); });
  requestAnimationFrame(() => movePill(false));
  tabs.forEach((tab, idx) => {
    tab.tabIndex = tab.classList.contains('active') ? 0 : -1;
    tab.addEventListener('click', () => selectTab(tab.dataset.tab, { returnFocus: window.innerWidth <= 600 }));
    tab.addEventListener('keydown', e => {
      const keys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'];
      if (!keys.includes(e.key)) return;
      e.preventDefault();
      let next = idx;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % tabs.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = tabs.length - 1;
      selectTab(tabs[next].dataset.tab, { keepDrawer: true }); tabs[next].focus();
    });
  });

  /* ---------- derivados ---------- */
  function trainWeekCount(st) {
    const start = weekStartKey(), today = todayKey();
    return (st || state).training.sessions.filter(s => s.date >= start && s.date <= today).length;
  }
  function nutritionWeekDays(st) {
    const start = weekStartKey(), today = todayKey();
    let count = 0;
    Object.keys((st || state).nutrition.byDate || {}).forEach(date => {
      if (date < start || date > today) return;
      const meals = (st || state).nutrition.byDate[date];
      if (Array.isArray(meals) && meals.filter(Boolean).length >= 2) count++;
    });
    /* "comer bem" de hoje também conta o dia */
    if ((st || state).care.basics && (st || state).care.basics.comer) count = Math.max(count, 1);
    return Math.min(count, 7);
  }
  function areaPartProgress(st, part) {
    if (part.type === 'training') return Math.min(trainWeekCount(st) / (Number(part.target) || 3), 1);
    if (part.type === 'nutrition') return Math.min(nutritionWeekDays(st) / (Number(part.target) || 5), 1);
    return part.done ? 1 : 0;
  }
  function areaScore(st, area) {
    if (!area || !area.parts.length) return 0;
    const sum = area.parts.reduce((t, p) => t + areaPartProgress(st, p), 0);
    return Math.round((sum / area.parts.length) * 100) / 10;
  }
  function greetingForHour(h) { return (h >= 5 && h < 12) ? 'Bom dia' : (h >= 12 && h < 18) ? 'Boa tarde' : 'Boa noite'; }

  /* ---------- Hoje ---------- */
  function renderGreeting() {
    const now = new Date();
    const name = (settings.name || '').trim() || 'Bernardo';
    document.getElementById('greetingLabel').textContent = `${greetingForHour(now.getHours())}, ${name}`;
    const fmt = now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    document.getElementById('greetingDate').textContent = fmt.charAt(0).toUpperCase() + fmt.slice(1);
    const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    document.getElementById('greetingQuote').textContent = '“' + QUOTES[dayOfYear % QUOTES.length] + '”';
  }
  const DECISION_STATUS = { aguardando: 'Aguardando você', aprovado: 'Aprovado por você', ajustar: 'Você pediu ajuste', agendado: 'Agendado', publicado: 'Publicado (conferido)' };
  function renderDecisions() {
    const pending = state.decisions.filter(d => d.status === 'aguardando');
    const recent = state.decisions.filter(d => d.status !== 'aguardando').slice(-3).reverse();
    document.getElementById('decisionCount').textContent = pending.length;
    const list = document.getElementById('decisionList');
    if (!pending.length && !recent.length) {
      list.innerHTML = '<p class="empty-state">Nenhuma decisão esperando. Quando o Jarvis preparar um carrossel ou post, ele aparece aqui para aprovar ou pedir ajuste.</p>';
      return;
    }
    list.innerHTML = pending.concat(recent).map(d => `
      <div class="decision-item" data-id="${esc(d.id)}">
        <p class="decision-status">${esc(DECISION_STATUS[d.status] || d.status)}</p>
        <h3>${esc(d.title)}</h3>
        ${d.detail ? `<p class="muted" style="margin:0 0 8px">${esc(d.detail)}</p>` : ''}
        ${d.status === 'aguardando' ? `<div class="chip-row">
          <button class="btn-primary" type="button" data-decision="aprovado">Aprovar</button>
          <button class="btn-ghost" type="button" data-decision="ajustar">Pedir ajuste</button>
        </div>` : ''}
      </div>`).join('');
  }
  document.getElementById('decisionList').addEventListener('click', e => {
    const btn = e.target.closest('button[data-decision]'); if (!btn) return;
    const box = btn.closest('[data-id]'); if (!box) return;
    const d = state.decisions.find(x => x.id === box.dataset.id); if (!d) return;
    d.status = btn.dataset.decision;
    d.decidedAt = new Date().toISOString();
    save(); renderDecisions();
  });

  /* Captura única roteada (substitui Notas + Ideias). */
  let captureRoute = 'auto';
  function routeCapture(text) {
    const low = text.toLowerCase();
    if (/(^|\s)(r\$|gasto|gastei|paguei|pix|compra|comprei)/.test(low)) return 'gasto';
    if (/(reel|carrossel|post|vídeo|video|novelinha|conteúdo|conteudo|ideia de)/.test(low)) return 'conteudo';
    if (/(hoje|agora|prioridade|urgente|lembrar de|não esquecer|nao esquecer)/.test(low)) return 'prioridade';
    return 'obsidian';
  }
  const ROUTE_LABEL = { prioridade: 'Prioridade de hoje', conteudo: 'Fila de conteúdo', gasto: 'Gasto (Jarvis registra)', obsidian: 'Obsidian (Jarvis tria)', arquivo: 'Arquivo' };
  function addCapture(text, route, source) {
    const entry = { id: uid(), text, route, status: 'pendente', date: todayKey(), source: source || 'app' };
    state.captures.unshift(entry);
    if (route === 'prioridade' && !state.today.items.some(i => i.text === text)) {
      state.today.items.push({ id: uid(), text: text.slice(0, 200), done: false });
    }
    return entry;
  }
  function captureItemHtml(c) {
    return `<li class="capture-item" data-id="${esc(c.id)}">
      <span class="todo-text">${esc(c.text.length > 220 ? c.text.slice(0, 220) + '…' : c.text)}<small>${esc(ROUTE_LABEL[c.route] || c.route)} · ${esc(fmtDate(c.date))} · ${esc(c.status)}${c.result ? ' · ' + esc(c.result) : ''}</small></span>
      <button class="del-btn" type="button" data-action="del-capture" aria-label="Remover captura">×</button>
    </li>`;
  }
  function renderCaptures() {
    const recent = state.captures.filter(c => c.status !== 'processado' && c.status !== 'arquivado').slice(0, 6);
    document.getElementById('captureList').innerHTML = recent.length
      ? recent.map(captureItemHtml).join('')
      : '<li class="empty-state">Nada pendente. Captura processada pelo Jarvis some daqui e fica no histórico.</li>';
    const ideas = state.captures.filter(c => c.route === 'conteudo' && c.status !== 'arquivado' && c.status !== 'processado');
    const queue = [...(state.content.queue || [])].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    document.getElementById('contentQueueCount').textContent = queue.length + ideas.length;
    const queueHtml = queue.map(q => `<li class="capture-item" data-queue-id="${esc(q.id)}">
      <span class="todo-text">${q.url ? `<a href="${esc(q.url)}" target="_blank" rel="noopener">${esc(q.title)}</a>` : esc(q.title)}<small>${esc(q.kind)}${q.date ? ' · ' + esc(fmtDate(q.date)) : ''}${q.time ? ' às ' + esc(q.time) : ''} · ${esc(DECISION_STATUS[q.status] || q.status)}${q.detail ? ' · ' + esc(q.detail) : ''}</small></span>
      <button class="del-btn" type="button" data-action="del-queue" aria-label="Remover da fila">×</button>
    </li>`).join('');
    document.getElementById('contentQueue').innerHTML = (queueHtml + ideas.map(captureItemHtml).join('')) ||
      '<li class="empty-state">Fila vazia. Joga uma ideia na caixa acima, de qualquer jeito.</li>';
  }
  document.getElementById('captureRoutes').addEventListener('click', e => {
    const btn = e.target.closest('button[data-route]'); if (!btn) return;
    captureRoute = btn.dataset.route;
    document.querySelectorAll('#captureRoutes .chip-btn').forEach(b => { b.classList.toggle('active', b === btn); b.setAttribute('aria-pressed', b===btn?'true':'false'); });
  });
  document.getElementById('captureForm').addEventListener('submit', e => {
    e.preventDefault();
    const input = document.getElementById('captureInput');
    const text = input.value.trim(); if (!text) return;
    const route = captureRoute === 'auto' ? routeCapture(text) : captureRoute;
    addCapture(text, route);
    save(); input.value = '';
    document.getElementById('captureMsg').textContent = `Guardado → ${ROUTE_LABEL[route]}. O Jarvis lê na sincronização.`;
    renderCaptures(); renderTodos();
  });
  const ideaForm = document.getElementById('ideaBoxForm');
  if (ideaForm) ideaForm.addEventListener('submit', e => {
    e.preventDefault();
    const input = document.getElementById('ideaBoxInput');
    const text = input.value.trim(); if (!text) return;
    addCapture(text, 'conteudo', 'caixa-ideias');
    save(); input.value = '';
    document.getElementById('ideaBoxMsg').textContent = 'Na caixa. O Jarvis lê automático e fecha a leitura no fim do dia.';
    renderCaptures();
  });
  document.addEventListener('click', e => {
    const qbtn = e.target.closest('button[data-action="del-queue"]');
    if (qbtn) {
      const li = qbtn.closest('[data-queue-id]'); if (!li) return;
      if (!confirm('Remover este item da fila de conteúdo?')) return;
      state.content.queue = (state.content.queue || []).filter(q => q.id !== li.dataset.queueId);
      save(); renderCaptures(); return;
    }
    const btn = e.target.closest('button[data-action="del-capture"]'); if (!btn) return;
    const li = btn.closest('[data-id]'); if (!li) return;
    if (!confirm('Remover esta captura?')) return;
    state.captures = state.captures.filter(c => c.id !== li.dataset.id);
    save(); renderCaptures();
  });

  function renderTodos() {
    const items = state.today.items;
    const done = items.filter(i => i.done).length;
    document.getElementById('todoCount').textContent = `${done}/${items.length}`;
    document.querySelectorAll('#energyRow .chip-btn').forEach(b => { const on=b.dataset.energy===state.energy.level; b.classList.toggle('active',on); b.setAttribute('aria-pressed',on?'true':'false'); });
    /* Concluída some da lista (fica no placar done/total e no histórico do dia). */
    const pending = items.filter(i => !i.done);
    document.getElementById('todoList').innerHTML = pending.length ? pending.map(i => `
      <li class="todo-item" data-id="${esc(i.id)}">
        <button class="check-btn" type="button" data-action="toggle" aria-label="Concluir: ${esc(i.text)}"></button>
        <span class="todo-text">${esc(i.text)}</span>
        <button class="del-btn" type="button" data-action="delete" aria-label="Remover prioridade">×</button>
      </li>`).join('')
      : (items.length
        ? '<li class="empty-state">Tudo concluído por hoje. 1% feito.</li>'
        : '<li class="empty-state">Sem prioridade ainda. Capture uma acima ou adicione aqui.</li>');
  }
  let undoToastTimer = null;
  function showUndoToast(item) {
    document.querySelector('.bz-undo-toast')?.remove();
    clearTimeout(undoToastTimer);
    const toast = document.createElement('div');
    toast.className = 'bz-undo-toast';
    toast.setAttribute('role', 'status');
    toast.innerHTML = '<span>Concluída ✓</span><button type="button">Desfazer</button>';
    toast.querySelector('button').addEventListener('click', () => {
      item.done = false; save(); renderTodos(); toast.remove();
    });
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    undoToastTimer = setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }
  document.getElementById('todoList').addEventListener('click', e => {
    const btn = e.target.closest('button[data-action]'); if (!btn) return;
    const li = btn.closest('[data-id]'); if (!li || li.classList.contains('bz-completing')) return;
    const item = state.today.items.find(i => i.id === li.dataset.id); if (!item) return;
    if (btn.dataset.action === 'delete') {
      state.today.items = state.today.items.filter(i => i.id !== item.id);
      save(); renderTodos();
      return;
    }
    if (btn.dataset.action !== 'toggle' || item.done) return;
    item.done = true; save();
    const items = state.today.items;
    document.getElementById('todoCount').textContent = `${items.filter(i => i.done).length}/${items.length}`;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.dataset.motion === 'reduced') {
      renderTodos(); showUndoToast(item); return;
    }
    /* Animaçãozinha: check estoura, texto risca, item desliza e colapsa até sumir. */
    li.style.height = `${li.offsetHeight}px`;
    li.classList.add('done', 'bz-completing');
    li.querySelector('.check-btn').textContent = '✓';
    li.querySelectorAll('button').forEach(b => { b.disabled = true; });
    setTimeout(() => li.classList.add('bz-gone'), 220);
    setTimeout(() => { renderTodos(); showUndoToast(item); }, 720);
  });
  document.getElementById('todoForm').addEventListener('submit', e => {
    e.preventDefault();
    const input = document.getElementById('todoInput');
    const text = input.value.trim(); if (!text) return;
    state.today.items.push({ id: uid(), text, done: false });
    save(); input.value = ''; renderTodos();
  });
  document.getElementById('energyRow').addEventListener('click', e => {
    const btn = e.target.closest('button[data-energy]'); if (!btn) return;
    state.energy = { date: todayKey(), level: btn.dataset.energy };
    save(); renderTodos();
  });

  /* Rotina real: só fatos conhecidos, sem inventar horário. */
  function renderRoutine() {
    const today = todayKey();
    const rows = [];
    rows.push({ time: '05h', what: 'Academia (trabalho)', note: today < '2027-01-04' ? 'Volta em 04/01/2027. Até lá, viagem/descanso sem cobrança.' : 'Rotina das 5h.' });
    const nextColirio = COLIRIO_TIMES.find(t => !state.care.colirio[t]);
    rows.push({ time: nextColirio || '✓', what: 'Colírio', note: nextColirio ? `Próximo às ${nextColirio} · horários 11h, 14h, 17h, 20h e 23h.` : 'Os 5 horários de hoje estão marcados.' });
    if (today <= '2027-01-12') {
      rows.push({ time: '19h30', what: 'Carrossel do dia', note: `Teste anti-saturação: máximo 1 por dia até 12/01/2027 · hoje ${state.counters.carrossel.count}/1.` });
    } else if (today === '2027-01-13') {
      rows.push({ time: '19h30', what: 'Decisão do ritmo de carrossel', note: 'Hoje decide: manter 1/dia ou voltar a 2/dia só com decisão explícita.' });
    } else {
      rows.push({ time: '19h30', what: 'Carrossel do dia', note: `Hoje ${state.counters.carrossel.count} publicado(s)/registrado(s) no contador.` });
    }
    const pending = state.decisions.filter(d => d.status === 'aguardando').length;
    if (pending) rows.push({ time: '—', what: `${pending} decisão(ões) esperando você`, note: 'Está no card do topo desta aba.' });
    rows.push({ time: '—', what: `Novelinha na semana: ${state.counters.novelinha.count}/2`, note: 'Limite duro de 2 por semana.' });
    document.getElementById('routineList').innerHTML = rows.map(r => `
      <li class="routine-item"><span class="routine-time">${esc(r.time)}</span>
      <span class="routine-what">${esc(r.what)}<small>${esc(r.note)}</small></span></li>`).join('');
  }

  function renderCare() {
    const colirioDone = COLIRIO_TIMES.filter(t => state.care.colirio[t]).length;
    const basicsDone = CARE_BASICS.filter(b => state.care.basics[b.id]).length;
    document.getElementById('careCount').textContent = `${colirioDone + basicsDone}/${COLIRIO_TIMES.length + CARE_BASICS.length}`;
    document.getElementById('colirioRow').innerHTML = COLIRIO_TIMES.map(t =>
      `<button class="chip-btn ${state.care.colirio[t] ? 'active' : ''}" type="button" data-colirio="${t}" aria-pressed="${!!state.care.colirio[t]}">${state.care.colirio[t] ? '✓ ' : ''}${t}</button>`).join('');
    document.getElementById('careRow').innerHTML = CARE_BASICS.map(b =>
      `<button class="chip-btn ${state.care.basics[b.id] ? 'active' : ''}" type="button" data-care="${b.id}" aria-pressed="${!!state.care.basics[b.id]}">${state.care.basics[b.id] ? '✓ ' : ''}${esc(b.label)}</button>`).join('');
  }
  document.getElementById('colirioRow').addEventListener('click', e => {
    const btn = e.target.closest('button[data-colirio]'); if (!btn) return;
    state.care.colirio[btn.dataset.colirio] = !state.care.colirio[btn.dataset.colirio];
    save(); renderCare(); renderRoutine();
  });
  document.getElementById('careRow').addEventListener('click', e => {
    const btn = e.target.closest('button[data-care]'); if (!btn) return;
    state.care.basics[btn.dataset.care] = !state.care.basics[btn.dataset.care];
    save(); renderCare(); renderAreas();
  });

  function renderWater() {
    const cups = Math.max(0, Math.min(WATER_GOAL, state.water.cups));
    document.getElementById('waterCount').textContent = `${cups}/${WATER_GOAL}`;
    document.getElementById('waterBar').style.width = (cups / WATER_GOAL * 100) + '%';
    document.getElementById('waterHint').textContent = cups >= WATER_GOAL ? 'Meta batida.' : `Falta${WATER_GOAL - cups === 1 ? '' : 'm'} ${WATER_GOAL - cups} copo${WATER_GOAL - cups === 1 ? '' : 's'}.`;
  }
  function bumpWater(delta) {
    state.water.cups = Math.max(0, Math.min(WATER_GOAL, state.water.cups + delta));
    save(); renderWater();
  }
  document.getElementById('waterPlus').addEventListener('click', () => bumpWater(1));
  document.getElementById('waterMinus').addEventListener('click', () => bumpWater(-1));

  function todayTraining() { return state.training.sessions.filter(s => s.date === todayKey()); }
  function renderTraining() {
    const todayTypes = todayTraining().map(s => s.type);
    document.getElementById('trainWeekCount').textContent = `${trainWeekCount()} na semana`;
    document.getElementById('trainRow').innerHTML = TRAIN_TYPES.map(t =>
      `<button class="chip-btn ${todayTypes.includes(t) ? 'active' : ''}" type="button" data-train="${esc(t)}" aria-pressed="${todayTypes.includes(t)}">${todayTypes.includes(t) ? '✓ ' : ''}${esc(t)}</button>`).join('');
    document.getElementById('trainMsg').textContent = todayTypes.length
      ? `Hoje: ${todayTypes.join(', ')}. Toque de novo para desmarcar.`
      : 'Ainda sem treino hoje — descanso também é plano.';
  }
  document.getElementById('trainRow').addEventListener('click', e => {
    const btn = e.target.closest('button[data-train]'); if (!btn) return;
    const type = btn.dataset.train, today = todayKey();
    const existing = state.training.sessions.find(s => s.date === today && s.type === type);
    if (existing) state.training.sessions = state.training.sessions.filter(s => s.id !== existing.id);
    else state.training.sessions.push({ id: uid(), date: today, type, created: Date.now() });
    const closing = ensureClosing(today);
    closing.treino = state.training.sessions.some(s => s.date === today) ? 'sim' : null;
    save(); renderTraining(); renderAreas(); renderClosing(); renderWeekSummary();
  });

  /* Rotação: card no Hoje, com "virar conteúdo". */
  const ROTATION_URL = 'rotation-notes.json';
  const OBSIDIAN_VAULT = 'SecondBrain';
  let rotationCatalog = [];
  function rotationEntry() { return rotationCatalog.find(i => i.path === state.rotation.currentPath) || null; }
  function obsidianUrl(path) {
    const file = String(path).replace(/\.md$/, '');
    return `obsidian://open?vault=${encodeURIComponent(OBSIDIAN_VAULT)}&file=${file.split('/').map(encodeURIComponent).join('/')}`;
  }
  function ensureRotation() {
    const rot = state.rotation, today = todayKey();
    if (rot.date === today && rot.currentPath) return;
    if (!rotationCatalog.length) return;
    const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 30);
    const cutoffKey = keyOf(cutoff);
    const recent = new Set(rot.log.filter(en => en.date >= cutoffKey).map(en => en.path));
    let candidates = rotationCatalog.filter(i => !recent.has(i.path));
    if (!candidates.length) candidates = rotationCatalog.slice();
    const idx = Math.abs(Number(hashString(today + '|' + rotationCatalog.length))) % candidates.length;
    rot.date = today; rot.currentPath = candidates[idx].path;
    rot.log.push({ date: today, path: candidates[idx].path });
    rot.log = rot.log.filter(en => en.date >= cutoffKey);
    persistLocal(); /* escolha do dia não é edição do usuário: não mexe no updatedAt */
  }
  async function loadRotation() {
    try {
      const res = await fetch(ROTATION_URL);
      if (!res.ok) throw new Error('catalog');
      const data = await res.json();
      rotationCatalog = Array.isArray(data) ? data : [];
    } catch (e) { rotationCatalog = []; }
    ensureRotation(); renderRotation();
  }
  function renderRotation() {
    const body = document.getElementById('rotationBody');
    const entry = rotationEntry();
    if (!entry) {
      body.innerHTML = '<p class="empty-state">Sem nota de rotação hoje (catálogo não carregou ou está vazio).</p>';
      return;
    }
    const read = state.rotation.read.includes(`${todayKey()}|${entry.path}`);
    body.innerHTML = `
      <h3 style="margin:0 0 8px">${esc(entry.title)}</h3>
      <p class="muted small-note" style="margin:0 0 8px">${esc(entry.area || '')}${entry.tags && entry.tags.length ? ' · ' + esc(entry.tags.join(' · ')) : ''}</p>
      <p style="margin:0 0 16px">${esc(entry.excerpt || '')}</p>
      <div class="chip-row">
        <button class="btn-primary-soft" type="button" id="rotationContent">Virar conteúdo</button>
        <button class="btn-ghost" type="button" id="rotationOpen">Abrir no Obsidian</button>
        <button class="btn-ghost" type="button" id="rotationRead">${read ? '✓ Lida (desmarcar)' : 'Marcar como lida'}</button>
      </div>`;
    document.getElementById('rotationContent').addEventListener('click', () => {
      addCapture(`Virar conteúdo: ${entry.title} [[${entry.title}]]`, 'conteudo', 'rotacao');
      save(); renderCaptures();
      document.getElementById('rotationMsg').textContent = 'Foi para a fila de conteúdo. O Jarvis monta a pauta a partir da nota.';
    });
    document.getElementById('rotationOpen').addEventListener('click', () => {
      try { window.location.href = obsidianUrl(entry.path); } catch (e) { /* ignore */ }
    });
    document.getElementById('rotationRead').addEventListener('click', () => {
      const key = `${todayKey()}|${entry.path}`;
      state.rotation.read = state.rotation.read.includes(key)
        ? state.rotation.read.filter(k => k !== key)
        : state.rotation.read.concat(key);
      save(); renderRotation();
    });
  }

  /* Fechamento do dia: 5 toques -> histórico arquivado. */
  function ensureClosing(date) {
    if (!isObj(state.history.days[date])) state.history.days[date] = {};
    if (!isObj(state.history.days[date].closing)) state.history.days[date].closing = {};
    return state.history.days[date].closing;
  }
  function renderClosing() {
    const closing = (state.history.days[todayKey()] || {}).closing || {};
    const done = CLOSING_FIELDS.filter(f => closing[f.id]).length;
    document.getElementById('closeCount').textContent = `${done}/5`;
    document.getElementById('closingRows').innerHTML = CLOSING_FIELDS.map(f => `
      <div class="close-row"><span class="close-name">${esc(f.label)}</span>
        ${f.options.map(([v, label]) => `<button class="chip-btn ${closing[f.id] === v ? 'active' : ''}" type="button" data-close-field="${f.id}" data-close-value="${v}" aria-pressed="${closing[f.id] === v}">${esc(label)}</button>`).join('')}
      </div>`).join('') + (done === 5 ? '<p class="muted small-note">Dia fechado e arquivado no histórico. Placar pronto para domingo.</p>' : '');
  }
  document.getElementById('closingRows').addEventListener('click', e => {
    const btn = e.target.closest('button[data-close-field]'); if (!btn) return;
    const closing = ensureClosing(todayKey());
    const field = btn.dataset.closeField;
    closing[field] = closing[field] === btn.dataset.closeValue ? null : btn.dataset.closeValue;
    state.history.days[todayKey()].closingAt = new Date().toISOString();
    save(); renderClosing(); renderHistory();
  });

  /* ---------- Semana / Placar ---------- */
  function renderWeekSummary() {
    const start = dateForWeekIndex(0), end = dateForWeekIndex(6);
    document.getElementById('weekRange').textContent =
      `${start.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })} a ${end.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}`.replace(/\./g, '');
    const intentions = state.week.days.flat();
    const doneInt = intentions.filter(i => i.done).length;
    const areasAvg = state.life.areas.length
      ? Math.round(state.life.areas.reduce((t, a) => t + areaScore(state, a), 0) / state.life.areas.length * 10) / 10 : 0;
    document.getElementById('weekSummary').textContent =
      `Treinos ${trainWeekCount()} · intenções ${doneInt}/${intentions.length} · áreas ${String(areasAvg).replace('.', ',')}/10 · novelinha ${state.counters.novelinha.count}/2.`;
  }
  function renderWeek() {
    renderWeekSummary();
    const todayIdx = todayWeekIndex();
    document.getElementById('weekGrid').innerHTML = DAY_SHORT.map((label, i) => {
      const d = dateForWeekIndex(i);
      const items = state.week.days[i] || [];
      const done = items.filter(x => x.done).length;
      return `<button class="day-chip ${state.week.selected === i ? 'selected' : ''} ${i === todayIdx ? 'today' : ''}" type="button" data-day="${i}" aria-pressed="${state.week.selected === i}">
        <span>${label}</span><small>${d.getDate()}${items.length ? ` · ${done}/${items.length}` : ''}</small></button>`;
    }).join('');
    const i = state.week.selected;
    const d = dateForWeekIndex(i);
    document.getElementById('dayEditorTitle').textContent = `${DAY_NAMES[i]}, ${d.getDate()}/${pad2(d.getMonth() + 1)}`;
    const items = state.week.days[i] || [];
    document.getElementById('dayCount').textContent = `${items.filter(x => x.done).length}/${items.length}`;
    document.getElementById('dayList').innerHTML = items.length ? items.map(item => `
      <li class="todo-item ${item.done ? 'done' : ''}" data-id="${esc(item.id)}">
        <button class="check-btn" type="button" data-action="toggle" aria-label="${item.done ? 'Desmarcar' : 'Concluir'}: ${esc(item.text)}">${item.done ? '✓' : ''}</button>
        <span class="todo-text">${esc(item.text)}</span>
        <button class="del-btn" type="button" data-action="delete" aria-label="Remover intenção">×</button>
      </li>`).join('')
      : '<li class="empty-state">Sem intenção para este dia ainda.</li>';
  }
  document.getElementById('weekGrid').addEventListener('click', e => {
    const chip = e.target.closest('button[data-day]'); if (!chip) return;
    state.week.selected = Number(chip.dataset.day);
    persistLocal(); renderWeek(); /* trocar de dia não é edição de conteúdo */
  });
  document.getElementById('dayList').addEventListener('click', e => {
    const btn = e.target.closest('button[data-action]'); if (!btn) return;
    const li = btn.closest('[data-id]'); if (!li) return;
    const items = state.week.days[state.week.selected];
    const item = items.find(x => x.id === li.dataset.id); if (!item) return;
    if (btn.dataset.action === 'toggle') item.done = !item.done;
    if (btn.dataset.action === 'delete') state.week.days[state.week.selected] = items.filter(x => x.id !== item.id);
    save(); renderWeek();
  });
  document.getElementById('dayForm').addEventListener('submit', e => {
    e.preventDefault();
    const input = document.getElementById('dayInput');
    const text = input.value.trim(); if (!text) return;
    state.week.days[state.week.selected].push({ id: uid(), text, done: false });
    save(); input.value = ''; renderWeek();
  });

  function renderAreas() {
    const avg = state.life.areas.length
      ? Math.round(state.life.areas.reduce((t, a) => t + areaScore(state, a), 0) / state.life.areas.length * 10) / 10 : 0;
    document.getElementById('areasAverage').textContent = `${String(avg).replace('.', ',')}/10`;
    document.getElementById('areasBody').innerHTML = state.life.areas.map(area => `
      <div class="area-block" data-area="${esc(area.id)}">
        <div class="area-head"><h3>${esc(area.name)}</h3><span class="area-score">${String(areaScore(state, area)).replace('.', ',')}/10</span></div>
        <div class="chip-row">
          ${area.parts.map(part => {
            if (part.type === 'training') return `<span class="chip-btn chip-static" title="Automático pelo treino">${esc(part.text)} · ${Math.min(trainWeekCount(), part.target)}/${part.target}</span>`;
            if (part.type === 'nutrition') return `<span class="chip-btn chip-static" title="Automático pelos cuidados">${esc(part.text)} · ${Math.min(nutritionWeekDays(), part.target)}/${part.target}</span>`;
            return `<button class="chip-btn ${part.done ? 'active' : ''}" type="button" data-area-part="${esc(part.id)}" aria-pressed="${!!part.done}">${part.done ? '✓ ' : ''}${esc(part.text)}</button>`;
          }).join('')}
        </div>
      </div>`).join('');
  }
  document.getElementById('areasBody').addEventListener('click', e => {
    const btn = e.target.closest('button[data-area-part]'); if (!btn) return;
    const block = btn.closest('[data-area]'); if (!block) return;
    const area = state.life.areas.find(a => a.id === block.dataset.area); if (!area) return;
    const part = area.parts.find(p => p.id === btn.dataset.areaPart); if (!part || part.type !== 'check') return;
    part.done = !part.done;
    save(); renderAreas(); renderWeekSummary();
  });

  function closingSummary(closing) {
    if (!isObj(closing)) return 'sem fechamento';
    const label = { sim: 'sim', nao: 'não', descanso: 'descanso', registrado: 'gasto registrado', 'sem-gasto': 'sem gasto', boa: 'energia boa', media: 'energia média', ruim: 'energia ruim' };
    const bits = [];
    if (closing.treino) bits.push('treino: ' + (label[closing.treino] || closing.treino));
    if (closing.estudo) bits.push('estudo: ' + (label[closing.estudo] || closing.estudo));
    if (closing.conteudo) bits.push('conteúdo: ' + (label[closing.conteudo] || closing.conteudo));
    if (closing.gasto) bits.push(label[closing.gasto] || closing.gasto);
    if (closing.energiaSono) bits.push(label[closing.energiaSono] || closing.energiaSono);
    return bits.length ? bits.join(' · ') : 'sem fechamento';
  }
  function renderHistory() {
    const dayKeys = Object.keys(state.history.days).sort().reverse().slice(0, 7);
    const weekKeys = Object.keys(state.history.weeks).sort().reverse().slice(0, 8);
    const body = document.getElementById('historyBody');
    const processed = state.captures.filter(c => c.status === 'processado');
    if (!dayKeys.length && !weekKeys.length && !processed.length) {
      body.innerHTML = '<p class="empty-state">Nada arquivado ainda. O fechamento de hoje e a virada da semana alimentam este histórico — sem apagar nada.</p>';
      return;
    }
    let html = '';
    if (dayKeys.length) {
      html += '<h3 style="margin:0 0 8px">Dias fechados</h3><ul class="history-list">' + dayKeys.map(k => {
        const d = state.history.days[k] || {};
        const extra = [
          d.priorities ? `prioridades ${d.priorities.done}/${d.priorities.total}` : null,
          d.water != null ? `água ${d.water}/${WATER_GOAL}` : null,
          Array.isArray(d.training) && d.training.length ? `treino ${d.training.join(', ')}` : null
        ].filter(Boolean).join(' · ');
        return `<li class="history-item"><strong>${esc(fmtDate(k))}</strong> — ${esc(closingSummary(d.closing))}${extra ? `<small>${esc(extra)}</small>` : ''}</li>`;
      }).join('') + '</ul>';
    }
    if (weekKeys.length) {
      html += '<h3 style="margin:16px 0 8px">Semanas arquivadas</h3><ul class="history-list">' + weekKeys.map(k => {
        const w = state.history.weeks[k] || {};
        const areas = Array.isArray(w.areas) ? w.areas.map(a => `${a.name} ${String(a.score).replace('.', ',')}`).join(' · ') : '';
        return `<li class="history-item"><strong>Semana de ${esc(fmtDate(k))}</strong>${w.novelinha != null ? ` · novelinha ${w.novelinha}/2` : ''}${areas ? `<small>${esc(areas)}</small>` : ''}</li>`;
      }).join('') + '</ul>';
    }
    if (processed.length) {
      html += '<h3 style="margin:16px 0 8px">Capturas processadas pelo Jarvis · ' + processed.length + '</h3><ul class="history-list">' +
        processed.slice(-8).reverse().map(c => `<li class="history-item"><strong>${esc(c.text.length > 120 ? c.text.slice(0, 120) + '…' : c.text)}</strong>${c.result ? `<small>${esc(c.result)}</small>` : ''}</li>`).join('') + '</ul>';
    }
    body.innerHTML = html;
  }

  /* ---------- Conteúdo ---------- */
  function metricStamp(updatedAt, source) {
    if (!updatedAt) return '';
    const d = new Date(updatedAt);
    if (Number.isNaN(d.getTime())) return '';
    return ` Atualizado ${d.toLocaleString('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}${source ? ' via ' + source : ''}.`;
  }
  function upsertMetricLog(log, date, value) {
    const next = asArray(log).filter(x => isObj(x) && x.date !== date);
    next.push({ date, value });
    return next.sort((a, b) => String(a.date).localeCompare(String(b.date))).slice(-90);
  }
  function renderContent() {
    const c = state.content;
    const fBig = document.getElementById('followersBig');
    if (c.followers == null) {
      fBig.innerHTML = '— <small>aguardando leitura automática</small>';
      document.getElementById('followersBar').style.width = '0%';
      document.getElementById('followersHint').textContent = `Meta 2027: ${c.followersGoal.toLocaleString('pt-BR')} seguidores. O Jarvis lê o @besuzart_nut_edf e joga aqui; sem leitura confirmada, fica em branco.`;
    } else {
      const pct = Math.min(100, c.followers / c.followersGoal * 100);
      fBig.innerHTML = `${c.followers.toLocaleString('pt-BR')} <small>de ${c.followersGoal.toLocaleString('pt-BR')} · ${pct.toFixed(1).replace('.', ',')}%</small>`;
      document.getElementById('followersBar').style.width = pct + '%';
      const log = c.followersLog;
      const prev = log.length > 1 ? log[log.length - 2] : null;
      const delta = prev ? c.followers - Number(prev.value || 0) : null;
      document.getElementById('followersHint').textContent =
        (c.followers >= c.followersGoal ? 'Meta de 10 mil batida.' : `Faltam ${(c.followersGoal - c.followers).toLocaleString('pt-BR')}.`) +
        (delta != null ? ` Desde ${fmtDate(prev.date)}: ${delta >= 0 ? '+' : ''}${delta}.` : '') +
        metricStamp(c.followersUpdatedAt, c.followersSource || 'Instagram');
    }
    const cBig = document.getElementById('couponBig');
    if (c.couponBalance == null) {
      cBig.innerHTML = '— <small>aguardando leitura automática</small>';
      document.getElementById('couponBar').style.width = '0%';
      document.getElementById('couponHint').textContent = 'Meta: primeiro saque de R$ 100 (= R$ 1.000 em vendas líquidas, comissão de 10%). O Jarvis lê a Carteira/resultados da Inbazz e joga aqui; sem leitura confirmada, fica em branco.';
    } else {
      const pct = Math.min(100, c.couponBalance / c.couponGoal * 100);
      cBig.innerHTML = `${esc(fmtBRL(c.couponBalance))} <small>de ${esc(fmtBRL(c.couponGoal))} · ${pct.toFixed(0)}%</small>`;
      document.getElementById('couponBar').style.width = pct + '%';
      document.getElementById('couponHint').textContent = (c.couponBalance >= c.couponGoal
        ? 'Saque mínimo batido. Saque nos dias 5/10/15/20 via Pix, ciclo 20 a 20.'
        : `Faltam ${fmtBRL(c.couponGoal - c.couponBalance)} para o primeiro saque de ${fmtBRL(c.couponGoal)} (= R$ 1.000 em vendas líquidas, comissão de 10%).`) +
        metricStamp(c.couponUpdatedAt, c.couponSource || 'Inbazz');
    }
    renderCounters();
    const pt = document.getElementById('postTitle'), ps = document.getElementById('postStatus');
    if (document.activeElement !== pt) pt.value = c.postTitle || '';
    if (document.activeElement !== ps) ps.value = c.postStatus || '';
    renderCaptures();
  }
  function counterRow(id, name, note, value, limit) {
    return `<div class="counter-row">
      <span class="counter-name">${esc(name)}<small>${esc(note)}</small></span>
      <button class="step-btn" type="button" data-counter="${id}" data-delta="-1" aria-label="Diminuir ${esc(name)}">−</button>
      <span class="counter-value ${value > limit ? 'over' : ''}">${value}/${limit}</span>
      <button class="step-btn" type="button" data-counter="${id}" data-delta="1" aria-label="Aumentar ${esc(name)}">+</button>
    </div>`;
  }
  function renderCounters() {
    document.getElementById('countersBody').innerHTML =
      counterRow('novelinha', 'Novelinha na semana', 'Limite duro: 2 por semana. Zerado até você registrar.', state.counters.novelinha.count, 2) +
      counterRow('carrossel', 'Carrossel hoje', 'Teste 1/dia às 19h30 até 12/01/2027 · decisão 13/01/2027.', state.counters.carrossel.count, 1);
  }
  document.getElementById('countersBody').addEventListener('click', e => {
    const btn = e.target.closest('button[data-counter]'); if (!btn) return;
    const key = btn.dataset.counter;
    const delta = Number(btn.dataset.delta) || 0;
    const limit = key === 'novelinha' ? 2 : 1;
    const next = state.counters[key].count + delta;
    if (delta > 0 && next > limit) {
      if (!confirm(`Isso passa do limite duro (${limit}). Registrar mesmo assim para o placar ficar verdadeiro?`)) return;
    }
    state.counters[key].count = Math.max(0, next);
    save(); renderCounters(); renderRoutine(); renderWeekSummary();
  });
  document.getElementById('followersForm').addEventListener('submit', e => {
    e.preventDefault();
    const input = document.getElementById('followersInput');
    const value = Math.floor(Number(input.value));
    if (!Number.isFinite(value) || value < 0 || input.value === '') return;
    state.content.followers = value;
    state.content.followersLog = upsertMetricLog(state.content.followersLog, todayKey(), value);
    state.content.followersUpdatedAt = new Date().toISOString();
    state.content.followersSource = 'correção manual';
    save(); input.value = ''; renderContent();
  });
  document.getElementById('couponForm').addEventListener('submit', e => {
    e.preventDefault();
    const input = document.getElementById('couponInput');
    const value = Number(String(input.value).replace(',', '.'));
    if (!Number.isFinite(value) || value < 0 || input.value === '') return;
    state.content.couponBalance = Math.round(value * 100) / 100;
    state.content.couponLog = upsertMetricLog(state.content.couponLog, todayKey(), state.content.couponBalance);
    state.content.couponUpdatedAt = new Date().toISOString();
    state.content.couponSource = 'correção manual';
    save(); input.value = ''; renderContent();
  });
  document.getElementById('postForm').addEventListener('submit', e => {
    e.preventDefault();
    state.content.postTitle = document.getElementById('postTitle').value.trim();
    state.content.postStatus = document.getElementById('postStatus').value;
    save();
    document.getElementById('postMsg').textContent = state.content.postTitle
      ? `Post salvo: “${state.content.postTitle}” — ${DECISION_STATUS[state.content.postStatus] || 'sem status'}.`
      : 'Post limpo.';
  });

  /* ---------- Ajustes ---------- */

  /* ---------- Estudos ---------- */
  function studyMinutesOn(date) {
    return state.study.sessions.filter(x => x.date === date).reduce((t, x) => t + x.minutes, 0);
  }
  function studyMinutesWeek() {
    const start = weekStartKey(), today = todayKey();
    return state.study.sessions.filter(x => x.date >= start && x.date <= today).reduce((t, x) => t + x.minutes, 0);
  }
  function fmtMin(m) { return m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? pad2(m % 60) : ''}` : `${m} min`; }
  function renderStudy() {
    const todayMin = studyMinutesOn(todayKey()), weekMin = studyMinutesWeek(), goal = state.study.goalMin;
    document.getElementById('studyTodayBig').innerHTML = `${esc(fmtMin(todayMin))} <small>hoje</small>`;
    document.getElementById('studyWeekChip').textContent = `${fmtMin(weekMin)} na semana`;
    const total = goal > 0 ? goal : Math.max(weekMin, 150);
    const filled = Math.round(Math.min(weekMin / total, 1) * 24);
    document.getElementById('studyTicks').innerHTML =
      Array.from({ length: 24 }, (_, i) => `<span class="${i < filled ? 'on' : ''}"></span>`).join('');
    document.getElementById('studyHint').textContent = goal > 0
      ? (weekMin >= goal ? `Meta da semana batida: ${fmtMin(weekMin)} de ${fmtMin(goal)}. Placar, não cobrança.` : `Faltam ${fmtMin(goal - weekMin)} para a meta de ${fmtMin(goal)} nesta semana.`)
      : 'Sem meta definida: os ticks enchem com o que você registrar. Defina uma meta só se ela te ajudar.';
    const goalInput = document.getElementById('studyGoalInput');
    if (document.activeElement !== goalInput) goalInput.value = goal > 0 ? goal : '';
    const tasks = state.study.tasks;
    document.getElementById('studyTaskCount').textContent = `${tasks.filter(t => t.done).length}/${tasks.length}`;
    document.getElementById('studyTaskList').innerHTML = tasks.length ? tasks.map(t => `
      <li class="todo-item ${t.done ? 'done' : ''}" data-id="${esc(t.id)}">
        <button class="check-btn ${t.done ? 'done' : ''}" type="button" data-action="toggle-study-task" aria-label="${t.done ? 'Desmarcar' : 'Concluir'}: ${esc(t.text)}" aria-pressed="${!!t.done}">${t.done ? '✓' : ''}</button>
        <span class="todo-text">${esc(t.text)}</span>
        <button class="del-btn" type="button" data-action="del-study-task" aria-label="Remover tarefa">×</button>
      </li>`).join('') : '<li class="empty-state">Nenhuma tarefa. Adicione a próxima abaixo.</li>';
    const hist = [...state.study.sessions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
    document.getElementById('studyHistory').innerHTML = hist.length
      ? '<li class="history-item"><small>Sessões recentes</small></li>' + hist.map(x => `
        <li class="history-item" data-id="${esc(x.id)}"><strong>${esc(fmtMin(x.minutes))}</strong> · ${esc(x.subject || 'Estudo livre')}
        <small>${esc(fmtDate(x.date))} <button class="link-btn" type="button" data-action="del-study-session">apagar</button></small></li>`).join('')
      : '<li class="history-item"><small>Nenhuma sessão registrada ainda. A primeira conta igual.</small></li>';
  }
  let studyDuration = 25, timerLeft = 25 * 60, timerId = null, timerEndsAt = 0;
  function paintTimer() {
    document.getElementById('studyTimer').textContent = `${pad2(Math.floor(timerLeft / 60))}:${pad2(timerLeft % 60)}`;
    document.getElementById('studyTimerBtn').textContent = timerId ? 'Pausar' : (timerLeft < studyDuration * 60 && timerLeft > 0 ? 'Continuar' : 'Começar');
  }
  function stopTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; timerLeft = Math.max(0, Math.ceil((timerEndsAt - Date.now()) / 1000)); }
    paintTimer();
  }
  document.getElementById('studyDurations').addEventListener('click', e => {
    const btn = e.target.closest('[data-min]'); if (!btn) return;
    studyDuration = Number(btn.dataset.min) || 25;
    document.querySelectorAll('#studyDurations .chip-btn').forEach(b => { b.classList.toggle('active', b === btn); b.setAttribute('aria-pressed', b===btn?'true':'false'); });
    stopTimer(); timerLeft = studyDuration * 60; paintTimer();
  });
  document.getElementById('studyTimerBtn').addEventListener('click', () => {
    if (timerId) { stopTimer(); return; }
    if (timerLeft <= 0) timerLeft = studyDuration * 60;
    timerEndsAt = Date.now() + timerLeft * 1000;
    timerId = setInterval(() => {
      timerLeft = Math.max(0, Math.ceil((timerEndsAt - Date.now()) / 1000));
      if (timerLeft <= 0) {
        stopTimer();
        document.getElementById('studyMsg').textContent = 'Sessão completa. Toque em “Registrar sessão” para entrar no placar.';
        if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
      }
      paintTimer();
    }, 500);
    paintTimer();
  });
  document.getElementById('studyTimerReset').addEventListener('click', () => { stopTimer(); timerLeft = studyDuration * 60; paintTimer(); });
  document.getElementById('studyLogBtn').addEventListener('click', () => {
    if (timerId) stopTimer();
    const minutes = Math.round((studyDuration * 60 - timerLeft) / 60);
    if (minutes < 1) {
      document.getElementById('studyMsg').textContent = 'Nada para registrar ainda: toque em Começar e estude pelo menos 1 minuto. Placar não se inventa.';
      return;
    }
    const subject = document.getElementById('studySubject').value.trim();
    state.study.sessions.push({ id: uid(), date: todayKey(), minutes, subject });
    save(); timerLeft = studyDuration * 60; paintTimer(); renderStudy(); renderAreas();
    document.getElementById('studyMsg').textContent = `${fmtMin(minutes)} registrados${subject ? ' em ' + subject : ''}. Semana: ${fmtMin(studyMinutesWeek())}.`;
  });
  document.getElementById('studyGoalForm').addEventListener('submit', e => {
    e.preventDefault();
    state.study.goalMin = Math.max(0, Math.floor(Number(document.getElementById('studyGoalInput').value) || 0));
    save(); renderStudy();
  });
  document.getElementById('studyTaskForm').addEventListener('submit', e => {
    e.preventDefault();
    const input = document.getElementById('studyTaskInput'), text = input.value.trim(); if (!text) return;
    state.study.tasks.push({ id: uid(), text, done: false }); input.value = '';
    save(); renderStudy();
  });
  document.getElementById('studyTaskList').addEventListener('click', e => {
    const btn = e.target.closest('[data-action]'); if (!btn) return;
    const li = btn.closest('[data-id]'); if (!li) return;
    const task = state.study.tasks.find(t => t.id === li.dataset.id); if (!task) return;
    if (btn.dataset.action === 'toggle-study-task') task.done = !task.done;
    if (btn.dataset.action === 'del-study-task') state.study.tasks = state.study.tasks.filter(t => t.id !== task.id);
    save(); renderStudy();
  });
  document.getElementById('studyHistory').addEventListener('click', e => {
    const btn = e.target.closest('[data-action="del-study-session"]'); if (!btn) return;
    const li = btn.closest('[data-id]'); if (!li) return;
    state.study.sessions = state.study.sessions.filter(x => x.id !== li.dataset.id);
    save(); renderStudy();
  });
  document.getElementById('studyCaptureForm').addEventListener('submit', e => {
    e.preventDefault();
    const input = document.getElementById('studyCaptureInput'), text = input.value.trim(); if (!text) return;
    addCapture(text, 'obsidian', 'estudos'); input.value = '';
    save(); renderCaptures();
    document.getElementById('studyCaptureMsg').textContent = 'Guardado na captura única, roteado para o Obsidian.';
  });

  /* ---------- Leitura / Kindle ---------- */
  let bookFilter = 'todos', bookQuery = '';
  function allBooks() { return [...BOOK_CATALOG, ...state.reading.custom]; }
  function bookState(book) {
    return state.reading.books[book.id] || { status: book.status || 'quero', progress: 0, note: '', minutes: 0, lastRead: null };
  }
  function setBookState(id, patch) {
    const book = allBooks().find(b => b.id === id); if (!book) return;
    state.reading.books[id] = { ...bookState(book), ...patch };
  }
  function coverHtml(book, big) {
    const initials = book.title.split(/\s+/).filter(w => w.length > 2).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'LO';
    return `<div class="book-cover ${big ? 'big' : ''}" aria-hidden="true">
      <span class="cover-fallback"><strong>${esc(initials)}</strong><small>${esc(book.title)}</small></span>
      ${book.cover ? `<img src="${esc(book.cover)}" alt="" loading="lazy" decoding="async" onerror="this.remove()" />` : ''}
    </div>`;
  }
  function bookCardHtml(book) {
    const st = bookState(book);
    return `<article class="book-card" data-id="${esc(book.id)}">
      ${coverHtml(book)}
      <div class="book-meta">
        <h3>${esc(book.title)}</h3>
        <p class="book-author">${esc(book.author)}</p>
        ${book.tag ? `<p class="book-tag">${esc(book.tag)}</p>` : ''}
        <p class="book-badges"><span class="shelf-badge shelf-${esc(book.shelf)}">${esc(BOOK_SHELF[book.shelf] || book.shelf)}</span>
        ${st.minutes ? `<span class="shelf-badge">${esc(fmtMin(st.minutes))} lidos</span>` : ''}</p>
        <div class="book-progress">
          <div class="bar" aria-hidden="true"><span style="width:${st.progress}%"></span></div>
          <span class="book-pct">${st.progress}%</span>
        </div>
        <div class="book-actions">
          <button type="button" class="chip-btn status-btn status-${esc(st.status)}" data-action="book-status" aria-label="Status de ${esc(book.title)}: ${esc(BOOK_STATUS[st.status])}. Toque para mudar">${esc(BOOK_STATUS[st.status])}</button>
          <button type="button" class="chip-btn book-plus5" data-action="book-plus5" ${st.progress >= 100 ? 'disabled' : ''} aria-label="Adicionar 5% ao progresso de ${esc(book.title)}">+5%</button>
          <button type="button" class="chip-btn" data-action="book-plus10">+10 min</button>
        </div>
        <details class="book-note">
          <summary>Conceitos / nota</summary>
          <textarea class="input" rows="3" maxlength="1000" data-action="book-note" placeholder="Conceitos nomeados para o thesauros (meta: 5 ao terminar)">${esc(st.note)}</textarea>
        </details>
      </div>
    </article>`;
  }
  function renderReading() {
    const books = allBooks();
    const reading = books.filter(b => bookState(b).status === 'lendo');
    const done = books.filter(b => bookState(b).status === 'lido').length;
    const start = weekStartKey(), today = todayKey();
    const weekMin = state.reading.sessions.filter(x => x.date >= start && x.date <= today).reduce((t, x) => t + x.minutes, 0);
    document.getElementById('readingSummary').textContent =
      `${reading.length} lendo agora · ${done} lido(s) · ${fmtMin(weekMin)} de leitura nesta semana. Um por vez, com conceito nomeado no fim.`;
    document.getElementById('readingNowCount').textContent = String(reading.length);
    document.getElementById('readingNow').innerHTML = reading.length ? reading.map(b => {
      const st = bookState(b);
      return `<article class="shelf-book" data-id="${esc(b.id)}">${coverHtml(b, true)}
        <h3>${esc(b.title)}</h3><p>${esc(b.author)}</p>
        <div class="bar" aria-hidden="true"><span style="width:${st.progress}%"></span></div>
        <p class="muted small-note">${st.progress}%${st.lastRead ? ' · última leitura ' + esc(fmtDate(st.lastRead)) : ''}</p>
        <p class="muted small-note">${esc(fmtMin(state.reading.sessions.filter(x => x.bookId === b.id && x.date === today).reduce((t, x) => t + x.minutes, 0)))} hoje · ${esc(fmtMin(st.minutes))} no total</p>
        <button type="button" class="chip-btn book-plus5" data-action="book-plus5" ${st.progress >= 100 ? 'disabled' : ''} aria-label="Adicionar 5% ao progresso de ${esc(b.title)}">+5%</button> <button type="button" class="chip-btn" data-action="book-plus10">+10 min hoje</button> <button type="button" class="chip-btn" data-action="book-fix-min">corrigir minutos</button></article>`;
    }).join('') : '<p class="empty-state">Nada em leitura agora. Escolha um na estante e toque em “Quero ler” para virar “Lendo”.</p>';
    const q = bookQuery.trim().toLowerCase();
    const visible = books.filter(b => {
      const st = bookState(b);
      if (bookFilter === 'lendo' && st.status !== 'lendo') return false;
      if (bookFilter === 'lido' && st.status !== 'lido') return false;
      if (['kindle', 'conferir', 'fila'].includes(bookFilter) && b.shelf !== bookFilter) return false;
      if (q && !(b.title + ' ' + b.author).toLowerCase().includes(q)) return false;
      return true;
    });
    document.getElementById('bookCount').textContent = `${visible.length} livro(s)`;
    document.getElementById('bookGrid').innerHTML = visible.length
      ? visible.map(bookCardHtml).join('')
      : '<p class="empty-state">Nenhum livro neste filtro.</p>';
  }
  function addBookProgress(id) {
    const book = allBooks().find(b => b.id === id); if (!book) return;
    const st = bookState(book);
    const pct = Math.min(100, (Number(st.progress) || 0) + 5);
    setBookState(id, { progress: pct, status: pct >= 100 ? 'lido' : 'lendo', lastRead: todayKey() });
    save(); renderReading();
  }
  function logReading(id, minutes) {
    const book = allBooks().find(b => b.id === id); if (!book) return;
    const st = bookState(book);
    setBookState(id, {
      status: st.status === 'lido' ? 'lido' : 'lendo',
      minutes: st.minutes + minutes, lastRead: todayKey()
    });
    state.reading.sessions.push({ id: uid(), date: todayKey(), bookId: id, minutes });
    save(); renderReading();
  }
  document.getElementById('bookFilters').addEventListener('click', e => {
    const btn = e.target.closest('[data-filter]'); if (!btn) return;
    bookFilter = btn.dataset.filter;
    document.querySelectorAll('#bookFilters .chip-btn').forEach(b => { b.classList.toggle('active', b === btn); b.setAttribute('aria-pressed', b===btn?'true':'false'); });
    renderReading();
  });
  let bookSearchT=0; document.getElementById('bookSearch').addEventListener('input', e => { bookQuery=e.target.value; clearTimeout(bookSearchT); bookSearchT=setTimeout(renderReading,120); });
  document.getElementById('bookGrid').addEventListener('click', e => {
    const btn = e.target.closest('[data-action]'); if (!btn) return;
    const card = btn.closest('[data-id]'); if (!card) return;
    const id = card.dataset.id, book = allBooks().find(b => b.id === id); if (!book) return;
    if (btn.dataset.action === 'book-status') {
      const order = ['quero', 'lendo', 'lido'];
      const next = order[(order.indexOf(bookState(book).status) + 1) % order.length];
      setBookState(id, { status: next, progress: next === 'lido' ? 100 : next === 'quero' ? 0 : Math.min(bookState(book).progress, 95) });
      save(); renderReading();
    }
    if (btn.dataset.action === 'book-plus5') addBookProgress(id);
    if (btn.dataset.action === 'book-plus10') logReading(id, 10);
  });
  document.getElementById('readingNow').addEventListener('click', e => {
    const btn = e.target.closest('[data-action]'); if (!btn) return;
    const card = btn.closest('[data-id]'); if (!card) return;
    if (btn.dataset.action === 'book-plus5') addBookProgress(card.dataset.id);
    if (btn.dataset.action === 'book-plus10') logReading(card.dataset.id, 10);
    if (btn.dataset.action === 'book-fix-min') {
      const today = todayKey();
      const atual = state.reading.sessions.filter(x => x.bookId === card.dataset.id && x.date === today).reduce((t, x) => t + x.minutes, 0);
      const resp = window.prompt('Minutos de leitura de hoje neste livro:', String(atual));
      if (resp === null || String(resp).trim() === '') return;
      const parsed = Number(String(resp).replace(',', '.'));
      if (!Number.isFinite(parsed) || parsed < 0) return;
      const mins = Math.min(600, Math.floor(parsed));
      state.reading.sessions = state.reading.sessions.filter(x => !(x.bookId === card.dataset.id && x.date === today));
      if (mins > 0) state.reading.sessions.push({ id: uid(), date: today, bookId: card.dataset.id, minutes: mins });
      const total = state.reading.sessions.filter(x => x.bookId === card.dataset.id).reduce((t, x) => t + x.minutes, 0);
      setBookState(card.dataset.id, { minutes: total, lastRead: mins > 0 ? today : bookState(allBooks().find(b => b.id === card.dataset.id)).lastRead });
      save(); renderReading();
    }
  });
  let bookNoteT = 0;
  document.getElementById('bookGrid').addEventListener('input', e => {
    const el = e.target.closest('[data-action="book-note"]'); if (!el) return;
    const card = el.closest('[data-id]'); if (!card) return;
    clearTimeout(bookNoteT);
    bookNoteT = setTimeout(() => { setBookState(card.dataset.id, { note: el.value.slice(0, 1000) }); persistLocal(); }, 400);
  });
  document.getElementById('bookGrid').addEventListener('change', e => {
    const el = e.target.closest('[data-action]'); if (!el) return;
    const card = el.closest('[data-id]'); if (!card) return;
    if (el.dataset.action === 'book-note') { setBookState(card.dataset.id, { note: el.value.slice(0, 1000) }); save(); }
  });
  document.getElementById('bookForm').addEventListener('submit', e => {
    e.preventDefault();
    const title = document.getElementById('bookTitle').value.trim();
    const author = document.getElementById('bookAuthor').value.trim();
    if (!title) { document.getElementById('bookMsg').textContent = 'Escreva o título primeiro.'; return; }
    state.reading.custom.push({ id: 'meu-' + uid(), title, author: author || 'Autor não informado', shelf: 'meu', status: 'quero', tag: '', cover: '' });
    document.getElementById('bookTitle').value = ''; document.getElementById('bookAuthor').value = '';
    save(); renderReading();
    document.getElementById('bookMsg').textContent = `“${title}” entrou na sua estante.`;
  });

  document.getElementById('setName').addEventListener('input', e => {
    settings.name = e.target.value.slice(0, 24);
    saveSettings(); applySettings(); renderGreeting();
  });
  document.getElementById('themeChoices').addEventListener('click', e => {
    const btn = e.target.closest('.choice-btn[data-theme]'); if (!btn) return;
    settings.theme = btn.dataset.theme;
    saveSettings(); applySettings(); syncSettingsUI();
  });
  document.getElementById('fontChoices').addEventListener('click', e => {
    const btn = e.target.closest('.choice-btn[data-font]'); if (!btn) return;
    settings.font = btn.dataset.font;
    saveSettings(); applySettings(); syncSettingsUI();
  });
  const wireToggle = (id, fn) => document.getElementById(id).addEventListener('change', e => { fn(!!e.target.checked); saveSettings(); applySettings(); });
  wireToggle('setDyslexia', v => { settings.reading = v; });
  wireToggle('setMotion', v => { settings.reduceMotion = v; });
  wireToggle('setContrast', v => { settings.contrast = v; });
  wireToggle('setGlass', v => { settings.glass = v; });
  try {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => { if (settings.reduceMotion === null) applySettings(); };
    if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
  } catch (e) { /* ignore */ }

  function setSettingsMsg(msg) { const el = document.getElementById('settingsMsg'); if (el) el.textContent = msg || ''; }
  document.getElementById('exportBtn').addEventListener('click', () => {
    try {
      const payload = { app: 'lifeos', version: 11, exportedAt: new Date().toISOString(), settings, state,
        prefs: { mode: localStorage.getItem('lifeos-mode') || 'light', widgets: (() => { try { return JSON.parse(localStorage.getItem('lifeos-widgets') || '{}'); } catch (e) { return {}; } })() } };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `lifeos-copia-${todayKey()}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 500);
      setSettingsMsg('Cópia guardada. Guarde esse arquivo num lugar seguro.');
    } catch (err) { setSettingsMsg('Não consegui criar a cópia agora.'); }
  });
  document.getElementById('importInput').addEventListener('change', async e => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setSettingsMsg('Esse arquivo é grande demais.'); return; }
    if (!confirm('Trazer essa cópia vai substituir o que está neste aparelho. Quer continuar?')) return;
    try {
      const data = JSON.parse(await file.text());
      if (!isObj(data)) throw new Error('formato');
      const incomingState = isObj(data.state) ? data.state : (isObj(data.today) ? data : null);
      if (!incomingState) throw new Error('sem dados');
      try {
        localStorage.setItem(BACKUP_KEY, JSON.stringify({ app: 'lifeos', version: 11, exportedAt: new Date().toISOString(), settings, state }));
      } catch (err) { /* best effort */ }
      /* Estado incompleto não derruba: normaliza com guardas antes de gravar. */
      state = prepareState(incomingState);
      if (isObj(data.settings)) settings = normalizeSettings(data.settings);
      if (isObj(data.prefs)) {
        if (data.prefs.mode === 'dark' || data.prefs.mode === 'light') {
          localStorage.setItem('lifeos-mode', data.prefs.mode);
          document.documentElement.dataset.mode = data.prefs.mode;
          document.body.dataset.mode = data.prefs.mode;
        }
        if (isObj(data.prefs.widgets)) localStorage.setItem('lifeos-widgets', JSON.stringify(data.prefs.widgets));
      }
      save(); saveSettings();
      applySettings(); syncSettingsUI(); rerenderAll();
      setSettingsMsg('Cópia importada e conferida. O que faltava foi completado com padrão.');
    } catch (err) { setSettingsMsg('Não consegui ler essa cópia. Confira se é um arquivo do Life OS.'); }
  });

  /* Apagar tudo: nuvem + sessão + sync-meta juntos, senão ressuscita. */
  document.getElementById('resetAllBtn').addEventListener('click', async () => {
    if (!confirm('Isso vai apagar tudo deste aparelho e da nuvem, e sair da conta. Quer continuar?')) return;
    if (!confirm('Última confirmação: apagar tudo mesmo? Não tem volta.')) return;
    const logged = window.LifeCloud && LifeCloud.isLoggedIn();
    if (logged) {
      try {
        await LifeCloud.deleteState();
      } catch (err) {
        setSettingsMsg('Não apaguei nada: falhou apagar da nuvem (' + (err && err.message ? err.message : 'erro de rede') + '). Tente de novo com internet, senão os dados voltam no próximo login.');
        return;
      }
      try { await LifeCloud.signOut(); } catch (err) { /* sessão local limpa abaixo */ }
    }
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(SETTINGS_KEY);
      localStorage.removeItem(SYNC_META_KEY);
      localStorage.removeItem(BACKUP_KEY);
      localStorage.removeItem('lifeos_session_v1');
      localStorage.removeItem('lifeos-mode');
      localStorage.removeItem('lifeos-widgets');
      localStorage.removeItem('lifeos-widgets-cards');
      try { sessionStorage.removeItem('lifeos-tab'); sessionStorage.removeItem('lifeos-entered'); } catch (e) {}
    } catch (err) { /* ignore */ }
    window.location.reload();
  });

  let deferredPrompt = null;
  const installBtn = document.getElementById('installBtn');
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; installBtn.hidden = false; });
  installBtn.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null; installBtn.hidden = true;
  });
  window.addEventListener('appinstalled', () => { installBtn.hidden = true; });
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('./service-worker.js').then(r => r.update()).catch(() => {}); });
  }

  const PANEL_RENDER={hoje:()=>{renderGreeting();renderDecisions();renderCaptures();renderTodos();renderRoutine();renderCare();renderWater();renderTraining();renderRotation();renderClosing();},
    semana:()=>{renderWeek();renderAreas();renderHistory();},conteudo:()=>{renderContent();},
    estudos:()=>{renderStudy();},leitura:()=>{renderReading();},ajustes:()=>{renderSyncUI();}};
  let activePanel='hoje';
  function rerenderAll(){ (PANEL_RENDER[activePanel]||PANEL_RENDER.hoje)(); renderSyncUI(); }

  /* ---------- sync Supabase + caixa do Jarvis ----------
     Caixa: kinds existentes no SQL são priority/note/idea/calendar/week.
     Decisão NÃO precisa de SQL novo: Jarvis insere kind='note' (ou 'idea')
     com payload {type:'decision', title|text, detail, status?}.
     kind='decision' também é aceito se um dia o check do SQL for ampliado.
     Placar automático: kind='note', payload {type:'metrics', followers?,
     couponBalance?, capturedAt, followersSource:'Instagram',
     couponSource:'Inbazz'} — parcial vale; campo ausente não apaga o outro. */
  let syncTimer = null, syncBusy = false, syncQueued = false, applyingRemote = false;
  function syncMeta() { try { return JSON.parse(localStorage.getItem(SYNC_META_KEY) || '{}'); } catch (e) { return {}; } }
  function setSyncMeta(patch) { try { localStorage.setItem(SYNC_META_KEY, JSON.stringify({ ...syncMeta(), ...patch })); } catch (e) { /* ignore */ } }
  function syncStatus(msg) {
    const el = document.getElementById('syncStatus'); if (el) el.textContent = msg;
    const hero = document.getElementById('heroSync'); if (hero) hero.textContent = msg;
    const foot = document.getElementById('syncFoot');
    const dot = document.getElementById('syncDot');
    const logged = window.LifeCloud && LifeCloud.isLoggedIn();
    if (foot) foot.textContent = logged ? 'Conectado' : 'Sem login';
    if (dot) dot.classList.toggle('off', !logged);
  }
  function renderSyncUI(keepMsg) {
    const logged = window.LifeCloud && LifeCloud.isLoggedIn();
    const user = logged ? LifeCloud.user() : null;
    document.getElementById('syncLoginForm').hidden = !!logged;
    document.getElementById('syncLoggedBox').hidden = !logged;
    document.getElementById('syncWho').textContent = user ? ('Conectado como ' + (user.email || '')) : '';
    if (keepMsg) { syncStatus(document.getElementById('syncStatus').textContent); return; }
    if (!logged) syncStatus('Sem login: dados só neste aparelho. Entre com a mesma conta do nutriOS para ver no iPhone, tablet e notebook.');
    else if (!syncMeta().lastSyncAt) syncStatus('Conectado. Toque em Sincronizar agora.');
    else syncStatus('Sincronizado ' + new Date(syncMeta().lastSyncAt).toLocaleString('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '.');
  }
  function applyInboxItem(item) {
    const p = isObj(item && item.payload) ? item.payload : {};
    const text = asText(p.text || p.title, 500).trim();
    const isDecision = item.kind === 'decision' || p.type === 'decision' || p.decision === true;
    if (isDecision) {
      if (!text) return false;
      const title = asText(p.title || p.text, 200).trim();
      if (!state.decisions.some(d => d.title === title && d.status === 'aguardando')) {
        state.decisions.push({
          id: uid(), title, detail: asText(p.detail, 1000),
          status: ['aguardando', 'aprovado', 'agendado', 'publicado'].includes(p.status) ? p.status : 'aguardando',
          source: 'jarvis', createdAt: new Date().toISOString(), decidedAt: null
        });
      }
      return true;
    }
    if (p.type === 'capture-processed' && Array.isArray(p.items)) {
      let changed = false;
      p.items.forEach(it => {
        const c = state.captures.find(x => x.id === asText(it && it.id, 40));
        if (c && c.status !== 'processado') {
          c.status = 'processado'; c.result = asText(it.result, 200); c.processedAt = new Date().toISOString(); changed = true;
          document.querySelectorAll('.capture-item[data-id="' + c.id + '"]').forEach(el => el.classList.add('capture-done-out'));
        }
      });
      return changed;
    }
    if (p.type === 'metrics' || p.type === 'content-metrics') {
      const capturedAt = typeof p.capturedAt === 'string' && !Number.isNaN(Date.parse(p.capturedAt))
        ? new Date(p.capturedAt).toISOString() : new Date().toISOString();
      const date = isDateKey(p.date) ? p.date : todayKey();
      let changed = false;
      if (p.followers !== undefined && p.followers !== null && p.followers !== '') {
        const followers = Math.floor(Number(p.followers));
        if (Number.isFinite(followers) && followers >= 0 && followers <= 100000000) {
          state.content.followers = followers;
          state.content.followersLog = upsertMetricLog(state.content.followersLog, date, followers);
          state.content.followersUpdatedAt = capturedAt;
          state.content.followersSource = asText(p.followersSource || p.source, 80) || 'Instagram';
          changed = true;
        }
      }
      const couponRaw = p.couponBalance !== undefined ? p.couponBalance : p.alphaBalance;
      if (couponRaw !== undefined && couponRaw !== null && couponRaw !== '') {
        const coupon = Number(String(couponRaw).replace(',', '.'));
        if (Number.isFinite(coupon) && coupon >= 0 && coupon <= 1000000) {
          state.content.couponBalance = Math.round(coupon * 100) / 100;
          state.content.couponLog = upsertMetricLog(state.content.couponLog, date, state.content.couponBalance);
          state.content.couponUpdatedAt = capturedAt;
          state.content.couponSource = asText(p.couponSource || p.alphaSource || p.source, 80) || 'Inbazz';
          changed = true;
        }
      }
      return changed;
    }
    if (p.type === 'content-queue') {
      const items = (Array.isArray(p.items) ? p.items : [p]).map(normQueueItem).filter(Boolean);
      if (!items.length) return false;
      if (!Array.isArray(state.content.queue)) state.content.queue = [];
      items.forEach(it => {
        const i = state.content.queue.findIndex(q => q.id === it.id || (q.title === it.title && q.date === it.date));
        if (i >= 0) state.content.queue[i] = { ...state.content.queue[i], ...it, url: it.url || state.content.queue[i].url };
        else state.content.queue.push(it);
      });
      state.content.queueSeeded = true;
      return true;
    }
    if (p.type === 'study-task' && text) {
      if (!state.study.tasks.some(t => t.text === text)) state.study.tasks.push({ id: uid(), text: text.slice(0, 140), done: false });
      return true;
    }
    if (p.type === 'book' && text) {
      if (!allBooks().some(b => b.title.toLowerCase() === text.toLowerCase())) {
        state.reading.custom.push({ id: 'meu-' + uid(), title: text.slice(0, 120), author: asText(p.author, 80) || 'Autor não informado', shelf: 'meu', status: 'quero', tag: asText(p.tag, 120), cover: '' });
      }
      return true;
    }
    if (!text) return false;
    if (item.kind === 'priority') {
      if (!state.today.items.some(i => i.text === text)) state.today.items.push({ id: uid(), text, done: false });
    } else if (item.kind === 'note' || item.kind === 'idea') {
      const route = ['prioridade', 'conteudo', 'gasto', 'obsidian'].includes(p.route) ? p.route : (item.kind === 'idea' ? 'conteudo' : 'obsidian');
      if (!state.captures.some(c => c.text === text)) addCapture(text, route, 'jarvis');
    } else if (item.kind === 'week') {
      const idx = Math.min(6, Math.max(0, Number(p.dayIndex) || 0));
      if (!state.week.days[idx].some(i => i.text === text)) state.week.days[idx].push({ id: uid(), text, done: false });
    } else if (item.kind === 'calendar') {
      /* Calendário editável saiu: item de calendário vira captura roteada, sem se perder. */
      const when = isDateKey(p.date) ? ` (${fmtDate(p.date)})` : '';
      if (!state.captures.some(c => c.text === text + when)) addCapture(text + when, 'prioridade', 'jarvis-calendario');
    } else return false;
    return true;
  }
  async function syncNow(reason) {
    if (syncBusy) { syncQueued = true; return; }
    if (!window.LifeCloud || !LifeCloud.isLoggedIn()) { renderSyncUI(); return; }
    syncBusy = true;
    /* Marca ANTES do pull: qualquer edição local durante o download muda
       localEditSeq/updatedAt e é detectada de verdade (bug v8: tautologia). */
    const seqBeforePull = localEditSeq;
    const localAtBeforePull = state.updatedAt ? Date.parse(state.updatedAt) : 0;
    try {
      syncStatus('Sincronizando…');
      const remote = await LifeCloud.pullState();
      const editedDuringPull = localEditSeq !== seqBeforePull ||
        (state.updatedAt ? Date.parse(state.updatedAt) : 0) !== localAtBeforePull;
      const remoteAt = remote && remote.updated_at ? Date.parse(remote.updated_at) : 0;
      const lastSyncAt = syncMeta().lastSyncAt ? Date.parse(syncMeta().lastSyncAt) : 0;
      if (remote && isObj(remote.state) && remoteAt > lastSyncAt && remoteAt >= localAtBeforePull && !editedDuringPull) {
        applyingRemote = true;
        state = prepareState(remote.state); /* guardas: estado incompleto não derruba */
        if (isObj(remote.settings) && Object.keys(remote.settings).length) {
          settings = normalizeSettings(remote.settings);
          try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) { /* ignore */ }
        }
        persistLocal();
        applyingRemote = false;
        applySettings(); syncSettingsUI(); rerenderAll();
      }
      let applied = 0;
      try {
        const inbox = await LifeCloud.pullInbox();
        const ids = [];
        (inbox || []).forEach(item => { if (applyInboxItem(item)) { applied++; ids.push(item.id); } });
        if (ids.length) {
          state.updatedAt = new Date().toISOString();
          persistLocal();
          if (document.querySelector('.capture-done-out')) setTimeout(rerenderAll, 650); else rerenderAll();
          await LifeCloud.markInboxApplied(ids);
        }
      } catch (e) { /* caixa pode ainda não existir; sync principal segue */ }
      const pushed = await LifeCloud.pushState(state, settings);
      if (!pushed) throw new Error('sessão expirada — saia e entre de novo para sincronizar');
      const now = new Date().toISOString();
      setSyncMeta({ lastSyncAt: now });
      syncStatus('Sincronizado ' + new Date(now).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) +
        (applied ? ` · ${applied} item(ns) do Jarvis aplicado(s)` : '') + '. Mesmo login no iPhone mostra tudo.');
    } catch (e) {
      syncStatus('Sem sincronizar: ' + (e && e.message ? e.message : 'erro de rede') + ' — dados seguem salvos neste aparelho.');
    } finally {
      syncBusy = false; renderSyncUI(true);
      if (syncQueued) { syncQueued = false; syncNow('queued'); }
    }
  }
  window.__lifeScheduleSync = function () {
    if (applyingRemote || !window.LifeCloud || !LifeCloud.isLoggedIn()) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => syncNow('save'), 2500);
  };
  function friendlyAuthError(e, create) {
    const raw = String((e && (e.code || e.message)) || '').toLowerCase();
    if (raw.includes('already') || raw.includes('user_already_exists') || raw.includes('registered'))
      return 'Essa conta já existe — é a mesma do nutriOS. Toque em Entrar com a senha de lá; se não lembrar, use Esqueci minha senha.';
    if (raw.includes('invalid login') || raw.includes('invalid_credentials'))
      return 'Senha incorreta para esse e-mail (ou conta ainda não confirmada). É a senha do nutriOS; se não lembrar, use Esqueci minha senha.';
    if (raw.includes('email not confirmed'))
      return 'E-mail ainda não confirmado: abra a caixa de entrada, confirme e entre de novo.';
    if (raw.includes('password') && (raw.includes('short') || raw.includes('weak') || raw.includes('least')))
      return 'Senha curta demais: use pelo menos 6 caracteres.';
    if (raw.includes('rate') || raw.includes('too many'))
      return 'Muitas tentativas seguidas: espere alguns minutos e tente de novo.';
    if (raw.includes('failed to fetch') || raw.includes('network'))
      return 'Sem conexão com o servidor agora. Confira a internet e tente de novo — seus dados seguem neste aparelho.';
    return (create ? 'Não criou: ' : 'Não entrou: ') + (e && e.message ? e.message : 'erro inesperado');
  }
  function wireSync() {
    async function doAuth(create) {
      const email = (document.getElementById('syncEmail').value || '').trim();
      const pass = document.getElementById('syncPass').value || '';
      if (!email || !pass) { syncStatus('Preencha e-mail e senha da conta (a mesma do nutriOS).'); return; }
      try {
        syncStatus(create ? 'Criando conta…' : 'Entrando…');
        if (create) await LifeCloud.signUp(email, pass); else await LifeCloud.signIn(email, pass);
        document.getElementById('syncPass').value = '';
        renderSyncUI();
        if (LifeCloud.isLoggedIn()) await syncNow('login');
        else syncStatus('Conta criada. Se pedir confirmação, confirme o e-mail e entre aqui de novo.');
      } catch (e) { syncStatus(friendlyAuthError(e, create)); }
    }
    document.getElementById('syncLoginBtn').addEventListener('click', () => doAuth(false));
    ['syncEmail', 'syncPass'].forEach(id => document.getElementById(id).addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); doAuth(false); } }));
    document.getElementById('syncNewPass').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); document.getElementById('syncResetBtn').click(); } });
    document.getElementById('syncSignupBtn').addEventListener('click', () => doAuth(true));
    document.getElementById('syncLogoutBtn').addEventListener('click', async () => { await LifeCloud.signOut(); renderSyncUI(); });
    document.getElementById('syncForgotBtn').addEventListener('click', async () => {
      const email = (document.getElementById('syncEmail').value || '').trim();
      if (!email) { syncStatus('Digite seu e-mail no campo acima e toque de novo em Esqueci minha senha.'); return; }
      try {
        syncStatus('Enviando link de recuperação…');
        await LifeCloud.requestPasswordReset(email);
        syncStatus('Link enviado para ' + email + '. Abra o e-mail neste aparelho, toque no link e defina a nova senha aqui. Vale para LifeOS e nutriOS.');
      } catch (e) { syncStatus(friendlyAuthError(e, false)); }
    });
    document.getElementById('syncResetBtn').addEventListener('click', async () => {
      const pass = document.getElementById('syncNewPass').value || '';
      if (pass.length < 6) { syncStatus('Nova senha curta demais: pelo menos 6 caracteres.'); return; }
      try {
        syncStatus('Salvando nova senha…');
        await LifeCloud.updatePassword(pass);
        document.getElementById('syncNewPass').value = '';
        document.getElementById('syncResetBox').hidden = true;
        renderSyncUI();
        if (LifeCloud.isLoggedIn()) await syncNow('reset');
        else syncStatus('Senha trocada. Agora entre com o e-mail e a nova senha.');
      } catch (e) { syncStatus(friendlyAuthError(e, false)); }
    });
    document.getElementById('syncNowBtn').addEventListener('click', () => syncNow('manual'));
    let recovery = false;
    try { recovery = window.LifeCloud && LifeCloud.consumeAuthHash() === 'recovery'; } catch (e) {}
    if (recovery) {
      selectTab('ajustes');
      document.getElementById('syncResetBox').hidden = false;
      syncStatus('Link de recuperação reconhecido: defina a nova senha abaixo.');
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) syncNow('visible'); });
    window.addEventListener('online', () => syncNow('online'));
    renderSyncUI();
    if (window.LifeCloud && LifeCloud.isLoggedIn()) syncNow('open');
  }

  /* ---------- init (sem save(): abrir não finge edição) ---------- */
  applySettings();
  syncSettingsUI();
  let savedTab = 'hoje';
  try { savedTab = sessionStorage.getItem('lifeos-tab') || 'hoje'; } catch (e) {}
  if (SECTION_NAMES[savedTab] && savedTab !== 'hoje') selectTab(savedTab); else rerenderAll();
  loadRotation();
  wireSync();
  let knownDay = todayKey(), knownHour = new Date().getHours();
  setInterval(() => {
    const day = todayKey(), hour = new Date().getHours();
    if (day !== knownDay) {
      knownDay = day; knownHour = hour;
      state = prepareState(state); /* virada arquiva antes de zerar */
      persistLocal(); rerenderAll(); loadRotation();
    } else if (hour !== knownHour) {
      knownHour = hour;
      renderGreeting(); renderRoutine();
    }
  }, 30000);
})();

/* v26 luz ambiente: data-ambient pela hora local (madrugada/manha/tarde/
   noite), atualiza a cada 15 min e ao voltar para a aba. Só muda o tint da
   aurora no CSS — o tema manual (data-theme) não é tocado. */
;(function () {
  'use strict';
  function periodo(hora) {
    if (hora < 5) return 'madrugada';
    if (hora < 12) return 'manha';
    if (hora < 18) return 'tarde';
    return 'noite';
  }
  function aplicar() {
    document.body.setAttribute('data-ambient', periodo(new Date().getHours()));
  }
  aplicar();
  setInterval(aplicar, 15 * 60 * 1000);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) aplicar();
  });
})();

/* ===== Top3 design aprovado 01/01/2027 (60fps/BoardUI/Bencho) ===== */
;(function(){
'use strict';
if(window.__bzTop3)return;window.__bzTop3=true;
var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function vibrate(ms){try{if(navigator.vibrate)navigator.vibrate(ms);}catch(e){}}

/* Press-hold que acelera: segurar repete cada vez mais rápido. */
function holdRepeat(btn,fn){
  var t1=null,t2=null,repeated=false,delay=190;
  function stop(){clearTimeout(t1);clearInterval(t2);t1=t2=null;}
  btn.addEventListener('pointerdown',function(ev){
    if(ev.pointerType==='mouse'&&ev.button!==0)return;
    repeated=false;delay=190;
    t1=setTimeout(function tick(){
      repeated=true;fn();
      delay=Math.max(60,delay-28);
      t2=setTimeout(tick,delay);
    },460);
  });
  ['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(function(n){btn.addEventListener(n,stop);});
  btn.addEventListener('click',function(ev){
    if(repeated){ev.preventDefault();ev.stopImmediatePropagation();repeated=false;}
  },true);
}
/* LifeOS: +5% / +10 min segurando (delegação, itens rerenderizam) */
document.addEventListener('pointerdown',function(ev){
  var btn=ev.target.closest&&ev.target.closest('[data-action="book-plus5"],[data-action="book-plus10"]');
  if(!btn||btn.__bzHold)return;btn.__bzHold=true;
  holdRepeat(btn,function(){btn.click();});
  btn.dispatchEvent(new PointerEvent('pointerdown',{bubbles:false,pointerType:ev.pointerType,button:0}));
},true);

/* Swipe pra concluir (desfazer fica no fluxo existente de cada app).
   LifeOS: prioridade -> check (toast Desfazer). nutriOS: série -> check (swipe de novo desmarca). */
var swipe=null;
document.addEventListener('pointerdown',function(ev){
  if(swipe||(ev.pointerType==='mouse'&&ev.button!==0))return;
  if(ev.target.closest('button,input,select,textarea,a,[data-drag-handle]'))return;
  var el=ev.target.closest&&ev.target.closest('.todo-item,.portal-set');
  if(!el)return;
  swipe={el:el,id:ev.pointerId,x0:ev.clientX,y0:ev.clientY,dx:0,lock:false};
  el.classList.add('bz-swipe');
});
document.addEventListener('pointermove',function(ev){
  if(!swipe||ev.pointerId!==swipe.id)return;
  var dx=ev.clientX-swipe.x0,dy=ev.clientY-swipe.y0;
  if(!swipe.lock){
    if(Math.abs(dx)<10&&Math.abs(dy)<10)return;
    if(Math.abs(dy)>Math.abs(dx)){swipe.el.classList.remove('bz-swipe');swipe=null;return;}
    swipe.lock=true;swipe.el.classList.add('is-swiping');
  }
  swipe.dx=Math.max(-24,Math.min(110,dx));
  if(!reduced)swipe.el.style.transform='translateX('+swipe.dx+'px)';
  swipe.el.classList.toggle('bz-swipe-ready',swipe.dx>72);
},{passive:true});
function endSwipe(commit){
  if(!swipe)return;var s=swipe;swipe=null;
  s.el.classList.remove('is-swiping','bz-swipe-ready');
  s.el.style.transition=reduced?'':'transform .32s cubic-bezier(.22,1.36,.36,1)';
  s.el.style.transform='';
  setTimeout(function(){s.el.style.transition='';},340);
  if(commit&&s.dx>72){
    var btn=s.el.querySelector('[data-action="toggle"],[data-act="portal-check"]');
    if(btn){vibrate(10);btn.click();}
  }
}
document.addEventListener('pointerup',function(ev){if(swipe&&ev.pointerId===swipe.id)endSwipe(true);});
document.addEventListener('pointercancel',function(ev){if(swipe&&ev.pointerId===swipe.id)endSwipe(false);});

/* Bottom sheet: arrastar o topo do modal pra baixo fecha (snap/flick);
   soltar antes volta com mola. Só celular, onde o modal é sheet. */
var sheet=null;
document.addEventListener('pointerdown',function(ev){
  if(window.innerWidth>700||sheet)return;
  var head=ev.target.closest&&ev.target.closest('.modal-head');
  if(!head||ev.target.closest('button,input,select,textarea'))return;
  var modal=head.closest('.modal');if(!modal)return;
  sheet={modal:modal,id:ev.pointerId,y0:ev.clientY,dy:0,t0:Date.now()};
  modal.style.animation='none';modal.style.transition='none';
});
document.addEventListener('pointermove',function(ev){
  if(!sheet||ev.pointerId!==sheet.id)return;
  sheet.dy=Math.max(0,ev.clientY-sheet.y0);
  if(!reduced)sheet.modal.style.transform='translateY('+sheet.dy+'px)';
},{passive:true});
function endSheet(){
  if(!sheet)return;var s=sheet;sheet=null;
  var flick=s.dy>36&&(Date.now()-s.t0)<260;
  if(s.dy>96||flick){
    var close=s.modal.querySelector('[data-act="close-modal"]');
    s.modal.style.transform='';s.modal.style.transition='';
    if(close)close.click();
  }else{
    s.modal.style.transition=reduced?'':'transform .36s cubic-bezier(.22,1.36,.36,1)';
    s.modal.style.transform='';
    setTimeout(function(){s.modal.style.transition='';},380);
  }
}
document.addEventListener('pointerup',function(ev){if(sheet&&ev.pointerId===sheet.id)endSheet();});
document.addEventListener('pointercancel',function(ev){if(sheet&&ev.pointerId===sheet.id)endSheet();});

/* Bencho: stepper de carga com snap de 2,5 kg + press-hold.
   Portal do aluno (kg por série) e campo Carga do editor de exercício. */
function snap25(v){return Math.round(v/2.5)*2.5;}
function fmt(v){return String(Math.round(v*10)/10).replace('.',',');}
function stepLoad(input,dir){
  var raw=String(input.value||'').replace(',','.');
  var cur=parseFloat(raw);if(!isFinite(cur))cur=0;
  var next=snap25(cur+dir*2.5);if(next<0)next=0;
  input.value=input.type==='number'?String(next):fmt(next)+' kg';
  input.dispatchEvent(new Event('input',{bubbles:true}));
  input.dispatchEvent(new Event('change',{bubbles:true}));
  vibrate(6);
}
function enhanceLoad(input){
  if(!input||input.__bzStep)return;input.__bzStep=true;
  var wrap=document.createElement('span');wrap.className='bz-stepper';
  input.parentNode.insertBefore(wrap,input);wrap.appendChild(input);
  [-1,1].forEach(function(dir){
    var b=document.createElement('button');
    b.type='button';b.className='bz-step-btn';
    b.textContent=dir<0?'−2,5':'+2,5';
    b.setAttribute('aria-label',(dir<0?'Diminuir':'Aumentar')+' carga em 2,5 kg');
    if(dir<0)wrap.insertBefore(b,input);else wrap.appendChild(b);
    b.addEventListener('click',function(){stepLoad(input,dir);});
    holdRepeat(b,function(){stepLoad(input,dir);});
  });
}
function enhanceAll(){
  document.querySelectorAll('input[data-portal-kg],#form-edit-ex input[name="load"]').forEach(enhanceLoad);
}
enhanceAll();
var mo=new MutationObserver(function(){enhanceAll();});
mo.observe(document.body,{childList:true,subtree:true});
})();

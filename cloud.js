(function () {
  var CFG = window.LIFEOS_CONFIG || {};
  var URL = String(CFG.supabaseUrl || "").replace(/\/$/, "");
  var KEY = CFG.supabaseAnonKey || "";
  var SESSION_KEY = "lifeos_session_v1";

  function hasConfig() { return !!(URL && KEY); }
  function getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch (e) { return null; }
  }
  function setSession(s) {
    if (!s) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  }
  function user() { var s = getSession(); return s && s.user ? s.user : null; }
  function token() {
    var s = getSession();
    if (!s) return null;
    if (s.expires_at && Date.now() / 1000 > s.expires_at - 60) return null;
    return s.access_token || null;
  }
  function errFrom(body, status, fallback) {
    var msg = (body && (body.error_description || body.msg || body.message || body.error)) || fallback || ("Erro " + status);
    var err = new Error(msg);
    err.status = status;
    err.body = body;
    err.code = body && body.code;
    return err;
  }
  async function readBody(res) {
    var text = await res.text().catch(function () { return ""; });
    if (!text) return null;
    try { return JSON.parse(text); } catch (e) { return text; }
  }
  async function api(path, opts) {
    opts = opts || {};
    var headers = Object.assign({ "apikey": KEY, "Content-Type": "application/json" }, opts.headers || {});
    var t = token();
    if (t) headers["Authorization"] = "Bearer " + t;
    var res = await fetch(URL + path, Object.assign({}, opts, { headers: headers }));
    var body = await readBody(res);
    if (!res.ok) throw errFrom(body, res.status);
    return body;
  }
  async function refreshSession() {
    var s = getSession();
    if (!s || !s.refresh_token) return null;
    var res = await fetch(URL + "/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      headers: { "apikey": KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: s.refresh_token })
    });
    var body = await readBody(res);
    if (!res.ok || !body || !body.access_token) { setSession(null); return null; }
    var next = {
      access_token: body.access_token,
      refresh_token: body.refresh_token || s.refresh_token,
      expires_at: body.expires_at || (Math.floor(Date.now() / 1000) + (body.expires_in || 3600)),
      user: body.user || s.user
    };
    setSession(next);
    return next;
  }
  async function ensureSession() {
    if (token()) return getSession();
    return await refreshSession();
  }
  function saveAuthBody(body) {
    if (!body || !body.access_token) return;
    setSession({
      access_token: body.access_token,
      refresh_token: body.refresh_token,
      expires_at: body.expires_at || (Math.floor(Date.now() / 1000) + (body.expires_in || 3600)),
      user: body.user
    });
  }
  async function signUp(email, password) {
    var body = await api("/auth/v1/signup", {
      method: "POST",
      body: JSON.stringify({ email: email, password: password })
    });
    /* Conta já existente (ex.: criada no nutriOS, mesmo projeto): com
       confirmação de e-mail ligada o Supabase não dá erro — devolve o
       usuário sem sessão e com identities vazio. Sem isto o app dizia
       "conta criada" e a pessoa tentava entrar com senha que não bate. */
    var identities = body && body.user && body.user.identities;
    if (!body.access_token && Array.isArray(identities) && identities.length === 0) {
      var err = new Error("user_already_exists");
      err.code = "user_already_exists";
      throw err;
    }
    saveAuthBody(body);
    return body;
  }
  async function requestPasswordReset(email) {
    var redirect = window.location.origin + window.location.pathname;
    var res = await fetch(URL + "/auth/v1/recover?redirect_to=" + encodeURIComponent(redirect), {
      method: "POST",
      headers: { "apikey": KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ email: email })
    });
    var body = await readBody(res);
    if (!res.ok) throw errFrom(body, res.status, "Não foi possível enviar o e-mail de recuperação.");
    return true;
  }
  /* Link do e-mail de recuperação volta com #access_token=...&type=recovery.
     Guarda a sessão temporária e limpa o hash da barra de endereço. */
  function consumeAuthHash() {
    var hash = window.location.hash || "";
    if (hash.indexOf("access_token=") === -1) return null;
    var params = new URLSearchParams(hash.slice(1));
    var type = params.get("type") || "";
    var access = params.get("access_token");
    if (!access) return null;
    setSession({
      access_token: access,
      refresh_token: params.get("refresh_token") || null,
      expires_at: Math.floor(Date.now() / 1000) + (Number(params.get("expires_in")) || 3600),
      user: null
    });
    try { history.replaceState(null, "", window.location.pathname + window.location.search); } catch (e) {}
    return type;
  }
  async function updatePassword(newPassword) {
    var s = getSession();
    if (!s || !s.access_token) throw new Error("Sessão de recuperação expirada. Peça um novo link em Esqueci minha senha.");
    var res = await fetch(URL + "/auth/v1/user", {
      method: "PUT",
      headers: { "apikey": KEY, "Authorization": "Bearer " + s.access_token, "Content-Type": "application/json" },
      body: JSON.stringify({ password: newPassword })
    });
    var body = await readBody(res);
    if (!res.ok) throw errFrom(body, res.status, "Não foi possível trocar a senha.");
    if (body && body.id) { s.user = body; setSession(s); }
    return body;
  }
  async function signIn(email, password) {
    var res = await fetch(URL + "/auth/v1/token?grant_type=password", {
      method: "POST",
      headers: { "apikey": KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ email: email, password: password })
    });
    var body = await readBody(res);
    if (!res.ok) throw errFrom(body, res.status, "Não foi possível entrar.");
    saveAuthBody(body);
    return getSession();
  }
  async function signOut() {
    try {
      var s = await ensureSession();
      if (s && s.access_token) {
        await fetch(URL + "/auth/v1/logout", {
          method: "POST",
          headers: { "apikey": KEY, "Authorization": "Bearer " + s.access_token, "Content-Type": "application/json" }
        });
      }
    } catch (e) { /* ignore */ }
    setSession(null);
  }
  function authHeaders(s, prefer) {
    var h = {
      "apikey": KEY,
      "Authorization": "Bearer " + s.access_token,
      "Content-Type": "application/json"
    };
    if (prefer) h["Prefer"] = prefer;
    return h;
  }
  async function pullState() {
    var s = await ensureSession();
    if (!s || !s.user) return null;
    var res = await fetch(
      URL + "/rest/v1/life_states?select=state,settings,updated_at&user_id=eq." +
        encodeURIComponent(s.user.id) + "&order=updated_at.desc&limit=1",
      { headers: authHeaders(s) }
    );
    var body = await readBody(res);
    if (!res.ok) throw errFrom(body, res.status, "Erro ao baixar da nuvem.");
    return (Array.isArray(body) && body[0]) ? body[0] : null;
  }

  // v41 — upsert de verdade.
  // Bug anterior: PATCH com Prefer: return=minimal. Quando ainda não existe
  // linha em life_states, o PostgREST responde 204 (sucesso) afetando
  // 0 linhas, então o POST de criação nunca rodava e nada era salvo na
  // nuvem — o app mostrava "Sincronizado" sem ter sincronizado.
  async function pushState(state, settings) {
    var s = await ensureSession();
    if (!s || !s.user) return false;
    var uid = s.user.id;
    var payload = {
      user_id: uid,
      state: state,
      settings: settings || {},
      updated_at: new Date().toISOString()
    };

    // 1) Upsert atômico por user_id (cria ou atualiza numa chamada só).
    var res = await fetch(URL + "/rest/v1/life_states?on_conflict=user_id", {
      method: "POST",
      headers: authHeaders(s, "resolution=merge-duplicates,return=representation"),
      body: JSON.stringify(payload)
    });
    var body = await readBody(res);
    if (res.ok) {
      if (Array.isArray(body) && body.length) return true;
      throw new Error("Não foi possível salvar na nuvem: o servidor não confirmou a gravação.");
    }

    // 2) Fallback se user_id não tiver constraint única (42P10):
    //    PATCH conferindo as linhas afetadas; se 0, INSERT; se o INSERT
    //    bater em conflito (corrida entre aparelhos), PATCH de novo.
    var noUnique = res.status === 400 && body && body.code === "42P10";
    if (!noUnique) {
      throw errFrom(body, res.status, "Não foi possível salvar na nuvem.");
    }
    return await pushStateFallback(s, uid, payload);
  }

  async function patchState(s, uid, payload) {
    var res = await fetch(URL + "/rest/v1/life_states?user_id=eq." + encodeURIComponent(uid), {
      method: "PATCH",
      headers: authHeaders(s, "return=representation"),
      body: JSON.stringify({ state: payload.state, settings: payload.settings, updated_at: payload.updated_at })
    });
    var body = await readBody(res);
    if (!res.ok) throw errFrom(body, res.status, "Não foi possível salvar na nuvem (atualizar).");
    return Array.isArray(body) ? body.length : 0;
  }

  async function pushStateFallback(s, uid, payload) {
    var updated = await patchState(s, uid, payload);
    if (updated > 0) return true;
    var res = await fetch(URL + "/rest/v1/life_states", {
      method: "POST",
      headers: authHeaders(s, "return=representation"),
      body: JSON.stringify(payload)
    });
    var body = await readBody(res);
    if (res.ok) {
      if (Array.isArray(body) && body.length) return true;
      throw new Error("Não foi possível salvar na nuvem: o servidor não confirmou a gravação.");
    }
    if (res.status === 409) {
      // Outro aparelho criou a linha no meio do caminho: atualiza ela.
      payload.updated_at = new Date().toISOString();
      var again = await patchState(s, uid, payload);
      if (again > 0) return true;
    }
    throw errFrom(body, res.status, "Não foi possível salvar na nuvem (criar).");
  }


  async function pullInbox() {
    var s = await ensureSession();
    if (!s || !s.user) return [];
    var res = await fetch(URL + "/rest/v1/life_inbox?select=id,kind,payload,source,created_at&user_id=eq." +
      encodeURIComponent(s.user.id) + "&applied_at=is.null&order=created_at.asc&limit=50",
      { headers: authHeaders(s) });
    var body = await readBody(res);
    if (!res.ok) throw errFrom(body, res.status, "Erro ao ler a caixa do Jarvis.");
    return Array.isArray(body) ? body : [];
  }
  async function markInboxApplied(ids) {
    var s = await ensureSession();
    if (!s || !s.user || !ids || !ids.length) return false;
    var list = ids.map(function (id) { return '"' + String(id).replace(/"/g, "") + '"'; }).join(",");
    var res = await fetch(URL + "/rest/v1/life_inbox?id=in.(" + list + ")&user_id=eq." + encodeURIComponent(s.user.id), {
      method: "PATCH",
      headers: authHeaders(s, "return=representation"),
      body: JSON.stringify({ applied_at: new Date().toISOString() })
    });
    var body = await readBody(res);
    if (!res.ok) throw errFrom(body, res.status, "Erro ao confirmar a caixa do Jarvis.");
    return Array.isArray(body) && body.length > 0;
  }

  // v9: apagar tudo apaga também a linha da nuvem (senão o próximo pull ressuscita).
  async function deleteState() {
    var s = await ensureSession();
    if (!s || !s.user) return false;
    var res = await fetch(URL + "/rest/v1/life_states?user_id=eq." + encodeURIComponent(s.user.id), {
      method: "DELETE",
      headers: authHeaders(s, "return=representation")
    });
    var body = await readBody(res);
    if (!res.ok) throw errFrom(body, res.status, "Não foi possível apagar os dados da nuvem.");
    return true;
  }

  async function testConnection() {
    var results = [];
    results.push({ item: "URL configurada", ok: !!URL, info: URL || "não configurada" });
    results.push({ item: "Chave anônima configurada", ok: !!KEY, info: KEY ? KEY.substring(0, 20) + "…" : "não configurada" });
    try {
      var res = await fetch(URL + "/rest/v1/life_states?select=count&limit=1", {
        headers: { "apikey": KEY }
      });
      results.push({ item: "Tabela life_states acessível", ok: res.ok, info: res.ok ? "OK" : "Erro " + res.status });
      if (!res.ok) {
        var b = await readBody(res);
        results.push({ item: "Detalhe da tabela", ok: false, info: (b && b.message) || "sem detalhe" });
      }
    } catch (e) {
      results.push({ item: "Tabela life_states acessível", ok: false, info: e.message });
    }
    try {
      var s = getSession();
      results.push({ item: "Sessão ativa", ok: !!(s && s.user), info: s && s.user ? s.user.email : "não logado" });
    } catch (e) {
      results.push({ item: "Sessão ativa", ok: false, info: e.message });
    }
    return results;
  }

  window.LifeCloud = {
    hasConfig: hasConfig,
    getSession: getSession,
    user: user,
    isLoggedIn: function () { var s = getSession(); return !!(s && s.user); },
    signUp: signUp,
    requestPasswordReset: requestPasswordReset,
    consumeAuthHash: consumeAuthHash,
    updatePassword: updatePassword,
    signIn: signIn,
    signOut: signOut,
    ensureSession: ensureSession,
    pullState: pullState,
    pushState: pushState,
    deleteState: deleteState,
    pullInbox: pullInbox,
    markInboxApplied: markInboxApplied,
    testConnection: testConnection
  };
})();

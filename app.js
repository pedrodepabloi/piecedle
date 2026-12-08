(() => {
  "use strict";

  const CHARS = window.CHARACTERS;          // buscables hoy
  const ALL = window.ALL_CHARACTERS;         // todos (calendario)
  const BY_ID = Object.fromEntries(ALL.map((c) => [c.id, c]));
  const ARCS = window.ARCS;
  const EPOCH = window.GAME_EPOCH;   // día 0 del juego (definido en data/characters.js)
  const RECENT_DAYS = 90;            // un personaje no se repite dentro de esta ventana
  const HINT_EPITHET_AT = 5;
  const HINT_INITIALS_AT = 9;
  const STORE = "piecedle:v2";

  // ------------------------------------------------------------------
  // Utilidades
  // ------------------------------------------------------------------
  const $ = (id) => document.getElementById(id);

  const normalize = (s) =>
    s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function localDateKey(d = new Date()) {
    const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, "0"), dd = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${dd}`;
  }

  function dayNumber(d = new Date()) {
    return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - EPOCH) / 86400000);
  }

  // ------------------------------------------------------------------
  // Calendario del personaje del día
  // Cada día se elige, entre los personajes habilitados ese día, el que
  // obtiene el puntaje más alto en un hash (nombre, día), excluyendo a los
  // que salieron en los últimos RECENT_DAYS días. Como solo depende de los
  // personajes habilitados en cada fecha, agregar uno con { desde: fecha
  // futura } no cambia ningún día anterior a esa fecha.
  // ------------------------------------------------------------------
  function fnv1a(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }
  const baseHash = Object.fromEntries(ALL.map((c) => [c.id, fnv1a(c.id)]));
  const score = (c, day) => mulberry32(baseHash[c.id] ^ Math.imul(day + 1, 0x9e3779b1))();

  const schedule = []; // ids por día, desde el día 0
  function characterForDay(day) {
    if (day < 0) day = 0;
    for (let d = schedule.length; d <= day; d++) {
      const eligible = ALL.filter((c) => c.since <= d && d < c.until);
      const window_ = Math.max(0, Math.min(RECENT_DAYS, eligible.length - 1));
      const recent = new Set(schedule.slice(Math.max(0, d - window_), d));
      let best = null, bestScore = -1;
      for (const c of eligible) {
        if (recent.has(c.id)) continue;
        const s = score(c, d);
        if (s > bestScore) { bestScore = s; best = c; }
      }
      schedule.push(best ? best.id : schedule[d - 1]);
    }
    return BY_ID[schedule[day]];
  }

  function hashColor(str) {
    let h = 0;
    for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return `hsl(${h % 360} 55% 38%)`;
  }

  function initials(name) {
    const parts = name.replace(/["()]/g, "").split(/\s+/).filter((p) => !/^[A-Z]\.$/.test(p));
    return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : parts[0][1] || "")).toUpperCase();
  }

  // Imágenes que ya fallaron, para no volver a pedirlas
  const brokenImages = new Set();

  function avatarEl(c, cls = "avatar") {
    const el = document.createElement("div");
    el.className = cls;
    el.style.background = `linear-gradient(135deg, ${hashColor(c.name)}, ${hashColor(c.affiliation)})`;
    el.textContent = initials(c.name);
    el.title = c.name;
    const src = window.characterImage ? window.characterImage(c) : null;
    if (src && !brokenImages.has(src)) {
      const img = new Image();
      img.alt = c.name;
      img.onload = () => { el.textContent = ""; el.appendChild(img); el.classList.add("has-img"); };
      img.onerror = () => brokenImages.add(src);
      img.src = src;
    }
    return el;
  }

  // Abrevia: 3000000000 → 3B · 1374000000 → 1.374B · 366000000 → 366M · 1500 → 1.5K
  function abbrevBounty(b) {
    const units = [[1e9, "B"], [1e6, "M"], [1e3, "K"]];
    for (const [v, u] of units) if (b >= v) return `${parseFloat((b / v).toFixed(3))}${u}`;
    return String(b);
  }
  const fmtBounty = (b) => `฿${abbrevBounty(b)}`;
  const fmtHeight = (h) => (h >= 1000 ? `${(h / 100).toLocaleString("es-CL", { maximumFractionDigits: 1 })} m` : `${h} cm`);
  const fmtGender = (g) => (g === "M" ? "Masculino" : "Femenino");
  const HAKI_EMOJI = { "Observación": ["👀", "obs"], "Armadura": ["💪", "arm"], "Rey": ["👑", "rey"] };
  const fmtHaki = (arr) => (arr.length ? arr.map((h) => HAKI_EMOJI[h][0]).join(" ") : "Ninguno");
  function bountyNode(b) {
    const wrap = document.createElement("span");
    wrap.className = "val bounty";
    wrap.title = `${b.toLocaleString("es-CL")} berries`;
    const ic = document.createElement("span");
    ic.className = "berry";
    ic.textContent = "฿";
    wrap.append(ic, abbrevBounty(b));
    return wrap;
  }
  function hakiNode(arr) {
    const wrap = document.createElement("span");
    wrap.className = "val haki-icons";
    if (!arr.length) { wrap.className = "val"; wrap.textContent = "Ninguno"; return wrap; }
    arr.forEach((h) => {
      const e = document.createElement("span");
      e.className = `haki-${HAKI_EMOJI[h][1]}`;
      e.textContent = HAKI_EMOJI[h][0];
      e.title = `Haki de ${h}`;
      wrap.appendChild(e);
    });
    wrap.title = arr.join(", ");
    return wrap;
  }

  // ------------------------------------------------------------------
  // Comparación
  // ------------------------------------------------------------------
  function cmpExact(a, b) { return a === b ? "ok" : "bad"; }

  function cmpSet(a, b) {
    const A = new Set(a), B = new Set(b);
    if (A.size === B.size && [...A].every((x) => B.has(x))) return "ok";
    if ([...A].some((x) => B.has(x))) return "partial";
    return "bad";
  }

  function cmpNum(guess, target) {
    if (guess === target) return { status: "ok", arrow: "" };
    return { status: "bad", arrow: target > guess ? "⬆️" : "⬇️" };
  }

  function compare(g, t) {
    const bounty = cmpNum(g.bounty, t.bounty);
    const height = cmpNum(g.height, t.height);
    const arc = cmpNum(g.arc, t.arc);
    return [
      { status: cmpExact(g.gender, t.gender), text: fmtGender(g.gender) },
      { status: cmpExact(g.affiliation, t.affiliation), text: g.affiliation },
      { status: cmpExact(g.fruit, t.fruit), text: g.fruit },
      { status: cmpSet(g.haki, t.haki), text: fmtHaki(g.haki), node: hakiNode(g.haki) },
      { ...bounty, text: fmtBounty(g.bounty), node: bountyNode(g.bounty) },
      { ...height, text: fmtHeight(g.height) },
      { status: cmpExact(g.origin, t.origin), text: g.origin },
      { ...arc, text: ARCS[g.arc] },
    ];
  }

  // ------------------------------------------------------------------
  // Estado
  // ------------------------------------------------------------------
  function loadStore() {
    try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; }
  }
  function saveStore(s) {
    try { localStorage.setItem(STORE, JSON.stringify(s)); } catch { /* modo privado */ }
  }

  let store = loadStore();
  // Migración: conservar estadísticas de la versión anterior (el progreso diario se guardaba por posición)
  if (!store.stats) {
    try { const old = JSON.parse(localStorage.getItem("piecedle:v1")); if (old?.stats) { store.stats = old.stats; store.seenHelp = old.seenHelp; } } catch {}
  }
  store.days = store.days || {};
  store.stats = store.stats || { played: 0, wins: 0, streak: 0, best: 0, totalTries: 0, lastWinDay: null };

  let target = null;
  let guesses = [];   // ids
  let won = false;
  let today = dayNumber();
  let todayKey = localDateKey();
  let hintShown = 0;

  function startDaily() {
    today = dayNumber();
    todayKey = localDateKey();
    target = characterForDay(today);
    guesses = (store.days[todayKey]?.guesses || []).filter((id) => BY_ID[id]);
    won = guesses.includes(target.id);
    renderAll();
  }

  function persist() {
    store.days[todayKey] = { guesses, won };
    saveStore(store);
  }

  function recordWin() {
    const s = store.stats;
    s.played += 1;
    s.wins += 1;
    s.totalTries += guesses.length;
    s.streak = s.lastWinDay === today - 1 ? s.streak + 1 : 1;
    s.best = Math.max(s.best, s.streak);
    s.lastWinDay = today;
    saveStore(store);
  }

  // ------------------------------------------------------------------
  // Render
  // ------------------------------------------------------------------
  function renderRow(c, animate = true) {
    const row = document.createElement("div");
    row.className = "row";
    const nameCell = document.createElement("div");
    nameCell.className = "cell name " + (c.id === target.id ? "ok" : "");
    nameCell.appendChild(avatarEl(c));
    const tip = document.createElement("span");
    tip.className = "tip";
    tip.textContent = c.name;
    nameCell.appendChild(tip);
    if (!animate) nameCell.style.animation = "none";
    row.appendChild(nameCell);

    compare(c, target).forEach((r, i) => {
      const cell = document.createElement("div");
      cell.className = `cell ${r.status}${r.small ? " small" : ""}`;
      if (animate) cell.style.animationDelay = `${(i + 1) * 0.22}s`;
      else cell.style.animation = "none";
      if (r.arrow) {
        const ar = document.createElement("span");
        ar.className = "arrow";
        ar.textContent = r.arrow === "⬆️" ? "▲" : "▼";
        cell.appendChild(ar);
      }
      if (r.node) cell.appendChild(r.node);
      else {
        const v = document.createElement("span");
        v.className = "val";
        v.textContent = r.text;
        cell.appendChild(v);
      }
      row.appendChild(cell);
    });
    return row;
  }

  function renderBoard(animateLast = false) {
    const board = $("board");
    board.querySelectorAll(".row:not(.head)").forEach((r) => r.remove());
    // más reciente arriba
    [...guesses].reverse().forEach((id, i) => {
      board.appendChild(renderRow(BY_ID[id], animateLast && i === 0));
    });
  }

  function renderHints() {
    const n = guesses.length;
    const h1 = $("hint-1"), h2 = $("hint-2");
    const set = (el, at) => {
      const left = at - n;
      const unlocked = left <= 0 || won;
      el.classList.toggle("unlocked", unlocked);
      el.querySelector(".hint-lock").textContent = unlocked ? "¡Disponible!" : `en ${left} intento${left === 1 ? "" : "s"}`;
    };
    set(h1, HINT_EPITHET_AT);
    set(h2, HINT_INITIALS_AT);
    const rv = $("hint-reveal");
    if (hintShown === 1) { rv.hidden = false; rv.textContent = target.epithet ? `Epíteto: “${target.epithet}”` : "Este personaje no tiene epíteto conocido 😉"; }
    else if (hintShown === 2) { rv.hidden = false; rv.textContent = `Iniciales: ${initials(target.name)}`; }
    else rv.hidden = true;
  }

  function renderWin() {
    const box = $("win-box");
    box.hidden = !won;
    $("search-box").style.display = won ? "none" : "";
    if (!won) return;
    $("win-title").textContent = "¡Lo lograste!";
    const av = $("win-avatar");
    av.replaceWith(Object.assign(avatarEl(target, "avatar big"), { id: "win-avatar" }));
    $("win-name").textContent = target.name;
    $("win-epithet").textContent = target.epithet ? `“${target.epithet}”` : "";
    $("win-sub").textContent = `Lo adivinaste en ${guesses.length} intento${guesses.length === 1 ? "" : "s"}.`;
  }

  function renderAll(animateLast = false) {
    $("attempts").textContent = guesses.length;
    $("pool-size").textContent = CHARS.length;
    hintShown = 0;
    renderBoard(animateLast);
    renderHints();
    renderWin();
    const y = characterForDay(today - 1);
    $("yesterday").textContent = `El personaje de ayer fue: ${y.name}`;
  }

  // ------------------------------------------------------------------
  // Adivinar
  // ------------------------------------------------------------------
  function guess(c) {
    if (won || !c || guesses.includes(c.id)) return;
    guesses.push(c.id);
    if (c.id === target.id) won = true;
    persist();
    $("attempts").textContent = guesses.length;
    renderBoard(true);
    renderHints();
    if (won) {
      recordWin();
      setTimeout(renderWin, 9 * 220 + 300);
    }
    $("guess-input").value = "";
    closeSuggestions();
  }

  // ------------------------------------------------------------------
  // Autocompletar
  // ------------------------------------------------------------------
  const input = $("guess-input");
  const list = $("suggestions");
  let current = [];
  let activeIdx = 0;
  const searchIndex = CHARS.map((c) => ({ c, key: normalize(`${c.name} ${c.epithet}`) }));

  function findMatches(q) {
    const nq = normalize(q);
    if (!nq) return [];
    const words = nq.split(" ");
    return searchIndex
      .filter(({ c, key }) => !guesses.includes(c.id) && words.every((w) => key.includes(w)))
      .map(({ c, key }) => ({ c, score: (normalize(c.name).startsWith(nq) ? 0 : key.split(" ").some((k) => k.startsWith(words[0])) ? 1 : 2) }))
      .sort((a, b) => a.score - b.score || a.c.name.localeCompare(b.c.name))
      .slice(0, 8)
      .map((x) => x.c);
  }

  function renderSuggestions() {
    current = findMatches(input.value);
    activeIdx = 0;
    list.innerHTML = "";
    if (!current.length) { list.hidden = true; return; }
    current.forEach((c, i) => {
      const li = document.createElement("li");
      if (i === activeIdx) li.classList.add("active");
      li.appendChild(avatarEl(c));
      const t = document.createElement("div");
      t.innerHTML = `<div></div><div class="s-epi"></div>`;
      t.children[0].textContent = c.name;
      t.children[1].textContent = c.epithet;
      li.appendChild(t);
      li.addEventListener("mousedown", (e) => { e.preventDefault(); guess(c); });
      list.appendChild(li);
    });
    list.hidden = false;
  }

  function closeSuggestions() { list.hidden = true; current = []; }

  function moveActive(d) {
    if (!current.length) return;
    activeIdx = (activeIdx + d + current.length) % current.length;
    [...list.children].forEach((li, i) => li.classList.toggle("active", i === activeIdx));
    list.children[activeIdx].scrollIntoView({ block: "nearest" });
  }

  input.addEventListener("input", renderSuggestions);
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); moveActive(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); moveActive(-1); }
    else if (e.key === "Enter") { e.preventDefault(); if (current.length) guess(current[activeIdx]); }
    else if (e.key === "Escape") closeSuggestions();
  });
  input.addEventListener("blur", () => setTimeout(closeSuggestions, 120));
  $("guess-btn").addEventListener("click", () => {
    const m = findMatches(input.value);
    if (m.length) guess(m[0]); else toast("Personaje no encontrado");
  });

  // ------------------------------------------------------------------
  // Pistas, compartir, modos, diálogos
  // ------------------------------------------------------------------
  $("hint-1").addEventListener("click", () => {
    if (!$("hint-1").classList.contains("unlocked")) return;
    hintShown = hintShown === 1 ? 0 : 1; renderHints();
  });
  $("hint-2").addEventListener("click", () => {
    if (!$("hint-2").classList.contains("unlocked")) return;
    hintShown = hintShown === 2 ? 0 : 2; renderHints();
  });

  function shareText() {
    const emoji = { ok: "🟩", partial: "🟧", bad: "🟥" };
    const lines = guesses.map((id) => compare(BY_ID[id], target).map((r) => emoji[r.status]).join(""));
    const shown = lines.length > 6 ? [...lines.slice(0, 5), `… +${lines.length - 5} más`] : lines;
    const title = `Piecedle #${today + 1}`;
    return `${title} — ${guesses.length} intento${guesses.length === 1 ? "" : "s"} 🏴‍☠️\n${shown.join("\n")}\n${location.href.split("#")[0]}`;
  }

  $("share-btn").addEventListener("click", async () => {
    const text = shareText();
    try {
      if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); toast("¡Copiado al portapapeles!"); }
    } catch { toast("No se pudo compartir"); }
  });


  $("btn-help").addEventListener("click", () => $("help-dialog").showModal());
  $("btn-stats").addEventListener("click", () => {
    const s = store.stats;
    const streakAlive = s.lastWinDay === today || s.lastWinDay === today - 1;
    $("st-played").textContent = s.played;
    $("st-streak").textContent = streakAlive ? s.streak : 0;
    $("st-best").textContent = s.best;
    $("st-avg").textContent = s.wins ? (s.totalTries / s.wins).toFixed(1) : "–";
    $("stats-dialog").showModal();
  });

  let toastTimer;
  function toast(msg) {
    const t = $("toast");
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.hidden = true), 2000);
  }

  // Cuenta regresiva + cambio de día automático
  setInterval(() => {
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const diff = Math.max(0, next - now);
    const h = String(Math.floor(diff / 3600000)).padStart(2, "0");
    const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
    const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
    $("countdown").textContent = `${h}:${m}:${s}`;
    if (localDateKey(now) !== todayKey) startDaily();
  }, 1000);

  // Primera visita → mostrar ayuda
  if (!store.seenHelp) { store.seenHelp = true; saveStore(store); $("help-dialog").showModal(); }

  // Exponer para depuración en consola
  window.piecedle = { characterForDay, dayNumber, CHARS, ALL };

  startDaily();
})();

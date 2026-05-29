// ==============================
// PhrasePocket App (All Pages)
// Auth + Drawer + Data + Features (Safe single-load)
// ==============================

(() => {
  // Prevent "Identifier has already been declared" if app.js loads twice
  if (window.__PP_APP_LOADED__) return;
  window.__PP_APP_LOADED__ = true;

  const PREVIEW_LIMIT = 4;

  // LocalStorage keys
  const LS = {
    lang: "pp_lang",
    fav: "pp_favorites",
    learned: "pp_learned",
    cat: "pp_category",
    users: "pp_users",
    session: "pp_session",
  };

  const $ = (s, r = document) => r.querySelector(s);

  // ---------- Dataset (from data.js) ----------
  const DATA = {
    languages: Array.isArray(window.PP_LANGUAGES) ? window.PP_LANGUAGES : [],
    categories: Array.isArray(window.PP_CATEGORIES) ? window.PP_CATEGORIES : [],
    phrases: Array.isArray(window.PP_PHRASES) ? window.PP_PHRASES : [],
  };

  // ---------- Storage helpers ----------
  function getJSON(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      return v ?? fallback;
    } catch {
      return fallback;
    }
  }
  function setJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getLang() {
    return localStorage.getItem(LS.lang) || "es";
  }
  function setLang(v) {
    localStorage.setItem(LS.lang, v);
  }

  function getCategory() {
    return localStorage.getItem(LS.cat) || "all";
  }
  function setCategory(v) {
    localStorage.setItem(LS.cat, v);
  }

  // ---------- Auth: session validation ----------
  function normalizeEmail(email) {
    return String(email || "").trim().toLowerCase();
  }

  function getUsers() {
    const users = getJSON(LS.users, []);
    if (!Array.isArray(users)) return [];
    return users.map((u) => ({ ...u, email: normalizeEmail(u.email) }));
  }

  function getSessionRaw() {
    return getJSON(LS.session, null);
  }

  function clearSession() {
    localStorage.removeItem(LS.session);
  }

  // Session valid only if the email exists in pp_users
  function getValidSession() {
    const s = getSessionRaw();
    if (!s || typeof s.email !== "string") return null;

    const email = normalizeEmail(s.email);
    const users = getUsers();
    const exists = users.some((u) => normalizeEmail(u.email) === email);

    if (!exists) {
      clearSession();
      return null;
    }

    if (s.email !== email) setJSON(LS.session, { ...s, email });
    return { ...s, email };
  }

  function isLoggedIn() {
    return !!getValidSession();
  }

  function getActiveUserEmail() {
    return getValidSession()?.email || null;
  }

  // Store favorites/learned per-user if logged in; else fallback to device
  function userKey(base) {
    const email = getActiveUserEmail();
    return email ? `${base}__${email}` : base;
  }

  function getFav() {
    return new Set(getJSON(userKey(LS.fav), []));
  }
  function setFav(set) {
    setJSON(userKey(LS.fav), [...set]);
  }

  function getLearned() {
    return new Set(getJSON(userKey(LS.learned), []));
  }
  function setLearned(set) {
    setJSON(userKey(LS.learned), [...set]);
  }

  // ---------- Online indicator ----------
  function updateOnline() {
    const dot = $("#onlineDot");
    const label = $("#onlineLabel");
    if (!dot || !label) return;

    const online = navigator.onLine;
    dot.classList.toggle("offline", !online);
    label.textContent = online ? "Online" : "Offline";
  }

  // ---------- Active nav highlighting ----------
  function setActiveNav() {
    const path = (location.pathname.split("/").pop() || "").toLowerCase();
    if (!path) return;

    document.querySelectorAll(".tabs a").forEach((a) => {
      const href = (a.getAttribute("href") || "").toLowerCase();
      a.classList.toggle("active", href === path);
    });

    const drawer = $("#drawer");
    if (drawer) {
      drawer.querySelectorAll("a").forEach((a) => {
        const href = (a.getAttribute("href") || "").toLowerCase();
        a.classList.toggle("active", href === path);
        if (href === path) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      });
    }
  }

  // ---------- Drawer (mobile) ----------
  function initDrawer() {
    const page = document.body?.dataset?.page;

    // Disable drawer on auth pages
    if (page === "login" || page === "register") {
      const openBtn = document.getElementById("openMenu");
      const overlay = document.getElementById("drawerOverlay");
      const drawer = document.getElementById("drawer");
      if (openBtn) openBtn.style.display = "none";
      if (overlay) overlay.style.display = "none";
      if (drawer) drawer.style.display = "none";
      return;
    }

    const openMenu = $("#openMenu");
    const closeMenu = $("#closeMenu");
    const drawer = $("#drawer");
    const overlay = $("#drawerOverlay");
    if (!openMenu || !drawer || !overlay) return;

    if (!openMenu.getAttribute("aria-label")) openMenu.setAttribute("aria-label", "Open menu");
    if (closeMenu && !closeMenu.getAttribute("aria-label")) closeMenu.setAttribute("aria-label", "Close menu");

    const focusablesSelector =
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

    let lastFocused = null;

    const open = () => {
      lastFocused = document.activeElement;
      drawer.classList.add("open");
      overlay.classList.add("open");
      document.body.style.overflow = "hidden";
      drawer.querySelector(focusablesSelector)?.focus();
    };

    const close = () => {
      drawer.classList.remove("open");
      overlay.classList.remove("open");
      document.body.style.overflow = "";
      lastFocused?.focus?.();
    };

    openMenu.addEventListener("click", open);
    overlay.addEventListener("click", close);
    closeMenu?.addEventListener("click", close);
    drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("open")) close();
    });

    // Focus trap
    document.addEventListener("keydown", (e) => {
      if (!drawer.classList.contains("open")) return;
      if (e.key !== "Tab") return;

      const focusables = [...drawer.querySelectorAll(focusablesSelector)].filter(
        (el) => !el.hasAttribute("disabled") && el.offsetParent !== null
      );
      if (!focusables.length) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  // ---------- Auth UI Toggle ----------
  function initAuthUI() {
    const loggedIn = isLoggedIn();

    const sets = [
      { login: "#authLoginLinkDrawer", register: "#authRegisterLinkDrawer", logout: "#authLogoutLinkDrawer" },
      { login: "#authLoginLinkTabs", register: "#authRegisterLinkTabs", logout: "#authLogoutLinkTabs" },
      // older/single IDs support
      { login: "#authLoginLink", register: "#authRegisterLink", logout: "#authLogoutLink" },
    ];

    const logoutHandler = (e) => {
      e.preventDefault();
      clearSession();
      window.location.href = "login.html";
    };

    sets.forEach(({ login, register, logout }) => {
      const loginEl = document.querySelector(login);
      const regEl = register ? document.querySelector(register) : null;
      const logoutEl = document.querySelector(logout);

      if (loginEl) loginEl.style.display = loggedIn ? "none" : "";
      if (regEl) regEl.style.display = loggedIn ? "none" : "";
      if (logoutEl) {
        logoutEl.style.display = loggedIn ? "" : "none";
        logoutEl.onclick = logoutHandler;
        logoutEl.setAttribute("href", "#");
        logoutEl.setAttribute("aria-label", "Logout");
      }
    });

    // If logged in, don’t stay on login/register
    const page = document.body?.dataset?.page;
    if (loggedIn && (page === "login" || page === "register")) {
      window.location.href = "index.html";
    }
  }

  // ---------- Speech ----------
function speak(text, langCode) {
  if (!("speechSynthesis" in window)) {
    alert("Speech not supported in this browser.");
    return;
  }

  const cleaned = String(text || "").trim();
  if (!cleaned) return;

  const map = { es: "es-ES", fr: "fr-FR", de: "de-DE", hi: "hi-IN" };
  const targetLang = map[langCode] || "en-US";

  const speakNow = () => {
    window.speechSynthesis.cancel();

    const u = new SpeechSynthesisUtterance(cleaned);
    u.lang = targetLang;
    u.rate = 0.95;
    u.pitch = 1;
    u.volume = 1;

    const voices = window.speechSynthesis.getVoices() || [];
    const match =
      voices.find(v => v.lang === targetLang) ||
      voices.find(v => v.lang?.toLowerCase().startsWith(targetLang.slice(0, 2).toLowerCase())) ||
      null;

    if (match) u.voice = match;

    window.speechSynthesis.speak(u);
  };

  // Voices can load late in Chrome — handle both cases
  const voices = window.speechSynthesis.getVoices();
  if (voices && voices.length) {
    speakNow();
  } else {
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.onvoiceschanged = null;
      speakNow();
    };
    // fallback
    setTimeout(speakNow, 250);
  }
}

  window.PP = { speak };

  // ✅ Auth API used by register.html
window.PP_AUTH = window.PP_AUTH || {};

window.PP_AUTH.registerUser = function ({ name, email, password }) {
  const cleanName = String(name || "").trim();
  const cleanEmail = String(email || "").trim().toLowerCase();

  if (!cleanName) return { ok: false, message: "Name is required." };
  if (!cleanEmail || !cleanEmail.includes("@")) return { ok: false, message: "Enter a valid email." };
  if (!password || password.length < 6) return { ok: false, message: "Password must be at least 6 characters." };

  const users = getJSON(LS.users, []);
  const exists = Array.isArray(users) && users.some(u => (u.email || "").toLowerCase() === cleanEmail);
  if (exists) return { ok: false, message: "This email is already registered. Please login." };

  const next = Array.isArray(users) ? users : [];
  next.push({ name: cleanName, email: cleanEmail, password, createdAt: Date.now() });
  setJSON(LS.users, next);

  return { ok: true, message: "Registered." };
};


  // ---------- Helpers ----------
  function langName(code) {
    const found = DATA.languages.find((l) => l.code === code);
    return found?.name || code.toUpperCase();
  }

  function categoryLabel(catId) {
    const found = DATA.categories.find((c) => c.id === catId);
    return found ? `${found.icon || ""} ${found.name}`.trim() : catId;
  }

  function phraseCard(p, langCode) {
    const fav = getFav();
    const learned = getLearned();
    const tr = p.t?.[langCode] || p.english;

    const isFav = fav.has(p.id);
    const isLearned = learned.has(p.id);

    return `
      <article class="item">
        <div class="item__top">
          <div class="item__title">
            <strong>${tr}</strong>
            <small>English: ${p.english}</small>
          </div>
          <div class="item__meta">${categoryLabel(p.category)}</div>
        </div>

        <div class="actions">
          <button class="btn primary" data-action="speak" data-id="${p.id}">🔊 Pronounce</button>
          <button class="btn ghost" data-action="fav" data-id="${p.id}">
            ${isFav ? "⭐ Saved" : "☆ Save"}
          </button>
          <button class="btn ghost" data-action="learned" data-id="${p.id}">
            ${isLearned ? "✅ Learned" : "☑ Mark learned"}
          </button>
          <a class="btn secondary" href="phrase.html?id=${encodeURIComponent(p.id)}">Details</a>
        </div>
      </article>
    `;
  }

  // ---------- Progress (shared) ----------
  function updateProgressUI() {
    const el = $("#progressText");
    if (!el) return;
    const learned = getLearned();
    el.textContent = `${learned.size} / ${DATA.phrases.length}`;
  }

  // ---------- Home ----------
  function initHome() {
    const langSel = $("#langSelect");
    const catSel = $("#catSelect");
    const search = $("#searchInput");
    const list = $("#phraseList"); // your new index.html does NOT have phraseList (and that's okay)

    if (!langSel || !catSel || !search) return;

    // language dropdown
    langSel.innerHTML = DATA.languages.map((l) => `<option value="${l.code}">${l.name}</option>`).join("");
    langSel.value = getLang();

    // category dropdown
    catSel.innerHTML =
      `<option value="all">All categories</option>` +
      DATA.categories.map((c) => `<option value="${c.id}">${c.icon || ""} ${c.name}</option>`).join("");
    catSel.value = getCategory();

    function render() {
      const langCode = langSel.value;
      const cat = catSel.value;
      const q = search.value.trim().toLowerCase();

      setLang(langCode);
      setCategory(cat);

      updateProgressUI();

      // If preview list isn’t on the page, stop here (no crash)
      if (!list) return;

      const filtered = DATA.phrases.filter((p) => {
        const matchesCat = cat === "all" || p.category === cat;
        const tr = (p.t?.[langCode] || p.english).toLowerCase();
        const matchesQ =
          !q ||
          p.english.toLowerCase().includes(q) ||
          tr.includes(q) ||
          (p.note || "").toLowerCase().includes(q);
        return matchesCat && matchesQ;
      });

      list.innerHTML = filtered.slice(0, PREVIEW_LIMIT).map((p) => phraseCard(p, langCode)).join("");

      if (filtered.length > PREVIEW_LIMIT) {
        list.innerHTML += `
          <div class="tip" style="margin-top:10px;">
            Showing ${PREVIEW_LIMIT} of ${filtered.length}. Use <strong>Categories</strong> to explore more.
          </div>
        `;
      }
    }

    langSel.addEventListener("change", render);
    catSel.addEventListener("change", render);
    search.addEventListener("input", render);

    // Card actions (only if phraseList exists)
    list?.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;

      const action = btn.dataset.action;
      const id = btn.dataset.id;
      const p = DATA.phrases.find((x) => x.id === id);
      if (!p) return;

      if (action === "speak") {
        speak(p.t?.[langSel.value] || p.english, langSel.value);
        return;
      }

      if (action === "fav") {
        const fav = getFav();
        fav.has(id) ? fav.delete(id) : fav.add(id);
        setFav(fav);
        render();
        return;
      }

      if (action === "learned") {
        const learned = getLearned();
        learned.has(id) ? learned.delete(id) : learned.add(id);
        setLearned(learned);
        render();
      }
    });

    $("#resetProgressBtn")?.addEventListener("click", () => {
      setLearned(new Set());
      updateProgressUI();
      render();
    });

    render();
  }

  // ---------- Languages ----------
  function initLanguages() {
    const wrap = $("#languageButtons");
    if (!wrap) return;

    const current = getLang();

    wrap.innerHTML = DATA.languages
      .map((l) => {
        const isActive = l.code === current;
        return `
          <button class="btn ${isActive ? "primary" : ""}" type="button" data-lang="${l.code}">
            ${l.name}${isActive ? " ✅" : ""}
          </button>
        `;
      })
      .join("");

    wrap.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-lang]");
      if (!b) return;
      setLang(b.dataset.lang);
      // update UI immediately
      initLanguages();
    });
  }

  // ---------- Favorites ----------
  function initFavorites() {
    const list = $("#favoritesList");
    const clearBtn = $("#clearFavBtn");
    if (!list) return;

    function render() {
      const lang = getLang();
      const fav = getFav();
      const items = DATA.phrases.filter((p) => fav.has(p.id));

      if (!items.length) {
        list.innerHTML = `<div class="tip">No favorites yet. Go to Categories and tap ☆ Save.</div>`;
        return;
      }
      list.innerHTML = items.map((p) => phraseCard(p, lang)).join("");
    }

    clearBtn?.addEventListener("click", () => {
      setFav(new Set());
      render();
    });

    list.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;

      const action = btn.dataset.action;
      const id = btn.dataset.id;
      const p = DATA.phrases.find((x) => x.id === id);
      if (!p) return;

      const lang = getLang();

      if (action === "speak") {
        speak(p.t?.[lang] || p.english, lang);
        return;
      }
      if (action === "fav") {
        const fav = getFav();
        fav.has(id) ? fav.delete(id) : fav.add(id);
        setFav(fav);
        render();
        return;
      }
      if (action === "learned") {
        const learned = getLearned();
        learned.has(id) ? learned.delete(id) : learned.add(id);
        setLearned(learned);
        updateProgressUI();
        render();
      }
    });

    render();
  }

  function initPronounce() {
  // Try common IDs first (adjust if yours are different)
  const input =
    document.getElementById("pronounceInput") ||
    document.getElementById("pronounceText") ||
    document.querySelector('input[type="text"], input[type="search"], textarea');

  const btn =
    document.getElementById("pronounceBtn") ||
    document.querySelector('button[type="button"], button[type="submit"], .btn');

  if (!input || !btn) return;

  const run = () => {
    const text = String(input.value || "").trim();
    if (!text) return alert("Please enter text to pronounce.");
    speak(text, getLang());
  };

  btn.addEventListener("click", run);

  // Enter key support
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      run();
    }
  });
}

  // ---------- Categories (grid + in-page phrases) ----------
  function initCategoriesGrid() {
    const grid = $("#categoryGrid");
    if (!grid) return;
    if (!DATA.categories.length) return;

    // prevent duplicate render
    if (grid.children && grid.children.length > 0) return;

    DATA.categories.forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn secondary";
      btn.style.justifyContent = "flex-start";
      btn.style.gap = "10px";
      btn.innerHTML = `<span aria-hidden="true">${c.icon || "📌"}</span><span>${c.name}</span>`;

      btn.addEventListener("click", () => {
        setCategory(c.id);

        const card = $("#categoryPhrasesCard");
        const title = $("#categoryTitle");
        const count = $("#categoryCount");
        const list = $("#categoryPhraseList");

        if (!card || !list) return;

        const lang = getLang();
        const phrases = DATA.phrases.filter((p) => p.category === c.id);

        if (title) title.textContent = c.name;
        if (count) count.textContent = String(phrases.length);

        list.innerHTML = "";

        phrases.forEach((p) => {
          const translated = p.t?.[lang] || p.english;
          const item = document.createElement("div");
          item.className = "item";

          const fav = getFav();
          const learned = getLearned();

          item.innerHTML = `
            <div class="item__top">
              <div class="item__title">
                <strong>${translated}</strong>
                <small>English: ${p.english}</small>
              </div>
              <div class="item__meta">${categoryLabel(p.category)}</div>
            </div>

            <div class="actions">
              <button class="btn primary" type="button" data-action="speak">🔊 Pronounce</button>
              <button class="btn ghost" type="button" data-action="fav">${fav.has(p.id) ? "⭐ Saved" : "☆ Save"}</button>
              <button class="btn ghost" type="button" data-action="learned">${learned.has(p.id) ? "✅ Learned" : "☑ Mark learned"}</button>
            </div>
          `;

          item.querySelector('[data-action="speak"]')?.addEventListener("click", () => speak(translated, lang));

          item.querySelector('[data-action="fav"]')?.addEventListener("click", () => {
            const fav2 = getFav();
            fav2.has(p.id) ? fav2.delete(p.id) : fav2.add(p.id);
            setFav(fav2);
            item.querySelector('[data-action="fav"]').textContent = fav2.has(p.id) ? "⭐ Saved" : "☆ Save";
          });

          item.querySelector('[data-action="learned"]')?.addEventListener("click", () => {
            const learned2 = getLearned();
            learned2.has(p.id) ? learned2.delete(p.id) : learned2.add(p.id);
            setLearned(learned2);
            updateProgressUI();
            item.querySelector('[data-action="learned"]').textContent = learned2.has(p.id) ? "✅ Learned" : "☑ Mark learned";
          });

          list.appendChild(item);
        });

        card.style.display = "";
        card.scrollIntoView({ behavior: "smooth", block: "start" });
      });

      grid.appendChild(btn);
    });
  }

  // ---------- Quiz ----------
  function initQuiz() {
    const qBox = $("#quizBox");
    if (!qBox) return;

    const phrases = DATA.phrases;
    if (!phrases.length) {
      qBox.innerHTML = `<section class="card"><p class="tip">No phrases found to build the quiz.</p></section>`;
      return;
    }

    const lang = getLang();
    const langLabel = langName(lang);

    const pool = phrases.slice().sort(() => Math.random() - 0.5);
    let idx = 0;
    let score = 0;
    const total = Math.min(5, pool.length);

    function renderQ() {
      if (idx >= total) {
        qBox.innerHTML = `
          <section class="card">
            <h2>Quiz complete ✅</h2>
            <p class="tip">Your score: <strong>${score}</strong> / ${total}</p>
            <div class="actions">
              <button class="btn primary" id="restartQuiz" type="button">Restart quiz</button>
              <a class="btn secondary" href="index.html">Back to Home</a>
            </div>
          </section>
        `;
        $("#restartQuiz")?.addEventListener("click", () => {
          idx = 0;
          score = 0;
          pool.sort(() => Math.random() - 0.5);
          renderQ();
        });
        return;
      }

      const p = pool[idx];
      const correct = p.t?.[lang] || p.english;

      const options = [correct];
      while (options.length < 4) {
        const r = pool[Math.floor(Math.random() * pool.length)];
        const t = r.t?.[lang] || r.english;
        if (!options.includes(t)) options.push(t);
      }
      options.sort(() => Math.random() - 0.5);

      qBox.innerHTML = `
        <section class="card">
          <h2>Quiz Mode</h2>
          <p class="tip">Language: <strong>${langLabel}</strong> • Question <strong>${idx + 1}</strong> / ${total}</p>

          <section class="card" style="margin-top:12px;">
            <h2 style="margin-top:0;">Translate this into <strong>${langLabel}</strong>:</h2>
            <p style="font-size:20px;margin:8px 0 0;"><strong>${p.english}</strong></p>
          </section>

          <div class="actions" id="quizOptions" style="margin-top:12px;">
            ${options.map(o => `<button class="btn" type="button" data-opt="${encodeURIComponent(o)}">${o}</button>`).join("")}
          </div>

          <p class="tip" id="quizFeedback" aria-live="polite"></p>
        </section>
      `;

      $("#quizOptions")?.addEventListener("click", (e) => {
        const b = e.target.closest("button[data-opt]");
        if (!b) return;

        const chosen = decodeURIComponent(b.dataset.opt);
        const ok = chosen === correct;
        if (ok) score++;

        const fb = $("#quizFeedback");
        if (fb) fb.textContent = ok ? "Correct ✅" : `Not quite ❌ Correct answer: ${correct}`;

        idx++;
        setTimeout(renderQ, 650);
      });
    }

    renderQ();
  }

  // ---------- Tips / Mistakes ----------
  function initStaticGrids() {
    const tipsGrid = $("#tipsGrid");
    const mistakesGrid = $("#mistakesGrid");

    const defaultTips = [
      { icon: "🤝", title: "Start polite", text: "A quick greeting + thank you goes a long way—even if your accent isn’t perfect." },
      { icon: "🗣️", title: "Speak slower", text: "Use short sentences, pause between words, and keep vocabulary simple." },
      { icon: "📍", title: "Confirm meaning", text: "Repeat key words (time, address, number) to avoid mix-ups." },
      { icon: "⭐", title: "Save essentials", text: "Favorite phrases you use most so you can access them instantly." },
    ];

    const defaultMistakes = [
      { icon: "🎯", title: "Don’t translate word-for-word", text: "Phrase order and meaning can change. Learn the whole phrase instead." },
      { icon: "🔈", title: "Watch pronunciation", text: "Stress and vowels matter. Use Pronounce and listen twice." },
      { icon: "🧾", title: "Avoid long sentences", text: "Short, clear requests are easier to understand in noisy places." },
      { icon: "✅", title: "Confirm key details", text: "If it’s important, repeat the key detail (time, address, number)." },
    ];

    const tipsData = Array.isArray(window.PP_TIPS) ? window.PP_TIPS : defaultTips;
    const mistakesData = Array.isArray(window.PP_MISTAKES) ? window.PP_MISTAKES : defaultMistakes;

    if (tipsGrid && tipsGrid.children.length === 0) {
      tipsGrid.innerHTML = tipsData
        .map(
          (t) => `
            <div class="mini-card">
              <div class="icon">${t.icon}</div>
              <h3>${t.title}</h3>
              <p>${t.text}</p>
            </div>
          `
        )
        .join("");
    }

    if (mistakesGrid && mistakesGrid.children.length === 0) {
      mistakesGrid.innerHTML = mistakesData
        .map(
          (m) => `
            <div class="mini-card">
              <div class="icon">${m.icon}</div>
              <h3>${m.title}</h3>
              <p>${m.text}</p>
            </div>
          `
        )
        .join("");
    }
  }

  // ---------- Bootstrap ----------
  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body?.dataset?.page || ""; // <- strict page routing

    // Always safe utilities (won’t run home stuff)
    initAuthUI();
    initDrawer();
    setActiveNav();

    updateOnline();
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);

    // Always keep progress text correct if it exists anywhere
    updateProgressUI();

    // Page-specific
    if (page === "home") initHome();
    if (page === "languages") initLanguages();
    if (page === "favorites") initFavorites();
    if (page === "categories") initCategoriesGrid();
    if (page === "quiz") initQuiz();
    if (page === "pronounce") initPronounce();
    if (page === "tips" || page === "mistakes") initStaticGrids();
  });
})();

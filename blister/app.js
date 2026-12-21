/* Mr. Toasty's Blister Pack — App Controller v2 (12 Figures, 15 Accessories, 10 Themes, Live Crowd Rarity & Wall) */
(() => {
  const API_URL = "https://tt-fbm-toast-d3fc.vercel.app/api/blister";

  const FIGURES = [
    { id: "mr-toasty-chrome", name: "Mr. Toasty", sub: "Chrome Skull", pick: 12.4, defaultTitle: "MR. TOASTY" },
    { id: "pyrite-king", name: "Pyrite King", sub: "Gold Crystal", pick: 8.6, defaultTitle: "PYRITE KING" },
    { id: "dead-signal-404", name: "Dead Signal", sub: "404 Glitch", pick: 9.2, defaultTitle: "DEAD SIGNAL" },
    { id: "fat-coty-arcade", name: "Fat Coty", sub: "Arcade Captain", pick: 10.5, defaultTitle: "FAT COTY" },
    { id: "burnt-toast-bot", name: "Burnt Bot", sub: "Toaster Mech", pick: 8.4, defaultTitle: "BURNT BOT" },
    { id: "uv-wraith", name: "UV Wraith", sub: "Toxic Crystal", pick: 7.2, defaultTitle: "UV WRAITH" },
    { id: "winged-chrome", name: "Winged Chrome", sub: "Angel Biker", pick: 7.8, defaultTitle: "WINGED CHROME" },
    { id: "quartz-crown", name: "Quartz Crown", sub: "Ice Crystal", pick: 6.9, defaultTitle: "QUARTZ CROWN" },
    { id: "toasty-bros-hero", name: "Toasty Bros", sub: "World 1-1 Hero", pick: 8.9, defaultTitle: "TOASTY BROS" },
    { id: "crypt-knight", name: "Crypt Knight", sub: "Dungeon Armor", pick: 7.5, defaultTitle: "CRYPT KNIGHT" },
    { id: "cyber-cat", name: "Cyber Cat", sub: "Chrome Feline", pick: 6.8, defaultTitle: "CYBER CAT" },
    { id: "golden-mech", name: "Golden Mech", sub: "Pyrite Toaster", pick: 5.8, defaultTitle: "GOLDEN MECH" },
  ];

  const ACCESSORIES = [
    { id: "chrome-toaster", name: "Chrome Toaster", pick: 10.4 },
    { id: "butter-pat", name: "Melting Butter", pick: 8.8 },
    { id: "cybertruck", name: "Cybertruck", pick: 9.6 },
    { id: "toast-blaster", name: "Toast Blaster", pick: 7.2 },
    { id: "pizza-box", name: "Pizza Box", pick: 6.4 },
    { id: "pyrite-crown", name: "Pyrite Crown", pick: 5.8 },
    { id: "crt-tv", name: "404 CRT TV", pick: 6.8 },
    { id: "butter-knife", name: "Butter Knife", pick: 4.5 },
    { id: "skull-soda", name: "Skull Soda", pick: 4.9 },
    { id: "chicken-cannon", name: "Chicken Cannon", pick: 6.6 },
    { id: "mimic-chest", name: "Mimic Chest", pick: 6.1 },
    { id: "ice-wolf", name: "Ice Wolf", pick: 5.7 },
    { id: "starship-rocket", name: "Starship Mars", pick: 6.5 },
    { id: "golden-armor", name: "Golden Armor", pick: 5.5 },
    { id: "arcade-fries", name: "Arcade Fries", pick: 5.2 },
  ];

  const THEME_LIST = [
    { id: "arcade-noir", name: "Arcade Noir", pick: 14.5 },
    { id: "pyrite-gold", name: "Pyrite Gold Foil", pick: 9.2 },
    { id: "dead-signal", name: "Dead Signal 404", pick: 11.4 },
    { id: "diner-mint", name: "Retro Diner Mint", pick: 8.4 },
    { id: "burnt-warning", name: "Burnt Warning", pick: 9.8 },
    { id: "uv-toxic", name: "UV Toxic", pick: 8.2 },
    { id: "toasty-crypt", name: "Toasty Crypt", pick: 10.6 },
    { id: "world-1-1", name: "World 1-1", pick: 10.1 },
    { id: "chrome-holo", name: "Chrome Holo", pick: 9.3 },
    { id: "neon-receipt", name: "Neon Receipt", pick: 8.5 },
  ];

  const FINISHES = [
    { id: "clear-gloss", name: "Clear Gloss", desc: "Factory PET", pick: 42.0 },
    { id: "holo-foil", name: "Holo Foil", desc: "Prism Sheen", pick: 24.5 },
    { id: "scuffed-vintage", name: "Scuffed Vintage", desc: "90s Shelf Wear", pick: 20.5 },
    { id: "cracked-mint", name: "Cracked Mint", desc: "Transit Stress", pick: 13.0 },
  ];

  const FALLBACK_WALL = [
    {
      id: "seed-06",
      figure: "golden-mech",
      tray1: "golden-armor",
      tray2: "chrome-toaster",
      tray3: "butter-knife",
      theme: "pyrite-gold",
      finish: "cracked-mint",
      name: "GOLDEN MECH",
      subtitle: "HEAVY PYRITE UNIT",
      warning: "WARNING: CERTIFIED BOOTLEG GRAIL",
      createdAt: Date.now() - 1000 * 60 * 8,
    },
    {
      id: "seed-05",
      figure: "cyber-cat",
      tray1: "crt-tv",
      tray2: "skull-soda",
      tray3: "pizza-box",
      theme: "neon-receipt",
      finish: "holo-foil",
      name: "CYBER CAT",
      subtitle: "NEON NIGHT SHIFT",
      warning: "WARNING: 404 NO SIGNAL",
      createdAt: Date.now() - 1000 * 60 * 24,
    },
    {
      id: "seed-04",
      figure: "winged-chrome",
      tray1: "starship-rocket",
      tray2: "cybertruck",
      tray3: "pyrite-crown",
      theme: "chrome-holo",
      finish: "holo-foil",
      name: "WINGED CHROME",
      subtitle: "MARS FLIGHT EDITION",
      warning: "WARNING: EXTRA CRISPY",
      createdAt: Date.now() - 1000 * 60 * 44,
    },
    {
      id: "seed-03",
      figure: "toasty-bros-hero",
      tray1: "chicken-cannon",
      tray2: "arcade-fries",
      tray3: "toast-blaster",
      theme: "world-1-1",
      finish: "clear-gloss",
      name: "TOASTY BROS",
      subtitle: "WORLD 1-1 EDITION",
      warning: "WARNING: CHOKING HAZARD — TOO MUCH BUTTER",
      createdAt: Date.now() - 1000 * 60 * 68,
    },
    {
      id: "seed-02",
      figure: "crypt-knight",
      tray1: "mimic-chest",
      tray2: "golden-armor",
      tray3: "ice-wolf",
      theme: "toasty-crypt",
      finish: "scuffed-vintage",
      name: "CRYPT KNIGHT",
      subtitle: "DUNGEON SERIES 01",
      warning: "WARNING: CERTIFIED BOOTLEG GRAIL",
      createdAt: Date.now() - 1000 * 60 * 92,
    },
    {
      id: "seed-01",
      figure: "mr-toasty-chrome",
      tray1: "chrome-toaster",
      tray2: "butter-pat",
      tray3: "cybertruck",
      theme: "arcade-noir",
      finish: "clear-gloss",
      name: "MR. TOASTY",
      subtitle: "THERAPY TOASTER",
      warning: "WARNING: EXTRA CRISPY",
      createdAt: Date.now() - 1000 * 60 * 120,
    },
  ];

  const state = {
    figure: "mr-toasty-chrome",
    accessories: ["chrome-toaster", "butter-pat", "cybertruck"],
    theme: "arcade-noir",
    finish: "clear-gloss",
    name: "MR. TOASTY",
    subtitle: "THERAPY TOASTER",
    warning: "WARNING: EXTRA CRISPY",
    activeSlot: 0,
  };

  let liveTotal = FALLBACK_WALL.length;
  let liveTraitCounts = null;
  let liveConnected = false;
  let wallEntries = [...FALLBACK_WALL];
  let wallSort = "latest";
  let assetsLoaded = false;

  const tilt = { x: 0, y: 0 };
  const images = { figures: {}, accessories: {} };

  const canvas = document.getElementById("blisterCanvas");
  const tiltWrap = document.getElementById("cardTiltWrap");
  const toastEl = document.getElementById("toastMsg");
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function relativeTime(ts) {
    const diff = Math.max(0, Math.floor((Date.now() - (ts || Date.now())) / 1000));
    if (diff < 60) return "just now";
    if (diff < 3600) return Math.floor(diff / 60) + "m ago";
    if (diff < 86400) return Math.floor(diff / 3600) + "h ago";
    return Math.floor(diff / 86400) + "d ago";
  }

  function getPickPct(category, id, fallbackPct) {
    if (!liveTraitCounts || !liveTotal) return fallbackPct;
    const cat = liveTraitCounts[category];
    if (!cat) return fallbackPct;
    const denom = category === "accessories" ? liveTotal * 3 : liveTotal;
    const raw = ((cat[id] || 0) / Math.max(1, denom)) * 100;
    return Math.max(0.5, Math.round(raw * 10) / 10);
  }

  function computeRarityFor(recipeState) {
    const fig = FIGURES.find((f) => f.id === recipeState.figure) || FIGURES[0];
    const accIds = recipeState.accessories || [recipeState.tray1, recipeState.tray2, recipeState.tray3];
    const accs = accIds.map((id) => ACCESSORIES.find((a) => a.id === id) || ACCESSORIES[0]);
    const thm = THEME_LIST.find((t) => t.id === recipeState.theme) || THEME_LIST[0];
    const fin = FINISHES.find((f) => f.id === recipeState.finish) || FINISHES[0];

    const figPick = getPickPct("figure", fig.id, fig.pick);
    const accPicks = accs.map((a) => getPickPct("accessories", a.id, a.pick));
    const thmPick = getPickPct("theme", thm.id, thm.pick);
    const finPick = getPickPct("finish", fin.id, fin.pick);

    const factors = [
      figPick / (100 / FIGURES.length),
      accPicks[0] / (100 / ACCESSORIES.length),
      accPicks[1] / (100 / ACCESSORIES.length),
      accPicks[2] / (100 / ACCESSORIES.length),
      thmPick / (100 / THEME_LIST.length),
      finPick / (100 / FINISHES.length),
    ];
    const prod = factors.reduce((a, b) => a * b, 1);
    const score = Math.pow(prod, 1 / 2.2);
    const uniqueCount = new Set(accIds).size;
    const uniqueMult = uniqueCount === 3 ? 0.85 : uniqueCount === 2 ? 1.15 : 1.4;
    const pct = Math.max(0.4, Math.min(24.0, 1.35 * score * uniqueMult));

    let tier = "COMMON PACK";
    if (pct <= 1.2) tier = "PYRITE GRAIL";
    else if (pct <= 3.2) tier = "GOLDEN RARITY";
    else if (pct <= 6.5) tier = "CRISPY RARE";
    else if (pct <= 12.0) tier = "TOASTED EDITION";

    return {
      pct,
      pctLabel: pct.toFixed(1) + "%",
      tier,
      fig: { ...fig, pick: figPick },
      accs: accs.map((a, i) => ({ ...a, pick: accPicks[i] })),
      thm: { ...thm, pick: thmPick },
      fin: { ...fin, pick: finPick },
    };
  }

  function refreshPickLabels() {
    document.querySelectorAll("#figuresGrid .trait-card").forEach((el) => {
      const f = FIGURES.find((x) => x.id === el.dataset.id);
      if (f) {
        const pctEl = el.querySelector(".trait-pct");
        if (pctEl) pctEl.textContent = getPickPct("figure", f.id, f.pick).toFixed(1) + "%";
      }
    });
    document.querySelectorAll("#accessoriesGrid .trait-card").forEach((el) => {
      const a = ACCESSORIES.find((x) => x.id === el.dataset.id);
      if (a) {
        const pctEl = el.querySelector(".trait-pct");
        if (pctEl) pctEl.textContent = getPickPct("accessories", a.id, a.pick).toFixed(1) + "%";
      }
    });
    document.querySelectorAll("#themesGrid .theme-btn").forEach((el) => {
      const t = THEME_LIST.find((x) => x.id === el.dataset.id);
      if (t) {
        const subEl = el.querySelector(".theme-sub");
        if (subEl) subEl.textContent = getPickPct("theme", t.id, t.pick).toFixed(1) + "% pick";
      }
    });
    document.querySelectorAll("#finishesGrid .finish-btn").forEach((el) => {
      const f = FINISHES.find((x) => x.id === el.dataset.id);
      if (f) {
        const subEl = el.querySelector(".theme-sub");
        if (subEl) subEl.textContent = f.desc + " • " + getPickPct("finish", f.id, f.pick).toFixed(0) + "%";
      }
    });
  }

  function syncUrlHash() {
    const params = new URLSearchParams();
    params.set("f", state.figure);
    params.set("a", state.accessories.join(","));
    params.set("t", state.theme);
    params.set("b", state.finish);
    if (state.name !== "MR. TOASTY") params.set("n", state.name);
    if (state.subtitle !== "THERAPY TOASTER") params.set("s", state.subtitle);
    if (state.warning !== "WARNING: EXTRA CRISPY") params.set("w", state.warning);
    const hash = "#" + params.toString();
    if (window.location.hash !== hash) {
      history.replaceState(null, "", hash);
    }
  }

  function loadFromUrlHash() {
    const raw = window.location.hash.replace(/^#/, "");
    if (!raw) return;
    const p = new URLSearchParams(raw);
    const f = p.get("f");
    if (f && FIGURES.some((x) => x.id === f)) state.figure = f;
    const a = p.get("a");
    if (a) {
      const parts = a.split(",");
      if (parts.length === 3 && parts.every((id) => ACCESSORIES.some((x) => x.id === id))) {
        state.accessories = parts;
      }
    }
    const t = p.get("t");
    if (t && THEME_LIST.some((x) => x.id === t)) state.theme = t;
    const b = p.get("b");
    if (b && FINISHES.some((x) => x.id === b)) state.finish = b;
    if (p.has("n")) state.name = p.get("n").slice(0, 18);
    if (p.has("s")) state.subtitle = p.get("s").slice(0, 24);
    if (p.has("w")) state.warning = p.get("w").slice(0, 46);
  }

  function render() {
    const rarity = computeRarityFor(state);
    window.FBMBlisterRenderer.renderBlisterCard(canvas, state, images, rarity, tilt);

    document.getElementById("headerRarityPct").textContent = rarity.pctLabel;
    document.getElementById("headerRarityTier").textContent = rarity.tier;
    document.getElementById("figPickBadge").textContent = rarity.fig.pick.toFixed(1) + "% pick";
    document.getElementById("cardPickBadge").textContent = rarity.thm.pick.toFixed(1) + "% pick";
    document.getElementById("finishPickBadge").textContent = rarity.fin.pick.toFixed(1) + "% pick";

    const breakdown = document.getElementById("rarityBreakdown");
    const items = [
      { lbl: "Figure", val: rarity.fig.name, pct: rarity.fig.pick },
      { lbl: "Tray 1", val: rarity.accs[0].name, pct: rarity.accs[0].pick },
      { lbl: "Tray 2", val: rarity.accs[1].name, pct: rarity.accs[1].pick },
      { lbl: "Tray 3", val: rarity.accs[2].name, pct: rarity.accs[2].pick },
      { lbl: "Card", val: rarity.thm.name, pct: rarity.thm.pick },
      { lbl: "Blister", val: rarity.fin.name, pct: rarity.fin.pick },
    ];
    breakdown.innerHTML = items
      .map(
        (it) => `
      <div class="rarity-stat">
        <div class="rarity-stat-label">${it.lbl}</div>
        <div class="rarity-stat-val">${it.val}<span class="rarity-stat-pct">${it.pct.toFixed(1)}%</span></div>
      </div>`
      )
      .join("");
  }

  function renderCollectorWall() {
    const grid = document.getElementById("collectorWallGrid");
    const countEl = document.getElementById("wallTotalCount");
    const statusEl = document.getElementById("wallSourceStatus");
    const dotEl = document.getElementById("wallLiveDot");
    if (!grid) return;

    countEl.textContent = String(liveTotal);
    statusEl.textContent = liveConnected ? "LIVE CROWD RARITY SYNCED" : "SHOWCASE WALL • READY TO SEAL";
    dotEl.classList.toggle("local", !liveConnected);

    const list = wallEntries.map((entry) => {
      const r = computeRarityFor(entry);
      const pct = typeof entry.rarityPct === "number" && liveConnected ? entry.rarityPct : r.pct;
      const tier = entry.tier && liveConnected ? entry.tier : r.tier;
      return { ...entry, _rarity: { ...r, pct, pctLabel: pct.toFixed(1) + "%", tier } };
    });

    if (wallSort === "rarest") {
      list.sort((a, b) => (a._rarity.pct - b._rarity.pct) || ((b.createdAt || 0) - (a.createdAt || 0)));
    } else {
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }

    const visible = list.slice(0, 24);
    grid.innerHTML = visible
      .map((item, idx) => {
        const tierClass =
          item._rarity.pct <= 1.2 ? "grail" : item._rarity.pct <= 3.2 ? "golden" : item._rarity.pct <= 6.5 ? "rare" : "";
        return `
        <article class="wall-card" data-idx="${idx}">
          <div class="wall-thumb-wrap">
            <canvas width="270" height="360" data-wall-canvas="${idx}"></canvas>
          </div>
          <div class="wall-card-meta">
            <div class="wall-card-top">
              <div class="wall-card-name">${escapeHtml(item.name || "MR. TOASTY")}</div>
              <div class="wall-card-time">${relativeTime(item.createdAt)}</div>
            </div>
            <div class="wall-card-sub">${escapeHtml(item.subtitle || "THERAPY TOASTER")}</div>
            <div class="wall-card-foot">
              <span class="wall-rarity-badge ${tierClass}">${item._rarity.pctLabel} • ${escapeHtml(item._rarity.tier)}</span>
              <button type="button" class="wall-remix-btn" data-remix-idx="${idx}">Load / Remix</button>
            </div>
          </div>
        </article>`;
      })
      .join("");

    // Render each mini blister card live from its recipe
    if (assetsLoaded) {
      visible.forEach((item, idx) => {
        const miniCanvas = grid.querySelector(`canvas[data-wall-canvas="${idx}"]`);
        if (!miniCanvas) return;
        const entryState = {
          figure: item.figure,
          accessories: [item.tray1, item.tray2, item.tray3],
          theme: item.theme,
          finish: item.finish,
          name: item.name || "MR. TOASTY",
          subtitle: item.subtitle || "THERAPY TOASTER",
          warning: item.warning || "WARNING: EXTRA CRISPY",
        };
        window.FBMBlisterRenderer.renderBlisterCard(miniCanvas, entryState, images, item._rarity, { x: 0, y: 0 });
      });
    }

    // Bind Load / Remix buttons
    grid.querySelectorAll(".wall-remix-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = visible[Number(btn.dataset.remixIdx)];
        if (!item) return;
        if (FIGURES.some((f) => f.id === item.figure)) state.figure = item.figure;
        const trays = [item.tray1, item.tray2, item.tray3];
        if (trays.every((id) => ACCESSORIES.some((a) => a.id === id))) {
          state.accessories = trays;
        }
        if (THEME_LIST.some((t) => t.id === item.theme)) state.theme = item.theme;
        if (FINISHES.some((f) => f.id === item.finish)) state.finish = item.finish;
        state.name = (item.name || "MR. TOASTY").slice(0, 18);
        state.subtitle = (item.subtitle || "THERAPY TOASTER").slice(0, 24);
        state.warning = (item.warning || "WARNING: EXTRA CRISPY").slice(0, 46);
        updateUIState();
        window.scrollTo({ top: 0, behavior: "smooth" });
        showToast(`⚡ Loaded "${state.name}" into studio!`);
      });
    });
  }

  async function fetchLiveWall() {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);
      const res = await fetch(API_URL, { signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      if (data && data.ok && Array.isArray(data.wall)) {
        liveConnected = true;
        liveTotal = Number(data.total || data.wall.length);
        liveTraitCounts = data.traitCounts || null;
        wallEntries = data.wall;
        refreshPickLabels();
        render();
        renderCollectorWall();
      }
    } catch {
      // Graceful local fallback already active
      liveConnected = false;
      renderCollectorWall();
    }
  }

  async function publishCurrentPack() {
    const btns = [document.getElementById("btnPublish"), document.getElementById("btnPublishWall")].filter(Boolean);
    btns.forEach((b) => (b.disabled = true));

    const payload = {
      figure: state.figure,
      tray1: state.accessories[0],
      tray2: state.accessories[1],
      tray3: state.accessories[2],
      theme: state.theme,
      finish: state.finish,
      name: (state.name || "MR. TOASTY").trim(),
      subtitle: (state.subtitle || "THERAPY TOASTER").trim(),
      warning: (state.warning || "WARNING: EXTRA CRISPY").trim(),
    };

    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 7000);
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      const data = await res.json().catch(() => ({}));
      if (res.status === 429) {
        showToast("⏳ " + (data.error || "Blister press cooling down — try again in a few seconds."));
        return;
      }
      if (!res.ok || !data.ok) throw new Error(data.error || "HTTP " + res.status);

      liveConnected = true;
      liveTotal = Number(data.total || liveTotal + 1);
      liveTraitCounts = data.traitCounts || liveTraitCounts;
      if (Array.isArray(data.wall)) wallEntries = data.wall;
      refreshPickLabels();
      render();
      renderCollectorWall();
      showToast(`⚡ Sealed "${payload.name}" onto the Live Collector Wall!`);
      document.getElementById("collectorWallSection").scrollIntoView({ behavior: "smooth", block: "start" });
    } catch {
      // Graceful local session fallback when API is offline / not yet deployed
      const localEntry = {
        id: "local-" + Date.now().toString(36),
        ...payload,
        createdAt: Date.now(),
      };
      wallEntries = [localEntry, ...wallEntries].slice(0, 80);
      liveTotal += 1;
      renderCollectorWall();
      showToast(`⚡ Sealed "${payload.name}" to the Collector Wall (local preview)!`);
      document.getElementById("collectorWallSection").scrollIntoView({ behavior: "smooth", block: "start" });
    } finally {
      btns.forEach((b) => (b.disabled = false));
    }
  }

  function updateUIState() {
    document.querySelectorAll("#figuresGrid .trait-card").forEach((el) => {
      el.classList.toggle("active", el.dataset.id === state.figure);
    });

    document.querySelectorAll("#slotTabs .slot-tab").forEach((el) => {
      el.classList.toggle("active", Number(el.dataset.slot) === state.activeSlot);
    });

    const slotSummary = document.getElementById("slotSummary");
    slotSummary.innerHTML = state.accessories
      .map((accId, idx) => {
        const acc = ACCESSORIES.find((a) => a.id === accId) || ACCESSORIES[0];
        return `
        <button type="button" class="slot-pill ${idx === state.activeSlot ? "active" : ""}" data-slot="${idx}">
          <img src="assets/accessories/${acc.id}.webp" alt="${acc.name}" />
          <div class="slot-pill-text">
            <div class="slot-pill-lbl">Tray ${idx + 1}</div>
            <div class="slot-pill-name">${acc.name}</div>
          </div>
        </button>`;
      })
      .join("");
    slotSummary.querySelectorAll(".slot-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeSlot = Number(btn.dataset.slot);
        updateUIState();
      });
    });

    const currentAcc = state.accessories[state.activeSlot];
    document.querySelectorAll("#accessoriesGrid .trait-card").forEach((el) => {
      el.classList.toggle("active", el.dataset.id === currentAcc);
    });

    document.querySelectorAll("#themesGrid .theme-btn").forEach((el) => {
      el.classList.toggle("active", el.dataset.id === state.theme);
    });

    document.querySelectorAll("#finishesGrid .finish-btn").forEach((el) => {
      el.classList.toggle("active", el.dataset.id === state.finish);
    });

    document.getElementById("inputName").value = state.name;
    document.getElementById("inputSubtitle").value = state.subtitle;
    document.getElementById("inputWarning").value = state.warning;

    syncUrlHash();
    render();
  }

  function buildControls() {
    // 1. Figures (12)
    const figGrid = document.getElementById("figuresGrid");
    figGrid.innerHTML = FIGURES.map(
      (f) => `
      <button type="button" class="trait-card" data-id="${f.id}">
        <div class="trait-thumb"><img src="assets/figures/${f.id}.webp" alt="${f.name}" /></div>
        <div class="trait-name">${f.name}</div>
        <div class="trait-pct">${f.pick.toFixed(1)}%</div>
      </button>`
    ).join("");
    figGrid.querySelectorAll(".trait-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextFig = FIGURES.find((f) => f.id === btn.dataset.id);
        state.figure = btn.dataset.id;
        if (nextFig && (!state.name || FIGURES.some((f) => f.defaultTitle === state.name.toUpperCase()))) {
          state.name = nextFig.defaultTitle;
        }
        updateUIState();
      });
    });

    // 2. Accessories (15)
    const accGrid = document.getElementById("accessoriesGrid");
    accGrid.innerHTML = ACCESSORIES.map(
      (a) => `
      <button type="button" class="trait-card" data-id="${a.id}">
        <div class="trait-thumb"><img src="assets/accessories/${a.id}.webp" alt="${a.name}" /></div>
        <div class="trait-name">${a.name}</div>
        <div class="trait-pct">${a.pick.toFixed(1)}%</div>
      </button>`
    ).join("");
    accGrid.querySelectorAll(".trait-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.accessories[state.activeSlot] = btn.dataset.id;
        updateUIState();
      });
    });

    document.querySelectorAll("#slotTabs .slot-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.activeSlot = Number(tab.dataset.slot);
        updateUIState();
      });
    });

    // 3. Themes (10)
    const themesGrid = document.getElementById("themesGrid");
    const themeDefs = window.FBMBlisterRenderer.THEMES;
    themesGrid.innerHTML = THEME_LIST.map(
      (t) => `
      <button type="button" class="theme-btn" data-id="${t.id}">
        <span class="swatch" style="background:${themeDefs[t.id].swatch}"></span>
        <div class="theme-meta">
          <div class="theme-title">${t.name}</div>
          <div class="theme-sub">${t.pick.toFixed(1)}% pick</div>
        </div>
      </button>`
    ).join("");
    themesGrid.querySelectorAll(".theme-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.theme = btn.dataset.id;
        updateUIState();
      });
    });

    // 4. Finishes (4)
    const finishesGrid = document.getElementById("finishesGrid");
    finishesGrid.innerHTML = FINISHES.map(
      (f) => `
      <button type="button" class="finish-btn" data-id="${f.id}">
        <div class="theme-title">${f.name}</div>
        <div class="theme-sub">${f.desc} • ${f.pick.toFixed(0)}%</div>
      </button>`
    ).join("");
    finishesGrid.querySelectorAll(".finish-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.finish = btn.dataset.id;
        updateUIState();
      });
    });

    // 5. Text inputs & warning presets
    document.getElementById("inputName").addEventListener("input", (e) => {
      state.name = e.target.value;
      syncUrlHash();
      render();
    });
    document.getElementById("inputSubtitle").addEventListener("input", (e) => {
      state.subtitle = e.target.value;
      syncUrlHash();
      render();
    });
    document.getElementById("inputWarning").addEventListener("input", (e) => {
      state.warning = e.target.value;
      syncUrlHash();
      render();
    });
    document.querySelectorAll("#warningPresets .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.warning = chip.dataset.warning;
        document.getElementById("inputWarning").value = state.warning;
        syncUrlHash();
        render();
      });
    });

    // Topbar actions
    document.getElementById("btnSurprise").addEventListener("click", () => {
      const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
      const fig = rand(FIGURES);
      state.figure = fig.id;
      state.name = fig.defaultTitle;
      const shuffled = [...ACCESSORIES].sort(() => Math.random() - 0.5);
      state.accessories = shuffled.slice(0, 3).map((a) => a.id);
      state.theme = rand(THEME_LIST).id;
      state.finish = rand(FINISHES).id;
      const warnings = [
        "WARNING: EXTRA CRISPY",
        "WARNING: 404 NO SIGNAL",
        "WARNING: CHOKING HAZARD — TOO MUCH BUTTER",
        "WARNING: CERTIFIED BOOTLEG GRAIL",
      ];
      state.warning = rand(warnings);
      updateUIState();
      showToast("🎲 Randomized new blister pack!");
    });

    document.getElementById("btnShare").addEventListener("click", async () => {
      syncUrlHash();
      try {
        await navigator.clipboard.writeText(window.location.href);
        showToast("🔗 Share link copied to clipboard!");
      } catch {
        showToast("🔗 Link updated in address bar!");
      }
    });

    document.getElementById("btnPublish").addEventListener("click", publishCurrentPack);
    document.getElementById("btnPublishWall").addEventListener("click", publishCurrentPack);

    document.getElementById("btnExport").addEventListener("click", () => {
      const prevX = tilt.x, prevY = tilt.y;
      tilt.x = 0; tilt.y = 0;
      render();
      const link = document.createElement("a");
      const slug = (state.name || "mr-toasty").toLowerCase().replace(/[^a-z0-9]+/g, "-");
      link.download = `mr-toastys-blister-pack-${slug}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      tilt.x = prevX; tilt.y = prevY;
      render();
      showToast("⬇ Saved 900×1200 PNG blister card!");
    });

    // Wall filter tabs
    document.querySelectorAll(".wall-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        wallSort = tab.dataset.sort;
        document.querySelectorAll(".wall-tab").forEach((t) => t.classList.toggle("active", t === tab));
        renderCollectorWall();
      });
    });

    // Interactive pointer tilt + dynamic blister gloss
    const stageFrame = document.getElementById("stageFrame");
    const handlePointer = (clientX, clientY) => {
      const rect = tiltWrap.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1));
      tilt.x = nx;
      tilt.y = ny;
      tiltWrap.style.transform = `rotateY(${(nx * 7).toFixed(2)}deg) rotateX(${(-ny * 6).toFixed(2)}deg)`;
      render();
    };

    stageFrame.addEventListener("pointermove", (e) => handlePointer(e.clientX, e.clientY));
    stageFrame.addEventListener("pointerleave", () => {
      tilt.x = 0;
      tilt.y = 0;
      tiltWrap.style.transform = "rotateY(0deg) rotateX(0deg)";
      render();
    });
  }

  function preloadAssets() {
    const promises = [];
    FIGURES.forEach((f) => {
      const img = new Image();
      img.src = `assets/figures/${f.id}.webp`;
      images.figures[f.id] = img;
      promises.push(new Promise((res) => { img.onload = res; img.onerror = res; }));
    });
    ACCESSORIES.forEach((a) => {
      const img = new Image();
      img.src = `assets/accessories/${a.id}.webp`;
      images.accessories[a.id] = img;
      promises.push(new Promise((res) => { img.onload = res; img.onerror = res; }));
    });
    return Promise.all(promises);
  }

  async function init() {
    loadFromUrlHash();
    buildControls();
    updateUIState();
    await preloadAssets();
    assetsLoaded = true;
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    render();
    renderCollectorWall();
    fetchLiveWall();
    window.__FBM_READY__ = true;
    window.__FBM_EXPORT_DATAURL__ = () => {
      tilt.x = 0; tilt.y = 0;
      render();
      return canvas.toDataURL("image/png");
    };
  }

  init();
})();

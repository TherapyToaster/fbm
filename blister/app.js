/* FBM Bootleg Blister-Pack Action Figure Maker — App Controller */
(() => {
  const FIGURES = [
    { id: "mr-toasty-chrome", name: "Mr. Toasty", sub: "Chrome Skull", pick: 21.4, defaultTitle: "MR. TOASTY" },
    { id: "pyrite-king", name: "Pyrite King", sub: "Gold Crystal", pick: 14.8, defaultTitle: "PYRITE KING" },
    { id: "dead-signal-404", name: "Dead Signal", sub: "404 Glitch", pick: 16.2, defaultTitle: "DEAD SIGNAL" },
    { id: "fat-coty-arcade", name: "Fat Coty", sub: "Arcade Captain", pick: 19.5, defaultTitle: "FAT COTY" },
    { id: "burnt-toast-bot", name: "Burnt Bot", sub: "Toaster Mech", pick: 15.6, defaultTitle: "BURNT BOT" },
    { id: "uv-wraith", name: "UV Wraith", sub: "Toxic Crystal", pick: 12.5, defaultTitle: "UV WRAITH" },
  ];

  const ACCESSORIES = [
    { id: "chrome-toaster", name: "Chrome Toaster", pick: 18.2 },
    { id: "butter-pat", name: "Melting Butter", pick: 14.5 },
    { id: "cybertruck", name: "Cybertruck", pick: 16.8 },
    { id: "toast-blaster", name: "Toast Blaster", pick: 11.4 },
    { id: "pizza-box", name: "Pizza Box", pick: 9.6 },
    { id: "pyrite-crown", name: "Pyrite Crown", pick: 8.2 },
    { id: "crt-tv", name: "404 CRT TV", pick: 10.1 },
    { id: "butter-knife", name: "Butter Knife", pick: 5.8 },
    { id: "skull-soda", name: "Skull Soda", pick: 5.4 },
  ];

  const THEME_LIST = [
    { id: "arcade-noir", name: "Arcade Noir", pick: 24.5 },
    { id: "pyrite-gold", name: "Pyrite Gold Foil", pick: 14.2 },
    { id: "dead-signal", name: "Dead Signal 404", pick: 18.8 },
    { id: "diner-mint", name: "Retro Diner Mint", pick: 13.4 },
    { id: "burnt-warning", name: "Burnt Warning", pick: 16.9 },
    { id: "uv-toxic", name: "UV Toxic", pick: 12.2 },
  ];

  const FINISHES = [
    { id: "clear-gloss", name: "Clear Gloss", desc: "Factory PET", pick: 44.0 },
    { id: "holo-foil", name: "Holo Foil", desc: "Prism Sheen", pick: 22.5 },
    { id: "scuffed-vintage", name: "Scuffed Vintage", desc: "90s Shelf Wear", pick: 21.0 },
    { id: "cracked-mint", name: "Cracked Mint", desc: "Transit Stress", pick: 12.5 },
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
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  function computeRarity() {
    const fig = FIGURES.find((f) => f.id === state.figure) || FIGURES[0];
    const accs = state.accessories.map((id) => ACCESSORIES.find((a) => a.id === id) || ACCESSORIES[0]);
    const thm = THEME_LIST.find((t) => t.id === state.theme) || THEME_LIST[0];
    const fin = FINISHES.find((f) => f.id === state.finish) || FINISHES[0];

    // Weighted geometric mean mapped to crisp collectible rarity scale (0.4% - 28%)
    const factors = [
      fig.pick / 16.6,
      accs[0].pick / 11.1,
      accs[1].pick / 11.1,
      accs[2].pick / 11.1,
      thm.pick / 16.6,
      fin.pick / 25.0,
    ];
    const prod = factors.reduce((a, b) => a * b, 1);
    const score = Math.pow(prod, 1 / 2.2);
    // Bonus uniqueness if all 3 accessories are distinct
    const uniqueCount = new Set(state.accessories).size;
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
      fig,
      accs,
      thm,
      fin,
    };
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
    const rarity = computeRarity();
    window.FBMBlisterRenderer.renderBlisterCard(canvas, state, images, rarity, tilt);

    document.getElementById("headerRarityPct").textContent = rarity.pctLabel;
    document.getElementById("headerRarityTier").textContent = rarity.tier;
    document.getElementById("figPickBadge").textContent = rarity.fig.pick.toFixed(1) + "% pick";
    document.getElementById("cardPickBadge").textContent = rarity.thm.pick.toFixed(1) + "% pick";
    document.getElementById("finishPickBadge").textContent = rarity.fin.pick.toFixed(1) + "% pick";

    // Update rarity breakdown cards under stage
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

  function updateUIState() {
    // Figures active
    document.querySelectorAll("#figuresGrid .trait-card").forEach((el) => {
      el.classList.toggle("active", el.dataset.id === state.figure);
    });

    // Slot tabs & summary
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

    // Accessories grid active for current slot
    const currentAcc = state.accessories[state.activeSlot];
    document.querySelectorAll("#accessoriesGrid .trait-card").forEach((el) => {
      el.classList.toggle("active", el.dataset.id === currentAcc);
    });

    // Themes active
    document.querySelectorAll("#themesGrid .theme-btn").forEach((el) => {
      el.classList.toggle("active", el.dataset.id === state.theme);
    });

    // Finishes active
    document.querySelectorAll("#finishesGrid .finish-btn").forEach((el) => {
      el.classList.toggle("active", el.dataset.id === state.finish);
    });

    // Inputs
    document.getElementById("inputName").value = state.name;
    document.getElementById("inputSubtitle").value = state.subtitle;
    document.getElementById("inputWarning").value = state.warning;

    syncUrlHash();
    render();
  }

  function buildControls() {
    // 1. Figures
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
        const prevFig = FIGURES.find((f) => f.id === state.figure);
        const nextFig = FIGURES.find((f) => f.id === btn.dataset.id);
        state.figure = btn.dataset.id;
        // Auto-update name if user hasn't typed a custom non-default title
        if (nextFig && (!state.name || FIGURES.some((f) => f.defaultTitle === state.name.toUpperCase()))) {
          state.name = nextFig.defaultTitle;
        }
        updateUIState();
      });
    });

    // 2. Accessories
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

    // 3. Themes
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

    // 4. Finishes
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
      // Pick 3 distinct random accessories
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

    document.getElementById("btnExport").addEventListener("click", () => {
      // Render clean zero-tilt export frame first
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
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    render();
    // Expose helper for automated verification & PNG capture
    window.__FBM_READY__ = true;
    window.__FBM_EXPORT_DATAURL__ = () => {
      tilt.x = 0; tilt.y = 0;
      render();
      return canvas.toDataURL("image/png");
    };
  }

  init();
})();

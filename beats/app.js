import { ToasterAudioEngine } from "./audio-engine.js";

// =========================================================================
// CATEGORY & 15 SOUND TRAIT CATALOG
// =========================================================================
const CATEGORIES = [
  {
    id: "drums",
    name: "DRUMS",
    sub: "RHYTHM · KNOCK",
    color: "#FFD400",
    glow: "rgba(255, 212, 0, 0.35)",
    botImg: "./assets/bots/bot-drums.webp",
  },
  {
    id: "bass",
    name: "BASS",
    sub: "GROOVE · LOW END",
    color: "#00E5FF",
    glow: "rgba(0, 229, 255, 0.35)",
    botImg: "./assets/bots/bot-bass.webp",
  },
  {
    id: "synth",
    name: "SYNTH",
    sub: "MELODY · TEXTURE",
    color: "#38BDF8",
    glow: "rgba(56, 189, 248, 0.35)",
    botImg: "./assets/bots/bot-synth.webp",
  },
  {
    id: "glitch",
    name: "GLITCH",
    sub: "CHAOS · FX",
    color: "#FF2E93",
    glow: "rgba(255, 46, 147, 0.38)",
    botImg: "./assets/bots/bot-glitch.webp",
  },
  {
    id: "vocal",
    name: "VOCAL",
    sub: "SOUL · HOOK",
    color: "#FF9F1C",
    glow: "rgba(255, 159, 28, 0.38)",
    botImg: "./assets/bots/bot-vocal.webp",
  },
];

const CAT_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

const TRAITS = [
  // DRUMS
  { id: "drums-crispy", cat: "drums", name: "Crispy Kick/Snare", short: "Crispy Kick", crowdPct: 38.4, icon: "drum1" },
  { id: "drums-arcade", cat: "drums", name: "Arcade Breakbeat", short: "Arcade Break", crowdPct: 24.1, icon: "drum2" },
  { id: "drums-808", cat: "drums", name: "808 Burnt Trap", short: "808 Trap", crowdPct: 16.5, icon: "drum3" },

  // BASS
  { id: "bass-sub", cat: "bass", name: "Sub Toaster Pulse", short: "Sub Pulse", crowdPct: 34.2, icon: "bass1" },
  { id: "bass-acid", cat: "bass", name: "Funky Acid Slap", short: "Acid Slap", crowdPct: 19.6, icon: "bass2" },
  { id: "bass-cyber", cat: "bass", name: "Cybertruck Growl", short: "Cyber Growl", crowdPct: 11.8, icon: "bass3" },

  // SYNTH
  { id: "synth-arp", cat: "synth", name: "Neon Arpeggio", short: "Neon Arp", crowdPct: 31.5, icon: "synth1" },
  { id: "synth-diner", cat: "synth", name: "Retro Diner Chords", short: "Diner Chords", crowdPct: 22.8, icon: "synth2" },
  { id: "synth-pyrite", cat: "synth", name: "Pyrite Bell Lead", short: "Pyrite Bell", crowdPct: 9.4, icon: "synth3" },

  // GLITCH
  { id: "glitch-404", cat: "glitch", name: "404 Stutter FX", short: "404 Stutter", crowdPct: 21.0, icon: "glitch1" },
  { id: "glitch-bitcrush", cat: "glitch", name: "Dead Signal Bitcrush", short: "Bitcrush", crowdPct: 13.7, icon: "glitch2" },
  { id: "glitch-pop", cat: "glitch", name: "Toast Pop Percussion", short: "Toast Pop", crowdPct: 8.9, icon: "glitch3" },

  // VOCAL / HOOK
  { id: "vocal-robot", cat: "vocal", name: "Mr. Toasty Robot Vox", short: "Robot Vox", crowdPct: 18.2, icon: "vocal1" },
  { id: "vocal-choir", cat: "vocal", name: "Toaster Choir Pad", short: "Choir Pad", crowdPct: 12.4, icon: "vocal2" },
  { id: "vocal-talkbox", cat: "vocal", name: "Crispy Talkbox Riff", short: "Talkbox Riff", crowdPct: 7.6, icon: "vocal3" },
];

const TRAIT_MAP = Object.fromEntries(TRAITS.map((t) => [t.id, t]));
const BOT_IDLE_IMG = "./assets/bots/bot-idle.webp";

function iconSvg(kind) {
  switch (kind) {
    case "drum1":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><ellipse cx="12" cy="8" rx="8" ry="3"/><path d="M4 8v7c0 1.7 3.6 3 8 3s8-1.3 8-3V8"/><path d="M8 11v6M16 11v6M6 3l5 4M18 3l-5 4"/></svg>';
    case "drum2":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 4v2M12 18v2M4 12h2M18 12h2"/></svg>';
    case "drum3":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>';
    case "bass1":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>';
    case "bass2":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3 15c2-6 4-6 6 0s4 6 6 0 4-6 6 0"/></svg>';
    case "bass3":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15l8-6 10 3-1 4H3v-1z"/><circle cx="7.5" cy="16.5" r="2"/><circle cx="17.5" cy="16.5" r="2"/></svg>';
    case "synth1":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 6v7M11 6v7M15 6v7M19 6v7M9 13v5M13 13v5M17 13v5"/></svg>';
    case "synth2":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 17V9l8-4 8 4v8"/><path d="M4 13h16M8 9v8M16 9v8"/></svg>';
    case "synth3":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><polygon points="12 3 15 9 21 10 16.5 14.5 17.5 21 12 18 6.5 21 7.5 14.5 3 10 9 9 12 3"/></svg>';
    case "glitch1":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 7h6M14 7h6M3 12h10M16 12h5M5 17h4M12 17h8"/><rect x="9" y="9" width="6" height="6" rx="1"/></svg>';
    case "glitch2":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3 12h3l2-6 3 12 3-8 2 4h5"/></svg>';
    case "glitch3":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="5" y="10" width="14" height="9" rx="3"/><path d="M8 10V7a4 4 0 018 0v3M12 3v2M6 5l1.5 1.5M18 5l-1.5 1.5"/></svg>';
    case "vocal1":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3M8 21h8"/></svg>';
    case "vocal2":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M6 15v-3a6 6 0 1112 0v3"/><path d="M3 14h2v4H3zM19 14h2v4h-2zM9 14c1.2 1.2 4.8 1.2 6 0"/></svg>';
    case "vocal3":
    default:
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 12v0M8 8v8M12 4v16M16 8v8M20 12v0"/></svg>';
  }
}

// =========================================================================
// STATE & AUDIO ENGINE
// =========================================================================
const state = {
  slots: [null, null, null, null, null], // traitId or null
  muted: [false, false, false, false, false],
  soloed: [false, false, false, false, false],
  bpm: 118,
  activeStep: -1,
};

const engine = new ToasterAudioEngine({
  onStep: (step) => {
    state.activeStep = step;
    updateStepStrip(step);
  },
});

// Expose debug handle for automated verification
window.__FBM_BEATS__ = {
  engine,
  state,
  surpriseMix: () => triggerSurpriseMix(),
  clearStage: () => clearStage(),
};

// =========================================================================
// DOM REFS
// =========================================================================
const botsRowEl = document.getElementById("bots-row");
const traitCategoriesEl = document.getElementById("trait-categories");
const stepStripEl = document.getElementById("step-strip");
const stageStatusEl = document.getElementById("stage-status");
const btnPlay = document.getElementById("btn-play");
const playIcon = document.getElementById("play-icon");
const playLabel = document.getElementById("play-label");
const bpmSlider = document.getElementById("bpm-slider");
const bpmValue = document.getElementById("bpm-value");
const btnSurprise = document.getElementById("btn-surprise");
const btnClear = document.getElementById("btn-clear");
const btnShare = document.getElementById("btn-share");
const rarityPctEl = document.getElementById("rarity-pct");
const headerRarityPctEl = document.getElementById("header-rarity-pct");
const rarityTierBadgeEl = document.getElementById("rarity-tier-badge");
const rarityActiveCountEl = document.getElementById("rarity-active-count");
const rarityMeterFillEl = document.getElementById("rarity-meter-fill");
const toastBannerEl = document.getElementById("toast-banner");
const eqCanvas = document.getElementById("eq-canvas");
const eqCtx = eqCanvas.getContext("2d");

let toastTimer = null;
function showToast(msg) {
  toastBannerEl.textContent = msg;
  toastBannerEl.classList.add("show");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastBannerEl.classList.remove("show"), 2400);
}

// =========================================================================
// BUILD STATIC DOM STRUCTURE
// =========================================================================
function buildStepStrip() {
  stepStripEl.innerHTML = "";
  for (let i = 0; i < 16; i++) {
    const dot = document.createElement("div");
    dot.className = "step-dot" + (i % 4 === 0 ? " bar-start" : "");
    dot.dataset.step = String(i);
    stepStripEl.appendChild(dot);
  }
}

function updateStepStrip(step) {
  const dots = stepStripEl.children;
  for (let i = 0; i < dots.length; i++) {
    dots[i].classList.toggle("active", i === step);
  }
}

const slotNodes = [];
function buildStageSlots() {
  botsRowEl.innerHTML = "";
  for (let i = 0; i < 5; i++) {
    const slot = document.createElement("div");
    slot.className = "bot-slot";
    slot.dataset.slot = String(i);

    slot.innerHTML = `
      <div class="bot-slot-controls">
        <button class="slot-ctrl-btn btn-mute" title="Mute bot ${i + 1}">M</button>
        <button class="slot-ctrl-btn btn-solo" title="Solo bot ${i + 1}">S</button>
        <button class="slot-ctrl-btn btn-remove" title="Remove trait">&times;</button>
      </div>
      <div class="bot-figure-wrap">
        <div class="bot-under-glow"></div>
        <img class="bot-img" src="${BOT_IDLE_IMG}" alt="Stage Toaster Bot ${i + 1}" draggable="false" />
      </div>
      <div class="bot-label">
        <span class="bot-empty-hint">SLOT ${i + 1} &middot; DROP TRAIT</span>
      </div>
    `;

    // Drag & Drop handlers
    slot.addEventListener("dragover", (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
      slot.classList.add("drag-over");
    });
    slot.addEventListener("dragleave", () => {
      slot.classList.remove("drag-over");
    });
    slot.addEventListener("drop", (e) => {
      e.preventDefault();
      slot.classList.remove("drag-over");
      const traitId = e.dataTransfer.getData("text/plain");
      if (traitId && TRAIT_MAP[traitId]) {
        assignTraitToSlot(i, traitId);
      }
    });

    // Slot button handlers
    const btnMute = slot.querySelector(".btn-mute");
    const btnSolo = slot.querySelector(".btn-solo");
    const btnRemove = slot.querySelector(".btn-remove");

    btnMute.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMute(i);
    });
    btnSolo.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleSolo(i);
    });
    btnRemove.addEventListener("click", (e) => {
      e.stopPropagation();
      assignTraitToSlot(i, null);
    });

    // Clicking an active bot toggles mute quickly; clicking an empty bot hints to pick a trait
    slot.addEventListener("click", () => {
      if (state.slots[i]) {
        toggleMute(i);
      } else {
        showToast("Click or drag any glowing sound trait below onto Bot " + (i + 1));
      }
    });

    botsRowEl.appendChild(slot);
    slotNodes.push({
      root: slot,
      figureWrap: slot.querySelector(".bot-figure-wrap"),
      img: slot.querySelector(".bot-img"),
      underGlow: slot.querySelector(".bot-under-glow"),
      label: slot.querySelector(".bot-label"),
      btnMute,
      btnSolo,
    });
  }
}

const orbNodes = new Map();
function buildTraitConsole() {
  traitCategoriesEl.innerHTML = "";
  for (const cat of CATEGORIES) {
    const col = document.createElement("div");
    col.className = "cat-col";
    col.style.setProperty("--cat-color", cat.color);
    col.style.setProperty("--cat-glow", cat.glow);

    const header = document.createElement("div");
    header.className = "cat-header";
    header.innerHTML = `
      <div class="cat-name">${cat.name}</div>
      <div class="cat-sub">${cat.sub}</div>
    `;
    col.appendChild(header);

    const orbsRow = document.createElement("div");
    orbsRow.className = "cat-orbs";

    const catTraits = TRAITS.filter((t) => t.cat === cat.id);
    for (const trait of catTraits) {
      const wrap = document.createElement("div");
      wrap.className = "trait-orb-wrap";

      const orb = document.createElement("button");
      orb.type = "button";
      orb.className = "trait-orb";
      orb.draggable = true;
      orb.dataset.trait = trait.id;
      orb.title = `${trait.name} (${trait.crowdPct}% crowd pick) — Drag onto any bot or click to assign`;
      orb.innerHTML = `${iconSvg(trait.icon)}<span class="trait-orb-badge"></span>`;

      orb.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", trait.id);
        e.dataTransfer.effectAllowed = "copy";
      });

      orb.addEventListener("click", () => {
        autoAssignTrait(trait.id);
      });

      const lbl = document.createElement("div");
      lbl.className = "trait-orb-label";
      lbl.textContent = trait.short;

      wrap.appendChild(orb);
      wrap.appendChild(lbl);
      orbsRow.appendChild(wrap);
      orbNodes.set(trait.id, { orb, badge: orb.querySelector(".trait-orb-badge") });
    }

    col.appendChild(orbsRow);
    traitCategoriesEl.appendChild(col);
  }
}

// =========================================================================
// MIX ACTIONS & RARITY ENGINE
// =========================================================================
function assignTraitToSlot(slotIdx, traitId) {
  engine.ensureContext();
  state.slots[slotIdx] = traitId;
  if (!traitId) {
    state.muted[slotIdx] = false;
    state.soloed[slotIdx] = false;
  }
  engine.setSlot(slotIdx, traitId);

  // Auto-start playback when the user drops their first trait!
  if (traitId && !engine.isPlaying) {
    engine.start();
  }
  renderAll();
}

function autoAssignTrait(traitId) {
  // If trait is already on stage, remove it (quick toggle!)
  const existingIdx = state.slots.indexOf(traitId);
  if (existingIdx !== -1) {
    assignTraitToSlot(existingIdx, null);
    return;
  }
  // Prefer an empty slot first
  const emptyIdx = state.slots.indexOf(null);
  if (emptyIdx !== -1) {
    assignTraitToSlot(emptyIdx, traitId);
    return;
  }
  // Otherwise replace a slot of the same category if present, else slot 4
  const cat = TRAIT_MAP[traitId].cat;
  const sameCatIdx = state.slots.findIndex((id) => id && TRAIT_MAP[id].cat === cat);
  assignTraitToSlot(sameCatIdx !== -1 ? sameCatIdx : 4, traitId);
}

function toggleMute(slotIdx) {
  if (!state.slots[slotIdx]) return;
  state.muted[slotIdx] = !state.muted[slotIdx];
  engine.setMuted(slotIdx, state.muted[slotIdx]);
  renderAll();
}

function toggleSolo(slotIdx) {
  if (!state.slots[slotIdx]) return;
  state.soloed[slotIdx] = !state.soloed[slotIdx];
  engine.setSoloed(slotIdx, state.soloed[slotIdx]);
  renderAll();
}

function clearStage() {
  for (let i = 0; i < 5; i++) {
    state.slots[i] = null;
    state.muted[i] = false;
    state.soloed[i] = false;
    engine.setSlot(i, null);
  }
  engine.stop();
  state.activeStep = -1;
  updateStepStrip(-1);
  renderAll();
}

function triggerSurpriseMix() {
  engine.ensureContext();
  // Pick 1 complementary trait from each of the 5 categories in iconic order:
  // Drums, Bass, Synth, Vocal, Glitch (matches the reference concept lineup!)
  const order = ["drums", "bass", "synth", "vocal", "glitch"];
  for (let i = 0; i < 5; i++) {
    const pool = TRAITS.filter((t) => t.cat === order[i]);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    state.slots[i] = pick.id;
    state.muted[i] = false;
    state.soloed[i] = false;
    engine.setSlot(i, pick.id);
    engine.setMuted(i, false);
    engine.setSoloed(i, false);
  }
  if (!engine.isPlaying) engine.start();
  renderAll();
}

function computeRarity() {
  const active = state.slots.filter(Boolean).map((id) => TRAIT_MAP[id]);
  if (active.length === 0) {
    return { pct: null, tier: "IDLE STAGE", meter: 6, count: 0 };
  }
  // Combine crowd pick probabilities into an authentic collector rarity % (0.4% to 65%)
  const avgPick = active.reduce((acc, t) => acc + t.crowdPct, 0) / active.length;
  const comboFactor = Math.pow(0.68, active.length - 1);
  const rawPct = Math.max(0.4, Math.min(68.0, avgPick * comboFactor));
  const pct = Number(rawPct.toFixed(1));

  let tier = "BURNT";
  if (pct <= 4.5) tier = "PYRITE LEGEND";
  else if (pct <= 9.5) tier = "CHROME RARE";
  else if (pct <= 18.0) tier = "GOLDEN TOAST";
  else if (pct <= 30.0) tier = "CRISPY";

  // Lower % = rarer = fuller neon meter
  const meter = Math.max(14, Math.min(100, Math.round(100 - pct * 1.4)));
  return { pct, tier, meter, count: active.length };
}

function renderAll() {
  const anySolo = state.soloed.some((s, i) => s && state.slots[i]);

  for (let i = 0; i < 5; i++) {
    const traitId = state.slots[i];
    const trait = traitId ? TRAIT_MAP[traitId] : null;
    const cat = trait ? CAT_MAP[trait.cat] : null;
    const node = slotNodes[i];

    const effectivelyMuted =
      !trait || state.muted[i] || (anySolo && !state.soloed[i]);

    node.root.classList.toggle("active", !!trait);
    node.root.classList.toggle("muted", !!trait && effectivelyMuted);
    node.root.classList.toggle("has-flags", state.muted[i] || state.soloed[i]);

    if (trait && cat) {
      node.root.style.setProperty("--slot-color", cat.color);
      node.root.style.setProperty("--slot-glow", cat.glow);
      if (node.img.getAttribute("src") !== cat.botImg) {
        node.img.src = cat.botImg;
      }
      node.label.innerHTML = `
        <span class="bot-trait-pill">
          <span class="bot-dot"></span>
          <span>${trait.short}</span>
        </span>
      `;
    } else {
      node.root.style.removeProperty("--slot-color");
      node.root.style.removeProperty("--slot-glow");
      if (node.img.getAttribute("src") !== BOT_IDLE_IMG) {
        node.img.src = BOT_IDLE_IMG;
      }
      node.label.innerHTML = `<span class="bot-empty-hint">SLOT ${i + 1} &middot; DROP TRAIT</span>`;
    }

    node.btnMute.classList.toggle("is-muted", state.muted[i]);
    node.btnSolo.classList.toggle("is-solo", state.soloed[i]);
  }

  // Update trait orb badges
  for (const [traitId, { orb, badge }] of orbNodes.entries()) {
    const idx = state.slots.indexOf(traitId);
    orb.classList.toggle("in-use", idx !== -1);
    badge.textContent = idx !== -1 ? String(idx + 1) : "";
  }

  // Update Play button
  btnPlay.classList.toggle("playing", engine.isPlaying);
  playIcon.innerHTML = engine.isPlaying ? "&#9646;&#9646;" : "&#9654;";
  playLabel.textContent = engine.isPlaying ? "PAUSE" : "PLAY";

  // Update rarity
  const r = computeRarity();
  if (r.pct === null) {
    rarityPctEl.textContent = "--.-%";
    headerRarityPctEl.textContent = "READY";
    stageStatusEl.textContent = "READY · DROP A TRAIT OR HIT SURPRISE MIX";
  } else {
    rarityPctEl.textContent = r.pct.toFixed(1) + "%";
    headerRarityPctEl.textContent = r.pct.toFixed(1) + "%";
    stageStatusEl.textContent = engine.isPlaying
      ? `LIVE GROOVE · ${state.bpm} BPM · ${r.count}/5 BOTS ACTIVE`
      : `PAUSED · ${state.bpm} BPM · PRESS PLAY`;
  }
  rarityTierBadgeEl.textContent = r.tier;
  rarityActiveCountEl.textContent = `${r.count} / 5 BOTS`;
  rarityMeterFillEl.style.width = r.meter + "%";
}

// =========================================================================
// URL SHARE LINK ENCODING / DECODING
// =========================================================================
function buildShareUrl() {
  const url = new URL(window.location.href);
  const mixStr = state.slots.map((s) => s || "_").join(",");
  url.searchParams.set("mix", mixStr);
  url.searchParams.set("bpm", String(state.bpm));
  return url.toString();
}

function loadMixFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const bpmParam = Number(params.get("bpm"));
  if (bpmParam >= 95 && bpmParam <= 140) {
    state.bpm = Math.round(bpmParam);
    bpmSlider.value = String(state.bpm);
    bpmValue.textContent = String(state.bpm);
    engine.setBpm(state.bpm);
  }
  const mixParam = params.get("mix");
  if (mixParam) {
    const parts = mixParam.split(",").slice(0, 5);
    let loaded = 0;
    for (let i = 0; i < 5; i++) {
      const id = parts[i];
      if (id && id !== "_" && TRAIT_MAP[id]) {
        state.slots[i] = id;
        engine.setSlot(i, id);
        loaded++;
      }
    }
    if (loaded > 0) {
      showToast("Loaded shared Toaster Mix! Press PLAY to listen.");
    }
  }
}

// =========================================================================
// LIVE EQUALIZER CANVAS + STEAM / GLITCH PARTICLES + BEAT BOBBING
// =========================================================================
const steamParticles = [];
let lastFrameTime = performance.now();

function resizeCanvas() {
  const rect = eqCanvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.floor(rect.width * dpr));
  const h = Math.max(1, Math.floor(rect.height * dpr));
  if (eqCanvas.width !== w || eqCanvas.height !== h) {
    eqCanvas.width = w;
    eqCanvas.height = h;
  }
}

function hexToRgba(hex, alpha) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function renderFrame(now) {
  const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
  lastFrameTime = now;
  engine.decayPulses(dt);

  resizeCanvas();
  const W = eqCanvas.width;
  const H = eqCanvas.height;
  eqCtx.clearRect(0, 0, W, H);

  const centerY = H * 0.57;
  const totalBars = 120;
  const barGap = W / totalBars;
  const barW = Math.max(2, barGap * 0.56);
  const anySolo = state.soloed.some((s, i) => s && state.slots[i]);

  // Draw glowing mirrored neon equalizer bars behind the 5 bots
  for (let b = 0; b < totalBars; b++) {
    const u = b / totalBars; // 0..1 across stage
    const slotIdx = Math.min(4, Math.floor(u * 5));
    const localU = (u * 5) - slotIdx; // 0..1 inside slot zone
    const traitId = state.slots[slotIdx];
    const trait = traitId ? TRAIT_MAP[traitId] : null;
    const cat = trait ? CAT_MAP[trait.cat] : null;
    const audible =
      !!trait && !state.muted[slotIdx] && (!anySolo || state.soloed[slotIdx]);

    let amp = 0.03;
    let color = "#334155";

    if (trait && cat && audible) {
      color = cat.color;
      const spec = engine.getSlotSpectrum(slotIdx);
      let freqVal = 0;
      if (spec && engine.isPlaying) {
        const bin = Math.min(spec.length - 1, Math.floor(Math.abs(localU - 0.5) * 2 * 22) + 1);
        freqVal = spec[bin] / 255;
      }
      // Combine real AnalyserNode FFT with live beat pulse + harmonic ripple
      const pulse = engine.slotPulse[slotIdx];
      const wave1 = 0.5 + 0.5 * Math.sin(now * 0.011 + b * 0.62 + slotIdx * 1.7);
      const wave2 = 0.5 + 0.5 * Math.cos(now * 0.017 - b * 0.31 + slotIdx * 2.4);
      const harmonic = wave1 * 0.65 + wave2 * 0.35;
      const envelope = 0.42 + 0.58 * Math.pow(Math.sin(localU * Math.PI), 0.7);
      const liveLevel = engine.isPlaying
        ? Math.max(freqVal * 1.05, pulse * 0.92 + 0.28 * harmonic)
        : 0.12 + 0.05 * harmonic;
      amp = Math.min(1.0, liveLevel * envelope * (0.68 + 0.52 * harmonic));
    } else if (trait && cat) {
      color = cat.color;
      amp = 0.035;
    }

    const halfH = Math.max(4, amp * H * 0.38);
    const x = b * barGap + (barGap - barW) * 0.5;

    // Soft outer glow
    if (amp > 0.12) {
      eqCtx.fillStyle = hexToRgba(color, 0.22);
      eqCtx.fillRect(x - 1.5, centerY - halfH - 4, barW + 3, halfH * 2 + 8);
    }

    // Crisp vertical neon bar with hot bright center
    const grad = eqCtx.createLinearGradient(0, centerY - halfH, 0, centerY + halfH);
    grad.addColorStop(0, hexToRgba(color, 0.15));
    grad.addColorStop(0.35, hexToRgba(color, 0.9));
    grad.addColorStop(0.5, "#ffffff");
    grad.addColorStop(0.65, hexToRgba(color, 0.9));
    grad.addColorStop(1, hexToRgba(color, 0.15));

    eqCtx.fillStyle = grad;
    eqCtx.fillRect(x, centerY - halfH, barW, halfH * 2);
  }

  // Subtle horizontal neon baseline spine
  eqCtx.fillStyle = "rgba(255,255,255,0.12)";
  eqCtx.fillRect(0, centerY - 1, W, 2);

  // Per-bot rhythmic bounce + molten vocal steam particles
  for (let i = 0; i < 5; i++) {
    const traitId = state.slots[i];
    const trait = traitId ? TRAIT_MAP[traitId] : null;
    const audible =
      !!trait && !state.muted[i] && (!anySolo || state.soloed[i]);
    const node = slotNodes[i];

    if (trait && audible && engine.isPlaying) {
      const p = engine.slotPulse[i];
      const sway = Math.sin(now * 0.0045 + i * 1.3) * 1.8;
      const bobY = -p * 11;
      const scaleY = 1 + p * 0.038;
      const scaleX = 1 - p * 0.018;
      node.img.style.transform = `translate3d(0, ${bobY.toFixed(1)}px, 0) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)}) rotate(${(sway * 0.45).toFixed(2)}deg)`;
      node.underGlow.style.transform = `scale(${(1 + p * 0.25).toFixed(2)})`;

      // Spawn golden steam particles above active vocal bots
      if (trait.cat === "vocal" && Math.random() < 0.35) {
        const slotCenterX = ((i + 0.5) / 5) * W;
        steamParticles.push({
          x: slotCenterX + (Math.random() - 0.5) * (W * 0.055),
          y: H * 0.30,
          vx: (Math.random() - 0.5) * 16,
          vy: -32 - Math.random() * 34,
          r: 10 + Math.random() * 18,
          life: 1.0,
        });
      }
    } else {
      node.img.style.transform = "translate3d(0,0,0) scale(1,1)";
      node.underGlow.style.transform = "scale(1)";
    }
  }

  // Draw & update golden steam particles
  for (let i = steamParticles.length - 1; i >= 0; i--) {
    const pt = steamParticles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.r += 14 * dt;
    pt.life -= dt * 0.78;
    if (pt.life <= 0) {
      steamParticles.splice(i, 1);
      continue;
    }
    const g = eqCtx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, pt.r);
    g.addColorStop(0, `rgba(255, 212, 64, ${(pt.life * 0.32).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(255, 159, 28, ${(pt.life * 0.14).toFixed(3)})`);
    g.addColorStop(1, "rgba(255, 159, 28, 0)");
    eqCtx.fillStyle = g;
    eqCtx.beginPath();
    eqCtx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
    eqCtx.fill();
  }

  requestAnimationFrame(renderFrame);
}

// =========================================================================
// WIRE CONTROLS & INIT
// =========================================================================
btnPlay.addEventListener("click", () => {
  const hasAny = state.slots.some(Boolean);
  if (!hasAny) {
    triggerSurpriseMix();
    return;
  }
  engine.toggle();
  renderAll();
});

bpmSlider.addEventListener("input", () => {
  state.bpm = Number(bpmSlider.value);
  bpmValue.textContent = String(state.bpm);
  engine.setBpm(state.bpm);
  renderAll();
});

btnSurprise.addEventListener("click", () => {
  triggerSurpriseMix();
});

btnClear.addEventListener("click", () => {
  clearStage();
});

btnShare.addEventListener("click", async () => {
  const shareUrl = buildShareUrl();
  window.history.replaceState({}, "", shareUrl);
  try {
    await navigator.clipboard.writeText(shareUrl);
    showToast("Mix link copied! Anyone opening it gets your exact 5-bot track.");
  } catch {
    showToast("Share link updated in your browser address bar!");
  }
});

window.addEventListener("keydown", (e) => {
  if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
  if (e.code === "Space") {
    e.preventDefault();
    btnPlay.click();
  } else if (e.key === "r" || e.key === "R") {
    triggerSurpriseMix();
  } else if (e.key >= "1" && e.key <= "5") {
    toggleMute(Number(e.key) - 1);
  }
});

buildStepStrip();
buildStageSlots();
buildTraitConsole();
loadMixFromUrl();
renderAll();
requestAnimationFrame(renderFrame);

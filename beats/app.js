import { ToasterAudioEngine, VIBES } from "./audio-engine.js";

const API_URL = "https://tt-fbm-toast-d3fc.vercel.app/api/beats";

// =========================================================================
// CATEGORY & 25 SOUND TRAIT CATALOG (5 Categories x 5 Loops)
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
  // DRUMS (5)
  { id: "drums-crispy", cat: "drums", name: "Crispy Kick/Snare", short: "Crispy Kick", crowdPct: 34.0, icon: "drum1" },
  { id: "drums-arcade", cat: "drums", name: "Arcade Breakbeat", short: "Arcade Break", crowdPct: 24.5, icon: "drum2" },
  { id: "drums-808", cat: "drums", name: "808 Burnt Trap", short: "808 Trap", crowdPct: 19.2, icon: "drum3" },
  { id: "drums-diner", cat: "drums", name: "Diner Clap Groove", short: "Diner Clap", crowdPct: 14.0, icon: "drum4" },
  { id: "drums-crypt", cat: "drums", name: "Crypt Boss Tom March", short: "Crypt Toms", crowdPct: 11.5, icon: "drum5" },

  // BASS (5)
  { id: "bass-sub", cat: "bass", name: "Sub Toaster Pulse", short: "Sub Pulse", crowdPct: 31.2, icon: "bass1" },
  { id: "bass-acid", cat: "bass", name: "Funky Acid Slap", short: "Acid Slap", crowdPct: 21.0, icon: "bass2" },
  { id: "bass-cyber", cat: "bass", name: "Cybertruck Growl", short: "Cyber Growl", crowdPct: 16.4, icon: "bass3" },
  { id: "bass-8bit", cat: "bass", name: "World 1-1 8-Bit Bass", short: "8-Bit Bass", crowdPct: 13.8, icon: "bass4" },
  { id: "bass-reese", cat: "bass", name: "Pyrite Reese Sub", short: "Pyrite Reese", crowdPct: 10.6, icon: "bass5" },

  // SYNTH (5)
  { id: "synth-arp", cat: "synth", name: "Neon Arpeggio", short: "Neon Arp", crowdPct: 29.5, icon: "synth1" },
  { id: "synth-diner", cat: "synth", name: "Retro Diner Chords", short: "Diner Chords", crowdPct: 22.4, icon: "synth2" },
  { id: "synth-pyrite", cat: "synth", name: "Pyrite Bell Lead", short: "Pyrite Bell", crowdPct: 13.2, icon: "synth3" },
  { id: "synth-organ", cat: "synth", name: "Crypt Gothic Organ", short: "Crypt Organ", crowdPct: 10.8, icon: "synth4" },
  { id: "synth-chiptune", cat: "synth", name: "Toasty Bros Chiptune", short: "8-Bit Lead", crowdPct: 15.1, icon: "synth5" },

  // GLITCH (5)
  { id: "glitch-404", cat: "glitch", name: "404 Stutter FX", short: "404 Stutter", crowdPct: 21.8, icon: "glitch1" },
  { id: "glitch-bitcrush", cat: "glitch", name: "Dead Signal Bitcrush", short: "Bitcrush", crowdPct: 15.4, icon: "glitch2" },
  { id: "glitch-pop", cat: "glitch", name: "Toast Pop Percussion", short: "Toast Pop", crowdPct: 12.1, icon: "glitch3" },
  { id: "glitch-laser", cat: "glitch", name: "No Signal Laser Zap", short: "Laser Zap", crowdPct: 10.2, icon: "glitch4" },
  { id: "glitch-cowbell", cat: "glitch", name: "Chrome Cowbell Glitch", short: "Cowbell FX", crowdPct: 9.5, icon: "glitch5" },

  // VOCAL / HOOK (5)
  { id: "vocal-robot", cat: "vocal", name: "Mr. Toasty Robot Vox", short: "Robot Vox", crowdPct: 19.6, icon: "vocal1" },
  { id: "vocal-choir", cat: "vocal", name: "Toaster Choir Pad", short: "Choir Pad", crowdPct: 14.3, icon: "vocal2" },
  { id: "vocal-talkbox", cat: "vocal", name: "Crispy Talkbox Riff", short: "Talkbox", crowdPct: 11.4, icon: "vocal3" },
  { id: "vocal-vocoder", cat: "vocal", name: "Vocoder Toast Chant", short: "Vocoder", crowdPct: 9.8, icon: "vocal4" },
  { id: "vocal-radio", cat: "vocal", name: "Midnight Radio Sample", short: "Radio Chop", crowdPct: 8.6, icon: "vocal5" },
];

const TRAIT_MAP = Object.fromEntries(TRAITS.map((t) => [t.id, t]));
const BOT_IDLE_IMG = "./assets/bots/bot-idle.webp";

// 3 One-Click Showcase Preset Mixes
const PRESET_MIXES = {
  "crypt-boss": {
    title: "CRYPT BOSS",
    bpm: 116,
    vibe: "dark-arcade",
    slots: ["drums-crypt", "bass-reese", "synth-organ", "glitch-404", "vocal-choir"],
  },
  "toasty-bros": {
    title: "TOASTY BROS 1-1",
    bpm: 126,
    vibe: "diner-funk",
    slots: ["drums-arcade", "bass-8bit", "synth-chiptune", "glitch-pop", "vocal-talkbox"],
  },
  "dead-signal": {
    title: "DEAD SIGNAL 404",
    bpm: 124,
    vibe: "hyperglitch",
    slots: ["drums-808", "bass-cyber", "synth-arp", "glitch-laser", "vocal-vocoder"],
  },
};

// Local seed fallback if API is unreachable or still deploying
const FALLBACK_WALL = [
  {
    id: "local-01",
    title: "CRYPT BOSS ANTHEM",
    slots: ["drums-crypt", "bass-reese", "synth-organ", "glitch-404", "vocal-choir"],
    bpm: 116,
    vibe: "dark-arcade",
    rarityPct: 88.4,
    tier: "1-OF-1 PYRITE",
    createdAt: Date.now() - 1000 * 60 * 9,
  },
  {
    id: "local-02",
    title: "TOASTY BROS 1-1",
    slots: ["drums-arcade", "bass-8bit", "synth-chiptune", "glitch-pop", "vocal-talkbox"],
    bpm: 126,
    vibe: "diner-funk",
    rarityPct: 86.2,
    tier: "1-OF-1 PYRITE",
    createdAt: Date.now() - 1000 * 60 * 24,
  },
  {
    id: "local-03",
    title: "DEAD SIGNAL 404",
    slots: ["drums-808", "bass-cyber", "synth-arp", "glitch-laser", "vocal-vocoder"],
    bpm: 124,
    vibe: "hyperglitch",
    rarityPct: 84.9,
    tier: "GOLDEN GROOVE",
    createdAt: Date.now() - 1000 * 60 * 41,
  },
  {
    id: "local-04",
    title: "MIDNIGHT DINER FUNK",
    slots: ["drums-diner", "bass-acid", "synth-diner", "glitch-cowbell", "vocal-radio"],
    bpm: 118,
    vibe: "diner-funk",
    rarityPct: 89.1,
    tier: "1-OF-1 PYRITE",
    createdAt: Date.now() - 1000 * 60 * 58,
  },
  {
    id: "local-05",
    title: "PYRITE PHONK PROTOCOL",
    slots: ["drums-808", "bass-reese", "synth-pyrite", "glitch-cowbell", "vocal-robot"],
    bpm: 122,
    vibe: "hyperglitch",
    rarityPct: 83.5,
    tier: "GOLDEN GROOVE",
    createdAt: Date.now() - 1000 * 60 * 75,
  },
  {
    id: "local-06",
    title: "CHROME TOASTER GROOVE",
    slots: ["drums-crispy", "bass-sub", "synth-arp", "glitch-bitcrush", "vocal-robot"],
    bpm: 118,
    vibe: "dark-arcade",
    rarityPct: 76.8,
    tier: "GOLDEN GROOVE",
    createdAt: Date.now() - 1000 * 60 * 92,
  },
];

function iconSvg(kind) {
  switch (kind) {
    case "drum1":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><ellipse cx="12" cy="8" rx="8" ry="3"/><path d="M4 8v7c0 1.7 3.6 3 8 3s8-1.3 8-3V8"/><path d="M8 11v6M16 11v6M6 3l5 4M18 3l-5 4"/></svg>';
    case "drum2":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 4v2M12 18v2M4 12h2M18 12h2"/></svg>';
    case "drum3":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>';
    case "drum4":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M7 13l4-8 3 5 4-3-2 9a5 5 0 0 1-9-3z"/><path d="M4 6l2 2M20 5l-2 2M12 2v2"/></svg>';
    case "drum5":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="11" r="6"/><path d="M9 17v3h6v-3"/><circle cx="10" cy="10.5" r="1"/><circle cx="14" cy="10.5" r="1"/></svg>';
    case "bass1":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M2 12c2-6 4-6 6 0s4 6 6 0 4-6 6 0 2 3 2 0"/></svg>';
    case "bass2":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3 16l4-9 4 11 4-13 3 9 3-4"/></svg>';
    case "bass3":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3 14l5-6h8l5 6v4H3v-4z"/><circle cx="7.5" cy="18" r="2"/><circle cx="16.5" cy="18" r="2"/></svg>';
    case "bass4":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="4" y="7" width="16" height="10" rx="2"/><path d="M8 12h4M10 10v4M15.5 11h.5M17.5 13h.5"/></svg>';
    case "bass5":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><polygon points="12,3 20,9 17,20 7,20 4,9"/><path d="M8 12l4-4 4 4-4 4-4-4z"/></svg>';
    case "synth1":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 6v7M11 6v7M15 6v7M9 13v5M13 13v5M17 13v5"/></svg>';
    case "synth2":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 16h16M6 12h12M8 8h8M12 4v16"/></svg>';
    case "synth3":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 3l2.6 5.4L20 9.3l-4 3.9.9 5.5L12 16l-4.9 2.7.9-5.5-4-3.9 5.4-.9L12 3z"/></svg>';
    case "synth4":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M5 19V9M9 19V5M13 19V7M17 19V4M20 19H4"/></svg>';
    case "synth5":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 15h4v-6h4v9h4v-12h4v9"/></svg>';
    case "glitch1":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 8h6M14 8h6M3 12h10M17 12h4M6 16h12"/><path d="M9 5l-2 14M16 5l-2 14"/></svg>';
    case "glitch2":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="9" y="10" width="6" height="4"/><rect x="4" y="14" width="6" height="6"/><rect x="14" y="14" width="6" height="6"/></svg>';
    case "glitch3":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="4" y="10" width="16" height="10" rx="3"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/><path d="M12 2v2M6 4l1.5 1.5M18 4l-1.5 1.5"/></svg>';
    case "glitch4":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3 12h11l-3-4M14 12l-3 4"/><circle cx="19" cy="12" r="2.2"/><path d="M19 6v2M19 16v2"/></svg>';
    case "glitch5":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M8 5h8l3 13H5L8 5z"/><path d="M10 5V3h4v2"/><circle cx="12" cy="14" r="1.5"/></svg>';
    case "vocal1":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/></svg>';
    case "vocal2":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 12a8 8 0 0 1 16 0"/><path d="M7 14a5 5 0 0 1 10 0"/><circle cx="12" cy="17" r="2.5"/></svg>';
    case "vocal3":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 12c2-4 5-6 8-6s6 2 8 6c-2 4-5 6-8 6s-6-2-8-6z"/><path d="M8 12h8"/></svg>';
    case "vocal4":
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="4" y="5" width="16" height="14" rx="3"/><path d="M8 12h2l1.5-3 2 6 1.5-3h1"/></svg>';
    default:
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8l9-4"/><circle cx="9" cy="14" r="2.5"/><path d="M14 12h4M14 16h4"/></svg>';
  }
}

// =========================================================================
// APP STATE
// =========================================================================
const state = {
  slots: [null, null, null, null, null],
  muted: [false, false, false, false, false],
  soloed: [false, false, false, false, false],
  bpm: 118,
  vibe: "dark-arcade",
  wall: [...FALLBACK_WALL],
  wallSort: "latest",
  totalMixes: FALLBACK_WALL.length,
  liveTraitPcts: null,
  liveConnected: false,
  currentStep: -1,
  draggingTraitId: null,
  activeTitle: "",
};

const engine = new ToasterAudioEngine({
  onStep: (step) => {
    state.currentStep = step;
    updateStepStrip(step);
  },
});

// =========================================================================
// DOM REFS
// =========================================================================
const btnPlay = document.getElementById("btn-play");
const playIcon = document.getElementById("play-icon");
const playLabel = document.getElementById("play-label");
const bpmSlider = document.getElementById("bpm-slider");
const bpmValue = document.getElementById("bpm-value");
const btnSurprise = document.getElementById("btn-surprise");
const btnExportWav = document.getElementById("btn-export-wav");
const wavLabel = document.getElementById("wav-label");
const btnClear = document.getElementById("btn-clear");
const btnShare = document.getElementById("btn-share");
const headerRarityPct = document.getElementById("header-rarity-pct");

const vibePillsEl = document.getElementById("vibe-pills");
const presetPillsEl = document.getElementById("preset-pills");

const stepStripEl = document.getElementById("step-strip");
const stageStatusEl = document.getElementById("stage-status");
const botsRowEl = document.getElementById("bots-row");
const traitCategoriesEl = document.getElementById("trait-categories");

const rarityPctEl = document.getElementById("rarity-pct");
const rarityTierEl = document.getElementById("rarity-tier-badge");
const rarityActiveCountEl = document.getElementById("rarity-active-count");
const rarityMeterFillEl = document.getElementById("rarity-meter-fill");
const dropWallForm = document.getElementById("drop-wall-form");
const mixTitleInput = document.getElementById("mix-title-input");
const btnDropWall = document.getElementById("btn-drop-wall");

const wallCountBadge = document.getElementById("wall-count-badge");
const wallSourceBadge = document.getElementById("wall-source-badge");
const wallGridEl = document.getElementById("wall-grid");
const btnWallRefresh = document.getElementById("btn-wall-refresh");

const toastBannerEl = document.getElementById("toast-banner");
const eqCanvas = document.getElementById("eq-canvas");
const eqCtx = eqCanvas.getContext("2d");

let toastTimer = null;
function showToast(msg) {
  toastBannerEl.textContent = msg;
  toastBannerEl.classList.add("show");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastBannerEl.classList.remove("show"), 2600);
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
      const traitId = e.dataTransfer.getData("text/plain") || state.draggingTraitId;
      if (traitId && TRAIT_MAP[traitId]) {
        assignTraitToSlot(i, traitId);
      }
    });

    slot.addEventListener("click", (e) => {
      if (e.target.closest(".slot-ctrl-btn")) return;
      if (state.slots[i]) {
        toggleMute(i);
      }
    });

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

    botsRowEl.appendChild(slot);
    slotNodes.push({
      root: slot,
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

    col.innerHTML = `
      <div class="cat-header">
        <div class="cat-name">${cat.name}</div>
        <div class="cat-sub">${cat.sub}</div>
      </div>
      <div class="cat-orbs"></div>
    `;

    const orbsContainer = col.querySelector(".cat-orbs");
    const catTraits = TRAITS.filter((t) => t.cat === cat.id);

    for (const trait of catTraits) {
      const wrap = document.createElement("div");
      wrap.className = "trait-orb-wrap";

      const orb = document.createElement("button");
      orb.type = "button";
      orb.className = "trait-orb";
      orb.draggable = true;
      orb.dataset.traitId = trait.id;
      orb.title = `${trait.name} — Drag onto a bot or click to assign (${trait.crowdPct}% crowd pick)`;
      orb.innerHTML = `${iconSvg(trait.icon)}<span class="trait-orb-badge"></span>`;

      orb.addEventListener("dragstart", (e) => {
        state.draggingTraitId = trait.id;
        e.dataTransfer.effectAllowed = "copy";
        e.dataTransfer.setData("text/plain", trait.id);
      });

      orb.addEventListener("dragend", () => {
        state.draggingTraitId = null;
      });

      orb.addEventListener("click", () => {
        handleTraitClick(trait.id);
      });

      const label = document.createElement("div");
      label.className = "trait-orb-label";
      label.textContent = trait.short;

      const pctEl = document.createElement("div");
      pctEl.className = "trait-orb-pct";
      pctEl.textContent = `${trait.crowdPct.toFixed(0)}%`;

      wrap.appendChild(orb);
      wrap.appendChild(label);
      wrap.appendChild(pctEl);
      orbsContainer.appendChild(wrap);
      orbNodes.set(trait.id, { orb, badge: orb.querySelector(".trait-orb-badge"), pctEl });
    }

    traitCategoriesEl.appendChild(col);
  }
}

// =========================================================================
// MIXING ACTIONS
// =========================================================================
function handleTraitClick(traitId) {
  const existingIdx = state.slots.indexOf(traitId);
  if (existingIdx !== -1) {
    assignTraitToSlot(existingIdx, null);
    return;
  }

  const trait = TRAIT_MAP[traitId];
  const emptyIdx = state.slots.indexOf(null);
  if (emptyIdx !== -1) {
    assignTraitToSlot(emptyIdx, traitId);
    return;
  }

  const sameCatIdx = state.slots.findIndex((id) => id && TRAIT_MAP[id]?.cat === trait.cat);
  if (sameCatIdx !== -1) {
    assignTraitToSlot(sameCatIdx, traitId);
    return;
  }

  assignTraitToSlot(4, traitId);
}

function assignTraitToSlot(slotIdx, traitId) {
  if (traitId) {
    const dupIdx = state.slots.indexOf(traitId);
    if (dupIdx !== -1 && dupIdx !== slotIdx) {
      state.slots[dupIdx] = null;
      state.muted[dupIdx] = false;
      state.soloed[dupIdx] = false;
      engine.setSlot(dupIdx, null);
    }
  }

  state.slots[slotIdx] = traitId || null;
  if (!traitId) {
    state.muted[slotIdx] = false;
    state.soloed[slotIdx] = false;
  }

  engine.setSlot(slotIdx, traitId || null);

  if (traitId && !engine.isPlaying) {
    engine.start();
  } else if (!state.slots.some(Boolean) && engine.isPlaying) {
    engine.stop();
  }

  renderAll();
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

function setVibe(vibeId, announce = true) {
  if (!VIBES[vibeId]) return;
  state.vibe = vibeId;
  engine.setVibe(vibeId);
  for (const btn of vibePillsEl.querySelectorAll(".pill-btn")) {
    btn.classList.toggle("active", btn.dataset.vibe === vibeId);
  }
  renderAll();
  if (announce) {
    showToast(`Vibe shifted to ${VIBES[vibeId].label}`);
  }
}

function loadMix({ slots, bpm, vibe, title = "" }, autoPlay = true) {
  if (bpm) {
    state.bpm = Math.max(95, Math.min(140, Math.round(bpm)));
    bpmSlider.value = String(state.bpm);
    bpmValue.textContent = String(state.bpm);
    engine.setBpm(state.bpm);
  }
  if (vibe && VIBES[vibe]) {
    setVibe(vibe, false);
  }
  state.activeTitle = title || "";
  if (title && mixTitleInput) {
    mixTitleInput.value = title;
  }
  for (let i = 0; i < 5; i++) {
    const id = slots[i] && TRAIT_MAP[slots[i]] ? slots[i] : null;
    state.slots[i] = id;
    state.muted[i] = false;
    state.soloed[i] = false;
    engine.setSlot(i, id);
    engine.setMuted(i, false);
    engine.setSoloed(i, false);
  }
  if (autoPlay && state.slots.some(Boolean)) {
    engine.start();
  }
  renderAll();
}

function triggerSurpriseMix() {
  const pick = (catId) => {
    const list = TRAITS.filter((t) => t.cat === catId);
    return list[Math.floor(Math.random() * list.length)].id;
  };

  const count = Math.random() < 0.72 ? 5 : 4;
  const chosen = [pick("drums"), pick("bass"), pick("synth"), pick("glitch"), pick("vocal")];
  if (count === 4) {
    chosen[Math.random() < 0.5 ? 3 : 4] = null;
  }

  const vibeKeys = Object.keys(VIBES);
  const randVibe = vibeKeys[Math.floor(Math.random() * vibeKeys.length)];
  const randBpm = [108, 114, 118, 122, 126, 130][Math.floor(Math.random() * 6)];

  loadMix({ slots: chosen, bpm: randBpm, vibe: randVibe, title: "" }, true);
  if (mixTitleInput) mixTitleInput.value = "";
  showToast(`Surprise Mix: ${randBpm} BPM · ${VIBES[randVibe].label}`);
}

function clearStage() {
  for (let i = 0; i < 5; i++) {
    state.slots[i] = null;
    state.muted[i] = false;
    state.soloed[i] = false;
    engine.setSlot(i, null);
  }
  engine.stop();
  state.currentStep = -1;
  updateStepStrip(-1);
  renderAll();
}

// =========================================================================
// LIVE CROWD RARITY ENGINE
// =========================================================================
function getTraitCrowdPct(traitId) {
  if (state.liveTraitPcts && typeof state.liveTraitPcts[traitId] === "number") {
    return state.liveTraitPcts[traitId];
  }
  return TRAIT_MAP[traitId]?.crowdPct ?? 20;
}

function computeMixRarity() {
  const active = state.slots.filter(Boolean);
  if (active.length === 0) {
    return { pct: 0, label: "--.-%", tier: "IDLE STAGE", count: 0 };
  }

  let sumRarity = 0;
  for (const id of active) {
    const pickRate = Math.min(1, getTraitCrowdPct(id) / 100);
    sumRarity += 1 - pickRate;
  }
  const avg = (sumRarity / active.length) * 100;
  const densityBonus = Math.min(6, Math.max(0, active.length - 2) * 2);
  const pct = Math.max(5, Math.min(99.9, Math.round((avg + densityBonus) * 10) / 10));

  let tier = "BURNT";
  if (pct >= 86) tier = "1-OF-1 PYRITE";
  else if (pct >= 72) tier = "GOLDEN GROOVE";
  else if (pct >= 56) tier = "TOASTED";
  else if (pct >= 40) tier = "CRISPY";

  return {
    pct,
    label: pct.toFixed(1) + "%",
    tier,
    count: active.length,
  };
}

// =========================================================================
// LIVE WALL API INTEGRATION (with graceful fallback)
// =========================================================================
async function fetchLiveWall(quiet = false) {
  try {
    const res = await fetch(API_URL, { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    if (!data || !data.ok) throw new Error("Bad payload");

    state.totalMixes = data.total || 0;
    if (data.traitPcts) {
      state.liveTraitPcts = data.traitPcts;
    } else if (data.traitCounts && data.total) {
      const pcts = {};
      for (const t of TRAITS) {
        pcts[t.id] = Math.round(((data.traitCounts[t.id] || 0) / Math.max(1, data.total)) * 1000) / 10;
      }
      state.liveTraitPcts = pcts;
    }
    if (Array.isArray(data.wall) && data.wall.length) {
      state.wall = data.wall;
    }
    state.liveConnected = true;
    wallSourceBadge.textContent = "LIVE CROWD";
    renderAll();
    renderWall();
    if (!quiet) showToast("Live Mix Wall refreshed!");
  } catch {
    state.liveConnected = false;
    wallSourceBadge.textContent = "SHOWCASE MODE";
    renderWall();
  }
}

async function publishToWall(e) {
  e.preventDefault();
  const activeCount = state.slots.filter(Boolean).length;
  if (activeCount < 1) {
    showToast("Add at least 1 bot to your mix before dropping to the wall!");
    return;
  }

  const rawTitle = (mixTitleInput.value || "").trim().slice(0, 28);
  const title = rawTitle || `TOAST MIX #${state.totalMixes + 1}`;

  btnDropWall.disabled = true;
  btnDropWall.textContent = "DROPPING...";

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slots: state.slots,
        bpm: state.bpm,
        vibe: state.vibe,
        title,
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data || !data.ok) {
      throw new Error((data && data.error) || "Publish failed");
    }

    state.totalMixes = data.total || state.totalMixes + 1;
    if (data.traitPcts) state.liveTraitPcts = data.traitPcts;
    if (Array.isArray(data.wall)) state.wall = data.wall;
    state.liveConnected = true;
    wallSourceBadge.textContent = "LIVE CROWD";
    mixTitleInput.value = "";
    renderAll();
    renderWall();
    showToast(`"${data.entry.title}" dropped to the Live Mix Wall!`);
  } catch (err) {
    // Graceful local wall fallback if backend endpoint is offline or cooling down
    if (String(err.message || "").toLowerCase().includes("cooling")) {
      showToast(err.message);
    } else {
      const rarity = computeMixRarity();
      const localEntry = {
        id: "local-" + Date.now(),
        title: title.toUpperCase(),
        slots: [...state.slots],
        bpm: state.bpm,
        vibe: state.vibe,
        rarityPct: rarity.pct,
        tier: rarity.tier,
        createdAt: Date.now(),
      };
      state.wall = [localEntry, ...state.wall].slice(0, 80);
      state.totalMixes += 1;
      mixTitleInput.value = "";
      renderWall();
      showToast(`"${localEntry.title}" added to Mix Wall!`);
    }
  } finally {
    btnDropWall.disabled = false;
    btnDropWall.innerHTML = "&#128293; DROP TO WALL";
  }
}

function formatAgo(ts) {
  const sec = Math.max(1, Math.floor((Date.now() - (ts || Date.now())) / 1000));
  if (sec < 60) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  return `${Math.floor(hr / 24)}d ago`;
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderWall() {
  const list = [...state.wall];
  if (state.wallSort === "rarest") {
    list.sort((a, b) => (b.rarityPct || 0) - (a.rarityPct || 0) || (b.createdAt || 0) - (a.createdAt || 0));
  } else {
    list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }

  wallCountBadge.textContent = `${state.totalMixes} MIX${state.totalMixes === 1 ? "" : "ES"}`;
  wallGridEl.innerHTML = "";

  for (const item of list.slice(0, 18)) {
    const card = document.createElement("article");
    card.className = "wall-card";
    const vibeObj = VIBES[item.vibe] || VIBES["dark-arcade"];
    const chipsHtml = (item.slots || [])
      .filter(Boolean)
      .map((id) => {
        const t = TRAIT_MAP[id];
        if (!t) return "";
        const cat = CAT_MAP[t.cat];
        return `<span class="wall-trait-chip" style="--chip-color:${cat.color}">${escapeHtml(t.short)}</span>`;
      })
      .join("");

    card.innerHTML = `
      <div class="wall-card-top">
        <div>
          <div class="wall-card-title">${escapeHtml(item.title || "UNTITLED TOAST MIX")}</div>
          <div class="wall-card-meta">
            <span class="wall-meta-pill">${item.bpm || 118} BPM</span>
            <span class="wall-meta-pill vibe">${escapeHtml(vibeObj.short)}</span>
          </div>
        </div>
        <div class="wall-rarity-col">
          <div class="wall-rarity-num">${Number(item.rarityPct || 0).toFixed(1)}%</div>
          <div class="wall-rarity-tier">${escapeHtml(item.tier || "TOASTED")}</div>
        </div>
      </div>
      <div class="wall-traits">${chipsHtml}</div>
      <div class="wall-card-footer">
        <span class="wall-time">${formatAgo(item.createdAt)}</span>
        <button type="button" class="btn-wall-play">&#9654; LOAD &amp; PLAY</button>
      </div>
    `;

    card.querySelector(".btn-wall-play").addEventListener("click", () => {
      loadMix(
        {
          slots: item.slots || [],
          bpm: item.bpm || 118,
          vibe: item.vibe || "dark-arcade",
          title: item.title || "",
        },
        true
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
      showToast(`Playing "${item.title}" (${item.bpm || 118} BPM · ${vibeObj.short})`);
    });

    wallGridEl.appendChild(card);
  }
}

// =========================================================================
// INSTANT 2-BAR LOSSLESS WAV EXPORT
// =========================================================================
async function handleExportWav() {
  if (!state.slots.some(Boolean)) {
    showToast("Add at least 1 bot before exporting WAV!");
    return;
  }
  btnExportWav.disabled = true;
  wavLabel.textContent = "RENDERING...";
  try {
    const { blob, durationSec } = await engine.exportLoopWav(2);
    const slug = (mixTitleInput.value || state.activeTitle || state.vibe || "mix")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "mix";
    const filename = `mr-toastys-beats-${slug}-${state.bpm}bpm.wav`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast(`Downloaded ${filename} (${durationSec}s lossless 2-bar loop)`);
    return { ok: true, filename, bytes: blob.size, durationSec };
  } catch (err) {
    showToast(err.message || "WAV export failed");
    return { ok: false, error: err.message };
  } finally {
    btnExportWav.disabled = false;
    wavLabel.textContent = "EXPORT WAV";
  }
}

// =========================================================================
// RENDER UI
// =========================================================================
function renderAll() {
  const anySolo = state.soloed.some((s, i) => s && state.slots[i]);

  for (let i = 0; i < 5; i++) {
    const traitId = state.slots[i];
    const trait = traitId ? TRAIT_MAP[traitId] : null;
    const cat = trait ? CAT_MAP[trait.cat] : null;
    const node = slotNodes[i];

    const isAudible =
      !!trait && !state.muted[i] && (!anySolo || state.soloed[i]);

    node.root.classList.toggle("active", !!trait);
    node.root.classList.toggle("muted", !!trait && !isAudible);
    node.btnMute.classList.toggle("is-muted", state.muted[i]);
    node.btnSolo.classList.toggle("is-solo", state.soloed[i]);

    if (trait && cat) {
      node.root.style.setProperty("--slot-color", cat.color);
      node.root.style.setProperty("--slot-glow", cat.glow);
      if (node.img.getAttribute("src") !== cat.botImg) {
        node.img.setAttribute("src", cat.botImg);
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
        node.img.setAttribute("src", BOT_IDLE_IMG);
      }
      node.label.innerHTML = `<span class="bot-empty-hint">SLOT ${i + 1} &middot; DROP TRAIT</span>`;
    }
  }

  for (const trait of TRAITS) {
    const ref = orbNodes.get(trait.id);
    if (!ref) continue;
    const slotIdx = state.slots.indexOf(trait.id);
    const inUse = slotIdx !== -1;
    ref.orb.classList.toggle("in-use", inUse);
    ref.badge.textContent = inUse ? String(slotIdx + 1) : "";
    const pct = getTraitCrowdPct(trait.id);
    ref.pctEl.textContent = `${pct.toFixed(0)}%`;
    ref.orb.title = `${trait.name} — Drag onto a bot or click to assign (${pct.toFixed(1)}% crowd pick)`;
  }

  btnPlay.classList.toggle("playing", engine.isPlaying);
  playIcon.innerHTML = engine.isPlaying ? "&#9646;&#9646;" : "&#9654;";
  playLabel.textContent = engine.isPlaying ? "PAUSE" : "PLAY";

  const rarity = computeMixRarity();
  rarityPctEl.textContent = rarity.label;
  rarityTierEl.textContent = rarity.tier;
  rarityActiveCountEl.textContent = `${rarity.count} / 5 BOTS`;
  rarityMeterFillEl.style.width = `${rarity.pct}%`;
  headerRarityPct.textContent = rarity.count ? `${Math.round(rarity.pct)}%` : "0%";

  const vibeInfo = VIBES[state.vibe] || VIBES["dark-arcade"];
  if (rarity.count === 0) {
    stageStatusEl.textContent = "READY · DROP A TRAIT OR PICK A PRESET";
  } else if (engine.isPlaying) {
    stageStatusEl.textContent = `LIVE · ${state.bpm} BPM · ${vibeInfo.short} · ${rarity.count} BOTS SYNCED`;
  } else {
    stageStatusEl.textContent = `PAUSED · ${state.bpm} BPM · ${vibeInfo.short} · PRESS PLAY`;
  }
}

// =========================================================================
// URL SHARE ENCODING / DECODING
// =========================================================================
function buildShareUrl() {
  const url = new URL(window.location.href);
  url.searchParams.set("mix", state.slots.map((s) => s || "_").join(","));
  url.searchParams.set("bpm", String(state.bpm));
  url.searchParams.set("vibe", state.vibe);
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
  const vibeParam = params.get("vibe");
  if (vibeParam && VIBES[vibeParam]) {
    setVibe(vibeParam, false);
  }
  const mixParam = params.get("mix");
  if (!mixParam) return false;
  const parts = mixParam.split(",").slice(0, 5);
  let loadedAny = false;
  for (let i = 0; i < 5; i++) {
    const id = parts[i];
    if (id && id !== "_" && TRAIT_MAP[id]) {
      state.slots[i] = id;
      engine.setSlot(i, id);
      loadedAny = true;
    }
  }
  return loadedAny;
}

// =========================================================================
// LIVE EQUALIZER CANVAS + RHYTHMIC BOT ANIMATION LOOP
// =========================================================================
const steamParticles = [];
let lastFrameTime = performance.now();

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = eqCanvas.getBoundingClientRect();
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

  resizeCanvas();
  engine.decayPulses(dt);

  const W = eqCanvas.width;
  const H = eqCanvas.height;
  eqCtx.clearRect(0, 0, W, H);

  const centerY = H * 0.56;
  const totalBars = 110;
  const barGap = W / totalBars;
  const barW = Math.max(2, barGap * 0.52);

  const anySolo = state.soloed.some((s, i) => s && state.slots[i]);

  for (let b = 0; b < totalBars; b++) {
    const u = b / totalBars;
    const slotIdx = Math.min(4, Math.floor(u * 5));
    const localU = u * 5 - slotIdx;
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

    if (amp > 0.12) {
      eqCtx.fillStyle = hexToRgba(color, 0.22);
      eqCtx.fillRect(x - 1.5, centerY - halfH - 4, barW + 3, halfH * 2 + 8);
    }

    const grad = eqCtx.createLinearGradient(0, centerY - halfH, 0, centerY + halfH);
    grad.addColorStop(0, hexToRgba(color, 0.15));
    grad.addColorStop(0.35, hexToRgba(color, 0.9));
    grad.addColorStop(0.5, "#ffffff");
    grad.addColorStop(0.65, hexToRgba(color, 0.9));
    grad.addColorStop(1, hexToRgba(color, 0.15));

    eqCtx.fillStyle = grad;
    eqCtx.fillRect(x, centerY - halfH, barW, halfH * 2);
  }

  eqCtx.fillStyle = "rgba(255,255,255,0.12)";
  eqCtx.fillRect(0, centerY - 1, W, 2);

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

btnExportWav.addEventListener("click", () => {
  handleExportWav();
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

vibePillsEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".pill-btn");
  if (!btn || !btn.dataset.vibe) return;
  setVibe(btn.dataset.vibe, true);
});

presetPillsEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".preset-btn");
  if (!btn || !btn.dataset.preset) return;
  const preset = PRESET_MIXES[btn.dataset.preset];
  if (!preset) return;
  loadMix(preset, true);
  showToast(`Loaded preset: ${preset.title} (${preset.bpm} BPM)`);
});

dropWallForm.addEventListener("submit", publishToWall);

document.querySelectorAll(".sort-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.wallSort = btn.dataset.sort || "latest";
    document.querySelectorAll(".sort-btn").forEach((b) => b.classList.toggle("active", b === btn));
    renderWall();
  });
});

btnWallRefresh.addEventListener("click", () => fetchLiveWall(false));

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

// Expose verification/debug hook
window.__fbmBeats = {
  traits: TRAITS,
  presets: PRESET_MIXES,
  vibes: VIBES,
  state,
  engine,
  loadMix,
  setVibe,
  exportWav: handleExportWav,
};

buildStepStrip();
buildStageSlots();
buildTraitConsole();
const loadedUrl = loadMixFromUrl();
if (!loadedUrl) {
  // Preload Crypt Boss on stage (paused until user hits Play, or click a preset) so stage looks alive immediately
  loadMix(PRESET_MIXES["crypt-boss"], false);
}
renderAll();
renderWall();
fetchLiveWall(true);
requestAnimationFrame(renderFrame);

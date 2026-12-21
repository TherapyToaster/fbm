import { renderMix, drawProceduralStage } from './renderer.js';
import { GIFEncoder, quantize, applyPalette } from './vendor/gifenc.esm.js';

const API_BASE = 'https://tt-fbm-toast-d3fc.vercel.app';

const DEFAULT_RECIPE = {
  stage: 'crypt-bone',
  hero: 'sig-glitch-boss',
  companion: 'comp-mimic',
  weapon: 'gun-toast',
  toast: 'golden',
  fx: 'scanlines',
};

const CAT_LABELS = {
  hero: 'HERO',
  stage: 'STAGE',
  weapon: 'WEAPON',
  companion: 'SIDEKICK',
  toast: 'TOAST',
  fx: 'GLITCH FX',
};

const GAME_SHORT = {
  'Toasty Crypt': 'CRYPT',
  'No Signal Skullz': 'SIGNAL',
  'Toasty Bros': 'BROS',
  Any: 'ANY',
};

let manifest = null;
let recipe = { ...DEFAULT_RECIPE };
let activeTab = 'hero';
let wallSort = 'latest';
let stats = null;
let wallEntries = [];
let apiOnline = false;

let animTime = 0;
let popVel = 0;
let popPos = 0;
let lastFrameMs = 0;

const stageCanvas = document.getElementById('stage-canvas');
const stageCtx = stageCanvas.getContext('2d');
const stageFlash = document.getElementById('stage-flash');
const hudTierBadge = document.getElementById('hud-tier-badge');
const hudScoreBadge = document.getElementById('hud-score-badge');
const receiptTotal = document.getElementById('receipt-total');
const receiptLines = document.getElementById('receipt-lines');
const receiptScore = document.getElementById('receipt-score');
const receiptTier = document.getElementById('receipt-tier');
const receiptFoot = document.getElementById('receipt-foot');
const tierMeterFill = document.getElementById('tier-meter-fill');
const traitPanel = document.getElementById('trait-panel');
const catTabs = document.getElementById('cat-tabs');
const wallGrid = document.getElementById('wall-grid');
const statTotal = document.getElementById('stat-total');
const statRarest = document.getElementById('stat-rarest');
const statPopular = document.getElementById('stat-popular');
const toastDrawer = document.getElementById('toast-drawer');
const toastNameInput = document.getElementById('toast-name');
const drawerStatus = document.getElementById('drawer-status');
const snackbar = document.getElementById('snackbar');

function showSnack(msg) {
  snackbar.textContent = msg;
  snackbar.classList.add('show');
  clearTimeout(showSnack._t);
  showSnack._t = setTimeout(() => snackbar.classList.remove('show'), 2800);
}

function triggerPopAnimation() {
  popPos = -48;
  popVel = 14;
  stageFlash.classList.add('pop');
  setTimeout(() => stageFlash.classList.remove('pop'), 200);
}

function tierForScore(score) {
  if (score >= 88) return '1-OF-1 PYRITE';
  if (score >= 74) return 'GOLDEN';
  if (score >= 58) return 'TOASTED';
  if (score >= 42) return 'CRISPY';
  return 'BURNT';
}

function scoreLocalRecipe(r, currentStats) {
  const cats = ['stage', 'hero', 'companion', 'weapon', 'toast', 'fx'];
  const total = Math.max(1, (currentStats && currentStats.totalToasts) || 1);
  let sumRarity = 0;
  for (const cat of cats) {
    const c = (currentStats && currentStats.counts && currentStats.counts[cat] && currentStats.counts[cat][r[cat]]) || 0;
    sumRarity += 1 - Math.min(1, c / total);
  }
  const score = Math.round((sumRarity / cats.length) * 100);
  return { score, tier: tierForScore(score) };
}

function traitName(cat, id) {
  if (!manifest || !manifest[cat]) return id;
  const item = manifest[cat].find((x) => x.id === id);
  return item ? item.name : id;
}

function getTraitPct(cat, id) {
  if (!stats || !stats.pcts || !stats.pcts[cat]) return 0;
  const v = stats.pcts[cat][id];
  return typeof v === 'number' ? v : 0;
}

function encodeRecipeUrl(r) {
  const url = new URL(window.location.href);
  url.searchParams.set('r', [r.stage, r.hero, r.companion, r.weapon, r.toast, r.fx].join('.'));
  return url.toString();
}

function loadRecipeFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const packed = params.get('r');
  if (!packed || !manifest) return;
  const parts = packed.split('.');
  if (parts.length !== 6) return;
  const keys = ['stage', 'hero', 'companion', 'weapon', 'toast', 'fx'];
  const next = { ...recipe };
  keys.forEach((k, idx) => {
    if (manifest[k] && manifest[k].some((x) => x.id === parts[idx])) {
      next[k] = parts[idx];
    }
  });
  recipe = next;
}

function buildFallbackState() {
  const saved = localStorage.getItem('fbm_fallback_wall_v2');
  const seedWall = saved
    ? JSON.parse(saved)
    : [
        { id: 'local-1', name: '404 CRYPT RAID', recipe: { ...DEFAULT_RECIPE }, createdAt: Date.now() - 3600000 },
        { id: 'local-2', name: 'WORLD 1-1 GRAND TOASTER', recipe: { stage: 'bros-overworld', hero: 'bros-grand-toaster', companion: 'comp-bros-launcher', weapon: 'gun-chicken', toast: 'raw', fx: 'none' }, createdAt: Date.now() - 1800000 },
        { id: 'local-3', name: 'ROCKET FAT COTY', recipe: { stage: 'sig-neon-skull', hero: 'sig-fat-coty', companion: 'comp-wolf', weapon: 'gun-butter', toast: 'light', fx: 'vhs-tracking' }, createdAt: Date.now() - 900000 },
      ];
  const counts = {};
  const pcts = {};
  const cats = ['stage', 'hero', 'companion', 'weapon', 'toast', 'fx'];
  cats.forEach((c) => {
    counts[c] = {};
    pcts[c] = {};
    manifest[c].forEach((t) => { counts[c][t.id] = 0; });
  });
  seedWall.forEach((w) => {
    cats.forEach((c) => { counts[c][w.recipe[c]] = (counts[c][w.recipe[c]] || 0) + 1; });
  });
  const total = Math.max(1, seedWall.length);
  let rarest = null;
  let mostPopular = null;
  cats.forEach((c) => {
    manifest[c].forEach((t) => {
      const cnt = counts[c][t.id] || 0;
      const pct = Math.round((cnt / total) * 1000) / 10;
      pcts[c][t.id] = pct;
      if (!rarest || cnt < rarest.count) rarest = { category: c, id: t.id, count: cnt, pct };
      if (!mostPopular || cnt > mostPopular.count) mostPopular = { category: c, id: t.id, count: cnt, pct };
    });
  });
  return {
    stats: { totalToasts: seedWall.length, counts, pcts, rarest, mostPopular },
    wall: seedWall.map((w) => {
      const s = scoreLocalRecipe(w.recipe, { totalToasts: seedWall.length, counts });
      return { ...w, rarityScore: s.score, tier: s.tier };
    }),
  };
}

async function fetchLiveData() {
  try {
    const [sRes, wRes] = await Promise.all([
      fetch(`${API_BASE}/api/stats`, { cache: 'no-store' }),
      fetch(`${API_BASE}/api/wall?sort=${encodeURIComponent(wallSort)}&limit=60`, { cache: 'no-store' }),
    ]);
    if (!sRes.ok || !wRes.ok) throw new Error('api err');
    const sJson = await sRes.json();
    const wJson = await wRes.json();
    if (!sJson.ok || !wJson.ok) throw new Error('api payload');
    stats = sJson;
    wallEntries = wJson.entries || [];
    apiOnline = true;
    receiptFoot.textContent = 'LIVE CROWD SYNCED · FREE TO MIX';
  } catch {
    const fb = buildFallbackState();
    stats = fb.stats;
    wallEntries = fb.wall;
    apiOnline = false;
    receiptFoot.textContent = 'LOCAL PREVIEW MODE · FREE TO MIX';
  }
  updateReceipt();
  updateStatsBar();
  renderTraitPanel();
  renderWall();
}

function updateReceipt() {
  const { score, tier } = scoreLocalRecipe(recipe, stats);
  hudTierBadge.textContent = tier;
  hudScoreBadge.textContent = `RARITY ${score}/100`;
  receiptScore.textContent = `${score} / 100`;
  receiptTier.textContent = tier;
  tierMeterFill.style.width = `${Math.max(6, Math.min(100, score))}%`;
  receiptTotal.textContent = `CROWD POOL: ${(stats && stats.totalToasts) || 0} TOASTS`;

  const cats = ['hero', 'stage', 'weapon', 'companion', 'toast', 'fx'];
  receiptLines.innerHTML = cats
    .map((cat) => {
      const id = recipe[cat];
      const pct = getTraitPct(cat, id);
      const rareCls = pct <= 10 ? 'rare' : '';
      return `
        <li>
          <span class="r-cat">${CAT_LABELS[cat]}</span>
          <span class="r-name">${escapeHtml(traitName(cat, id))}</span>
          <span class="r-pct ${rareCls}">${pct.toFixed(1)}%</span>
        </li>
      `;
    })
    .join('');
}

function updateStatsBar() {
  if (!stats) return;
  statTotal.textContent = `${stats.totalToasts} TOASTS`;
  if (stats.rarest) {
    statRarest.textContent = `${traitName(stats.rarest.category, stats.rarest.id)} (${stats.rarest.pct}%)`;
  }
  if (stats.mostPopular) {
    statPopular.textContent = `${traitName(stats.mostPopular.category, stats.mostPopular.id)} (${stats.mostPopular.pct}%)`;
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderTraitPanel() {
  if (!manifest) return;
  if (activeTab === 'fx') {
    const toastCards = manifest.toast
      .map((item) => {
        const active = recipe.toast === item.id ? 'active' : '';
        const pct = getTraitPct('toast', item.id);
        return `
          <button type="button" class="fx-card ${active}" data-cat="toast" data-id="${item.id}">
            <div class="fx-top">
              <span class="fx-name">${escapeHtml(item.name)}</span>
              <span class="r-pct ${pct <= 10 ? 'rare' : ''}">${pct.toFixed(1)}%</span>
            </div>
            <span class="fx-desc">${escapeHtml(item.desc)}</span>
          </button>
        `;
      })
      .join('');

    const fxCards = manifest.fx
      .map((item) => {
        const active = recipe.fx === item.id ? 'active' : '';
        const pct = getTraitPct('fx', item.id);
        return `
          <button type="button" class="fx-card ${active}" data-cat="fx" data-id="${item.id}">
            <div class="fx-top">
              <span class="fx-name">${escapeHtml(item.name)}</span>
              <span class="r-pct ${pct <= 10 ? 'rare' : ''}">${pct.toFixed(1)}%</span>
            </div>
            <span class="fx-desc">${escapeHtml(item.desc)}</span>
          </button>
        `;
      })
      .join('');

    traitPanel.innerHTML = `
      <div class="fx-group-title">TOAST LEVEL (HEAT &amp; STEAM)</div>
      <div class="fx-grid">${toastCards}</div>
      <div class="fx-group-title spaced">GLITCH FX (ANIMATED IN LIVE &amp; GIF)</div>
      <div class="fx-grid">${fxCards}</div>
    `;
    return;
  }

  const items = manifest[activeTab] || [];
  const isStage = activeTab === 'stage';
  const cardsHtml = items
    .map((item) => {
      const active = recipe[activeTab] === item.id ? 'active' : '';
      const pct = getTraitPct(activeTab, item.id);
      const rareCls = pct <= 10 ? 'rare' : '';
      const gameTag = GAME_SHORT[item.game] || '';

      let thumbInner = '';
      if (isStage) {
        if (item.type === 'image') {
          thumbInner = `<img src="${item.src}" alt="${escapeHtml(item.name)}" loading="lazy" class="pixelated" />`;
        } else {
          thumbInner = `<canvas width="128" height="128" data-proc-stage="${item.id}"></canvas>`;
        }
      } else if (item.src) {
        thumbInner = `<img src="${item.src}" alt="${escapeHtml(item.name)}" loading="lazy" class="pixelated" />`;
      } else {
        thumbInner = `<span style="font-family:var(--font-mono);font-size:0.72rem;color:var(--muted)">NONE</span>`;
      }

      return `
        <button type="button" class="trait-card ${active}" data-cat="${activeTab}" data-id="${item.id}">
          <div class="trait-thumb ${isStage ? 'bg-cover' : ''}">
            ${thumbInner}
            ${gameTag && gameTag !== 'ANY' ? `<span class="game-pill">${gameTag}</span>` : ''}
            <span class="trait-badge ${rareCls}">${pct.toFixed(1)}%</span>
          </div>
          <span class="trait-name">${escapeHtml(item.name)}</span>
        </button>
      `;
    })
    .join('');

  traitPanel.innerHTML = `<div class="trait-grid">${cardsHtml}</div>`;

  traitPanel.querySelectorAll('canvas[data-proc-stage]').forEach((c) => {
    const cctx = c.getContext('2d');
    drawProceduralStage(cctx, c.dataset.procStage, c.width, 1.4);
  });
}

function formatAgo(ts) {
  const sec = Math.max(1, Math.floor((Date.now() - ts) / 1000));
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  return `${Math.floor(hr / 24)}d ago`;
}

function renderWall() {
  if (!manifest) return;
  const entries = wallEntries.slice();
  if (!apiOnline) {
    if (wallSort === 'rarest') entries.sort((a, b) => b.rarityScore - a.rarityScore);
    else entries.sort((a, b) => b.createdAt - a.createdAt);
  }

  wallGrid.innerHTML = entries
    .map(
      (entry, idx) => `
      <article class="wall-card">
        <div class="wall-canvas-wrap">
          <canvas width="256" height="256" data-wall-idx="${idx}"></canvas>
          <span class="wall-tier">${escapeHtml(entry.tier)} · ${entry.rarityScore}</span>
        </div>
        <div class="wall-body">
          <div class="wall-name" title="${escapeHtml(entry.name)}">${escapeHtml(entry.name)}</div>
          <div class="wall-meta">
            <span>${escapeHtml(traitName('hero', entry.recipe.hero))}</span>
            <span>${formatAgo(entry.createdAt)}</span>
          </div>
          <button type="button" class="btn btn-remix" data-remix-idx="${idx}">LOAD / REMIX</button>
        </div>
      </article>
    `
    )
    .join('');

  wallGrid.querySelectorAll('canvas[data-wall-idx]').forEach((c) => {
    const idx = Number(c.dataset.wallIdx);
    const entry = entries[idx];
    if (!entry) return;
    const cctx = c.getContext('2d');
    renderMix(cctx, manifest, entry.recipe, { size: 256, time: 1.2 + idx * 0.4, popOffset: 0 });
  });

  wallGrid.querySelectorAll('button[data-remix-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const entry = entries[Number(btn.dataset.remixIdx)];
      if (!entry) return;
      recipe = { ...entry.recipe };
      triggerPopAnimation();
      updateReceipt();
      renderTraitPanel();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showSnack(`Loaded "${entry.name}" into your mixer!`);
    });
  });
}

function surpriseMe() {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)].id;
  recipe = {
    stage: pick(manifest.stage),
    hero: pick(manifest.hero),
    companion: pick(manifest.companion),
    weapon: pick(manifest.weapon),
    toast: pick(manifest.toast),
    fx: pick(manifest.fx),
  };
  triggerPopAnimation();
  updateReceipt();
  renderTraitPanel();
}

async function savePng() {
  const off = document.createElement('canvas');
  off.width = 1024;
  off.height = 1024;
  const octx = off.getContext('2d');
  await renderMix(octx, manifest, recipe, { size: 1024, time: animTime, popOffset: 0 });
  const link = document.createElement('a');
  link.download = `fbm-${recipe.hero}-${recipe.stage}.png`;
  link.href = off.toDataURL('image/png');
  link.click();
  showSnack('Saved 1024×1024 PNG!');
}

async function saveGif() {
  const btn = document.getElementById('btn-gif');
  btn.disabled = true;
  const prevLabel = btn.textContent;
  btn.textContent = 'RENDERING GIF...';
  try {
    const size = 480;
    const frames = 12;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d', { willReadFrequently: true });

    const gif = GIFEncoder();
    for (let i = 0; i < frames; i++) {
      const t = i * 0.25;
      await renderMix(octx, manifest, recipe, { size, time: t, popOffset: 0 });
      const { data } = octx.getImageData(0, 0, size, size);
      const palette = quantize(data, 256);
      const index = applyPalette(data, palette);
      gif.writeFrame(index, size, size, { palette, delay: 110 });
    }
    gif.finish();
    const blob = new Blob([gif.bytes()], { type: 'image/gif' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fbm-${recipe.hero}-${recipe.stage}.gif`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showSnack('Exported animated GIF!');
  } catch (err) {
    console.error(err);
    showSnack('GIF export hit a snag — try PNG!');
  } finally {
    btn.disabled = false;
    btn.textContent = prevLabel;
  }
}

async function copyShareLink() {
  const url = encodeRecipeUrl(recipe);
  try {
    await navigator.clipboard.writeText(url);
    showSnack('Share link copied to clipboard!');
  } catch {
    prompt('Copy your FBM mix link:', url);
  }
}

async function submitToast(e) {
  e.preventDefault();
  const submitBtn = document.getElementById('btn-toast-submit');
  submitBtn.disabled = true;
  drawerStatus.textContent = 'Toasting onto the live wall...';
  const name = toastNameInput.value.trim();

  try {
    const res = await fetch(`${API_BASE}/api/toast`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, recipe }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      drawerStatus.textContent = data.error || 'Could not submit right now.';
      submitBtn.disabled = false;
      return;
    }

    stats = data.stats;
    wallEntries = [data.entry, ...wallEntries.filter((x) => x.id !== data.entry.id)];
    apiOnline = true;
    toastNameInput.value = '';
    drawerStatus.textContent = '';
    toastDrawer.classList.add('hidden');
    triggerPopAnimation();
    updateReceipt();
    updateStatsBar();
    renderTraitPanel();
    renderWall();
    showSnack(`Toasted "${data.entry.name}" — ${data.entry.tier} (${data.entry.rarityScore}/100)!`);
  } catch {
    const saved = JSON.parse(localStorage.getItem('fbm_fallback_wall_v2') || '[]');
    const localEntry = {
      id: 'local-' + Date.now(),
      name: (name || 'ANONYMOUS TOASTER').slice(0, 28),
      recipe: { ...recipe },
      createdAt: Date.now(),
    };
    localStorage.setItem('fbm_fallback_wall_v2', JSON.stringify([localEntry, ...saved].slice(0, 40)));
    const fb = buildFallbackState();
    stats = fb.stats;
    wallEntries = fb.wall;
    toastDrawer.classList.add('hidden');
    updateReceipt();
    updateStatsBar();
    renderWall();
    showSnack('Saved to local wall (API unreachable right now).');
  } finally {
    submitBtn.disabled = false;
  }
}

function startLoop() {
  const tick = (now) => {
    requestAnimationFrame(tick);
    if (!manifest) return;
    const dt = now - lastFrameMs;
    if (dt < 95) return;
    lastFrameMs = now;
    animTime += dt / 1000;

    if (Math.abs(popPos) > 0.5 || Math.abs(popVel) > 0.5) {
      const k = 0.28;
      const damp = 0.62;
      popVel = (popVel - popPos * k) * damp;
      popPos += popVel;
      if (Math.abs(popPos) < 0.8 && Math.abs(popVel) < 0.8) {
        popPos = 0;
        popVel = 0;
      }
    }

    renderMix(stageCtx, manifest, recipe, {
      size: 1024,
      time: animTime,
      popOffset: popPos,
    });
  };
  requestAnimationFrame(tick);
}

catTabs.addEventListener('click', (e) => {
  const btn = e.target.closest('.cat-tab');
  if (!btn) return;
  activeTab = btn.dataset.cat;
  catTabs.querySelectorAll('.cat-tab').forEach((b) => {
    b.classList.toggle('active', b === btn);
    b.setAttribute('aria-selected', String(b === btn));
  });
  renderTraitPanel();
});

traitPanel.addEventListener('click', (e) => {
  const card = e.target.closest('[data-cat][data-id]');
  if (!card) return;
  const cat = card.dataset.cat;
  const id = card.dataset.id;
  if (recipe[cat] === id) return;
  recipe[cat] = id;
  if (cat === 'hero' || cat === 'weapon') triggerPopAnimation();
  updateReceipt();
  renderTraitPanel();
});

document.getElementById('btn-surprise').addEventListener('click', surpriseMe);
document.getElementById('btn-png').addEventListener('click', savePng);
document.getElementById('btn-gif').addEventListener('click', saveGif);
document.getElementById('btn-share').addEventListener('click', copyShareLink);

document.getElementById('btn-toast-open').addEventListener('click', () => {
  toastDrawer.classList.toggle('hidden');
  if (!toastDrawer.classList.contains('hidden')) toastNameInput.focus();
});
document.getElementById('btn-toast-cancel').addEventListener('click', () => {
  toastDrawer.classList.add('hidden');
});
toastDrawer.addEventListener('submit', submitToast);

document.querySelectorAll('.filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    wallSort = btn.dataset.sort;
    document.querySelectorAll('.filter-btn').forEach((b) => b.classList.toggle('active', b === btn));
    fetchLiveData();
  });
});

async function init() {
  const res = await fetch('assets/traits.json');
  manifest = await res.json();
  loadRecipeFromUrl();
  renderTraitPanel();
  updateReceipt();
  startLoop();
  await fetchLiveData();
}

init();

// FBM Live Wall & Crowd Rarity Backend Core (Vercel Blob storage, zero PII kept)
import { put, head } from '@vercel/blob';
import crypto from 'node:crypto';

export const MAX_WALL = 200;
export const IP_GAP_MS = 10 * 1000;
export const GLOBAL_GAP_MS = 1200;

const STATE_KEY = 'fbm/state-v1.json';

const ALLOW_ORIGINS = [
  /^https:\/\/therapytoaster\.github\.io$/,
  /^https:\/\/(www\.)?therapytoaster\.com$/,
  /^https:\/\/[a-z0-9-]+\.squarespace\.com$/,
  /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/,
];

export const VALID_TRAITS = {
  bg: [
    'cyber-grid', 'bruised-dusk', 'midnight-server', 'red-room', 'chapel-gold', 'desert-dusk',
    'proc-neon-arcade', 'proc-dead-signal', 'proc-chrome-void', 'proc-pyrite-shimmer', 'proc-mars-horizon', 'proc-therapy-diner',
  ],
  vessel: [
    'classic-chrome', 'cybertruck-steel', 'pyrite-gold', 'neon-crt', 'dead-signal',
    'burnt-diner', 'toxic-uv', 'retro-mint', 'rosegold-deluxe',
  ],
  skull: [
    'chrome-skull', 'pyrite-skull', 'winged-skull', 'quartz-crown', 'hematite-crown',
    'lowpoly-black', 'midas-toasty', 'cobalt-core', 'crimson-cyborg', 'neon-flamingo',
    'toxic-ooze', 'ultraviolet-wraith', 'charred-skull', 'kintsugi-skull', 'plush-toasty', 'fat-coty',
  ],
  topping: [
    'none', 'butter-pat', 'burnt-jam', 'pyrite-crown', 'laser-eyes', 'dead-antenna',
    'neon-halo', 'm1-helmet', 'crown-thorns', 'cheeseburger', 'pizza-slice',
    'loaded-taco', 'arcade-fries', 'starship-mars',
  ],
  toast: ['raw', 'light', 'golden', 'extra-crispy', 'burnt', 'nuclear-ash'],
  fx: ['none', 'scanlines', 'rgb-split', 'vhs-tracking', 'pyrite-sparkle', 'neon-pulse'],
};

const VALID_SETS = Object.fromEntries(
  Object.entries(VALID_TRAITS).map(([k, arr]) => [k, new Set(arr)])
);

const BAD_WORDS = /\b(f+u+c+k+|s+h+i+t+|b+i+t+c+h+|c+u+n+t+|n+i+g+g+|f+a+g+|r+e+t+a+r+d+|k+y+s+)\b/gi;

export function originOk(o) {
  return !o || ALLOW_ORIGINS.some((r) => r.test(o));
}

export function cors(req, res) {
  const o = req.headers.origin;
  res.setHeader('Access-Control-Allow-Origin', o && originOk(o) ? o : '*');
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  res.setHeader('Access-Control-Max-Age', '86400');
}

export function isAdmin(req) {
  const expected = process.env.FBM_ADMIN_TOKEN || '';
  if (!expected) return false;
  const supplied = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!supplied) return false;
  const a = crypto.createHash('sha256').update(supplied).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export function sanitizeName(raw) {
  const clean = String(raw || '')
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 28);
  if (!clean) return 'ANONYMOUS TOASTER';
  return clean.replace(BAD_WORDS, '***');
}

export function validateRecipe(r) {
  if (!r || typeof r !== 'object') return null;
  const out = {};
  for (const cat of Object.keys(VALID_TRAITS)) {
    const val = String(r[cat] || '');
    if (!VALID_SETS[cat].has(val)) return null;
    out[cat] = val;
  }
  return out;
}

export function tierForScore(score) {
  if (score >= 88) return '1-OF-1 PYRITE';
  if (score >= 74) return 'GOLDEN';
  if (score >= 58) return 'TOASTED';
  if (score >= 42) return 'CRISPY';
  return 'BURNT';
}

export function scoreRecipe(recipe, counts, totalToasts) {
  const denom = Math.max(1, totalToasts);
  const cats = Object.keys(VALID_TRAITS);
  let sumRarity = 0;
  for (const cat of cats) {
    const c = (counts[cat] && counts[cat][recipe[cat]]) || 0;
    const pct = Math.min(1, c / denom);
    sumRarity += 1 - pct;
  }
  const score = Math.round((sumRarity / cats.length) * 100);
  return { rarityScore: score, tier: tierForScore(score) };
}

export function computeStats(state) {
  const total = Math.max(1, state.totalToasts || 0);
  const pcts = {};
  let rarest = null;
  let mostPopular = null;

  for (const cat of Object.keys(VALID_TRAITS)) {
    pcts[cat] = {};
    const catCounts = state.counts[cat] || {};
    for (const id of VALID_TRAITS[cat]) {
      const c = catCounts[id] || 0;
      const pct = Math.round((c / total) * 1000) / 10;
      pcts[cat][id] = pct;
      if (!rarest || c < rarest.count) rarest = { category: cat, id, count: c, pct };
      if (!mostPopular || c > mostPopular.count) mostPopular = { category: cat, id, count: c, pct };
    }
  }

  return {
    updatedAt: state.updatedAt || Date.now(),
    totalToasts: state.totalToasts || 0,
    counts: state.counts,
    pcts,
    rarest,
    mostPopular,
  };
}

export function createSeedState() {
  const now = Date.now();
  const seeds = [
    {
      id: 'seed-01',
      name: 'MR. TOASTY OG',
      recipe: { bg: 'cyber-grid', vessel: 'classic-chrome', skull: 'chrome-skull', topping: 'butter-pat', toast: 'golden', fx: 'scanlines' },
      createdAt: now - 1000 * 60 * 95,
    },
    {
      id: 'seed-02',
      name: 'CYBER TOAST 2026',
      recipe: { bg: 'proc-mars-horizon', vessel: 'cybertruck-steel', skull: 'crimson-cyborg', topping: 'starship-mars', toast: 'extra-crispy', fx: 'neon-pulse' },
      createdAt: now - 1000 * 60 * 80,
    },
    {
      id: 'seed-03',
      name: '$1800 PYRITE KING',
      recipe: { bg: 'proc-pyrite-shimmer', vessel: 'pyrite-gold', skull: 'pyrite-skull', topping: 'pyrite-crown', toast: 'golden', fx: 'pyrite-sparkle' },
      createdAt: now - 1000 * 60 * 65,
    },
    {
      id: 'seed-04',
      name: 'FAT COTY MIDNIGHT SLICE',
      recipe: { bg: 'proc-therapy-diner', vessel: 'neon-crt', skull: 'fat-coty', topping: 'pizza-slice', toast: 'light', fx: 'vhs-tracking' },
      createdAt: now - 1000 * 60 * 50,
    },
    {
      id: 'seed-05',
      name: 'DEAD SIGNAL 404',
      recipe: { bg: 'proc-dead-signal', vessel: 'dead-signal', skull: 'winged-skull', topping: 'laser-eyes', toast: 'burnt', fx: 'rgb-split' },
      createdAt: now - 1000 * 60 * 35,
    },
    {
      id: 'seed-06',
      name: 'GLITCH PLUSHIE',
      recipe: { bg: 'proc-neon-arcade', vessel: 'toxic-uv', skull: 'plush-toasty', topping: 'dead-antenna', toast: 'raw', fx: 'rgb-split' },
      createdAt: now - 1000 * 60 * 22,
    },
    {
      id: 'seed-07',
      name: 'DINER JAM SPECIAL',
      recipe: { bg: 'red-room', vessel: 'burnt-diner', skull: 'charred-skull', topping: 'burnt-jam', toast: 'nuclear-ash', fx: 'scanlines' },
      createdAt: now - 1000 * 60 * 12,
    },
    {
      id: 'seed-08',
      name: 'THERAPY HOUR MINT',
      recipe: { bg: 'chapel-gold', vessel: 'retro-mint', skull: 'kintsugi-skull', topping: 'neon-halo', toast: 'golden', fx: 'pyrite-sparkle' },
      createdAt: now - 1000 * 60 * 4,
    },
  ];

  const counts = {};
  for (const cat of Object.keys(VALID_TRAITS)) {
    counts[cat] = {};
    for (const id of VALID_TRAITS[cat]) counts[cat][id] = 0;
  }

  for (const s of seeds) {
    for (const cat of Object.keys(VALID_TRAITS)) {
      counts[cat][s.recipe[cat]] = (counts[cat][s.recipe[cat]] || 0) + 1;
    }
  }

  const wall = seeds
    .slice()
    .reverse()
    .map((s) => ({
      ...s,
      ...scoreRecipe(s.recipe, counts, seeds.length),
    }));

  return {
    v: 1,
    updatedAt: now,
    totalToasts: seeds.length,
    counts,
    wall,
    rl: [],
  };
}

function storeBase() {
  const t = process.env.BLOB_READ_WRITE_TOKEN || '';
  const m = t.match(/^vercel_blob_rw_([A-Za-z0-9]+)_/);
  return m ? `https://${m[1].toLowerCase()}.public.blob.vercel-storage.com/` : null;
}

let MEM = null;
let MEM_AT = 0;

export async function readState(fresh = false) {
  if (MEM && !fresh && Date.now() - MEM_AT < 3000) return MEM;
  let url = storeBase() ? storeBase() + STATE_KEY : null;
  if (!url) {
    try {
      url = (await head(STATE_KEY)).url;
    } catch {
      const seed = MEM || createSeedState();
      MEM = seed;
      MEM_AT = Date.now();
      return seed;
    }
  }
  try {
    const r = await fetch(url + (fresh ? `?r=${Date.now()}` : ''), { cache: 'no-store' });
    if (r.status === 404) {
      const seed = createSeedState();
      if (process.env.BLOB_READ_WRITE_TOKEN) {
        await writeState(seed).catch(() => {});
      }
      MEM = seed;
      MEM_AT = Date.now();
      return seed;
    }
    if (!r.ok) throw new Error('blob ' + r.status);
    const j = await r.json();
    if (!MEM || (j.updatedAt || 0) >= (MEM.updatedAt || 0)) MEM = j;
    MEM_AT = Date.now();
    return MEM;
  } catch {
    if (!MEM) MEM = createSeedState();
    MEM_AT = Date.now();
    return MEM;
  }
}

export async function writeState(state) {
  state.updatedAt = Date.now();
  await put(STATE_KEY, JSON.stringify(state), {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: 60,
  });
  MEM = state;
  MEM_AT = Date.now();
  return state;
}

export function clientIp(req) {
  return String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'na';
}

export function ipHash(ip) {
  const salt = (process.env.BLOB_READ_WRITE_TOKEN || 'fbm').slice(0, 16) + new Date().toISOString().slice(0, 10);
  return crypto.createHmac('sha256', salt).update(ip).digest('hex').slice(0, 10);
}

export async function readBody(req, limit = 16384) {
  if (typeof req.body === 'string') return req.body ? JSON.parse(req.body) : {};
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  const chunks = [];
  let n = 0;
  for await (const c of req) {
    n += c.length;
    if (n > limit) throw Object.assign(new Error('too big'), { code: 413 });
    chunks.push(c);
  }
  const s = Buffer.concat(chunks).toString('utf8');
  return s ? JSON.parse(s) : {};
}

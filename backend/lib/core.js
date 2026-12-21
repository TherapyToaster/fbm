// FBM v2 Live Wall & Crowd Rarity Backend Core (Crypt × No Signal Skullz × Toasty Bros)
import { put, head } from '@vercel/blob';
import crypto from 'node:crypto';

export const MAX_WALL = 200;
export const IP_GAP_MS = 10 * 1000;
export const GLOBAL_GAP_MS = 1200;

const STATE_KEY = 'fbm/state-v2.json';

const ALLOW_ORIGINS = [
  /^https:\/\/therapytoaster\.github\.io$/,
  /^https:\/\/(www\.)?therapytoaster\.com$/,
  /^https:\/\/[a-z0-9-]+\.squarespace\.com$/,
  /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/,
];

export const VALID_TRAITS = {
  stage: [
    'bros-overworld', 'bros-diner', 'crypt-bone', 'crypt-furnace',
    'sig-poster', 'sig-aesthetic', 'sig-glitch-wall', 'sig-neon-skull',
    'sig-pop-skullz', 'sig-red-skullz', 'sig-thermal', 'proc-dead-signal',
  ],
  hero: [
    'sig-glitch-boss', 'sig-glitch2', 'sig-toasty-boss', 'sig-fat-coty',
    'sig-toaster-van', 'sig-nitm', 'sig-blankey', 'sig-triggered',
    'sig-burnt-toast', 'sig-toaster-bot', 'sig-winged-skull', 'sig-pyrite-knight',
    'sig-watcher-crt', 'crypt-toasty', 'crypt-butter', 'crypt-glitch',
    'bros-mr-toasty', 'bros-grand-toaster',
  ],
  companion: [
    'none', 'comp-mimic', 'comp-wolf', 'comp-raccoon', 'comp-hivelet',
    'comp-moonling', 'comp-colacan', 'comp-bomber', 'comp-nugget',
    'comp-crypt-pyrite', 'comp-bros-launcher', 'comp-bros-mimic', 'comp-bros-butter',
  ],
  weapon: [
    'none', 'gun-toast', 'gun-chicken', 'gun-butter', 'gun-knife',
    'gun-whisk', 'gun-coil', 'gun-wire', 'gun-cyber-rifle',
    'gun-shotgun', 'gun-railgun', 'gun-pulse',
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
      id: 'v2-seed-01',
      name: '404 CRYPT RAID',
      recipe: { stage: 'crypt-bone', hero: 'sig-glitch-boss', companion: 'comp-mimic', weapon: 'gun-toast', toast: 'golden', fx: 'scanlines' },
      createdAt: now - 1000 * 60 * 90,
    },
    {
      id: 'v2-seed-02',
      name: 'WORLD 1-1 GRAND TOASTER',
      recipe: { stage: 'bros-overworld', hero: 'bros-grand-toaster', companion: 'comp-bros-launcher', weapon: 'gun-chicken', toast: 'raw', fx: 'none' },
      createdAt: now - 1000 * 60 * 75,
    },
    {
      id: 'v2-seed-03',
      name: 'ROCKET FAT COTY',
      recipe: { stage: 'sig-neon-skull', hero: 'sig-fat-coty', companion: 'comp-wolf', weapon: 'gun-butter', toast: 'light', fx: 'vhs-tracking' },
      createdAt: now - 1000 * 60 * 60,
    },
    {
      id: 'v2-seed-04',
      name: 'CRYPT TOASTY RAILGUN',
      recipe: { stage: 'crypt-furnace', hero: 'crypt-toasty', companion: 'comp-crypt-pyrite', weapon: 'gun-railgun', toast: 'extra-crispy', fx: 'pyrite-sparkle' },
      createdAt: now - 1000 * 60 * 48,
    },
    {
      id: 'v2-seed-05',
      name: 'CYBERTRUCK TOASTER VAN',
      recipe: { stage: 'bros-diner', hero: 'sig-toaster-van', companion: 'comp-bros-butter', weapon: 'gun-knife', toast: 'golden', fx: 'neon-pulse' },
      createdAt: now - 1000 * 60 * 34,
    },
    {
      id: 'v2-seed-06',
      name: 'NO SIGNAL 404 HORROR',
      recipe: { stage: 'proc-dead-signal', hero: 'sig-glitch2', companion: 'comp-bomber', weapon: 'gun-coil', toast: 'nuclear-ash', fx: 'rgb-split' },
      createdAt: now - 1000 * 60 * 21,
    },
    {
      id: 'v2-seed-07',
      name: 'BURNT DINER MONSTER',
      recipe: { stage: 'sig-red-skullz', hero: 'sig-burnt-toast', companion: 'comp-raccoon', weapon: 'gun-shotgun', toast: 'burnt', fx: 'scanlines' },
      createdAt: now - 1000 * 60 * 11,
    },
    {
      id: 'v2-seed-08',
      name: 'YELLOW BLANKEY RAGE',
      recipe: { stage: 'sig-aesthetic', hero: 'sig-blankey', companion: 'comp-colacan', weapon: 'gun-whisk', toast: 'golden', fx: 'pyrite-sparkle' },
      createdAt: now - 1000 * 60 * 3,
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
    v: 2,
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

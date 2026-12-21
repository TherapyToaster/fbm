// Mr. Toasty's Blister Pack — Live Crowd Rarity & Collector Wall API
import { put, head } from '@vercel/blob';
import crypto from 'node:crypto';

const STATE_KEY = 'fbm/blister-wall-v1.json';
const MAX_WALL = 80;
const IP_GAP_MS = 10 * 1000;
const GLOBAL_GAP_MS = 1200;

const ALLOW_ORIGINS = [
  /^https:\/\/therapytoaster\.github\.io$/,
  /^https:\/\/(www\.)?therapytoaster\.com$/,
  /^https:\/\/[a-z0-9-]+\.squarespace\.com$/,
  /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/,
];

const VALID = {
  figure: [
    'mr-toasty-chrome', 'pyrite-king', 'dead-signal-404', 'fat-coty-arcade',
    'burnt-toast-bot', 'uv-wraith', 'winged-chrome', 'quartz-crown',
    'toasty-bros-hero', 'crypt-knight', 'cyber-cat', 'golden-mech',
  ],
  accessories: [
    'chrome-toaster', 'butter-pat', 'cybertruck', 'toast-blaster',
    'pizza-box', 'pyrite-crown', 'crt-tv', 'butter-knife', 'skull-soda',
    'chicken-cannon', 'mimic-chest', 'ice-wolf', 'starship-rocket',
    'golden-armor', 'arcade-fries',
  ],
  theme: [
    'arcade-noir', 'pyrite-gold', 'dead-signal', 'diner-mint',
    'burnt-warning', 'uv-toxic', 'toasty-crypt', 'world-1-1',
    'chrome-holo', 'neon-receipt',
  ],
  finish: [
    'clear-gloss', 'holo-foil', 'scuffed-vintage', 'cracked-mint',
  ],
};

const VALID_SETS = Object.fromEntries(
  Object.entries(VALID).map(([k, arr]) => [k, new Set(arr)])
);

const BAD_WORDS = /\b(f+u+c+k+|s+h+i+t+|b+i+t+c+h+|c+u+n+t+|n+i+g+g+|f+a+g+|r+e+t+a+r+d+|k+y+s+)\b/gi;

function originOk(o) {
  return !o || ALLOW_ORIGINS.some((r) => r.test(o));
}

function cors(req, res) {
  const o = req.headers.origin;
  res.setHeader('Access-Control-Allow-Origin', o && originOk(o) ? o : '*');
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  res.setHeader('Access-Control-Max-Age', '86400');
}

function sanitizeText(raw, maxLen, fallback) {
  const clean = String(raw || '')
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
  if (!clean) return fallback;
  return clean.replace(BAD_WORDS, '***');
}

function validatePayload(body) {
  if (!body || typeof body !== 'object') return null;
  const figure = String(body.figure || '');
  const tray1 = String(body.tray1 || '');
  const tray2 = String(body.tray2 || '');
  const tray3 = String(body.tray3 || '');
  const theme = String(body.theme || '');
  const finish = String(body.finish || '');

  if (!VALID_SETS.figure.has(figure)) return null;
  if (!VALID_SETS.accessories.has(tray1)) return null;
  if (!VALID_SETS.accessories.has(tray2)) return null;
  if (!VALID_SETS.accessories.has(tray3)) return null;
  if (!VALID_SETS.theme.has(theme)) return null;
  if (!VALID_SETS.finish.has(finish)) return null;

  return {
    figure,
    tray1,
    tray2,
    tray3,
    theme,
    finish,
    name: sanitizeText(body.name, 18, 'MR. TOASTY'),
    subtitle: sanitizeText(body.subtitle, 24, 'THERAPY TOASTER'),
    warning: sanitizeText(body.warning, 46, 'WARNING: EXTRA CRISPY'),
  };
}

function ensureCountsShape(counts) {
  const out = counts && typeof counts === 'object' ? counts : {};
  for (const cat of Object.keys(VALID)) {
    if (!out[cat] || typeof out[cat] !== 'object') out[cat] = {};
    for (const id of VALID[cat]) {
      if (typeof out[cat][id] !== 'number') out[cat][id] = 0;
    }
  }
  return out;
}

function computeEntryRarity(entry, traitCounts, total) {
  const denom = Math.max(1, total);
  const accDenom = Math.max(1, total * 3);

  const figPct = Math.max(0.5, ((traitCounts.figure[entry.figure] || 0) / denom) * 100);
  const a1Pct = Math.max(0.5, ((traitCounts.accessories[entry.tray1] || 0) / accDenom) * 100);
  const a2Pct = Math.max(0.5, ((traitCounts.accessories[entry.tray2] || 0) / accDenom) * 100);
  const a3Pct = Math.max(0.5, ((traitCounts.accessories[entry.tray3] || 0) / accDenom) * 100);
  const thmPct = Math.max(0.5, ((traitCounts.theme[entry.theme] || 0) / denom) * 100);
  const finPct = Math.max(0.5, ((traitCounts.finish[entry.finish] || 0) / denom) * 100);

  const factors = [
    figPct / (100 / VALID.figure.length),
    a1Pct / (100 / VALID.accessories.length),
    a2Pct / (100 / VALID.accessories.length),
    a3Pct / (100 / VALID.accessories.length),
    thmPct / (100 / VALID.theme.length),
    finPct / (100 / VALID.finish.length),
  ];
  const prod = factors.reduce((a, b) => a * b, 1);
  const score = Math.pow(prod, 1 / 2.2);
  const uniqueCount = new Set([entry.tray1, entry.tray2, entry.tray3]).size;
  const uniqueMult = uniqueCount === 3 ? 0.85 : uniqueCount === 2 ? 1.15 : 1.4;
  const rarityPct = Math.round(Math.max(0.4, Math.min(24.0, 1.35 * score * uniqueMult)) * 10) / 10;

  let tier = 'COMMON PACK';
  if (rarityPct <= 1.2) tier = 'PYRITE GRAIL';
  else if (rarityPct <= 3.2) tier = 'GOLDEN RARITY';
  else if (rarityPct <= 6.5) tier = 'CRISPY RARE';
  else if (rarityPct <= 12.0) tier = 'TOASTED EDITION';

  return { rarityPct, tier };
}

function createSeedState() {
  const now = Date.now();
  const seeds = [
    {
      id: 'blister-seed-01',
      figure: 'mr-toasty-chrome',
      tray1: 'chrome-toaster',
      tray2: 'butter-pat',
      tray3: 'cybertruck',
      theme: 'arcade-noir',
      finish: 'clear-gloss',
      name: 'MR. TOASTY',
      subtitle: 'THERAPY TOASTER',
      warning: 'WARNING: EXTRA CRISPY',
      createdAt: now - 1000 * 60 * 120,
    },
    {
      id: 'blister-seed-02',
      figure: 'crypt-knight',
      tray1: 'mimic-chest',
      tray2: 'golden-armor',
      tray3: 'ice-wolf',
      theme: 'toasty-crypt',
      finish: 'scuffed-vintage',
      name: 'CRYPT KNIGHT',
      subtitle: 'DUNGEON SERIES 01',
      warning: 'WARNING: CERTIFIED BOOTLEG GRAIL',
      createdAt: now - 1000 * 60 * 92,
    },
    {
      id: 'blister-seed-03',
      figure: 'toasty-bros-hero',
      tray1: 'chicken-cannon',
      tray2: 'arcade-fries',
      tray3: 'toast-blaster',
      theme: 'world-1-1',
      finish: 'clear-gloss',
      name: 'TOASTY BROS',
      subtitle: 'WORLD 1-1 EDITION',
      warning: 'WARNING: CHOKING HAZARD — TOO MUCH BUTTER',
      createdAt: now - 1000 * 60 * 68,
    },
    {
      id: 'blister-seed-04',
      figure: 'winged-chrome',
      tray1: 'starship-rocket',
      tray2: 'cybertruck',
      tray3: 'pyrite-crown',
      theme: 'chrome-holo',
      finish: 'holo-foil',
      name: 'WINGED CHROME',
      subtitle: 'MARS FLIGHT EDITION',
      warning: 'WARNING: EXTRA CRISPY',
      createdAt: now - 1000 * 60 * 44,
    },
    {
      id: 'blister-seed-05',
      figure: 'cyber-cat',
      tray1: 'crt-tv',
      tray2: 'skull-soda',
      tray3: 'pizza-box',
      theme: 'neon-receipt',
      finish: 'holo-foil',
      name: 'CYBER CAT',
      subtitle: 'NEON NIGHT SHIFT',
      warning: 'WARNING: 404 NO SIGNAL',
      createdAt: now - 1000 * 60 * 24,
    },
    {
      id: 'blister-seed-06',
      figure: 'golden-mech',
      tray1: 'golden-armor',
      tray2: 'chrome-toaster',
      tray3: 'butter-knife',
      theme: 'pyrite-gold',
      finish: 'cracked-mint',
      name: 'GOLDEN MECH',
      subtitle: 'HEAVY PYRITE UNIT',
      warning: 'WARNING: CERTIFIED BOOTLEG GRAIL',
      createdAt: now - 1000 * 60 * 8,
    },
  ];

  const traitCounts = ensureCountsShape({});
  for (const s of seeds) {
    traitCounts.figure[s.figure] += 1;
    traitCounts.accessories[s.tray1] += 1;
    traitCounts.accessories[s.tray2] += 1;
    traitCounts.accessories[s.tray3] += 1;
    traitCounts.theme[s.theme] += 1;
    traitCounts.finish[s.finish] += 1;
  }

  const total = seeds.length;
  const wall = seeds
    .slice()
    .reverse()
    .map((s) => ({
      ...s,
      ...computeEntryRarity(s, traitCounts, total),
    }));

  return {
    v: 1,
    updatedAt: now,
    total,
    traitCounts,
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
const LAST = new Map();

async function readState(fresh = false) {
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
    j.traitCounts = ensureCountsShape(j.traitCounts);
    if (!MEM || (j.updatedAt || 0) >= (MEM.updatedAt || 0)) MEM = j;
    MEM_AT = Date.now();
    return MEM;
  } catch {
    if (!MEM) MEM = createSeedState();
    MEM_AT = Date.now();
    return MEM;
  }
}

async function writeState(state) {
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

function clientIp(req) {
  return String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'na';
}

function ipHash(ip) {
  const salt = (process.env.BLOB_READ_WRITE_TOKEN || 'fbm-blister').slice(0, 16) + new Date().toISOString().slice(0, 10);
  return crypto.createHmac('sha256', salt).update(ip).digest('hex').slice(0, 10);
}

async function readBody(req, limit = 8192) {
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

function decorateWall(state) {
  return (state.wall || []).map((entry) => ({
    ...entry,
    ...computeEntryRarity(entry, state.traitCounts, state.total),
  }));
}

export default async function handler(req, res) {
  cors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const state = await readState(false);
      const wall = decorateWall(state);
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3, stale-while-revalidate=5');
      return res.status(200).json({
        ok: true,
        updatedAt: state.updatedAt || Date.now(),
        total: state.total || 0,
        traitCounts: state.traitCounts,
        wall,
      });
    }

    if (req.method === 'POST') {
      res.setHeader('Cache-Control', 'no-store');
      if (!originOk(req.headers.origin)) return res.status(403).json({ ok: false, error: 'origin' });

      const ip = clientIp(req);
      const now = Date.now();
      for (const [k, v] of LAST) if (now - v > IP_GAP_MS) LAST.delete(k);
      const prev = LAST.get(ip);
      if (prev && now - prev < IP_GAP_MS) {
        return res.status(429).json({
          ok: false,
          error: 'Blister press cooling down — try again in a few seconds.',
          wait: Math.ceil((IP_GAP_MS - (now - prev)) / 1000),
        });
      }

      const body = await readBody(req, 8192);
      const recipe = validatePayload(body);
      if (!recipe) return res.status(400).json({ ok: false, error: 'Invalid blister pack recipe' });

      const state = await readState(true);
      state.traitCounts = ensureCountsShape(state.traitCounts);

      const ik = ipHash(ip);
      state.rl = (state.rl || []).filter((x) => now - x.t < IP_GAP_MS);
      const hit = state.rl.find((x) => x.h === ik);
      if (hit) {
        return res.status(429).json({
          ok: false,
          error: 'Blister press cooling down — try again in a few seconds.',
          wait: Math.ceil((IP_GAP_MS - (now - hit.t)) / 1000),
        });
      }
      const newest = state.wall && state.wall[0];
      if (newest && now - newest.createdAt < GLOBAL_GAP_MS) {
        return res.status(429).json({ ok: false, error: 'Line busy — try again in a moment.', wait: 2 });
      }

      LAST.set(ip, now);
      state.rl.push({ h: ik, t: now });

      state.total = (state.total || 0) + 1;
      state.traitCounts.figure[recipe.figure] = (state.traitCounts.figure[recipe.figure] || 0) + 1;
      state.traitCounts.accessories[recipe.tray1] = (state.traitCounts.accessories[recipe.tray1] || 0) + 1;
      state.traitCounts.accessories[recipe.tray2] = (state.traitCounts.accessories[recipe.tray2] || 0) + 1;
      state.traitCounts.accessories[recipe.tray3] = (state.traitCounts.accessories[recipe.tray3] || 0) + 1;
      state.traitCounts.theme[recipe.theme] = (state.traitCounts.theme[recipe.theme] || 0) + 1;
      state.traitCounts.finish[recipe.finish] = (state.traitCounts.finish[recipe.finish] || 0) + 1;

      const id = 'bp-' + now.toString(36) + '-' + crypto.randomBytes(3).toString('hex');
      const rawEntry = { id, ...recipe, createdAt: now };
      const entry = { ...rawEntry, ...computeEntryRarity(rawEntry, state.traitCounts, state.total) };

      // Keep top 80 newest/rarest: keep newest 60 + top 20 rarest not already in newest 60
      const merged = [entry, ...(state.wall || [])];
      if (merged.length > MAX_WALL) {
        const newest60 = merged.slice(0, 60);
        const newestIds = new Set(newest60.map((x) => x.id));
        const rest = merged
          .slice(60)
          .filter((x) => !newestIds.has(x.id))
          .map((x) => ({ ...x, ...computeEntryRarity(x, state.traitCounts, state.total) }))
          .sort((a, b) => (a.rarityPct - b.rarityPct) || (b.createdAt - a.createdAt))
          .slice(0, MAX_WALL - 60);
        state.wall = [...newest60, ...rest];
      } else {
        state.wall = merged;
      }

      await writeState(state);

      const wall = decorateWall(state);
      return res.status(201).json({
        ok: true,
        total: state.total,
        traitCounts: state.traitCounts,
        entry,
        wall,
      });
    }

    return res.status(405).json({ ok: false, error: 'method' });
  } catch (e) {
    return res.status(e && e.code === 413 ? 413 : 500).json({ ok: false, error: e && e.code === 413 ? 'too big' : 'server' });
  }
}

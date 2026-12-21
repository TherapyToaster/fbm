// Mr. Toasty's Beats — Live Crowd Rarity & Playable Mix Wall API
import { put, head } from '@vercel/blob';
import crypto from 'node:crypto';
import { cors, clientIp, ipHash, readBody, sanitizeName } from '../lib/core.js';

const STATE_KEY = 'fbm/beats-wall-v1.json';
const MAX_WALL = 80;
const IP_GAP_MS = 10 * 1000;
const GLOBAL_GAP_MS = 1200;

export const VALID_TRAIT_IDS = [
  // DRUMS (5)
  'drums-crispy', 'drums-arcade', 'drums-808', 'drums-diner', 'drums-crypt',
  // BASS (5)
  'bass-sub', 'bass-acid', 'bass-cyber', 'bass-8bit', 'bass-reese',
  // SYNTH (5)
  'synth-arp', 'synth-diner', 'synth-pyrite', 'synth-organ', 'synth-chiptune',
  // GLITCH (5)
  'glitch-404', 'glitch-bitcrush', 'glitch-pop', 'glitch-laser', 'glitch-cowbell',
  // VOCAL / HOOK (5)
  'vocal-robot', 'vocal-choir', 'vocal-talkbox', 'vocal-vocoder', 'vocal-radio',
];

const VALID_TRAIT_SET = new Set(VALID_TRAIT_IDS);
const VALID_VIBES = new Set(['dark-arcade', 'diner-funk', 'hyperglitch']);

const LAST = new Map();

function tierForRarity(pct) {
  if (pct >= 86) return '1-OF-1 PYRITE';
  if (pct >= 72) return 'GOLDEN GROOVE';
  if (pct >= 56) return 'TOASTED';
  if (pct >= 40) return 'CRISPY';
  return 'BURNT';
}

function scoreMix(slots, traitCounts, total) {
  const active = slots.filter(Boolean);
  if (!active.length) return { rarityPct: 0, tier: 'IDLE STAGE' };
  const denom = Math.max(1, total);
  let sumRarity = 0;
  for (const id of active) {
    const c = traitCounts[id] || 0;
    const pickRate = Math.min(1, c / denom);
    sumRarity += 1 - pickRate;
  }
  const avg = (sumRarity / active.length) * 100;
  // Slight bonus for richer 4-5 bot arrangements
  const densityBonus = Math.min(6, Math.max(0, active.length - 2) * 2);
  const rarityPct = Math.max(5, Math.min(99.9, Math.round((avg + densityBonus) * 10) / 10));
  return { rarityPct, tier: tierForRarity(rarityPct) };
}

function computeTraitPcts(traitCounts, total) {
  const denom = Math.max(1, total);
  const out = {};
  for (const id of VALID_TRAIT_IDS) {
    const c = traitCounts[id] || 0;
    out[id] = Math.round((c / denom) * 1000) / 10;
  }
  return out;
}

function createSeedState() {
  const now = Date.now();
  const seeds = [
    {
      id: 'beat-seed-01',
      title: 'CRYPT BOSS ANTHEM',
      slots: ['drums-crypt', 'bass-reese', 'synth-organ', 'glitch-404', 'vocal-choir'],
      bpm: 116,
      vibe: 'dark-arcade',
      createdAt: now - 1000 * 60 * 95,
    },
    {
      id: 'beat-seed-02',
      title: 'TOASTY BROS 1-1',
      slots: ['drums-arcade', 'bass-8bit', 'synth-chiptune', 'glitch-pop', 'vocal-talkbox'],
      bpm: 126,
      vibe: 'diner-funk',
      createdAt: now - 1000 * 60 * 78,
    },
    {
      id: 'beat-seed-03',
      title: 'DEAD SIGNAL 404',
      slots: ['drums-808', 'bass-cyber', 'synth-arp', 'glitch-laser', 'vocal-vocoder'],
      bpm: 124,
      vibe: 'hyperglitch',
      createdAt: now - 1000 * 60 * 61,
    },
    {
      id: 'beat-seed-04',
      title: 'MIDNIGHT DINER FUNK',
      slots: ['drums-diner', 'bass-acid', 'synth-diner', 'glitch-cowbell', 'vocal-radio'],
      bpm: 118,
      vibe: 'diner-funk',
      createdAt: now - 1000 * 60 * 44,
    },
    {
      id: 'beat-seed-05',
      title: 'PYRITE PHONK PROTOCOL',
      slots: ['drums-808', 'bass-reese', 'synth-pyrite', 'glitch-cowbell', 'vocal-robot'],
      bpm: 122,
      vibe: 'hyperglitch',
      createdAt: now - 1000 * 60 * 24,
    },
    {
      id: 'beat-seed-06',
      title: 'CHROME TOASTER GROOVE',
      slots: ['drums-crispy', 'bass-sub', 'synth-arp', 'glitch-bitcrush', 'vocal-robot'],
      bpm: 118,
      vibe: 'dark-arcade',
      createdAt: now - 1000 * 60 * 8,
    },
  ];

  const traitCounts = {};
  for (const id of VALID_TRAIT_IDS) traitCounts[id] = 0;

  for (const s of seeds) {
    for (const id of s.slots) {
      if (id && VALID_TRAIT_SET.has(id)) {
        traitCounts[id] = (traitCounts[id] || 0) + 1;
      }
    }
  }

  const wall = seeds
    .slice()
    .reverse()
    .map((s) => ({
      ...s,
      ...scoreMix(s.slots, traitCounts, seeds.length),
    }));

  return {
    v: 1,
    updatedAt: now,
    total: seeds.length,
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

function validateMix(body) {
  if (!body || typeof body !== 'object') return null;
  if (!Array.isArray(body.slots) || body.slots.length !== 5) return null;
  const slots = [];
  let activeCount = 0;
  for (const raw of body.slots) {
    if (raw === null || raw === undefined || raw === '') {
      slots.push(null);
    } else {
      const id = String(raw);
      if (!VALID_TRAIT_SET.has(id)) return null;
      slots.push(id);
      activeCount++;
    }
  }
  if (activeCount < 1) return null;

  const bpmNum = Math.round(Number(body.bpm));
  if (!Number.isFinite(bpmNum) || bpmNum < 95 || bpmNum > 140) return null;

  const vibe = String(body.vibe || 'dark-arcade');
  if (!VALID_VIBES.has(vibe)) return null;

  const rawTitle = sanitizeName(body.title || '');
  const title = rawTitle === 'ANONYMOUS TOASTER' ? 'UNTITLED TOAST MIX' : rawTitle;

  return { slots, bpm: bpmNum, vibe, title };
}

export default async function handler(req, res) {
  cors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const state = await readState(false);
      const wall = (state.wall || []).map((entry) => ({
        ...entry,
        ...scoreMix(entry.slots, state.traitCounts, state.total),
      }));

      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3, stale-while-revalidate=5');
      return res.status(200).json({
        ok: true,
        updatedAt: state.updatedAt || Date.now(),
        total: state.total || 0,
        traitCounts: state.traitCounts || {},
        traitPcts: computeTraitPcts(state.traitCounts || {}, state.total || 0),
        wall,
      });
    }

    if (req.method === 'POST') {
      res.setHeader('Cache-Control', 'no-store');
      const ip = clientIp(req);
      const now = Date.now();
      const prev = LAST.get(ip) || 0;
      if (prev && now - prev < IP_GAP_MS) {
        return res.status(429).json({
          ok: false,
          error: 'Mix deck cooling down — try again in a few seconds.',
          wait: Math.ceil((IP_GAP_MS - (now - prev)) / 1000),
        });
      }

      const body = await readBody(req, 8192);
      const mix = validateMix(body);
      if (!mix) return res.status(400).json({ ok: false, error: 'Invalid beat mix payload' });

      const state = await readState(true);
      const ik = ipHash(ip);
      state.rl = (state.rl || []).filter((x) => now - x.t < IP_GAP_MS);
      const hit = state.rl.find((x) => x.h === ik);
      if (hit) {
        return res.status(429).json({
          ok: false,
          error: 'Mix deck cooling down — try again in a few seconds.',
          wait: Math.ceil((IP_GAP_MS - (now - hit.t)) / 1000),
        });
      }
      const newest = state.wall && state.wall[0];
      if (newest && now - newest.createdAt < GLOBAL_GAP_MS) {
        return res.status(429).json({ ok: false, error: 'Wall slot busy — try again in a moment.', wait: 2 });
      }

      LAST.set(ip, now);
      state.rl.push({ h: ik, t: now });

      state.total = (state.total || 0) + 1;
      if (!state.traitCounts) state.traitCounts = {};
      for (const id of VALID_TRAIT_IDS) {
        if (typeof state.traitCounts[id] !== 'number') state.traitCounts[id] = 0;
      }
      for (const id of mix.slots) {
        if (id) state.traitCounts[id] = (state.traitCounts[id] || 0) + 1;
      }

      const { rarityPct, tier } = scoreMix(mix.slots, state.traitCounts, state.total);
      const id = 'beat-' + now.toString(36) + '-' + crypto.randomBytes(3).toString('hex');
      const entry = {
        id,
        title: mix.title,
        slots: mix.slots,
        bpm: mix.bpm,
        vibe: mix.vibe,
        rarityPct,
        tier,
        createdAt: now,
      };

      state.wall = [entry, ...(state.wall || [])].slice(0, MAX_WALL);
      await writeState(state);

      const wall = state.wall.map((w) => ({
        ...w,
        ...scoreMix(w.slots, state.traitCounts, state.total),
      }));

      return res.status(201).json({
        ok: true,
        total: state.total,
        traitCounts: state.traitCounts,
        traitPcts: computeTraitPcts(state.traitCounts, state.total),
        entry,
        wall,
      });
    }

    return res.status(405).json({ ok: false, error: 'method' });
  } catch (e) {
    return res.status(e && e.code === 413 ? 413 : 500).json({
      ok: false,
      error: e && e.code === 413 ? 'too big' : 'server',
    });
  }
}

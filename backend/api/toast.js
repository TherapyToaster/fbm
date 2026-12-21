import crypto from 'node:crypto';
import {
  cors,
  originOk,
  readState,
  writeState,
  validateRecipe,
  sanitizeName,
  scoreRecipe,
  computeStats,
  clientIp,
  ipHash,
  readBody,
  MAX_WALL,
  IP_GAP_MS,
  GLOBAL_GAP_MS,
} from '../lib/core.js';

const LAST = new Map();

export default async function handler(req, res) {
  cors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method' });

  res.setHeader('Cache-Control', 'no-store');
  if (!originOk(req.headers.origin)) return res.status(403).json({ ok: false, error: 'origin' });

  try {
    const ip = clientIp(req);
    const now = Date.now();
    for (const [k, v] of LAST) if (now - v > IP_GAP_MS) LAST.delete(k);
    const prev = LAST.get(ip);
    if (prev && now - prev < IP_GAP_MS) {
      return res.status(429).json({
        ok: false,
        error: 'Toaster cooling down — try again in a few seconds.',
        wait: Math.ceil((IP_GAP_MS - (now - prev)) / 1000),
      });
    }

    const body = await readBody(req, 8192);
    const recipe = validateRecipe(body.recipe);
    if (!recipe) return res.status(400).json({ ok: false, error: 'Invalid trait recipe' });

    const name = sanitizeName(body.name);
    const state = await readState(true);

    const ik = ipHash(ip);
    state.rl = (state.rl || []).filter((x) => now - x.t < IP_GAP_MS);
    const hit = state.rl.find((x) => x.h === ik);
    if (hit) {
      return res.status(429).json({
        ok: false,
        error: 'Toaster cooling down — try again in a few seconds.',
        wait: Math.ceil((IP_GAP_MS - (now - hit.t)) / 1000),
      });
    }
    const newest = state.wall && state.wall[0];
    if (newest && now - newest.createdAt < GLOBAL_GAP_MS) {
      return res.status(429).json({ ok: false, error: 'Slot busy — try again in a moment.', wait: 2 });
    }

    LAST.set(ip, now);
    state.rl.push({ h: ik, t: now });

    state.totalToasts = (state.totalToasts || 0) + 1;
    for (const [cat, val] of Object.entries(recipe)) {
      if (!state.counts[cat]) state.counts[cat] = {};
      state.counts[cat][val] = (state.counts[cat][val] || 0) + 1;
    }

    const { rarityScore, tier } = scoreRecipe(recipe, state.counts, state.totalToasts);
    const id = now.toString(36) + '-' + crypto.randomBytes(3).toString('hex');
    const entry = { id, name, recipe, rarityScore, tier, createdAt: now };

    state.wall = [entry, ...(state.wall || [])].slice(0, MAX_WALL);
    await writeState(state);

    return res.status(201).json({
      ok: true,
      entry,
      stats: computeStats(state),
    });
  } catch (e) {
    return res.status(e.code === 413 ? 413 : 500).json({ ok: false, error: e.code === 413 ? 'too big' : 'server' });
  }
}

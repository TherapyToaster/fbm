import { cors, isAdmin, readState, writeState, scoreRecipe } from '../lib/core.js';

export default async function handler(req, res) {
  cors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const state = await readState(false);
      const sort = String((req.query && req.query.sort) || 'latest');
      const limit = Math.min(100, Math.max(1, Number((req.query && req.query.limit) || 60)));

      // Dynamically compute current crowd rarity for each wall entry
      const items = (state.wall || []).map((entry) => ({
        ...entry,
        ...scoreRecipe(entry.recipe, state.counts, state.totalToasts),
      }));

      if (sort === 'rarest') {
        items.sort((a, b) => (b.rarityScore - a.rarityScore) || (b.createdAt - a.createdAt));
      } else {
        items.sort((a, b) => b.createdAt - a.createdAt);
      }

      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3, stale-while-revalidate=5');
      return res.status(200).json({
        ok: true,
        updatedAt: state.updatedAt || Date.now(),
        totalToasts: state.totalToasts || 0,
        entries: items.slice(0, limit),
      });
    }

    if (req.method === 'DELETE') {
      res.setHeader('Cache-Control', 'no-store');
      if (!isAdmin(req)) return res.status(401).json({ ok: false, error: 'unauthorized' });
      const id = String((req.query && req.query.id) || '');
      if (!id) return res.status(400).json({ ok: false, error: 'id required' });
      const state = await readState(true);
      const before = state.wall.length;
      state.wall = state.wall.filter((x) => x.id !== id);
      if (state.wall.length === before) return res.status(404).json({ ok: false, error: 'not found' });
      await writeState(state);
      return res.status(200).json({ ok: true, removed: id, remaining: state.wall.length });
    }

    return res.status(405).json({ ok: false, error: 'method' });
  } catch {
    return res.status(500).json({ ok: false, error: 'server' });
  }
}

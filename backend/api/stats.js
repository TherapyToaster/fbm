import { cors, readState, computeStats } from '../lib/core.js';

export default async function handler(req, res) {
  cors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ ok: false, error: 'method' });
  try {
    const state = await readState(false);
    const stats = computeStats(state);
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3, stale-while-revalidate=5');
    return res.status(200).json({ ok: true, ...stats });
  } catch {
    return res.status(500).json({ ok: false, error: 'server' });
  }
}

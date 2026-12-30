module.exports = async (req, res) => {
  const hosts = ['ofab-browser.vercel.app', 'ofab-browser.name.ng', 'www.ofab-browser.name.ng'];
  if (!hosts.includes(req.headers.host)) return res.status(404).send('Not Found');
  const q = String(req.query.q || '').trim().slice(0, 300);
  const type = ['search','images','videos','news'].includes(req.query.type) ? req.query.type : 'search';
  const page = Math.min(Math.max(parseInt(req.query.page) || 1, 1), 10);
  if (!q) return res.status(400).json({ error: 'Type something to search.' });
  if (!process.env.SERPER_API_KEY) return res.status(503).json({ error: 'Add SERPER_API_KEY in Vercel, then redeploy.' });
  try {
    const r = await fetch('https://google.serper.dev/' + type, {
      method: 'POST',
      headers: { 'X-API-KEY': process.env.SERPER_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ q, page })
    });
    if (!r.ok) return res.status(502).json({ error: 'Search provider error ' + r.status + '. Check your key and credits.' });
    res.setHeader('Cache-Control', 's-maxage=600');
    res.status(200).json(await r.json());
  } catch (e) {
    res.status(502).json({ error: 'Could not reach the search provider.' });
  }
};

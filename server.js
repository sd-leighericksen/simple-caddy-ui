const express = require('express');
const fetch = require('node-fetch');
const path = require('path');

const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'dist')));

const DEFAULT_CADDY_URL = process.env.CADDY_API_URL || 'http://localhost:2019';

// Proxy /api/caddy/* → Caddy Admin API
app.all('/api/caddy/*', async (req, res) => {
  const caddyBase = req.headers['x-caddy-url'] || DEFAULT_CADDY_URL;
  const caddyPath = req.path.replace('/api/caddy', '');
  const url = `${caddyBase}${caddyPath}`;

  try {
    const options = {
      method: req.method,
      headers: { 'Content-Type': 'application/json' },
    };
    if (['POST', 'PUT', 'PATCH'].includes(req.method) && req.body) {
      options.body = JSON.stringify(req.body);
    }
    const response = await fetch(url, options);
    const text = await response.text();
    res.status(response.status).set('Content-Type', 'application/json').send(text || '{}');
  } catch (err) {
    res.status(502).json({ error: `Cannot reach Caddy API at ${caddyBase}: ${err.message}` });
  }
});

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Simple Caddy UI → http://localhost:${PORT}`);
  console.log(`Caddy Admin API → ${DEFAULT_CADDY_URL}`);
});

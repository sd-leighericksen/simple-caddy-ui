# Simple Caddy UI

A modern dark web UI for editing [Caddy](https://caddyserver.com/) server configuration. No JSON knowledge required — use the visual editor to manage servers and routes, or drop into the raw JSON editor when you need full control.

**By [Leigh Ericksen](https://github.com/sd-leighericksen)**

---

## Features

- **Visual Editor** — add/edit/delete servers and routes with simple forms
- **JSON Editor** — full CodeMirror editor with syntax highlighting and validation
- **Route types** — Reverse Proxy, File Server, Static Response, Redirect
- **Live apply** — push config directly to the Caddy Admin API
- **Docker ready** — single `docker compose up` to run

---

## Quick Start

### Local development

```bash
npm install
npm run dev        # Vite dev server on :5173
node server.js     # API proxy on :3000 (separate terminal)
```

### Production build

```bash
npm run build
npm start          # serves dist/ + API proxy on :3000
```

### Docker

```bash
docker compose up --build
```

Open http://localhost:3000

---

## Configuration

| Env var         | Default                  | Description                  |
|-----------------|--------------------------|------------------------------|
| `PORT`          | `3000`                   | Port for the UI server       |
| `CADDY_API_URL` | `http://localhost:2019`  | Caddy Admin API base URL     |

The Caddy API URL can also be changed at runtime in the UI header.

---

## Usage

1. Set the **Caddy API** URL in the header (defaults to `http://localhost:2019`)
2. Click **Load Config** to fetch the current configuration
3. Add/edit servers and routes in the **Visual Editor**
4. Click **Apply Config** to push changes to Caddy
5. Use the **JSON Editor** tab for raw config access

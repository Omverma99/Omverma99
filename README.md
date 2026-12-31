# 🌌 Omverma Crew — private crew website + chat

A private little hub for the Omverma friend group. It has three parts:

| Part | What it is | Where it lives |
| --- | --- | --- |
| **Crew website** | Home page, Minecraft join guide, crew rules, live server status | [`docs/`](docs/) (plain HTML/CSS/JS — no build step) |
| **Crew chat + AI buddy** | Real-time group chat, online list, history, private AI chat | [`server.js`](server.js) + [`docs/chat.html`](docs/chat.html) |
| **AFK bot** | The original Minecraft AFK bot (unchanged) | [`index.js`](index.js) |

---

## ✨ What the website includes

- 🔒 **Crew-code gate** + nickname personalization (remembered in the browser)
- 🏠 **Home** with live Minecraft server status — it detects when the Aternos server is **asleep** and tells friends to start it
- ⛏️ **Join guide** — 4 steps, one-click copy address, server details, and a troubleshooting FAQ
- 📜 **Crew rules** cards (fully editable)
- 💬 **Crew Chat** (`chat.html`):
  - **Crew Lounge** — real-time group chat with nicknames, avatars, online list, typing indicator, join/leave notes and saved history
  - **AI Buddy** — a private AI chat, plus you can type `@ai …` in the Crew Lounge to ask the AI in front of everyone
- 📱 Fully responsive (phones, tablets, desktop), animated but reduced-motion friendly

---

## 🚀 Quick start

### 1. Website only (no chat server)

Just open [`docs/index.html`](docs/index.html) in a browser, or serve the folder:

```bash
cd docs
python3 -m http.server 8080
# open http://localhost:8080
```

The info site works everywhere, including GitHub Pages. The **Chat** page needs the Node server below — without it, the chat page shows a friendly “server unreachable” note.

### 2. Full website + chat + AI on your computer

Requirements: **Node.js 18+** (you have Node 24 ✅).

```bash
npm install
npm run server
# open http://localhost:3000
```

Then:

- Default crew code: **`omverma`**
- Open `http://localhost:3000/chat.html` in two different browsers (or one normal + one private window) to try chatting between “friends”.
- Chat history is saved to `data/chat-history.json` (created automatically, git-ignored).

Configuration is via environment variables (see [`.env.example`](.env.example)):

| Variable | Default | Meaning |
| --- | --- | --- |
| `PORT` | `3000` | Web/chat server port (hosts set this automatically) |
| `CREW_CODE` | `omverma` | The code required to join the chat server |
| `CREW_NAME` | `Omverma Crew` | Crew name used by the AI |
| `AI_API_KEY` | _(empty)_ | AI provider key. Without it, group chat works and the AI explains how to switch it on |
| `AI_BASE_URL` | Groq | OpenAI-compatible API base URL |
| `AI_MODEL` | _(auto)_ | Model id; leave blank to auto-pick an available chat model |

For a local `.env` file: `node --env-file=.env server.js`

---

## 🤖 Turn on the AI buddy (free, ~2 minutes)

The easiest free provider is **Groq** (no credit card):

1. Go to <https://console.groq.com/keys> and create a free API key.
2. Set it as `AI_API_KEY` (environment variable, or in `.env`).
3. Restart `npm run server`.
4. In chat:
   - Open **AI Buddy** for a private conversation, **or**
   - In **Crew Lounge**, send a message starting with `@ai` — the AI replies to the whole room.

The server auto-discovers an available chat model, so you usually don't need to set `AI_MODEL`.

Other OpenAI-compatible providers work too — for example OpenRouter free models:

```bash
AI_BASE_URL=https://openrouter.ai/api/v1
AI_API_KEY=sk-or-...
AI_MODEL=openai/gpt-oss-20b:free
```

---

## 🌐 Put it online for your friends (easiest options)

### Option A — Website on GitHub Pages (free, 2 minutes)

This publishes the **info site** (home, join guide, rules). Chat needs Option B for a live server.

1. Push this repo to GitHub.
2. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
3. Branch: **`main`**, folder: **`/docs`**, click **Save**.
4. After ~1 minute the site is live at:

   **<https://omverma99.github.io/Omverma99/>**

### Option B — Full chat + AI on Render (free tier)

[`render.yaml`](render.yaml) is included, so deployment is mostly clicks.

**Quick link:** <https://render.com/deploy?repo=https://github.com/Omverma99/Omverma99>

Or manually:

1. Push this repo to GitHub.
2. Go to <https://dashboard.render.com> → **New +** → **Blueprint**.
3. Choose the `Omverma99/Omverma99` repository — Render detects `render.yaml`.
4. When prompted, fill in:
   - `CREW_CODE` — the secret code for your crew
   - `AI_API_KEY` — your Groq key (optional; leave blank to run group-chat only)
5. Click **Apply**. When the deploy finishes, open the Render URL and share it + the code with your friends.

> Free Render services sleep after inactivity. The first visit after sleep takes ~30–60 seconds to wake — normal for free hosting.

**One URL for everything (simplest):** Render serves the whole site from `server.js`, so just share the Render URL — the home page, join guide and chat all work there. You don't even need GitHub Pages.

**Using GitHub Pages for the site + Render only for chat:** deploy Render first, copy its URL (e.g. `https://omverma-crew.onrender.com`), then put it in [`docs/config.js`](docs/config.js) → `chatServerUrl`, commit and push. The Pages chat will connect to Render. Make sure `CREW_CODE` on Render matches the code friends type.

Any other Node host works too (Railway, Fly.io, a VPS): start command `node server.js`, and set the environment variables above.

### Keeping the codes in sync

- The **website gate** code lives in [`docs/config.js`](docs/config.js) → `accessCode`.
- The **chat server** code is `CREW_CODE` (env var; default `omverma`).
- For the smoothest experience, use the same code in both places.
- Slightly more private: set `accessCode: ""` in `docs/config.js` (the website only asks for a nickname) and set a strong secret `CREW_CODE` on the server — the chat will then ask for the real code.

---

## 🎨 Customize the site

Everything text-related is in **[`docs/config.js`](docs/config.js)**:

- `crewName` — group name in the logo, title and footer
- `tagline` — the big paragraph on the home page
- `accessCode` — website gate code (`""` to skip it)
- `server.name` / `server.address` / `server.port` / `server.panelUrl` / `server.versionNote` / `server.discordInvite`
- `rules` — the “How we roll” cards (icon = any emoji)

Colors, fonts and spacing are CSS variables at the top of [`docs/styles.css`](docs/styles.css) (`--violet`, `--cyan`, `--green`, …). Chat styles are in [`docs/chat.css`](docs/chat.css).

---

## 🎮 Minecraft server notes

- **Address:** `Omverma44.aternos.me` — Java Edition, port `25565` is automatic via the server's SRV record, so players do **not** type a port.
- The Aternos server sleeps when empty. Start it from the [Aternos panel](https://aternos.org/server/) before playing.
- The live status panel uses the free [mcsrvstat.us](https://mcsrvstat.us/) API and specifically recognizes Aternos' “Server not found” sleeping state.
- In [`config.json`](config.json), `"port": "29303"` is **not used** by `index.js` — Mineflayer resolves the SRV record itself. It's harmless; the real Java port is `25565`.

---

## 🔐 Privacy reality check

The website code gate is a **friendly lock, not real security**: the code is visible inside `config.js` to anyone who views the page source, and a static GitHub Pages site is public on the internet even if unlisted. So:

- Don't put addresses/secrets you wouldn't want public on the static pages (the Minecraft address is already meant to be shared with players).
- The **chat server** enforces `CREW_CODE` on every Socket.IO connection, and messages are rendered as text (no HTML injection). For stronger privacy, host the chat yourself and use a hard-to-guess code.
- Want real account-based access control later? The server can be extended with user accounts / OAuth — just ask.

---

Made with 💜 by the crew, for the crew. Not an official Minecraft product; not approved by or associated with Mojang or Microsoft.

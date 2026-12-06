# OTG Click Game Maker

An offline-first, no-code HTML5 game engine for building clickers, mobile portrait RPGs, card collectors, management sims, agency games, idle tycoons, and branching visual novels—complete with a visual layout & hotspot builder, GDevelop-style Event Sheet, real-time playtester, installable offline PWA support, and one-click standalone HTML5 / **itch.io ZIP** export.

> **Live Demo (GitHub Pages):** Launch the studio now at **[https://otgotg1000.github.io/OTG-Click-Game-Maker/](https://otgotg1000.github.io/OTG-Click-Game-Maker/)** — works 100% offline once installed as a PWA.

---

## Screenshots

| Home Screen & Offline Project Library | Visual Scene Editor (Cyberpunk Volt) |
| --- | --- |
| ![OTG Click Game Maker Home Screen](./docs/screenshots/home-screen.png) | ![OTG Click Game Maker Studio Editor](./docs/screenshots/studio-editor.png) |

---

## Key Features

- **Visual Scene, Layout & Hotspot Builder**: Compose multi-scene interfaces with nested `VBox` / `HBox` containers, buttons, interactive images, a visual click-to-place & drag **Hotspot Editor**, progress bars, stat counters, data lists, card grids, character stages, typewriter dialogue boxes, choice menus, charts, countdown timers, modals, tabs, CG galleries, and music jukeboxes.
- **GDevelop-Style Event Sheet & Quick Recipes**: Build game rules visually with triggers, AND/OR conditions, math expressions, arrays, dictionaries, weighted gacha pulls, floating click text (`floating_text`), SFX/BGM cues, screen shake/flash/particles, and one-click starter recipes.
- **Button Cooldowns, Disabled Conditions & Offline Idle Progress**: Add live cooldown bars, conditional disable rules, tooltip hints, and optional **Earned While Away** offline passive earnings (with Playtest simulation and itch.io export parity).
- **Landscape & Portrait Screen Orientation**: Pick **Landscape (16:9)** or **Portrait (9:16)** when creating a new project (auto-synced with portrait starter templates) or toggle anytime in the editor and export settings.
- **Responsive Device Preview & Clean Canvas Mode**: Preview games across **Desktop**, **Tablet**, and **Phone** frames in both the Scene Editor and Playtest runtime, toggle editor chrome off with **Clean Preview**, and press `?` for the Keyboard Shortcuts reference.
- **6 Playable Starter Templates & IndexedDB Multi-Project Library**: Start from *Starlight Agency* (13-scene management sim), *Moonlit Encore* (visual novel), *Neon Studio Tycoon* (idle/clicker), *Pocket Dungeon Tap* (9:16 mobile portrait RPG clicker), *Astral Deck Vault* (gacha card collector), or a blank project—stored offline in **IndexedDB** (with automatic `localStorage` migration and JSON backup/restore) so large custom images and audio tracks aren't capped at 5 MB.
- **Project Health Checker with Jump-to-Fix**: Automatically detects broken scene links, missing variables, or dialogue issues with clickable **Jump to Fix** navigation.
- **Studio Color Themes**: Includes **Cyberpunk Volt** (default), Midnight Slate, Clean Light, Cotton Candy, Velvet Noir & Gold, and Warm Paper.
- **Installable Offline PWA**: Pre-cached with a service worker, Web App Manifest, in-app **Install App** button, offline indicator, and non-intrusive **New Version Ready** reload prompt so you can install the engine from GitHub Pages onto desktop or mobile and build games completely offline.
- **One-Click itch.io & Mobile Touch Export**: Export a self-contained `.html` file or ready-to-upload **itch.io `.zip`** package with embedded artwork, audio, fonts, save slots, achievements, localization, optional **14ms Mobile Haptic Tap Vibration**, and **Pinch/Double-Tap Zoom Lock** for smooth mobile clicker tapping.

---

## Local Development

### Prerequisites

- [Node.js](https://nodejs.org/) 22+ (24 LTS recommended)

### Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Vite development server on port `3000` |
| `npm run build` | Build the static production bundle into `dist/` |
| `npm run preview` | Preview the built `dist/` bundle locally |
| `npm run lint` | Run TypeScript type-checking (`tsc --noEmit`) |
| `npx tsx --test src/engine/logic.test.ts` | Run the core engine unit test suite |

---

## Publishing on GitHub Pages

This repository is pre-configured for GitHub Pages with a relative Vite asset base (`./`) and an automated GitHub Actions workflow at [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml).

1. **Push this project to your GitHub repository** on the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/otgotg1000/OTG-Click-Game-Maker.git
   git push -u origin main
   ```
2. **Enable GitHub Pages in your repository**:
   - Open your repository on GitHub and go to **Settings → Pages**.
   - Under **Build and deployment → Source**, select **GitHub Actions**.
3. **Wait for the workflow to finish**:
   - Open the **Actions** tab to watch **Deploy to GitHub Pages** type-check, test, build, and publish your site.
   - Once complete, your live app URL is available at:
     [https://otgotg1000.github.io/OTG-Click-Game-Maker/](https://otgotg1000.github.io/OTG-Click-Game-Maker/)

---

## Project Structure

```text
├── .github/workflows/deploy-pages.yml  # Automated GitHub Pages build & deploy
├── public/assets/images/               # Built-in starter artwork
├── src/
│   ├── components/                     # Studio UI (Home, Scene Editor, Event Sheet, Playtest, Export)
│   ├── engine/                         # Pure game logic, templates, storage, health checker, itch.io exporter
│   ├── App.tsx                         # Top-level studio shell & routing
│   └── index.css                       # Tailwind CSS & studio theme tokens
├── index.html                          # Entry HTML
└── vite.config.ts                      # Vite build configuration (subpath-safe for GitHub Pages)
```

---

## License

This project is licensed under the **GNU General Public License v3.0 (GPL-3.0)** — see the [`LICENSE`](./LICENSE) file for the full license text.


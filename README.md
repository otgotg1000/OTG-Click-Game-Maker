# OTG Click Game Maker

An offline-first, no-code HTML5 game engine for building clickers, management sims, agency games, idle tycoons, and branching visual novels—complete with a visual layout builder, GDevelop-style Event Sheet, real-time playtester, and one-click standalone HTML5 / **itch.io ZIP** export.

---

## Key Features

- **Visual Scene & Widget Builder**: Compose multi-scene interfaces with nested `VBox` / `HBox` containers, buttons, interactive images, progress bars, stat counters, data lists, card grids, character stages, typewriter dialogue boxes, choice menus, charts, countdown timers, modals, tabs, CG galleries, and music jukeboxes.
- **GDevelop-Style Event Sheet & Quick Recipes**: Build game rules visually with triggers, AND/OR conditions, math expressions, arrays, dictionaries, floating click text (`floating_text`), SFX/BGM cues, screen shake/flash/particles, and one-click starter recipes.
- **Button Cooldowns & Disabled Conditions**: Add live cooldown bars, countdown labels, conditional disable rules, and tooltip hints directly from the Button Inspector.
- **Landscape & Portrait Screen Orientation**: Pick **Landscape (16:9)** or **Portrait (9:16)** when creating a new project or toggle anytime in the editor and export settings.
- **Responsive Device Preview & Clean Canvas Mode**: Preview games across **Desktop**, **Tablet**, and **Phone** frames in both the Scene Editor and Playtest runtime, toggle editor chrome off with **Clean Preview**, and press `?` for the Keyboard Shortcuts reference.
- **Built-in Starter Templates & Multi-Project Manager**: Start from *Starlight Agency* (13-scene management sim), *Moonlit Encore* (visual novel), *Neon Studio Tycoon* (idle/clicker), or a blank project—all stored offline in `localStorage` with JSON backup/restore.
- **Project Health Checker with Jump-to-Fix**: Automatically detects broken scene links, missing variables, or dialogue issues with clickable **Jump to Fix** navigation.
- **Studio Color Themes**: Includes **Cyberpunk Volt** (default), Midnight Slate, Clean Light, Cotton Candy, Velvet Noir & Gold, and Warm Paper.
- **Installable Offline PWA**: Pre-cached with a service worker, Web App Manifest, and in-app **Install App** prompt so you can install the engine from GitHub Pages onto desktop or mobile and build games completely offline.
- **One-Click itch.io Export**: Export a self-contained `.html` file or ready-to-upload **itch.io `.zip`** package with embedded artwork, audio, fonts, save slots, achievements, and localization.

---

## Local Development

### Prerequisites

- [Node.js](https://nodejs.org/) 20+ (22 recommended)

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
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. **Enable GitHub Pages in your repository**:
   - Open your repository on GitHub and go to **Settings → Pages**.
   - Under **Build and deployment → Source**, select **GitHub Actions**.
3. **Wait for the workflow to finish**:
   - Open the **Actions** tab to watch **Deploy to GitHub Pages** type-check, test, build, and publish your site.
   - Once complete, your live app URL will be available at:
     `https://<your-username>.github.io/<your-repo>/`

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

This project is licensed under the **GNU General Public License v3.0 (GPL-3.0)** — see [https://www.gnu.org/licenses/gpl-3.0.en.html](https://www.gnu.org/licenses/gpl-3.0.en.html) for the full license terms.


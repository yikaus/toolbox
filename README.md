# AI Solution Box — Layered Intelligence Blueprint

A zero-backend, shareable web application turning your curated daily X bookmarks ([digest.md](file:///Users/amy/.gemini/antigravity/scratch/x-bookmarks-digest/digest.md)) into a **3D Layered Solution Blueprint**:

- **Y-Axis (4 Stack Layers):** `L4 · Strategy & Market` → `L3 · Agents & Workflows` → `L2 · Data, Docs & Memory` → `L1 · Models, Inference & Infra`
- **X-Axis (3 Business Goals):** `Cost & Speed` | `Accuracy & Capability` | `Scale & Strategy`
- **Z-Axis (Depth & Synergy):** `Adopt Now` vs `Frontier R&D` readiness, live cross-layer synergy highlighting, deep-linked Detail Drawer (`?solution=<id>`), Markdown snippet sharing, and browser-saved favorites.

## Quick Commands

```bash
# 1. Sync latest entries from your daily digest.md into src/data/solutions.json
npm run sync

# 2. Run parser & schema integrity tests
npm test

# 3. Start local preview server
npm run dev

# 4. Build static production bundle (dist/)
npm run build
```

## 1-Click Static Deployment

Because the app compiles to pure static assets in `dist/` (with `base: './'`), you can deploy it anywhere with zero backend config:

- **Cloudflare Pages:** `npx wrangler pages deploy dist --project-name ai-solution-box`
- **Vercel:** `npx vercel --prod` (Build Command: `npm run build`, Output Directory: `dist`)
- **Spacefast / Static Host:** Upload or publish the `dist/` folder directly.

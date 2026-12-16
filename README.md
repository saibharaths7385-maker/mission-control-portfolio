# Sai Bharath S — Mission Control

An interactive, responsive, static portfolio website. It works entirely in the browser without server dependencies, paid APIs or AI inference credits.

## Publish (free GitHub Pages)
1. Create a **public** GitHub repository exactly named `mission-control-portfolio` under `saibharaths7385-maker`.
2. Upload the *contents* of this folder directly to repository root: `index.html`, `assets/`, `.nojekyll` and `README.md`.
3. In repository **Settings → Pages → Build and deployment**, set **Source: Deploy from a branch**, **Branch: main**, **Folder: /(root)** and save.
4. When GitHub reports the deployment successful, visit: `https://saibharaths7385-maker.github.io/mission-control-portfolio/`.
5. Test all links, photos and QR code on your phone before distributing it.

## QR code
`assets/portfolio-qr.png` points to the *planned* URL above. It **will not work as a portfolio link until the site is published at that exact URL**. Keep the repo name unchanged if you want to reuse the QR.

## Functionality and scope
- Simulated UAV health monitor and orbit power demos are **illustrative** (not validated engineering models).
- The primary résumé action downloads `assets/resume.pdf`. A separate print action uses the browser print interface.
- Portraits are included as submitted in the earlier portfolio package.
- Site contents are based on user-provided project and experience details; review publicly visible text before publishing.
- Public GitHub repository means that the photographs and source become publicly accessible.

## Local preview
Open `index.html` in a modern browser. You can also run `python -m http.server 8000` from this folder and visit `http://localhost:8000`.

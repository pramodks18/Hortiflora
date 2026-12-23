# Hortiflora — Simple Fruit Portfolio Showcase UI

A clean, UI-only fruit portfolio website for **Hortiflora (By Hortigraduate)**, inspired by BigBasket's crisp catalog layout — showcasing fruits, origins, and harvest quality without prices, quantities, cart, or checkout complexity.

## Features
- **Hortiflora Brand Identity**: Uses your `hortiflora BY HORTIGRADUATE` logo across the header, About section, login modal, and footer.
- **BigBasket-style Fruit Showcase Grid**: Clean white cards, category filter pills, live search, A–Z sorting, and a harvest detail modal.
- **About Hortiflora Section**: Highlights the Hortigraduate story, scientific selection, direct orchard sourcing, and traceability.
- **Single Simple Login UI**: One clean customer login modal in the header (no multi-role or backend complexity).

## How to Replace Photos & Update Fruits
1. Put your own fruit photos inside `assets/fruits/` (matching filenames like `mango.jpg`, `apple.jpg`, etc., or any new filenames).
2. Edit `data/fruits.js` to change fruit names, origins, harvest notes, or image paths.
3. To swap the logo, replace `assets/hortiflora-logo.jpg`.

## Preview Locally
```bash
cd /home/user/.gemini/antigravity/scratch/hortiflora-portfolio
python3 -m http.server 8090
```
Then open `http://localhost:8090` in your browser.

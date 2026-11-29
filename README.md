# Christy & Erisson — 3D Eagle-Eye Digital Seating Chart

Built with **Next.js (App Router, static export)**, **Three.js (WebGL)**, and **CSS 3D**, styled faithfully after Christy & Erisson’s wedding site (`https://ec140227.my.canva.site/`) for **The Stables, Bendooley Estate (14 February 2027)**.

Designed around their real **3 long banquet tables × 12 seats per side each (72 banquet seats) + 6-seat Head Table = 78 unique seats**, complete with **Eagle-Eye seat locating**, **beside/across dinner neighbor detection**, and **5 distinct 3D-ish experiences**.

## Live Demo (GitHub Pages)

- **Studio Showcase (All 5 Designs + Guest Manager + Printable QR):**  
  https://calvinyiuhk.github.io/christy-erisson-seating/
- **Pure Guest View (Full-screen QR landing page):**  
  https://calvinyiuhk.github.io/christy-erisson-seating/?view=guest

Direct links to each design in Guest View:
1. **3D Eagle-Eye Stables Hall (Three.js WebGL):** `?view=guest&design=webgl-eagle`
2. **3D Lace Envelope & Flip Card (CSS 3D):** `?view=guest&design=lace-envelope`
3. **3D Paper-Cut Pop-Up Theatre (CSS 3D Isometric):** `?view=guest&design=paper-isometric`
4. **Candlelit Midnight Stage (WebGL Cinema):** `?view=guest&design=candlelit-stage`
5. **Bendooley 3D Editorial Booklet (All-in-One):** `?view=guest&design=editorial-booklet`

## Run Locally

```bash
cd /Users/calvinyiu/.gemini/antigravity/scratch/wedding-seating-mockup
npm install
npm run dev
```

Or build the static production export to `out/`:

```bash
npm run build
```

## Editing Guests & Event Data

- **In the UI:** Open the **Guests (78)** tab in Studio mode to search, jump to seats, add guests (`Table`, `Side`, `Seat`), or bulk import CSV (`Name, Table, Side, Seat, Meal, Note`).
- **In Code:** Edit `DEFAULT_EVENT`, `TABLES`, `DEFAULT_GUESTS`, `SCHEDULE`, `DETAILS`, and `MENU` inside `src/lib/seatingData.ts`.

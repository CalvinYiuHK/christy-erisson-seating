# Christy & Erisson — Digital Wedding Seating Chart

A zero-build, mobile-first QR seating chart prototype styled faithfully after Christy & Erisson’s wedding website (`https://ec140227.my.canva.site/`), featuring **deep `#3D0303` oxblood**, **cream cotton stationery (`#ECE7DC`) with `#460000` wine ink**, **Pinyon Script + Cormorant Garamond + Montserrat typography**, **a lace-trimmed envelope with metallic silver `EC` wax seal**, and **real Bendooley Estate (14 February 2027) event details**.

## Live Demo (GitHub Pages)

- **Studio Showcase (Phone Preview + Controls):** https://calvinyiuhk.github.io/christy-erisson-seating/
- **Pure Guest View (Full-screen Mobile Experience):** https://calvinyiuhk.github.io/christy-erisson-seating/?view=guest
  - Optional query params: `?view=guest&idea=classic&theme=oxblood`
  - `idea` options: `classic`, `floorplan`, `envelope`, `concierge`
  - `theme` options: `oxblood`, `cream`, `heritage`, `champagne`

## Quick Start (Run Locally)

Serve the folder with Python (or any static file server):

```bash
cd /Users/calvinyiu/.gemini/antigravity/scratch/wedding-seating-mockup
python3 -m http.server 8765
```

Then open `http://localhost:8765` (Studio mode) or `http://localhost:8765/?view=guest` (Pure Guest View).

## 4 Guest Experience Ideas Included

1. **Classic Stationery (`Site Match`)** — Deep `#3D0303` oxblood canvas with `Pinyon Script` header and a double-framed `#ECE7DC` cream cotton lookup & seat card adorned with kissing doves.
2. **Interactive Floor Plan** — Displays an architectural map of **The Stables, Bendooley Estate** pulsing the guest’s assigned table relative to the Courtyard Entrance, Bar, Dance Floor, and Head Table.
3. **Wax-Seal Reveal** — Recreates their Canva cover envelope: a lace-trimmed cream cotton V-flap envelope with stacked `E/C` monogram, white calla lilies, and a cool metallic silver `EC` wax seal that opens to a personal keepsake card.
4. **Event Concierge** — Pins the guest’s seat number at the top and unlocks tabs for their **2×4 hand-drawn `Our Timeline`** (`3:30 PM`–`10:00 PM`), **The Details** (Bendooley Estate, dress code, directions, gifts), and **Dinner Menu**.

## Editing Guests & Event Details

- **In the UI:** Use the **Design** and **Guests** tabs in Studio mode (add individual guests, change tables inline, or paste CSV rows in `Name, Table, Meal, Note` format). Changes persist in `localStorage`; click **Reset Demo** to restore defaults.
- **In Code:** Edit `DEFAULT_EVENT`, `TABLES`, `DEFAULT_GUESTS`, `SCHEDULE`, `DETAILS`, and `MENU` in `data.js`.

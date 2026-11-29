# Christy & Erisson — Digital Wedding Seating Chart

A zero-build, mobile-first QR seating chart prototype inspired by the `@peppermintpress` digital seating chart style, featuring **4 guest experience concepts**, **4 stationery palettes**, a **live Host Studio**, and a **printable SVG QR entrance sign**.

## Live Demo (GitHub Pages)

- **Studio Showcase (Phone Preview + Controls):** https://calvinyiuhk.github.io/christy-erisson-seating/
- **Pure Guest View (Full-screen Mobile Experience):** https://calvinyiuhk.github.io/christy-erisson-seating/?view=guest
  - Optional query params: `?view=guest&idea=classic&theme=habitat`
  - `idea` options: `classic`, `floorplan`, `envelope`, `concierge`
  - `theme` options: `burgundy`, `habitat`, `heritage`, `champagne`

## Quick Start (Run Locally)

Serve the folder with Python (or any static file server):

```bash
cd /Users/calvinyiu/.gemini/antigravity/scratch/wedding-seating-mockup
python3 -m http.server 8765
```

Then open `http://localhost:8765` (Studio mode) or `http://localhost:8765/?view=guest` (Pure Guest View).

## 4 Guest Experience Ideas Included

1. **Classic Stationery** — Clean luxury stationery look matching the `@peppermintpress` reel, with smart name lookup, accent/typo tolerance (`chloe` → `Chloé Laurent`), and optional tablemates + dietary badge.
2. **Interactive Floor Plan** — Displays an architectural SVG venue map pulsing the guest's assigned table relative to the Head Table, Dance Floor, Bar, and Entrance. Guests can tap any table to inspect who else is seated there.
3. **Wax-Seal Reveal** — Presents a sealed digital stationery envelope addressed to the guest; tapping the `C&E` monogrammed wax seal breaks it open to reveal their table card and a personal thank-you note from Christy & Erisson.
4. **Event Concierge** — Pins the guest's seat number at the top and adds tabs for **Evening Schedule**, **Dinner & Bar Menu**, and a **Shared Photo Album** link.

## Editing Guests & Event Details

- **In the UI:** Use the **Design** and **Guests** tabs in Studio mode (add individual guests, change tables inline, or paste CSV rows in `Name, Table, Meal, Note` format). Changes persist in `localStorage`; click **Reset Demo** to restore defaults.
- **In Code:** Edit `DEFAULT_EVENT`, `TABLES`, `DEFAULT_GUESTS`, `SCHEDULE`, and `MENU` in `data.js`.

> **Tip for the wedding day:** Open the **QR Code** tab in Studio mode on your hosted GitHub Pages URL and click **Download QR (.svg)** or **Print Entrance Sign** so your welcome board stays razor-sharp at any print size.

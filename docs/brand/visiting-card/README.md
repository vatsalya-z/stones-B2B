# StonesDekho visiting card

Front and back visiting card in the website's brand (Quarry Green + Sandstone,
Plus Jakarta Sans, "Facet Stone" mark). The address is left off on purpose.

## Files

| Folder | What it is |
| --- | --- |
| `print/StonesDekho-card-front-and-back.pdf` | **Send this to the printer.** Page 1 = front, page 2 = back. Vector, fonts embedded. |
| `print/StonesDekho-card-front.pdf`, `print/StonesDekho-card-back.pdf` | Same, one side per file (if the printer wants them separate). |
| `png/StonesDekho-card-front-600dpi.png`, `png/StonesDekho-card-back-600dpi.png` | 2244 x 1344 px, 600 dpi, for sharing or a digital proof. |
| `preview/guides.html` | Open in Chrome to see the trim line (red) and safe area (blue). |
| `source/build-card.cjs` | **The design source.** Every output is generated from this file. |
| `source/fonts/` | Plus Jakarta Sans (SIL Open Font License, see `OFL.txt`). |
| `source/vendor/toqr.js` | QR encoder (MIT, see `toqr-LICENSE.md`). |

## Print spec

- Trim size: **3.5 x 2 in (88.9 x 50.8 mm)**, standard Indian card.
- Bleed: **3 mm on every side**, so artwork is **94.9 x 56.8 mm**.
- Safe area: all text and logos stay **4 mm inside the trim**.
- Colour: RGB (matches the website). Ask the printer for a proof; CMYK conversion can shift the green slightly.
- Suggested stock: 350 gsm matte or soft-touch laminate.
- Tell the printer: "Trim 89 x 51 mm, 3 mm bleed included."

## How to change something

1. Open `source/build-card.cjs`.
2. Change what you need:
   - **Name / title / phone / email / website / QR link**: the `content` block at the top
     (`PERSON`, `PHONE`, `EMAIL`, `WEB`, `QR_URL`). For a card for another person, copy the
     file or change `PERSON` and `PHONE`.
   - **Colours**: the `C` object (same values as `packages/ui/tailwind-preset.mjs`).
   - **Front layout**: `function front()`. **Back layout**: `function back()`.
     Positions and sizes are in millimetres (`mm`), measured from the bleed edge;
     the safe area starts at `SAFE` (7 mm).
   - **Back feature boxes** (Browse stone, Get quotes, ...): the four `item(...)` lines in `back()`.
3. Rebuild everything:

   ```bash
   node docs/brand/visiting-card/source/build-card.cjs
   ```

   Needs Node 18+ and Google Chrome. If Chrome is somewhere else, set `CHROME_PATH`.
4. Open `preview/guides.html` and check nothing crosses the blue safe line.

Nothing is lost between edits: the design lives as code, and the PDFs are vector,
so they can also be opened and edited in Illustrator or CorelDRAW.

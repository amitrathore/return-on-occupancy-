# Design System

Tokens live in `src/styles/global.css`. To see the system rendered, open `/internal/design-system` on a preview build (`ROO_PREVIEW=true npm run build && npm run preview`). That page is never built in production.

## Colour

| Token | Hex | Use | Contrast |
|---|---|---|---|
| Deep evergreen (`evergreen-900`) | `#102B2B` | Primary, headings, dark panels | 13.38:1 on ivory |
| Warm ivory (`ivory`) | `#F5F2E9` | Reading background | — |
| Charcoal (`charcoal`) | `#1D2423` | Body text | 14.12:1 on ivory |
| Muted sage (`sage`) | `#B5D8C6` | Support, productive capacity, dark-theme links | 9.7:1 on evergreen-900 |
| Muted gold (`gold`) | `#B08A50` | Accent: **decorative only** on light backgrounds (2.84:1 fails for text) | 4.7:1 on evergreen-900 |
| Gold for text (`gold-text`) | `#7D5F2E` | Gold-coloured text on light backgrounds | 5.29:1 on ivory |
| Slate (`slate`) | `#5E6B68` | Muted text | 4.96:1 on ivory |
| Link (`evergreen-700`) | `#2F6B5E` | Links on light backgrounds | 5.54:1 on ivory |

Semantic colours (`text-up`, `text-down`, `text-warn`) are for positive change, negative change and warnings. Always pair them with a symbol (▲ ▼ ⚠) and text. Never rely on colour alone.

### Semantic utilities

Use semantic utilities in components so light and dark themes work automatically:

`bg-bg`, `bg-surface`, `bg-surface-muted`, `text-text`, `text-muted`, `text-heading`, `text-link`, `text-accent-text`, `border-rule` (decorative divider), `border-control` (form controls, 3:1), `bg-inverse` / `text-on-inverse`, `text-up`, `text-down`, `text-warn`.

The theme is set with `data-theme="light|dark"` on `<html>`, from the reader's saved choice or their system preference. The `dark:` variant follows `data-theme`.

## Typography

| Use | Font | Notes |
|---|---|---|
| Editorial headings | Source Serif 4 (variable, optical size) | `font-serif`, weight 650 |
| Book and article text | Source Serif 4 | `.prose-roo`: 18px mobile / 19px desktop, line height 1.7, measure 40rem (~70 characters), never justified |
| Interface and navigation | Inter (variable) | `font-sans` |
| Financial figures | Inter, tabular numerals | add `.num` |
| Formulas and technical labels | IBM Plex Mono | `font-mono`; KaTeX for typeset formulas |

All fonts are self-hosted from npm (`@fontsource`). No third-party font requests.

## Occupancy grid

The grid is the brand's visual signature (`src/lib/brand/grid.ts`, `src/components/brand/OccupancyGrid.astro`). Each cell is a unit of capacity:

- **Vacant**: outlined, empty (unused capacity)
- **Occupied**: evergreen (capacity in use)
- **Productive**: sage (capacity turned into financial value)

Generators:

- `transformationGrid()`: the brand motif (occupied rows becoming productive rows, with scattered vacancy). Use it for the cover, hero and decorative headers.
- `occupancyGrid()`: data-accurate, with exactly the stated share occupied. Use it wherever the picture illustrates a number.
- `MARK_GRID`: the 3×3 logo mark.

Grids are seeded, so output is deterministic. A grid is decorative (`aria-hidden`) unless you pass `label`. Data-accurate grids must always have a label that states the numbers.

## Logo

`<Logo variant="full | short | mark" />`. It is built from `MARK_GRID` plus a Source Serif wordmark, so it scales and follows the theme. No house, key or building imagery (brief §7.5). The favicon (`/favicon.svg`) is generated from the same grid at build time.

Still to do: raster favicon / app icon, social share-card template, print cover artwork.

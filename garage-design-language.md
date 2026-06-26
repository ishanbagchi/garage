# Garage — Design Language

**Status:** Draft v1
**Last updated:** June 20, 2026

---

## 1. Concept

The design is grounded in the actual visual vocabulary of Indian vehicle ownership rather than generic SaaS dashboard conventions: the number plate, the windshield service sticker a mechanic applies after a service, the dashboard gauge cluster, and the color-coded fluids under the hood (amber engine oil, green/pink coolant, pale-yellow brake fluid). These are real artifacts from the domain, not decoration, and they give the app a visual identity specific to what it actually does.

## 2. Color

Six roles, each tied to a real-world reference. Color encodes meaning, not decoration, status colors map to how people already read fluid and warning-light colors under a hood.

| Name | Hex | Role | Reference |
|---|---|---|---|
| Tarmac | `#221F1C` | Primary text, nav/header surfaces | Asphalt, engine bay |
| Workshop ash | `#EDEAE2` | Page background, neutral surface | Workshop wall |
| Indicator amber | `#D98A1F` | Primary actions, brand accent, CTAs | Hazard/indicator light |
| Coolant teal | `#2F7D6B` | Status: valid / up to date | Engine coolant |
| Brake rust | `#B3402F` | Status: overdue / expiring | Brake fluid warning, rust |
| Chrome silver | `#9B968C` | Borders, secondary text, dividers | Brushed metal trim |

**Status color usage:**
- Coolant teal → document valid, insurance active, no action needed
- Indicator amber → renewal due soon (within reminder window)
- Brake rust → overdue, needs immediate attention

Avoid introducing additional accent colors. If a new status is needed, derive it as a tint/shade of an existing role rather than adding a new hue.

## 3. Typography

Three roles, each doing exactly one job. No more than two weights per face.

| Role | Typeface | Weights | Used for |
|---|---|---|---|
| Display | Barlow Condensed | 600, 700 | Vehicle names, section headers, plate badge numerals |
| Body | IBM Plex Sans | 400, 500 | Forms, document fields, descriptions, all reading content |
| Data | IBM Plex Mono (tabular figures) | 400, 500 | Odometer readings, dates, document/policy numbers, registration numbers |

The data face should always use tabular/monospaced figures so columns of numbers (odometer history, expense logs) align like an actual odometer roller. Set `font-variant-numeric: tabular-nums` wherever IBM Plex Mono is used for numeric data.

Google Fonts import:
```css
@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=IBM+Plex+Sans:wght@400;500&family=IBM+Plex+Mono:wght@400;500&display=swap');
```

## 4. Layout concept

- Vehicles are presented as identity cards in a row, "parked in a bay," each one expandable into a detail view
- The detail view reads like a job card: Documents, Maintenance Log, and Spend as stacked sections rather than buried in tabs, since the product's whole value is being a single source of truth at a glance
- Dashboard/reminder views lead with urgency: overdue items (brake rust) sort to the top, then due-soon (amber), then valid (teal) collapsed below

## 5. Signature elements

These are the one bold move in the design. Everything else (tables, forms, settings) stays quiet in ash/tarmac/chrome so the signature keeps its weight.

### 5.1 Vehicle plate badge
Styled after an actual Indian number plate: white background, black border, bold condensed black numerals, a narrow blue "IND" strip on the left edge. Used as the primary identity element for every vehicle, in lists, headers, and detail views.

```
┌─────────────────────────┐
│ IND │  MH 12 AB 4567     │
└─────────────────────────┘
```
- Background: `#FFFFFF`
- Border: `2px solid #221F1C`
- IND strip: `#1A3A8F` background, white text
- Numerals: Barlow Condensed 700, `#111111`

### 5.2 Service-due sticker
Styled after the circular service sticker a mechanic places on the windshield or oil cap after a service, showing the next due date or mileage. Used for renewal reminders across documents and maintenance.

- Shape: circle, dashed border (perforated-sticker effect)
- Border: `2px dashed #D98A1F`
- Background: `#FAEEDA`
- Label: IBM Plex Sans, `#854F0B`, 9px, sentence case ("next service")
- Value: IBM Plex Mono 500, `#412402`

## 6. Component notes

- **Status pills** (e.g. "insurance valid," "PUC overdue"): background = 50-tint of the status color, text = darkest shade of the same family, never plain black/gray on a colored fill
- **Cards**: workshop ash background, no heavy shadows, 0.5–1px chrome silver borders
- **Buttons**: indicator amber for primary actions only; secondary/tertiary actions stay tarmac outline, not filled, to avoid amber fatigue
- Keep border-radius modest (6–10px) across the system, plate badges and stickers are the only elements that break from soft rectangular cards

## 7. What to avoid

- Don't extend the plate/sticker treatment to other UI elements, it dilutes the signature
- Don't introduce a fourth typeface or additional accent colors without a clear functional reason
- Don't use cream/terracotta/serif or near-black/neon-accent combinations, generic AI-design defaults that this system deliberately avoids
- Don't use drop shadows or gradients, keep surfaces flat

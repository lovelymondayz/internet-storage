# DESIGN.md: InternetStorage

Inherits the fleet design system (`/root/hermes/meta/DESIGN.md`). This file records the project's identity and overrides.

## Identity (2026-12-31)

- **Subject:** a personal archive of links. Each record holds a web address, the title, description and picture of the page, a note, tags and a category. The backend stores no files, so the interface does not mention uploads.
- **Signature:** the labelled index tab (`.index-tab`, `src/components/IndexTabs.tsx`). On the home page each category that holds a link is a tab on the drawer of links. On a link's own page the tab shows where it is filed. The ochre tab is the one in front, the manila ones stand behind it.
- **Mark:** two index cards, the front one with its tab on the right and a rod hole (`src/components/Mark.tsx`, `public/favicon.svg`). `favicon.png` and `logo.png` are rendered from the SVG.
- **Type:** Inter variable, self-hosted in `public/fonts` (OFL). Weights 400 and 600. No request to Google Fonts.
- **Voice:** plain and short. "File" and "save" for links, "note" for the text you add. Say that notes are public, because the site has no login.

## Tailwind 4

This project runs Tailwind 4, the fleet standard is 3. There is no `tailwind.config`: the tokens are defined with `@theme` in `frontend/src/index.css`. The default palette, radii and shadows are switched off there, so a colour that is not a token does not compile. The project moved from an ad-hoc dark theme to the light fleet set.

## Token overrides

| Token | Value |
|---|---|
| `primary` | `#7A4E0B` archive ochre |
| `primary-hover` | `#633F09` |
| `primary-active` | `#4E3207` |
| `primary-subtle` | `#F8F0E0` manila |
| `success-strong`, `danger-strong` | `#15803D`, `#B91C1C`: status colours as text. The fleet status colours fail AA as text |

Buttons and inputs use `md`, notices `lg`, sheets `xl`. Input borders use `text-muted`: `border-strong` is too faint to show where a field is.

## Contrast (computed)

| Pair | Ratio |
|---|---|
| white on primary (front tab, main button) | 7.19:1 |
| white on primary-hover | 9.35:1 |
| primary on bg | 6.87:1 |
| primary-active on primary-subtle (back tabs) | 10.39:1 |
| text-muted on surface | 4.76:1 |
| text-muted on bg (row hover) | 4.55:1 |
| text on surface-alt (month heading, disabled button) | 13.35:1 |
| danger-strong on surface | 6.47:1 |
| success-strong on success-subtle | 4.79:1 |

`text-muted` on `surface-alt` is 4.34:1 and fails, so text there uses `text`. `text-subtle` is not used for text.

## Filters

The backend applies one filter at a time (words, then tag, then category). The page therefore keeps one: a tab clears the search and the tag, and the other way round.

## Motion

One entrance: the "Link saved" notice (480ms, 8px). Skeletons pulse while the list loads. Reduced motion turns movement off.

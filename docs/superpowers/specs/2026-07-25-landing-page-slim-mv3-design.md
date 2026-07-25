# Landing page slim-down + Violentmonkey MV3 update

Date: 2026-07-25
Status: approved

## Goal

Violentmonkey has shipped its MV3 release, making the page's compatibility
table wrong (it marks Violentmonkey as "✗ MV2 only" on Chromium). Rather than
patch the table, reduce the page to a true landing page and refresh the layout
while keeping the CRT phosphor-green terminal aesthetic.

## Structure (top to bottom)

1. **Header** — unchanged: brand, Releases / Guide / Issues nav, Install CTA.
2. **Centered hero** — icon, centered `4chan-neXT█` wordmark with blinking
   caret, eyebrow line, one short lede sentence.
3. **Install terminal block** — a window-framed panel below the wordmark
   containing: a fake shell prompt line, the Install / View source buttons,
   the beta link, and the compat one-liner:
   - "Tampermonkey · Violentmonkey · Greasemonkey (Firefox)" — Violentmonkey
     is no longer marked unsupported on Chromium.
   - Sub-note: on Chromium, enable "Allow user scripts" on the manager's
     extension-details page — or use the native Chrome extension build
     (linked to releases), no manager needed.
4. **Screenshot window** — full-width (max ~1000px), same window chrome with
   "running" status.
5. **Quick-links cards** — existing 3-card strip, unchanged.
6. **Footer** — unchanged.

## Removed

- Two-column hero layout.
- "What it does" feature band (4 checkmark items).
- Full compatibility table plus its two note paragraphs.
- CSS for removed sections.

## Styling

Reuse the existing system: colors, scanlines, vignette, JetBrains Mono +
Silkscreen, notched buttons, glow, reveal-on-load animations. New CSS is the
centered hero column and the terminal-block frame. Still zero JavaScript,
two static files (index.html, styles.css).

# One Search theme

The app uses Atlassian's design tokens and no colours of its own, so its visuals do too. Values are the light theme of
`@atlaskit/tokens`. Every diagram, gallery image and video card uses this page.

| Use | Token | Hex |
|---|---|---|
| Ink: titles, body | `color.text` | `#292A2E` |
| Second line, captions | `color.text.subtle` | `#505258` |
| Connector lines, quiet labels | `color.text.subtlest` | `#6B6E76` |
| Page | `elevation.surface` | `#FFFFFF` |
| Panels, card background | `elevation.surface.sunken` | `#F8F8F8` |
| Border | `color.border`, solid on white | `#DDDEE1` |
| **Action blue:** main button, links, a person's step | `color.background.brand.bold` | `#1868DB` |
| Blue tint | `color.background.selected` | `#E9F2FE` |
| **Search purple:** the one shared search | `color.border.discovery` | `#AF59E1` |
| Purple tint | `color.background.discovery` | `#F8EEFE` |
| Published green | `color.border.success` | `#6A9A23` |
| Green tint | `color.background.success` | `#EFFFD6` |
| Partly published | `color.background.accent.teal.subtle` | `#6CC3E0` |
| Question | `color.background.warning.bold` | `#FBC828` |
| Overdue | `color.text.danger` on `color.background.danger` | `#AE2E24` on `#FFECEB` |

**Font:** Atlassian Sans, then `ui-sans-serif, -apple-system, "Segoe UI", sans-serif` where it is not installed. Bold titles,
regular text, sentence case. **Corners:** cards 8 px, buttons and fields 6 px, labels 4 px. **Lines:** 1 px borders, 2 px
connectors.

**Meaning stays fixed:** blue is a person's action, grey is the app working, purple is the shared search, green is published.

**Do:** white or `#F8F8F8` backgrounds, one accent per picture, real screenshots with an 8 px corner and a 1 px border.
**Don't:** gradients, coloured page backgrounds, serif or mono display fonts, shadows on diagrams, purple for anything but the shared
search (the bar on the title cards stands for it).

## Mermaid

```
%%{init: {'look':'classic','theme':'base','themeVariables':{'primaryColor':'#F8F8F8','primaryTextColor':'#292A2E','primaryBorderColor':'#6B6E76','lineColor':'#6B6E76', …}}}%%
```

`fontFamily` is `Atlassian Sans, Segoe UI, Helvetica Neue, Helvetica, Arial`, because Mermaid drops a value with a hyphen in
it. The full line is at the top of each diagram; `scripts/theme-mermaid.py` writes it, so change it there and run the script.
`scripts/preview/diagrams.mjs` draws the PNGs in Atlassian Sans.

## Title and end cards (1920×1080)

White page, 96 px margin. A purple bar 8 px wide and 120 px tall left of the title. Title 112 px bold ink, line below 48 px
`#505258`, link 32 px `#1868DB`. No logo, no motion beyond a 300 ms fade.
`node scripts/preview/cards.mjs title` draws both into `submission/cards/`.

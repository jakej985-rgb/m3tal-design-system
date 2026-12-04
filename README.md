# m3tal-design-system

Shared design system for the M3tal ecosystem.

## Status

Approved architecture, spec v1 (2026-12-04). See
[docs/phase1-architecture-2026-12-04.md](docs/phase1-architecture-2026-12-04.md)
for the three-tier model (Core / Accent / Product identity), migration plan,
and RACI. Component specs: [components/COMPONENTS.md](components/COMPONENTS.md).

## Source of truth

- Flutter package: `m3tal_ui`
- Canonical tokens: `tokens/tokens.json`
- Component specifications: `components/COMPONENTS.md`
- Generated outputs: `dist/dart/`, `dist/css/`, and `dist/ts/`

Generated files are derived artifacts and must not be hand-edited.

## Token pipeline

`tools/generate.mjs` (zero-dependency Node ≥18) reads `tokens/tokens.json` and
emits all platform outputs:

```bash
npm run generate   # regenerate dist/
npm run check      # CI gate: fails if dist/ is stale vs tokens.json
```

| Output | Contents |
|---|---|
| `dist/css/m3tal-tokens.css` | `--c-*` custom properties for dark (default) + `[data-theme='light']`, `[data-product='<id>']` accent overrides, and a Tailwind v4 `@theme inline` block (same pattern as `m3tal-review-site`) |
| `dist/dart/` | `M3talColors`, `M3talSpacing`, `M3talRadii`, `M3talTypography`, `M3talTheme.{dark,light,forProduct}`, `M3talThemeExtension` (accent + display font), `M3talSemanticColors` (fill/text/bg triples via ThemeExtension), `M3talProductAccents` — drop into the `m3tal_ui` Flutter package |
| `dist/ts/m3tal-tokens.ts` | Typed token module + `themeFor(productId)` for web/TS consumers |

Dart output is piped through `dart format` when the SDK is on `PATH`.

### Theming model

- **Dark** is canonical; **light** is required for Subaru + Infernal.
- `forProduct(productId)` / `[data-product]` override **accent + display font
  only** — surfaces, text, spacing, radii, and semantic status always come
  from core. Valid ids: `m3tal`, `monsterlab`, `subaru`, `infernal`,
  `redmusic`, `cardgames`, `idleanimals`.
- CSS product override example: `<html data-product="monsterlab">`.

### CI

`.github/workflows/tokens.yml` fails when generated files are stale and runs
`flutter analyze` over the Dart output.

## Component specs

The ten shared components (Button, TextField/SearchField, Card/Plate,
Navigation, ListItem, StatusBadge/Chip, Dialog/Sheet, Toast, FeedbackState,
DataTable) are specified in `components/COMPONENTS.md`. Flutter
implementations land in `m3tal_ui`; web implementations consume
`m3tal-tokens.css`.

# M3tal Design System — Phase 1 Consolidation Architecture

**Date:** 2026-12-04 · **Author:** Palette · **Status:** Architecture APPROVED — R1/R2/R3 decided 2026-12-04 · **Baseline:** `m3tal-ux-design-audit-2026-12-04.md` (same folder)

## Approved decisions (2026-12-04)

- **R1 — Home:** new repo `jakej985-rgb/m3tal-design-system`; Flutter package `m3tal_ui`; `tokens/tokens.json` as source of truth; generated Dart/CSS/TS outputs; component specs alongside tokens. Hub's dead `m3tal-ui-kit` link gets fixed to point here once created.
- **R2 — Accents:** product accents preserved. M3tal-branded surfaces use electric blue; Monster-Lab violet; Subaru keeps its identity; Infernal crimson/ember/arcane; red-music-locker crimson; card-games violet/cyan; Idle-animals its own.
- **R3 — Monster-Lab brand:** **violet is canonical**; Mint/Linux Mint remains a selectable theme preset. (Confirmed by user.)

No production application migrations are authorized yet — those remain separate implementation tasks.

Scope: architecture and planning only. No production code changes.

---

## 1. m3tal-ui-kit evaluation

**Result: the repository does not exist.**

- `git clone https://github.com/jakej985-rgb/m3tal-ui-kit.git` → *Repository not found* (anonymous).
- `gh repo view jakej985-rgb/m3tal-ui-kit` (authenticated as jakej985-rgb) → *Could not resolve to a Repository*.
- Full repo listing of the account (37 repos) contains **no ui-kit repo** under any name.
- `M3tal-Hub/apps/m3tal-ui-kit.html` links to it — the Hub page advertises a repo that was never created or was deleted/renamed.

**Conclusion:** there is no existing shared component library to preserve. The "don't build a replacement until evaluated" gate resolves to: **nothing to replace — build new, but harvest the best existing implementations.** The Hub page needs its link fixed or the repo created (decision needed — see Risks R1).

### Candidate harvest sources (evaluated in the audit)

| Source | What to take |
|---|---|
| Monster-Lab `design_system/` | Token JSON format, type scale, spacing/radii, a11y spec, adaptive-nav spec, high-contrast approach |
| m3tal-review-site `styles.css` + `src/components/` | CSS-var + `@theme inline` web pattern, dual-theme structure, focus-trap, component inventory |
| Subaru `lib/theme/` + `theme/widgets/` | Cleanest Flutter token discipline, surface/border values, `NeonPlate` card pattern |
| red-music-locker `app/lib/core/theme/` | Best semantic token naming (`*Bg` pairs), full spacing/radius/typography files, dark-first structure |
| Idle-animals `lib/theme/app_theme.dart` | Semantic surface steps (bg/surface/alt/raised/highlight/bottom/sheet) — the most complete surface ladder in Flutter |
| providerArr `style.css` | `data-theme` switching convention, per-theme status colors |
| ops-console `ops.css` | Dense-tool token naming closest to proposed semantic set |

---

## 2. Ecosystem inventory update (post-audit additions)

Three UI-bearing apps were found outside `~/apps` and are now in scope:

| App | Location | Stack | Notes |
|---|---|---|---|
| Android-card-games | `~/Workspaces/Android-card-games` | Flutter | `PartyTheme` — violet/cyan party palette, 56dp buttons, radius 16–20; game UI, dark-only |
| Idle-animals (Extinction Sanctuary) | `~/Workspaces/Idle-animals` | Flutter | Most complete Flutter surface ladder + `AppColors`/`AppSpacing`/`AppRadius`/`AppText`; 12 files still hardcode `Color(0x` |
| red-music-locker | `~/Workspaces/red-music-locker/app` | Flutter | Cleanest semantic tokens (`primaryMuted`, `successBg`…); crimson brand `#E50914`; responsive-layout tests exist |
| red-music-locker-account-linker | `~/Workspaces/…-linker` | Browser extension | popup.html/js — trivial UI, out of scope |

Updated hardcoded-color counts (outside theme files): Monster-Lab **314**, Idle-animals **12 files**, Android-card-games **1 file**, Subaru **0**, Infernal **0**, red-music-locker **3 files**.

**Design-system census: 7 Flutter apps + 5 web surfaces, all dark-first, 8 different accent colors.** The three-tier architecture is confirmed correct — the divergence is in accents and surface values, not in structure.

---

## 3. Architecture

### 3.1 Three tiers (as approved)

```
Tier 1 — M3tal Core        surfaces, text, borders, spacing, radii,
                           elevation, semantic status, type scale,
                           breakpoints, interaction & a11y rules
Tier 2 — M3tal Accent      electric-blue identity for M3tal-branded
                           surfaces (Hub, review, core GUI, docs,
                           ops-console, future M3tal apps)
Tier 3 — Product Identity  per-app accent + display font + bespoke
                           components (Monster-Lab, Subaru, Infernal,
                           card-games, Idle-animals, red-music-locker)
```

Rules:
- Tier 3 may override **accent, display font, and bespoke components only**. It must not fork surface/text/spacing/status values.
- Tier 2 accent is itself a Tier-3 assignment (`accent: m3tal-blue`) for M3tal-branded surfaces — same mechanism, shared value.
- One `tokens.json` is the source of truth; Dart and CSS outputs are generated, never hand-edited.

### 3.2 Deliverable artifacts

```
m3tal-ui/                        (new repo or package — see R1)
  tokens/tokens.json             ← single source (extends Monster-Lab's format)
  tokens/themes/{dark,light}.json
  tokens/products/{subaru,infernal,monsterlab,...}.json   ← accent overrides
  dist/dart/   M3talColors, M3talSpacing, M3talRadii,
               M3talTypography, M3talTheme.dark()/light()/forProduct()
  dist/css/    m3tal-tokens.css  (:root + [data-theme] vars, Tailwind @theme inline)
  dist/web/    optional TS token module for React apps
  components/specs/              ← the 10 component specs (§6)
```

Generation: small script (Dart or Node — Bolt's choice) reads JSON → emits platform files. CI check fails if generated files are stale.

---

## 4. Token specification (v1 proposal — needs Commander sign-off)

### 4.1 Color — dark (canonical)

Reconciled from Subaru, ops-console, red-music-locker, Idle-animals, review-site. Values chosen to minimize migration delta (closest to plurality).

| Token | Value | Nearest existing |
|---|---|---|
| `bg` | `#0B0F14` | Subaru `bg`, ops `--bg-canvas` |
| `surface` | `#111824` | Subaru `surface` |
| `surface-raised` | `#1A2230` | ops `--bg-elevated` |
| `surface-overlay` | `#242B3A` | RML `surfaceHover`, ops `--bg-hover` |
| `surface-subtle` | `#0E141D` | (between bg and surface) |
| `border-subtle` | `#253247` | Subaru `divider` |
| `border-strong` | `#37475E` | ops `--border-strong` |
| `text-primary` | `#EDF2F7` | Subaru `textPrimary` |
| `text-secondary` | `#A8B3C7` | Subaru `textSecondary` |
| `text-muted` | `#7E8FA8` | Subaru `textMuted` — **verify ≥4.5:1 on `surface`** |
| `text-disabled` | `#5A6B80` | new |

**Accent (Tier 2 — M3tal blue):** `accent` `#1E88FF` · `accent-deep` `#0B4DFF` · `accent-soft` = accent @ 14% · `on-accent` `#FFFFFF`.

**Semantic (dark) — fill/text pairs** (the `*Bg` pattern from red-music-locker, formalized):

| Role | Fill / icon | Text on dark |
|---|---|---|
| `success` | `#22C55E` | `#4ADE80` |
| `warning` | `#F5A524` | `#FBBF24` |
| `error` | `#F43F5E` | `#FB7185` |
| `info` | = `accent` | `#60A5FA` |

### 4.2 Color — light (required for Subaru, Infernal; optional elsewhere)

Adopt review-site's proven light ramp, remapped to the same token names:

`bg #FAFAFA` · `surface #FFFFFF` · `surface-raised #FFFFFF` · `surface-overlay #F4F4F5` · `border-subtle #E4E4E7` · `border-strong #C9C9CF` · `text-primary #0E0E10` · `text-secondary #5B5B63` · `text-muted #6B6B73` · accent stays `#1E88FF` (verify AA — may need `#0B4DFF` for text-on-light).

### 4.3 Typography

- **UI/body:** Inter (already used by Infernal, core GUI, ops-console; Monster-Lab's Jakarta is acceptable as product font). JetBrains Mono for code/technical values.
- **Type scale** (from Monster-Lab's tested tokens): display 34/42 w700 · headline 24/32 w600 · title 20/28 w600, 18/24 w500 · body 16/24, 14/20 · label 16/22 w700, 13/18 w600.
- **Display font = Tier-3 only** (Fredoka for Monster-Lab, Cinzel for Infernal *brand moments* — recommendation stands to restrict Cinzel to hero/auth, not titles).
- **Floor:** body ≥14sp, smallest label ≥12sp — Idle-animals' 11px body/label is below the recommended floor; flag in its migration.

### 4.4 Spacing / radii / elevation

- **Spacing (4pt):** `2, 4, 8, 12, 16, 24, 32, 48` — superset of all existing scales (Idle's 20 maps to 24/16 usage review).
- **Radii:** `sm 4 · md 8 · lg 12 · xl 16 · pill 999`. **Documented exception:** review-site/dev-tools may use `0` square corners — declared variant `radius: none`, not a fork.
- **Elevation:** dark theme prefers `border-subtle` hairlines over shadows (consensus); max 3 shadow levels for light/popovers. `surface-tint: transparent` on cards.

### 4.5 Breakpoints & navigation

- `compact <600` → bottom `NavigationBar` (≤5 destinations)
- `medium 600–1024` → `NavigationRail` or adaptive split (Monster-Lab dual-pane spec is the reference)
- `expanded >1024` → sidebar/drawer + multi-pane
- Web: `data-theme` attr; container queries where layout matters.

### 4.6 Interaction & accessibility standards (global rules)

1. Touch targets ≥48×48dp (56dp tablet) — fixes Monster-Lab's 38dp buttons.
2. Status = color + icon + text, never color alone.
3. Focus visible: 2px `accent` ring, 2px offset; full keyboard paths on desktop/web.
4. Transitions ≤200ms; honor `disableAnimations`/reduced-motion.
5. Destructive actions: confirm or undo.
6. Contrast: AA minimum (4.5:1 text), AAA for body where feasible; light theme mandatory for Subaru + Infernal.
7. Loading/empty/error states are part of every component spec, not optional.

---

## 5. Flutter implementation strategy

- Package: `m3tal_ui` (pub package or monorepo `packages/` — decide with Bolt; a git dep is fine pre-1.0).
- API surface: `M3talColors`, `M3talSpacing`, `M3talRadii`, `M3talTypography`, `M3talTheme.{dark,light,forProduct}` + `ProductAccent` enum/ThemeExtension.
- `forProduct` takes only accent (+ optional display font); surfaces/text come from core.
- Migration order (smallest blast radius first): **GPS-speedometer** (color fixes) → **red-music-locker** (already closest) → **Subaru** (+ light theme) → **Idle-animals** (fix 12 hardcoded files + 11px floor) → **Infernal** (nav bug first, theme later) → **Android-card-games** → **Monster-Lab last** (generate its tokens *from* shared JSON; keep wire/syntax colors as named product tokens).
- Web: `m3tal-tokens.css` + `@theme inline` (review-site pattern) → M3tal-core GUI → ops-console → Hub (`hub.css` extraction).

---

## 6. Component specifications (v1 — the shared 10)

Each spec follows the house format: purpose · usage · anatomy · states · a11y · responsive · acceptance criteria. Full detail lives in `components/specs/`; summary:

| # | Component | Key decisions |
|---|---|---|
| 1 | **Button** | variants: primary(accent fill)/secondary(hairline)/ghost/text/danger; heights 40/48/56; loading=inline spinner+disabled; min width 64; radius md |
| 2 | **TextField / SearchField** | filled `surface-raised`, `border-subtle`→`accent` 2px focus, error=icon+text below (not color alone), 48dp height, prefix/suffix slots, `readOnly` tap-target pattern for search overlays (Subaru) |
| 3 | **Card / Plate** | `surface`+`border-subtle` 1px, radius lg, padding 16; `accentEdge` variant (Subaru NeonPlate minus mandatory glow); entire card tappable ≥48dp |
| 4 | **Navigation** | one spec, three skins: BottomBar ≤5 items / Rail (icons+labels, collapses <900px) / Sidebar+drawer; badge & selected rules shared; overflow→"More" sheet on compact |
| 5 | **ListItem / SettingsRow** | 56dp row, leading icon slot, title+subtitle, trailing chevron/value/switch; destructive variant; dividers `border-subtle` |
| 6 | **StatusBadge / Chip** | semantic fill/text pairs from §4.1 + icon + label; pill radius; sizes sm/md |
| 7 | **Dialog / Sheet** | scrim `rgb(0 0 0/.6)`, radius lg, title+body+actions(right-aligned, primary last), focus trap, Esc/backdrop dismiss, destructive confirm variant |
| 8 | **Toast / Snackbar** | `surface-overlay`+`border-strong`, optional action (Undo), 4s auto-dismiss, stack ≤3, announced to screen readers |
| 9 | **FeedbackState** | Empty/Error/Loading/Skeleton composite: icon+headline+body+one recovery action; skeleton preferred over spinner for content regions |
| 10 | **DataTable / DenseRow** | 40–48dp rows, sticky header, sort affordance, row-tap→detail, horizontal-scroll containment on compact; basis for Subaru spec tables & review lists |

Deferred (product-tier): Monster-Lab breadboard/diagram widgets, Infernal appointment cards, card-games board components.

---

## 7. Migration plan — the four named apps

### Monster-Lab (do last — highest complexity, best docs)
1. Export `theme_tokens.json` → map onto shared token names; keep `wires`, `codeSyntax`, `tiers`, mascots as **product tokens**.
2. Replace `AppColors`/`AppTypography` internals with generated values (public API unchanged → minimal call-site churn).
3. Audit the 314 hardcoded literals: classify wire/syntax (→ named product tokens) vs stray (→ core tokens). Target <20 residual, all named.
4. Raise button min-height 38→48; resolve Mint-vs-violet identity decision (R3).
5. **Preserve:** adaptive shell, shortcuts, high-contrast mode, a11y spec — these become the *reference implementation* others copy.

### M3tal-Hub (quick win)
1. Extract the ~30 inline `:root` blocks → `hub.css` generated from `m3tal-tokens.css` + Hub-specific status colors.
2. Swap accent `#58a6ff` (GitHub blue) → `#1E88FF` (M3tal blue) — visible brand unification.
3. Fix or create the `m3tal-ui-kit` repo link (R1).

### Subaru Specs & Parts
1. Adopt `m3tal_ui` tokens; map `ThemeTokens` → core (values already near-identical: `#0B0F14` bg is our proposed bg).
2. Add `AppTheme.lightTheme` (required for garage/sunlight use).
3. Keep `NeonPlate`/`CarbonSurface`/etc. as product components built on core tokens.
4. Fix search-field semantics (audit SP-3); add engine "recently viewed" (SP-6, optional Phase 2).

### Infernal Ink & Steel
1. **Before theming:** fix nav-index bug (Inventory/Comms highlight Stats), add mobile `NavigationBar`, gate `debugPrint`, fix `errorBuilder`, restrict Cinzel to brand moments.
2. Adopt tokens via `forProduct(infernal)` — blood/ember/arcane stay as product accent ramp mapped to accent/semantic slots.
3. Add light theme.
4. Preserve org-label customization (`UiLabels`) — it's a product feature, not branding drift.

---

## 8. Agent responsibility matrix (RACI)

| Work item | Palette | Bolt | Flutter Forge | Scout | Test Warden | Commander | GH Foreman / PR Man |
|---|---|---|---|---|---|---|---|
| Token spec approval | R | C | C | I | C | **A** | I |
| `tokens.json` + generators | R | **A** | C | I | I | I | C |
| `m3tal_ui` Flutter package | R | C | **A** | I | C | I | C |
| `m3tal-tokens.css` + Hub `hub.css` | R | **A** | I | I | I | I | C |
| Component specs (10) | **A** | C | C | I | C | I | I |
| Monster-Lab migration | C | R | **A** | I | C | I | C |
| Subaru migration (+light) | C | C | **A** | I | C | I | C |
| Infernal fixes + migration | C | C | **A** | I | C | I | C |
| review-site/core-GUI/ops tokens | R | **A** | I | I | I | I | C |
| Idle-animals + card-games + RML | C | C | **A** | I | C | I | C |
| GPS-speedometer color fix | C | **A** | I | I | I | I | C |
| A11y/visual validation | C | I | I | I | **A** | I | I |
| PRs/CI/release plumbing | I | C | C | I | I | I | **A** |
| ui-kit repo decision | R | C | I | **A** (repo forensics) | I | **A** | C |

R=Responsible A=Accountable C=Consulted I=Informed

---

## 9. Risks & unresolved decisions

| # | Item | Options | Needs |
|---|---|---|---|
| R1 | **`m3tal-ui-kit` repo doesn't exist** but Hub links to it | (a) Create repo as the system home · (b) Fix Hub link, build inside `m3tal-plugins` or new `m3tal-ui` · (c) Monorepo `packages/` | Commander decision; Scout can check Wayback/deleted-repo forensics |
| R2 | Accent unification will visibly change Infernal (crimson) & red-music-locker (crimson) & Monster-Lab (violet) | Keep product accents (recommended — Tier 3 exists for this) vs force M3tal blue everywhere | Commander; Palette recommends keep |
| R3 | Monster-Lab dual identity (violet brand vs Mint/Linux preset) | Canonical brand decision | Commander + product owner |
| R4 | Cinzel legibility vs brand drama in Infernal | Restrict to hero/auth (recommended) vs keep everywhere | Product owner |
| R5 | Font bundling: Infernal uses `google_fonts` (runtime fetch — offline risk on mobile); Monster-Lab relies on system fallbacks | Bundle fonts in `m3tal_ui` assets vs keep per-app | Bolt + Flutter Forge |
| R6 | Light-theme priority: Subaru (high — outdoor use), Infernal (medium), ops-console/GPS (low) | Sequence in Phase 2 | Commander |
| R7 | Token migration cost in Monster-Lab (314 literals) | Budget ~1 focused sprint; classify-first approach | Flutter Forge estimate |
| R8 | `text-muted #7E8FA8` on `#111824` borderline AA; Infernal `#6C757D` on `#1B1B1E` likely fails | Test Warden runtime pass; adjust muted value if needed | Test Warden |
| R9 | Idle-animals 11px body text below 14sp floor | Fix in its migration or accept as game-UI density variant | Palette recommendation: raise to 12sp min |
| R10 | Naming: `m3tal_ui` vs `m3tal-ui-kit` vs `m3tal-design` | Pick one before repos are created | Commander |

---

## 10. Recommended immediate next actions

1. **Commander:** decide R1 (repo home) + R2/R3 (accent & Monster-Lab identity) — unblocks everything.
2. **Scout:** repo forensics on `m3tal-ui-kit` (deleted? renamed? forked?) — 1 hour.
3. **Bolt:** scaffold `tokens.json` + generator skeleton once R1 lands.
4. **Test Warden:** runtime a11y pass on Infernal + Subaru (R8) — parallel, no dependencies.
5. **Flutter Forge:** stand by for package API review (`forProduct` signature) before any app migration.

*This document is planning output only — no application code, tokens, or repositories were modified.*

# M3tal Shared Components — Specification v1

Ten shared components. Each spec: purpose · usage · anatomy · states · accessibility · responsive · acceptance criteria. Platform notes cover Flutter (`m3tal_ui`) and web (CSS/Tailwind/React).

Global rules apply to every component: tokens only (no raw hex/spacing), ≥48dp touch targets, color+icon+text for status, visible focus, ≤200ms transitions, reduced-motion support, defined loading/empty/error states.

---

## 1. Button

- **Purpose:** trigger an action.
- **Variants:** `primary` (accent fill, on-accent text) · `secondary` (1px border-strong outline) · `ghost` (text-only, hover surface-overlay) · `danger` (error fill) · `link`.
- **Sizes:** sm 32h · md 40h · lg 48h (default) · xl 56h. Min width 64, horizontal padding 16.
- **States:** default / hover(surface-overlay @8%) / pressed(scale .98 or overlay @12%) / focus(ring) / disabled(opacity .45, no interaction) / loading(inline spinner + label, width-stable).
- **A11y:** role=button, accessible name from label, focusable, Enter/Space activate, disabled announced.
- **Responsive:** full-width on compact forms (`double.infinity`), intrinsic on desktop.
- **AC:** all variants render from tokens; loading state prevents double-submit; contrast AA on all variants in both themes.

## 2. TextField / SearchField

- **Purpose:** single-line text input; SearchField = TextField + search icon + clear button + `readOnly` overlay pattern (Subaru global-search style).
- **Anatomy:** container `surface-raised` fill, 1px `border-subtle`, radius md, height 48; label floats above or sits as hint; helper/error text below in `text-secondary`/`error.text` with icon.
- **States:** default / focus(border→accent 2px + ring) / filled / error / disabled / readOnly-tap.
- **A11y:** associated label (never placeholder-only), error announced via `aria-invalid`/`Semantics`, clear button labeled.
- **AC:** focus ring visible; error communicates in text+icon; 48dp height; works with 200% text scale without clipping.

## 3. Card / Plate

- **Purpose:** grouped content container; tappable when interactive.
- **Anatomy:** `surface` bg, 1px `border-subtle`, radius lg, padding 16; optional `accentEdge` (2px leading accent bar — Subaru NeonPlate pattern minus mandatory glow).
- **States:** default / hover(border-strong) / pressed(overlay @8%) / disabled / loading(skeleton variant).
- **A11y:** if tappable, whole card is one target ≥48dp with merged semantics; decorative borders hidden from screen readers.
- **AC:** no elevation shadow on dark theme; border-only separation; content reflows at 200% text.

## 4. Navigation

- **Purpose:** app-level wayfinding — ONE spec, three adaptive skins.
- **Skins:** `BottomBar` (compact, ≤5 destinations, icon+label, badge slot) · `Rail` (medium, icons+labels, collapse to icons <900px) · `Sidebar`/`Drawer` (expanded, labeled items + sections).
- **Rules:** selected = accent icon+label + accent indicator (bar/dot); unselected = `text-secondary`; overflow → "More" sheet/bottom sheet on compact; badge = semantic dot+count; never color-only selection.
- **A11y:** nav landmark, `aria-current`/selected semantics, keyboard arrow-key traversal on rail/sidebar, focus visible.
- **AC:** same destination model renders all three skins; switching preserves scroll/state; badge counts announced.

## 5. ListItem / SettingsRow

- **Purpose:** single row in lists and settings.
- **Anatomy:** height 56 (compact 48), leading icon slot (24dp), title `bodyLarge`/`text-primary`, subtitle `bodyMedium`/`text-secondary`, trailing slot (chevron / value / switch / badge).
- **Variants:** default / destructive(text error + confirm on activate) / disabled / two-line.
- **A11y:** row announces title+subtitle+state; switch rows expose toggle role; destructive rows warn.
- **AC:** min 48dp height; dividers `border-subtle`; trailing actions have 48dp targets.

## 6. StatusBadge / Chip

- **Purpose:** compact status/category label.
- **Anatomy:** pill radius, `semantic.bg` fill OR 1px `semantic.fill` outline, `semantic.text`/`fill` label 12–13sp + leading icon 14dp.
- **Variants:** filled / outlined / dot-only (ambient, non-text contexts).
- **A11y:** text label required in accessible name; dot-only variant must pair with text elsewhere.
- **AC:** all four semantic roles + neutral render in both themes; contrast AA.

## 7. Dialog / Sheet

- **Purpose:** modal task or confirmation.
- **Anatomy:** scrim `rgb(0 0 0/.6)`, container `surface-raised` radius lg, padding 24, title `titleLarge`, body `bodyMedium`/`text-secondary`, actions right-aligned (secondary left of primary; destructive uses `danger` variant, rightmost).
- **Variants:** dialog (centered, desktop) / bottom sheet (compact) / confirmation / destructive-confirm.
- **Rules:** focus trapped, Esc/backdrop dismiss (unless destructive-confirm requiring explicit choice), returns focus to invoker.
- **A11y:** `role=dialog`/`aria-modal`, title associated, focus order logical.
- **AC:** no interaction with background; dismiss paths consistent; destructive actions require explicit confirm.

## 8. Toast / Snackbar

- **Purpose:** transient non-blocking feedback.
- **Anatomy:** `surface-overlay` bg + `border-strong` 1px, radius md, padding 12–16, message + optional action (Undo) + optional icon; stack bottom-center (mobile) / bottom-right (desktop), max 3 visible.
- **Rules:** auto-dismiss 4s (persist if action present → 8s or until dismissed); pause on hover/focus; never for errors requiring action (use inline error instead).
- **A11y:** `role=status`/`aria-live=polite`; action reachable by keyboard; announced once.
- **AC:** doesn't steal focus; queue doesn't overflow viewport; undo works.

## 9. FeedbackState (Empty / Error / Loading)

- **Purpose:** fill content regions that have no data, failed, or are loading.
- **Anatomy:** centered column — icon (48dp, `text-muted` or semantic) → headline `titleLarge` → body `bodyMedium`/`text-secondary` → ONE recovery action (Button secondary/primary).
- **Loading:** skeleton rows/shimmer preferred over spinner for content lists; spinner only for indeterminate actions <1s; never blank screen >300ms without feedback.
- **A11y:** `role=status` for loading, `role=alert` for errors; recovery action focusable.
- **AC:** every list/detail screen has all three states defined; error state offers retry or back — never a dead end.

## 10. DataTable / DenseRow

- **Purpose:** dense tabular data (specs, parts, lists).
- **Anatomy:** row height 40–48, cell padding 12–16, header `labelMedium`/`text-secondary` + sort indicator, row hover `surface-overlay` @8%, selected `accent.soft` bg + accent leading bar.
- **Rules:** horizontal scroll contained within card on compact; sticky header on scroll; sort single-column asc/desc; row tap → detail.
- **A11y:** `role=table`/`grid` semantics, sortable headers as buttons with `aria-sort`, row actions keyboard-reachable.
- **AC:** 100+ rows scroll at 60fps (lazy build); no layout overflow at 200% text; selection state visible without color alone.

---

## Product-tier components (NOT shared — documented boundaries)

Monster-Lab: breadboard canvas, wire/syntax colors, mascot widgets, lesson players.
Infernal: appointment cards, quote builder, org-label theming (`UiLabels`).
Subaru: NeonPlate/CarbonSurface/MarketBadge/TrimHeaderCard (re-implement on core tokens).
Card-games: board, card, deck widgets. Idle-animals: habitat viewport, needs panels.
review-site: keep its square-corner dev-tool variant (`radius: none` documented exception).

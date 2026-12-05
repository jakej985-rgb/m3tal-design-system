#!/usr/bin/env node
/**
 * m3tal-design-system token generator.
 *
 * Reads tokens/tokens.json (single source of truth) and emits:
 *   dist/css/m3tal-tokens.css  — CSS custom properties (dark default,
 *                                [data-theme='light'] override, [data-product] accent override)
 *                                + Tailwind v4 `@theme inline` block (review-site pattern)
 *   dist/dart/*.dart           — M3talColors / M3talSpacing / M3talRadii /
 *                                M3talTypography / M3talTheme for the m3tal_ui package
 *   dist/ts/m3tal-tokens.ts    — typed TS token module + themeFor(productId)
 *
 * Usage:
 *   node tools/generate.mjs          regenerate dist/
 *   node tools/generate.mjs --check  fail (exit 1) if dist/ is stale vs tokens.json
 *
 * Zero dependencies — Node >= 18.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOKENS_PATH = join(ROOT, 'tokens', 'tokens.json');
const CHECK = process.argv.includes('--check');

const tokens = JSON.parse(readFileSync(TOKENS_PATH, 'utf8'));

// ---------------------------------------------------------------------------
// Value resolution helpers
// ---------------------------------------------------------------------------

const HEX_RE = /^#([0-9a-fA-F]{6})$/;

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
}

function hexToDartColor(hex) {
  return `Color(0xFF${hex.slice(1).toUpperCase()})`;
}

/** Parse "<color> @ <pct>% [alpha]" / "<color> @ <pct>%" expressions. */
function parseAlphaExpr(value) {
  const m = /^(.+?)\s*@\s*([\d.]+)%\s*(alpha)?$/.exec(value);
  if (!m) return null;
  return { base: m[1].trim(), pct: parseFloat(m[2]) / 100 };
}

/**
 * Resolve a token value that may be a hex literal or an "X @ N%" alpha
 * expression. `resolveBase` maps a base name (e.g. "accent", "success") to a
 * hex color in the current theme context.
 */
function resolveColor(value, resolveBase) {
  const expr = parseAlphaExpr(value);
  if (!expr) return { css: value, dart: dartColorLiteral(value), alpha: null, raw: value };
  const baseHex = resolveBase(expr.base);
  if (!baseHex) throw new Error(`Cannot resolve alpha base "${expr.base}" in "${value}"`);
  return {
    css: `color-mix(in srgb, ${baseHex} ${Math.round(expr.pct * 1000) / 10}%, transparent)`,
    dart: `Color(0xFF${baseHex.slice(1).toUpperCase()}).withValues(alpha: ${expr.pct})`,
    alpha: expr.pct,
    raw: value,
  };
}

function dartColorLiteral(value) {
  if (HEX_RE.test(value)) return hexToDartColor(value);
  // rgb(r g b / a) functional notation → emit a const 0xAARRGGBB literal.
  const rgb = /^rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*\/\s*([\d.]+)\s*\)$/.exec(value);
  if (rgb) {
    const [, r, g, b, a] = rgb;
    // Convert to a const 0xAARRGGBB literal (Color.fromRGBO is not const).
    const argb =
      Math.round(parseFloat(a) * 255)
        .toString(16)
        .padStart(2, '0')
        .toUpperCase() +
      r.padStart(2, '0').toUpperCase() +
      g.padStart(2, '0').toUpperCase() +
      b.padStart(2, '0').toUpperCase();
    return `Color(0x${argb})`;
  }
  throw new Error(`Unsupported color literal for Dart: ${value}`);
}

// Accent base resolver for alpha expressions inside color.accent / semantic.
const ACCENT_PRIMARY = tokens.productAccents.m3tal.primary;

function accentBase(name) {
  if (name === 'accent') return ACCENT_PRIMARY;
  return null;
}

// ---------------------------------------------------------------------------
// CSS output
// ---------------------------------------------------------------------------

function cssVarName(key) {
  return `--c-${key.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}`;
}

function colorVarsFor(themeColors, themeName) {
  const lines = [];
  for (const [key, value] of Object.entries(themeColors)) {
    const name = cssVarName(key);
    if (typeof value === 'string' && value.startsWith('#')) {
      lines.push(`  ${name}: ${value};`);
    } else if (typeof value === 'object' && value !== null) {
      // nested groups (semantic roles) handled separately
      continue;
    } else {
      lines.push(`  ${name}: ${value};`);
    }
  }
  return lines;
}

function semanticVars(semantic, themeKey) {
  // semantic[themeKey] = { success: {fill,text,bg}, ... }
  const lines = [];
  const roles = semantic[themeKey];
  for (const [role, vals] of Object.entries(roles)) {
    const fillHex = vals.fill;
    const resolveBase = (base) => (base === role ? fillHex : accentBase(base));
    lines.push(`  --c-${role}: ${fillHex};`);
    lines.push(`  --c-${role}-text: ${vals.text};`);
    const bg = resolveColor(vals.bg, resolveBase);
    lines.push(`  --c-${role}-bg: ${bg.css};`);
  }
  return lines;
}

/** Returns { defaults, overrides } — defaults go inside :root, overrides are
 *  standalone [data-product='…'] rules. */
function accentVars() {
  const defaults = [];
  const overrides = [];
  // Default accent = m3tal product accent. `soft` lives on color.accent.m3tal.
  const m = tokens.productAccents.m3tal;
  const m3talAccent = tokens.color.accent.m3tal;
  defaults.push(`  --c-accent: ${m.primary};`);
  defaults.push(`  --c-accent-deep: ${m.deep};`);
  defaults.push(`  --c-on-accent: ${m.onAccent ?? m3talAccent.onAccent};`);
  if (m3talAccent.soft) {
    defaults.push(`  --c-accent-soft: ${resolveColor(m3talAccent.soft, accentBase).css};`);
  }
  for (const [key, value] of Object.entries(m)) {
    if (!['primary', 'deep', 'onAccent'].includes(key)) {
      defaults.push(`  --c-accent-${key}: ${value};`);
    }
  }
  // Product overrides. `soft` is derived as primary @ 14% (same rule as core).
  for (const [pid, p] of Object.entries(tokens.productAccents)) {
    if (pid === 'm3tal') continue;
    const body = [
      `  --c-accent: ${p.primary};`,
      `  --c-accent-deep: ${p.deep};`,
      `  --c-accent-soft: color-mix(in srgb, ${p.primary} 14%, transparent);`,
    ];
    if (p.onAccent) {
      body.push(`  --c-on-accent: ${p.onAccent};`);
    }
    for (const [key, value] of Object.entries(p)) {
      if (!['primary', 'deep', 'onAccent'].includes(key)) {
        body.push(`  --c-accent-${key}: ${value};`);
      }
    }
    overrides.push(`[data-product='${pid}'] {`);
    overrides.push(body.join('\n'));
    overrides.push('}');
    overrides.push('');
  }
  return { defaults, overrides: overrides.join('\n') };
}

function spacingVars() {
  return Object.entries(tokens.spacingNames)
    .map(([name, px]) => `  --space-${name.replace('space', '')}: ${px}px;`)
    .join('\n');
}

function radiiVars() {
  return Object.entries(tokens.radii)
    .filter(([k]) => k !== 'variant_none')
    .map(([k, v]) => `  --radius-${k}: ${v}px;`)
    .join('\n');
}

function interactionVars() {
  const i = tokens.interaction;
  return [
    `  --touch-target-mobile: ${i.minTouchTarget.mobile}px;`,
    `  --touch-target-tablet: ${i.minTouchTarget.tablet}px;`,
    `  --touch-target-spacing: ${i.touchTargetSpacing}px;`,
    `  --transition-max: ${i.transitionMaxMs}ms;`,
    `  --focus-ring-width: 2px;`,
    `  --focus-ring-offset: 2px;`,
    `  --c-scrim: ${tokens.color.scrim};`,
  ].join('\n');
}

function breakpointVars() {
  const b = tokens.breakpoints;
  return [
    `  --bp-compact-max: ${b.compact.max}px;`,
    `  --bp-medium-min: ${b.medium.min}px;`,
    `  --bp-medium-max: ${b.medium.max}px;`,
    `  --bp-expanded-min: ${b.expanded.min}px;`,
  ].join('\n');
}

function fontVars() {
  const f = tokens.typography.fontFamilies;
  // Raw vars use --ff-* so they cannot collide with the Tailwind @theme
  // namespace (--font-sans etc.) that maps onto them.
  return [
    `  --ff-ui: '${f.ui}', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif;`,
    `  --ff-body-alt: '${f.bodyAlt}', var(--ff-ui);`,
    `  --ff-mono: '${f.mono}', ui-monospace, 'SF Mono', Menlo, monospace;`,
    `  --ff-display: var(--ff-ui); /* Tier-3 product override */`,
  ].join('\n');
}

function typeScaleThemeVars() {
  // Tailwind v4 text tokens: --text-<name> + --text-<name>--line-height.
  return Object.entries(tokens.typography.scale)
    .map(([name, s]) => {
      const n = name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
      return `  --text-${n}: ${s.size}px;\n  --text-${n}--line-height: ${s.lineHeight}px;`;
    })
    .join('\n');
}

function textWeightVars() {
  // Font weights are not Tailwind theme keys per-name; expose as vars for
  // arbitrary use and document the scale in the header comment.
  return Object.entries(tokens.typography.scale)
    .map(([name, s]) => `  --text-${name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-weight: ${s.weight};`)
    .join('\n');
}

function buildCss() {
  const dark = tokens.color.dark;
  const light = tokens.color.light;

  const darkCore = colorVarsFor(dark, 'dark');
  const lightCore = colorVarsFor(light, 'light');

  const darkSemantic = semanticVars(tokens.color.semantic, 'dark');
  const lightSemantic = semanticVars(tokens.color.semantic, 'light');
  const accents = accentVars();

  return `/*
 * m3tal-tokens.css — GENERATED FILE. Do not edit.
 * Source: tokens/tokens.json · Regenerate: node tools/generate.mjs
 *
 * Theme switching: dark is the default (:root / [data-theme='dark']),
 * [data-theme='light'] flips the core palette, and [data-product='<id>']
 * overrides the accent ramp (Tier-3 product identity).
 * Tailwind v4 consumers get utilities via the \`@theme inline\` block below
 * (same pattern as m3tal-review-site/src/styles.css).
 */

:root,
[data-theme='dark'] {
${darkCore.join('\n')}
${accents.defaults.join('\n')}
${darkSemantic.join('\n')}
${spacingVars()}
${radiiVars()}
${fontVars()}
${interactionVars()}
${breakpointVars()}
  color-scheme: dark;
}

[data-theme='light'] {
${lightCore.join('\n')}
${lightSemantic.join('\n')}
  color-scheme: light;
}

/* Product accent overrides (Tier 3): set data-product on <html> or a subtree. */
${accents.overrides}

@theme inline {
  /* Colors — follow the active theme automatically */
  --color-bg: var(--c-bg);
  --color-surface: var(--c-surface);
  --color-surface-raised: var(--c-surface-raised);
  --color-surface-overlay: var(--c-surface-overlay);
  --color-surface-subtle: var(--c-surface-subtle);
  --color-border-subtle: var(--c-border-subtle);
  --color-border-strong: var(--c-border-strong);
  --color-text-primary: var(--c-text-primary);
  --color-text-secondary: var(--c-text-secondary);
  --color-text-muted: var(--c-text-muted);
  --color-text-disabled: var(--c-text-disabled);
  --color-accent: var(--c-accent);
  --color-accent-deep: var(--c-accent-deep);
  --color-accent-soft: var(--c-accent-soft);
  --color-on-accent: var(--c-on-accent);
  --color-success: var(--c-success);
  --color-success-text: var(--c-success-text);
  --color-success-bg: var(--c-success-bg);
  --color-warning: var(--c-warning);
  --color-warning-text: var(--c-warning-text);
  --color-warning-bg: var(--c-warning-bg);
  --color-error: var(--c-error);
  --color-error-text: var(--c-error-text);
  --color-error-bg: var(--c-error-bg);
  --color-info: var(--c-info);
  --color-info-text: var(--c-info-text);
  --color-info-bg: var(--c-info-bg);
  --color-scrim: var(--c-scrim);

  /* Fonts (raw --ff-* vars allow product-level display-font override) */
  --font-sans: var(--ff-ui);
  --font-mono: var(--ff-mono);
  --font-display: var(--ff-display);

  /* Radii (static — not theme- or product-dependent) */
${Object.entries(tokens.radii)
    .filter(([k]) => k !== 'variant_none')
    .map(([k, v]) => `  --radius-${k}: ${v}px;`)
    .join('\n')}

  /* Type scale (size + line-height pairs) */
${typeScaleThemeVars().split('\n').map((l) => '  ' + l.trimStart()).join('\n')}
}

/* Raw scale vars available for arbitrary values: var(--space-16),
   var(--text-body-medium-weight), var(--bp-expanded-min), etc. */
:root {
${textWeightVars()}
}
`;
}

// ---------------------------------------------------------------------------
// Dart output
// ---------------------------------------------------------------------------

function dartFieldName(key) {
  // surface-raised → surfaceRaised, text-primary → textPrimary
  return key.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

function buildDartColors() {
  const lines = [];
  lines.push(`import 'package:flutter/material.dart';`);
  lines.push(``);
  lines.push(`/// GENERATED FILE — do not edit. Source: tokens/tokens.json`);
  lines.push(`/// Regenerate: node tools/generate.mjs`);
  lines.push(``);
  lines.push(`/// Core (Tier-1) color tokens. Surfaces, text, borders, semantic`);
  lines.push(`/// status. Product code must not fork these — override accent via`);
  lines.push(`/// [M3talTheme.forProduct] only.`);
  lines.push(`class M3talColors {`);
  lines.push(`  const M3talColors._();`);
  lines.push(``);

  for (const theme of ['dark', 'light']) {
    const t = tokens.color[theme];
    lines.push(`  // ---- ${theme} ----`);
    for (const [key, value] of Object.entries(t)) {
      if (typeof value !== 'string') continue;
      const fname = dartFieldName(key);
      const prefix = theme === 'dark' ? 'dark' : 'light';
      const lit = value.startsWith('#')
        ? hexToDartColor(value)
        : dartColorLiteral(value);
      lines.push(`  static const Color ${prefix}${fname[0].toUpperCase()}${fname.slice(1)} = ${lit};`);
    }
    lines.push(``);
    // semantic
    const sem = tokens.color.semantic[theme];
    for (const [role, vals] of Object.entries(sem)) {
      const rname = role; // success/warning/error/info
      lines.push(`  // semantic.${theme}.${role}`);
      lines.push(`  static const Color ${theme}${rname[0].toUpperCase()}${rname.slice(1)}Fill = ${hexToDartColor(vals.fill)};`);
      lines.push(`  static const Color ${theme}${rname[0].toUpperCase()}${rname.slice(1)}Text = ${hexToDartColor(vals.text)};`);
      const resolveBase = (b) => (b === role ? vals.fill : accentBase(b));
      const bg = resolveColor(vals.bg, resolveBase);
      lines.push(`  static final Color ${theme}${rname[0].toUpperCase()}${rname.slice(1)}Bg = ${bg.dart};`);
      lines.push(``);
    }
  }

  // Accent ramp (Tier 2/3) — theme-independent per tokens.json.
  const acc = tokens.color.accent.m3tal;
  lines.push(`  // ---- accent (shared by dark + light) ----`);
  lines.push(`  static const Color accent = ${hexToDartColor(acc.primary)};`);
  lines.push(`  static const Color accentDeep = ${hexToDartColor(acc.deep)};`);
  const m3talOnAccent = tokens.productAccents.m3tal.onAccent ?? acc.onAccent;
  lines.push(`  static const Color onAccent = ${hexToDartColor(m3talOnAccent)};`);
  const softExpr = parseAlphaExpr(acc.soft);
  if (softExpr && softExpr.base === 'accent') {
    lines.push(`  static final Color accentSoft = Color(0xFF${acc.primary.slice(1).toUpperCase()}).withValues(alpha: ${softExpr.pct});`);
  }
  lines.push(``);
  lines.push(`  static const Color scrim = ${dartColorLiteral(tokens.color.scrim)};`);
  lines.push(``);
  lines.push(`  /// focusRing spec: "${tokens.color.focusRing}"`);
  lines.push(`  static const double focusRingWidth = 2;`);
  lines.push(`  static const double focusRingOffset = 2;`);
  lines.push(`}`);
  lines.push(``);

  // Product accents.
  lines.push(`/// Tier-3 product accent ramps. Keyed by product id.`);
  lines.push(`class M3talProductAccent {`);
  lines.push(`  const M3talProductAccent({`);
  // primary/deep exist on every product; the rest are optional extras.
  const REQUIRED = new Set(['primary', 'deep']);
  const allKeys = new Set();
  for (const p of Object.values(tokens.productAccents)) Object.keys(p).forEach((k) => allKeys.add(k));
  for (const k of [...allKeys].sort()) {
    if (REQUIRED.has(k)) {
      lines.push(`    required this.${k},`);
    } else {
      lines.push(`    this.${k},`);
    }
  }
  lines.push(`  });`);
  for (const k of [...allKeys].sort()) {
    lines.push(`  final Color${REQUIRED.has(k) ? '' : '?'} ${k};`);
  }
  lines.push(`}`);
  lines.push(``);
  lines.push(`abstract final class M3talProductAccents {`);
  for (const [pid, p] of Object.entries(tokens.productAccents)) {
    const field = pid.charAt(0).toUpperCase() + pid.slice(1).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    const args = Object.entries(p)
      .map(([k, v]) => `${k}: ${hexToDartColor(v)}`)
      .join(', ');
    lines.push(`  static const ${field} = M3talProductAccent(${args});`);
  }
  lines.push(``);
  lines.push(`  static const Map<String, M3talProductAccent> all = {`);
  for (const [pid, p] of Object.entries(tokens.productAccents)) {
    const field = pid.charAt(0).toUpperCase() + pid.slice(1).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    lines.push(`    '${pid}': ${field},`);
  }
  lines.push(`  };`);
  lines.push(`}`);
  lines.push(``);
  return lines.join('\n');
}

function buildDartSpacing() {
  const lines = [];
  lines.push(`/// GENERATED FILE — do not edit. Source: tokens/tokens.json`);
  lines.push(`abstract final class M3talSpacing {`);
  for (const [name, px] of Object.entries(tokens.spacingNames)) {
    const fname = name; // space2, space4, ...
    lines.push(`  static const double ${fname} = ${px}.0;`);
  }
  lines.push(`}`);
  return lines.join('\n');
}

function buildDartRadii() {
  const lines = [];
  lines.push(`/// GENERATED FILE — do not edit. Source: tokens/tokens.json`);
  lines.push(`abstract final class M3talRadii {`);
  for (const [k, v] of Object.entries(tokens.radii)) {
    if (k === 'variant_none') {
      lines.push(`  /// Documented exception: ${v}`);
      continue;
    }
    lines.push(`  static const double ${k === 'pill' ? 'pill' : k} = ${v}.0;`);
  }
  lines.push(`}`);
  return lines.join('\n');
}

function buildDartTypography() {
  const f = tokens.typography.fontFamilies;
  const lines = [];
  lines.push(`import 'package:flutter/material.dart';`);
  lines.push(``);
  lines.push(`/// GENERATED FILE — do not edit. Source: tokens/tokens.json`);
  lines.push(`///`);
  lines.push(`/// Rules: ${tokens.typography.rules.join(' · ')}`);
  lines.push(`abstract final class M3talTypography {`);
  lines.push(`  static const String ui = '${f.ui}';`);
  lines.push(`  static const String bodyAlt = '${f.bodyAlt}';`);
  lines.push(`  static const String mono = '${f.mono}';`);
  lines.push(``);
  for (const [name, s] of Object.entries(tokens.typography.scale)) {
    lines.push(`  static const TextStyle ${name} = TextStyle(`);
    lines.push(`    fontFamily: ui,`);
    lines.push(`    fontSize: ${s.size}.0,`);
    lines.push(`    height: ${s.lineHeight / s.size},`);
    lines.push(`    fontWeight: FontWeight.w${s.weight},`);
    lines.push(`  );`);
    lines.push(``);
  }
  lines.push(`}`);
  return lines.join('\n');
}

function buildDartTheme() {
  const lines = [];
  lines.push(`import 'package:flutter/material.dart';`);
  lines.push(``);
  lines.push(`import 'm3tal_colors.dart';`);
  lines.push(`import 'm3tal_typography.dart';`);
  lines.push(``);
  lines.push(`/// GENERATED FILE — do not edit. Source: tokens/tokens.json`);
  lines.push(`///`);
  lines.push(`/// Tier-3 product theming. [forProduct] overrides ONLY the accent`);
  lines.push(`/// ramp (+ optional display font). Surfaces, text, spacing, radii`);
  lines.push(`/// and semantic status always come from core.`);
  lines.push(`class M3talThemeExtension extends ThemeExtension<M3talThemeExtension> {`);
  lines.push(`  const M3talThemeExtension({`);
  lines.push(`    required this.accent,`);
  lines.push(`    required this.accentDeep,`);
  lines.push(`    required this.onAccent,`);
  lines.push(`    this.accentSecondary,`);
  lines.push(`    this.accentTertiary,`);
  lines.push(`    this.displayFontFamily,`);
  lines.push(`  });`);
  lines.push(``);
  lines.push(`  final Color accent;`);
  lines.push(`  final Color accentDeep;`);
  lines.push(`  final Color onAccent;`);
  lines.push(`  final Color? accentSecondary;`);
  lines.push(`  final Color? accentTertiary;`);
  lines.push(`  final String? displayFontFamily;`);
  lines.push(``);
  lines.push(`  static const M3talThemeExtension m3tal = M3talThemeExtension(`);
  lines.push(`    accent: M3talColors.accent,`);
  lines.push(`    accentDeep: M3talColors.accentDeep,`);
  lines.push(`    onAccent: M3talColors.onAccent,`);
  lines.push(`  );`);
  lines.push(``);
  lines.push(`  @override`);
  lines.push(`  M3talThemeExtension copyWith({`);
  lines.push(`    Color? accent,`);
  lines.push(`    Color? accentDeep,`);
  lines.push(`    Color? onAccent,`);
  lines.push(`    Color? accentSecondary,`);
  lines.push(`    Color? accentTertiary,`);
  lines.push(`    String? displayFontFamily,`);
  lines.push(`  }) {`);
  lines.push(`    return M3talThemeExtension(`);
  lines.push(`      accent: accent ?? this.accent,`);
  lines.push(`      accentDeep: accentDeep ?? this.accentDeep,`);
  lines.push(`      onAccent: onAccent ?? this.onAccent,`);
  lines.push(`      accentSecondary: accentSecondary ?? this.accentSecondary,`);
  lines.push(`      accentTertiary: accentTertiary ?? this.accentTertiary,`);
  lines.push(`      displayFontFamily: displayFontFamily ?? this.displayFontFamily,`);
  lines.push(`    );`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  @override`);
  lines.push(`  M3talThemeExtension lerp(`);
  lines.push(`    covariant M3talThemeExtension? other,`);
  lines.push(`    double t,`);
  lines.push(`  ) {`);
  lines.push(`    if (other == null) return this;`);
  lines.push(`    return M3talThemeExtension(`);
  lines.push(`      accent: Color.lerp(accent, other.accent, t)!,`);
  lines.push(`      accentDeep: Color.lerp(accentDeep, other.accentDeep, t)!,`);
  lines.push(`      onAccent: Color.lerp(onAccent, other.onAccent, t)!,`);
  lines.push(`      accentSecondary: Color.lerp(accentSecondary, other.accentSecondary, t),`);
  lines.push(`      accentTertiary: Color.lerp(accentTertiary, other.accentTertiary, t),`);
  lines.push(`      displayFontFamily: t < 0.5 ? displayFontFamily : other.displayFontFamily,`);
  lines.push(`    );`);
  lines.push(`  }`);
  lines.push(`}`);
  lines.push(``);
  lines.push(`/// Semantic status colors (Tier-1 core). Exposed as a ThemeExtension`);
  lines.push(`/// so widgets read fill/text/bg triples via`);
  lines.push(`/// Theme.of(context).extension<M3talSemanticColors>() — the`);
  lines.push(`/// red-music-locker *Bg pattern, formalized.`);
  lines.push(`class M3talSemanticColors extends ThemeExtension<M3talSemanticColors> {`);
  lines.push(`  const M3talSemanticColors({`);
  for (const role of ['success', 'warning', 'error', 'info']) {
    lines.push(`    required this.${role}Fill,`);
    lines.push(`    required this.${role}Text,`);
    lines.push(`    required this.${role}Bg,`);
  }
  lines.push(`  });`);
  lines.push(``);
  for (const role of ['success', 'warning', 'error', 'info']) {
    lines.push(`  final Color ${role}Fill;`);
    lines.push(`  final Color ${role}Text;`);
    lines.push(`  final Color ${role}Bg;`);
  }
  lines.push(``);
  for (const theme of ['dark', 'light']) {
    const prefix = theme === 'dark' ? 'dark' : 'light';
    const args = ['success', 'warning', 'error', 'info']
      .map(
        (r) =>
          `${r}Fill: M3talColors.${prefix}${r[0].toUpperCase()}${r.slice(1)}Fill, ` +
          `${r}Text: M3talColors.${prefix}${r[0].toUpperCase()}${r.slice(1)}Text, ` +
          `${r}Bg: M3talColors.${prefix}${r[0].toUpperCase()}${r.slice(1)}Bg`,
      )
      .join(',\n      ');
    lines.push(`  /// ${theme} semantic colors.`);
    lines.push(`  static final M3talSemanticColors ${theme} = M3talSemanticColors(`);
    lines.push(`    ${args},`);
    lines.push(`  );`);
    lines.push(``);
  }
  lines.push(`  @override`);
  lines.push(`  M3talSemanticColors copyWith({`);
  for (const role of ['success', 'warning', 'error', 'info']) {
    lines.push(`    Color? ${role}Fill,`);
    lines.push(`    Color? ${role}Text,`);
    lines.push(`    Color? ${role}Bg,`);
  }
  lines.push(`  }) {`);
  lines.push(`    return M3talSemanticColors(`);
  for (const role of ['success', 'warning', 'error', 'info']) {
    lines.push(`      ${role}Fill: ${role}Fill ?? this.${role}Fill,`);
    lines.push(`      ${role}Text: ${role}Text ?? this.${role}Text,`);
    lines.push(`      ${role}Bg: ${role}Bg ?? this.${role}Bg,`);
  }
  lines.push(`    );`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  @override`);
  lines.push(`  M3talSemanticColors lerp(covariant M3talSemanticColors? other, double t) {`);
  lines.push(`    if (other == null) return this;`);
  lines.push(`    return M3talSemanticColors(`);
  for (const role of ['success', 'warning', 'error', 'info']) {
    lines.push(`      ${role}Fill: Color.lerp(${role}Fill, other.${role}Fill, t)!,`);
    lines.push(`      ${role}Text: Color.lerp(${role}Text, other.${role}Text, t)!,`);
    lines.push(`      ${role}Bg: Color.lerp(${role}Bg, other.${role}Bg, t)!,`);
  }
  lines.push(`    );`);
  lines.push(`  }`);
  lines.push(`}`);
  lines.push(``);
  lines.push(`abstract final class M3talTheme {`);
  lines.push(`  /// Dark theme — canonical M3tal theme with the M3tal blue accent.`);
  lines.push(`  static ThemeData dark() => _build(Brightness.dark, M3talThemeExtension.m3tal);`);
  lines.push(``);
  lines.push(`  /// Light theme — same core tokens, light color values.`);
  lines.push(`  static ThemeData light() => _build(Brightness.light, M3talThemeExtension.m3tal);`);
  lines.push(``);
  lines.push(`  /// Product-branded theme. [productId] must be a key of`);
  lines.push(`  /// [M3talProductAccents.all] (m3tal, monsterlab, subaru, infernal,`);
  lines.push(`  /// redmusic, cardgames, idleanimals).`);
  lines.push(`  ///`);
  lines.push(`  /// Overrides ONLY accent + [displayFontFamily]; every surface, text,`);
  lines.push(`  /// spacing, radius and semantic color still comes from core.`);
  lines.push(`  static ThemeData forProduct(`);
  lines.push(`    String productId, {`);
  lines.push(`    Brightness brightness = Brightness.dark,`);
  lines.push(`    String? displayFontFamily,`);
  lines.push(`  }) {`);
  lines.push(`    final accent = M3talProductAccents.all[productId];`);
  lines.push(`    if (accent == null) {`);
  lines.push(`      throw ArgumentError.value(`);
  lines.push(`        productId,`);
  lines.push(`        'productId',`);
  lines.push(`        'Unknown M3tal product id. Known: \${M3talProductAccents.all.keys.join(', ')}',`);
  lines.push(`      );`);
  lines.push(`    }`);
  lines.push(`    return _build(`);
  lines.push(`      brightness,`);
  lines.push(`      M3talThemeExtension(`);
  lines.push(`        accent: accent.primary,`);
  lines.push(`        accentDeep: accent.deep,`);
  lines.push(`        onAccent: accent.onAccent ?? M3talColors.onAccent,`);
  lines.push(`        accentSecondary: accent.secondary,`);
  lines.push(`        accentTertiary: accent.tertiary,`);
  lines.push(`        displayFontFamily: displayFontFamily,`);
  lines.push(`      ),`);
  lines.push(`    );`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  static ThemeData _build(Brightness brightness, M3talThemeExtension accent) {`);
  lines.push(`    final dark = brightness == Brightness.dark;`);
  lines.push(`    final bg = dark ? M3talColors.darkBg : M3talColors.lightBg;`);
  lines.push(`    final surface = dark ? M3talColors.darkSurface : M3talColors.lightSurface;`);
  lines.push(`    final textPrimary =`);
  lines.push(`        dark ? M3talColors.darkTextPrimary : M3talColors.lightTextPrimary;`);
  lines.push(``);
  lines.push(`    final scheme = (dark ? ColorScheme.dark : ColorScheme.light)(`);
  lines.push(`      primary: accent.accent,`);
  lines.push(`      onPrimary: accent.onAccent,`);
  lines.push(`      secondary: accent.accentDeep,`);
  lines.push(`      surface: surface,`);
  lines.push(`      onSurface: textPrimary,`);
  lines.push(`      error: dark ? M3talColors.darkErrorFill : M3talColors.lightErrorFill,`);
  lines.push(`    );`);
  lines.push(``);
  lines.push(`    return ThemeData(`);
  lines.push(`      useMaterial3: true,`);
  lines.push(`      brightness: brightness,`);
  lines.push(`      colorScheme: scheme,`);
  lines.push(`      scaffoldBackgroundColor: bg,`);
  lines.push(`      cardColor: surface,`);
  lines.push(`      canvasColor: bg,`);
  lines.push(`      dividerColor: dark`);
  lines.push(`          ? M3talColors.darkBorderSubtle`);
  lines.push(`          : M3talColors.lightBorderSubtle,`);
  lines.push(`      textTheme: TextTheme(`);
  lines.push(`        displayLarge: M3talTypography.displayLarge,`);
  lines.push(`        displayMedium: M3talTypography.displayMedium,`);
  lines.push(`        headlineLarge: M3talTypography.headlineLarge,`);
  lines.push(`        headlineMedium: M3talTypography.headlineMedium,`);
  lines.push(`        titleLarge: M3talTypography.titleLarge,`);
  lines.push(`        titleMedium: M3talTypography.bodyLarge,`);
  lines.push(`        titleSmall: M3talTypography.bodyMedium,`);
  lines.push(`        bodyLarge: M3talTypography.bodyLarge,`);
  lines.push(`        bodyMedium: M3talTypography.bodyMedium,`);
  lines.push(`        bodySmall: M3talTypography.labelMedium,`);
  lines.push(`        labelLarge: M3talTypography.labelLarge,`);
  lines.push(`        labelMedium: M3talTypography.labelMedium,`);
  lines.push(`        labelSmall: M3talTypography.labelSmall,`);
  lines.push(`      ).apply(bodyColor: textPrimary, displayColor: textPrimary),`);
  lines.push(`      extensions: <ThemeExtension<dynamic>>[`
  );
  lines.push(`        accent,`);
  lines.push(`        dark ? M3talSemanticColors.dark : M3talSemanticColors.light,`);
  lines.push(`      ],`);
  lines.push(`    );`);
  lines.push(`  }`);
  lines.push(`}`);
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// TS output
// ---------------------------------------------------------------------------

function buildTs() {
  const productAccentsTs = JSON.stringify(tokens.productAccents, null, 2)
    .replace(/"([^"]+)":/g, '$1:');

  return `/**
 * m3tal-tokens.ts — GENERATED FILE. Do not edit.
 * Source: tokens/tokens.json · Regenerate: node tools/generate.mjs
 */

export const m3talTokens = ${JSON.stringify(
    {
      meta: tokens.meta,
      color: {
        dark: tokens.color.dark,
        light: tokens.color.light,
        accent: tokens.color.accent,
        semantic: tokens.color.semantic,
        scrim: tokens.color.scrim,
        focusRing: tokens.color.focusRing,
      },
      productAccents: tokens.productAccents,
      typography: tokens.typography,
      spacing: tokens.spacing,
      spacingNames: tokens.spacingNames,
      radii: tokens.radii,
      elevation: tokens.elevation,
      breakpoints: tokens.breakpoints,
      interaction: tokens.interaction,
    },
    null,
    2,
  )} as const;

export type M3talColorScheme = 'dark' | 'light';

export type M3talProductId = keyof typeof m3talTokens.productAccents;

export const M3TAL_PRODUCT_IDS = Object.keys(
  m3talTokens.productAccents,
) as M3talProductId[];

export interface M3talProductTheme {
  /** Tier-3 accent overrides. Everything else comes from core tokens. */
  accent: {
    primary: string;
    deep: string;
    secondary?: string;
    tertiary?: string;
    /** Foreground color for text/icons on the accent (black/white per WCAG). */
    onAccent?: string;
  };
  /** Optional Tier-3 display font (product-defined). */
  displayFontFamily?: string;
}

/**
 * Returns the Tier-3 accent override for a product id, or throws on an
 * unknown id. Mirrors M3talTheme.forProduct() in the Dart output.
 */
export function themeFor(productId: M3talProductId): M3talProductTheme {
  const accent = m3talTokens.productAccents[productId];
  if (!accent) {
    throw new Error(
      \`Unknown M3tal product id "\${productId}". Known: \${M3TAL_PRODUCT_IDS.join(', ')}\`,
    );
  }
  return { accent: { ...accent } };
}

/** All product ids — convenience re-export. */
export const productAccents = m3talTokens.productAccents;
`;
}

// ---------------------------------------------------------------------------
// Dart formatting — generated .dart files are piped through `dart format`
// when the SDK is available so committed output is always dartfmt-clean.
// ---------------------------------------------------------------------------

let dartAvailable;
function hasDart() {
  if (dartAvailable === undefined) {
    dartAvailable = spawnSync('dart', ['--version'], { stdio: 'ignore' }).status === 0;
  }
  return dartAvailable;
}

const dartFormatTmp = hasDart() ? mkdtempSync(join(tmpdir(), 'm3tal-ds-')) : null;

function formatDart(rel, content) {
  if (!rel.endsWith('.dart') || !hasDart()) return content;
  const tmpFile = join(dartFormatTmp, rel.replaceAll('/', '_'));
  writeFileSync(tmpFile, content);
  const res = spawnSync('dart', ['format', tmpFile], { encoding: 'utf8' });
  if (res.status !== 0) {
    console.error(`warning: dart format failed for ${rel}: ${res.stderr}`);
    return content;
  }
  return readFileSync(tmpFile, 'utf8');
}

// ---------------------------------------------------------------------------
// Emit
// ---------------------------------------------------------------------------

const RAW_OUTPUTS = {
  'dist/css/m3tal-tokens.css': buildCss(),
  'dist/dart/m3tal_colors.dart': buildDartColors(),
  'dist/dart/m3tal_spacing.dart': buildDartSpacing(),
  'dist/dart/m3tal_radii.dart': buildDartRadii(),
  'dist/dart/m3tal_typography.dart': buildDartTypography(),
  'dist/dart/m3tal_theme.dart': buildDartTheme(),
  'dist/ts/m3tal-tokens.ts': buildTs(),
};

const OUTPUTS = Object.fromEntries(
  Object.entries(RAW_OUTPUTS).map(([rel, content]) => [rel, formatDart(rel, content)]),
);

let stale = [];
let written = 0;

for (const [rel, content] of Object.entries(OUTPUTS)) {
  const abs = join(ROOT, rel);
  if (CHECK) {
    const current = existsSync(abs) ? readFileSync(abs, 'utf8') : null;
    if (current !== content) stale.push(rel);
  } else {
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, content);
    written++;
  }
}

if (CHECK) {
  if (stale.length) {
    console.error(`Generated files are stale vs tokens/tokens.json:`);
    for (const f of stale) console.error(`  ${f}`);
    console.error(`Run: node tools/generate.mjs`);
    process.exit(1);
  }
  console.log('OK — dist/ is up to date with tokens/tokens.json');
} else {
  console.log(`Generated ${written} files from tokens/tokens.json:`);
  for (const f of Object.keys(OUTPUTS)) console.log(`  ${f}`);
}

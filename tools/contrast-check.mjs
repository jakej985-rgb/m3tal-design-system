#!/usr/bin/env node
/**
 * m3tal-design-system contrast audit (WCAG 2.1 AA).
 *
 * Computes contrast ratios for:
 *   A. text-primary/secondary/muted/disabled on bg/surface/surface-raised/surface-overlay (dark + light)
 *   B. semantic <role>.text on <role>.bg  (bg = "<fill> @ <pct>%" composited over the theme bg)
 *   C. product onAccent vs each productAccents primary (validates stored onAccent or picks black/white)
 *
 * Usage:
 *   node tools/contrast-check.mjs            warn mode: prints table, exits 0 (default, CI-safe)
 *   node tools/contrast-check.mjs --strict   exits 1 if any normal-text pair < 4.5:1 (exempt: disabled)
 *   node tools/contrast-check.mjs --json     machine-readable JSON
 *
 * Zero dependencies — Node >= 18.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOKENS_PATH = join(ROOT, 'tokens', 'tokens.json');
const STRICT = process.argv.includes('--strict');
const JSON_MODE = process.argv.includes('--json');

const tokens = JSON.parse(readFileSync(TOKENS_PATH, 'utf8'));

// ---------------------------------------------------------------------------
// WCAG color math
// ---------------------------------------------------------------------------

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

function linearize(c8) {
  const c = c8 / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(linearize);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fgHex, bgHex) {
  const L1 = luminance(fgHex);
  const L2 = luminance(bgHex);
  return (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
}

/** Composite fg at opacity `alpha` (0-1) over opaque bg; returns #RRGGBB. */
function compositeOver(fgHex, alpha, bgHex) {
  const [fr, fg, fb] = hexToRgb(fgHex);
  const [br, bg, bb] = hexToRgb(bgHex);
  const mix = (f, b) => Math.round(f * alpha + b * (1 - alpha));
  const hex = (v) => v.toString(16).padStart(2, '0');
  return `#${hex(mix(fr, br))}${hex(mix(fg, bg))}${hex(mix(fb, bb))}`;
}

/** Pick black or white with the higher contrast against `primary`. */
function chooseOnAccent(primary) {
  const white = contrastRatio('#FFFFFF', primary);
  const black = contrastRatio('#000000', primary);
  return { chosen: white >= black ? '#FFFFFF' : '#000000', white, black };
}

// ---------------------------------------------------------------------------
// Check collection
// ---------------------------------------------------------------------------

const checks = [];

function addCheck({ category, pair, fgLabel, bgLabel, fg, bg, large = false, exempt = false }) {
  const ratio = Math.round(contrastRatio(fg, bg) * 100) / 100;
  const threshold = large ? 3.0 : 4.5;
  checks.push({
    category,
    pair,
    fgLabel,
    bgLabel,
    fg,
    bg,
    ratio,
    threshold,
    pass: ratio >= threshold,
    passLarge: ratio >= 3.0,
    passNormal: ratio >= 4.5,
    exempt,
  });
}

// A. Core text tokens on surface backgrounds
const TEXT_TOKENS = ['text-primary', 'text-secondary', 'text-muted', 'text-disabled'];
const SURFACES = ['bg', 'surface', 'surface-raised', 'surface-overlay'];

for (const themeName of ['dark', 'light']) {
  const theme = tokens.color[themeName];
  for (const text of TEXT_TOKENS) {
    for (const surface of SURFACES) {
      addCheck({
        category: 'Core palette',
        pair: `${themeName} · ${text} on ${surface}`,
        fgLabel: text,
        bgLabel: surface,
        fg: theme[text],
        bg: theme[surface],
        large: false,
        exempt: text === 'text-disabled',
      });
    }
  }
}

// B. Semantic status text on semantic bg
for (const themeName of ['dark', 'light']) {
  const theme = tokens.color[themeName];
  const semantic = tokens.color.semantic[themeName];
  for (const role of ['success', 'warning', 'error', 'info']) {
    const bgExpr = semantic[role].bg; // e.g. "success @ 15%"
    const m = /^(.+?)\s*@\s*([\d.]+)%\s*(alpha)?$/.exec(bgExpr);
    if (!m) throw new Error(`Unsupported semantic bg expression: ${bgExpr}`);
    const alpha = parseFloat(m[2]) / 100;
    const fill = semantic[role].fill;
    const effectiveBg = compositeOver(fill, alpha, theme.bg);
    addCheck({
      category: 'Semantic status',
      pair: `${themeName} · ${role}.text on ${role}.bg (${bgExpr} over ${themeName} bg)`,
      fgLabel: `${role}.text`,
      bgLabel: `${role}.bg`,
      fg: semantic[role].text,
      bg: effectiveBg,
      large: false,
    });
  }
}

// C. Product onAccent vs primary (validates stored value)
for (const [pid, p] of Object.entries(tokens.productAccents)) {
  const computed = chooseOnAccent(p.primary);
  const stored = p.onAccent ?? computed.chosen;
  addCheck({
    category: 'Product accent',
    pair: `${pid} · onAccent vs primary`,
    fgLabel: `onAccent (${stored})`,
    bgLabel: 'primary',
    fg: stored,
    bg: p.primary,
    large: false,
  });
}

// ---------------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------------

function pad(s, n) {
  return String(s) + ' '.repeat(Math.max(0, n - String(s).length));
}

if (JSON_MODE) {
  console.log(JSON.stringify({ checks }, null, 2));
} else {
  const W = { cat: 16, pair: 58, fg: 20, bg: 10, ratio: 8, req: 6, res: 6 };
  const line = '─'.repeat(16 + 1 + 58 + 1 + 20 + 1 + 10 + 1 + 8 + 1 + 6 + 1 + 6);
  console.log('');
  console.log('═'.repeat(line.length));
  console.log('  M3tal Design System — Contrast Audit (WCAG 2.1 AA)');
  console.log('═'.repeat(line.length));
  console.log(
    `  ${pad('Category', W.cat)} ${pad('Pair', W.pair)} ${pad('FG', W.fg)} ${pad('BG', W.bg)} ${pad('Ratio', W.ratio)} ${pad('Req', W.req)} ${pad('Result', W.res)}`
  );
  console.log(line);

  let lastCat = '';
  for (const c of checks) {
    if (c.category !== lastCat) {
      lastCat = c.category;
      console.log(line);
    }
    let result;
    if (c.exempt) result = 'exempt';
    else if (c.pass) result = '✓';
    else if (c.passLarge) result = 'warn';
    else result = '✗';
    console.log(
      `  ${pad(c.category, W.cat)} ${pad(c.pair, W.pair)} ${pad(c.fgLabel, W.fg)} ${pad(c.bgLabel, W.bg)} ${pad(c.ratio.toFixed(2), W.ratio)} ${pad(c.threshold.toFixed(1), W.req)} ${result}`
    );
  }
  console.log('═'.repeat(line.length));
}

// Summary
const exempt = checks.filter((c) => c.exempt);
const belowNormal = checks.filter((c) => !c.exempt && !c.passNormal);
const hardFailures = checks.filter((c) => !c.exempt && !c.passLarge);

console.log('');
console.log(`  Total: ${checks.length} checks`);
console.log(`  Exempt (WCAG disabled elements): ${exempt.length}`);
console.log(`  Below normal-text 4.5:1: ${belowNormal.length} (of which below 3:1: ${hardFailures.length})`);
console.log('');
console.log('  Notes:');
console.log('  • Semantic bg = "<fill> @ <pct>%" composited over the theme bg.');
console.log('  • Product onAccent validated against primary (black/white, higher contrast).');
console.log('  • Thresholds: normal text >= 4.5:1, large/bold >= 3:1 (WCAG AA).');
console.log('  • Disabled text is WCAG-exempt but still reported.');

if (STRICT && belowNormal.length > 0) {
  console.error('\n✗ Strict contrast audit failed — normal-text pairs below 4.5:1');
  process.exit(1);
} else {
  console.log('\n✓ Contrast audit complete' + (STRICT ? ' (strict mode)' : ' (warn mode — run with --strict to fail)'));
  process.exit(0);
}
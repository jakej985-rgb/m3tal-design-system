/**
 * m3tal-tokens.ts — GENERATED FILE. Do not edit.
 * Source: tokens/tokens.json · Regenerate: node tools/generate.mjs
 */

export const m3talTokens = {
  "meta": {
    "name": "m3tal-design-system",
    "package": "m3tal_ui",
    "version": "0.1.0",
    "status": "approved-architecture, spec-v1",
    "approved": "2026-12-04",
    "sourceOfTruth": "tokens/tokens.json generates dist/dart, dist/css, dist/ts — never hand-edit generated files",
    "decisions": {
      "R1": "new repo jakej985-rgb/m3tal-design-system",
      "R2": "product accents preserved; M3tal blue only for M3tal-branded surfaces",
      "R3": "Monster-Lab canonical brand = violet; Mint/Linux Mint = selectable preset"
    }
  },
  "color": {
    "dark": {
      "bg": "#0B0F14",
      "surface": "#111824",
      "surface-raised": "#1A2230",
      "surface-overlay": "#242B3A",
      "surface-subtle": "#0E141D",
      "border-subtle": "#253247",
      "border-strong": "#37475E",
      "text-primary": "#EDF2F7",
      "text-secondary": "#A8B3C7",
      "text-muted": "#8596AE",
      "text-disabled": "#5A6B80"
    },
    "light": {
      "bg": "#FAFAFA",
      "surface": "#FFFFFF",
      "surface-raised": "#FFFFFF",
      "surface-overlay": "#F4F4F5",
      "surface-subtle": "#F4F4F5",
      "border-subtle": "#E4E4E7",
      "border-strong": "#C9C9CF",
      "text-primary": "#0E0E10",
      "text-secondary": "#5B5B63",
      "text-muted": "#6B6B73",
      "text-disabled": "#A1A1A8"
    },
    "accent": {
      "m3tal": {
        "primary": "#1E88FF",
        "deep": "#0B4DFF",
        "soft": "accent @ 14% alpha",
        "onAccent": "#FFFFFF"
      }
    },
    "semantic": {
      "dark": {
        "success": {
          "fill": "#22C55E",
          "text": "#4ADE80",
          "bg": "success @ 15%"
        },
        "warning": {
          "fill": "#F5A524",
          "text": "#FBBF24",
          "bg": "warning @ 15%"
        },
        "error": {
          "fill": "#F43F5E",
          "text": "#FB7185",
          "bg": "error @ 15%"
        },
        "info": {
          "fill": "#1E88FF",
          "text": "#60A5FA",
          "bg": "info @ 15%"
        }
      },
      "light": {
        "success": {
          "fill": "#16A34A",
          "text": "#166534",
          "bg": "success @ 12%"
        },
        "warning": {
          "fill": "#D97706",
          "text": "#92400E",
          "bg": "warning @ 12%"
        },
        "error": {
          "fill": "#DC2626",
          "text": "#B91C1C",
          "bg": "error @ 12%"
        },
        "info": {
          "fill": "#1E88FF",
          "text": "#0B4DFF",
          "bg": "info @ 12%"
        }
      }
    },
    "scrim": "rgb(0 0 0 / 0.6)",
    "focusRing": "2px accent, 2px offset"
  },
  "productAccents": {
    "m3tal": {
      "primary": "#1E88FF",
      "deep": "#0B4DFF",
      "onAccent": "#000000"
    },
    "monsterlab": {
      "primary": "#6C5CE7",
      "deep": "#4834D4",
      "secondary": "#00CEC9",
      "onAccent": "#FFFFFF"
    },
    "subaru": {
      "primary": "#1E88FF",
      "deep": "#0B4DFF",
      "onAccent": "#000000"
    },
    "infernal": {
      "primary": "#C92A2A",
      "deep": "#8E1B1B",
      "secondary": "#8E9AAF",
      "tertiary": "#C5A059",
      "onAccent": "#FFFFFF"
    },
    "redmusic": {
      "primary": "#E50914",
      "deep": "#B80710",
      "secondary": "#FF3B30",
      "onAccent": "#FFFFFF"
    },
    "cardgames": {
      "primary": "#8B5CF6",
      "deep": "#6D28D9",
      "secondary": "#06B6D4",
      "onAccent": "#000000"
    },
    "idleanimals": {
      "primary": "#0284C7",
      "deep": "#075985",
      "secondary": "#38BDF8",
      "onAccent": "#000000"
    }
  },
  "typography": {
    "fontFamilies": {
      "ui": "Inter",
      "bodyAlt": "Plus Jakarta Sans",
      "mono": "JetBrains Mono",
      "display": "product-defined (Tier 3)"
    },
    "scale": {
      "displayLarge": {
        "size": 34,
        "lineHeight": 42,
        "weight": 700
      },
      "displayMedium": {
        "size": 28,
        "lineHeight": 36,
        "weight": 700
      },
      "headlineLarge": {
        "size": 24,
        "lineHeight": 32,
        "weight": 600
      },
      "headlineMedium": {
        "size": 20,
        "lineHeight": 28,
        "weight": 600
      },
      "titleLarge": {
        "size": 18,
        "lineHeight": 24,
        "weight": 500
      },
      "bodyLarge": {
        "size": 16,
        "lineHeight": 24,
        "weight": 400
      },
      "bodyMedium": {
        "size": 14,
        "lineHeight": 20,
        "weight": 400
      },
      "labelLarge": {
        "size": 16,
        "lineHeight": 22,
        "weight": 700
      },
      "labelMedium": {
        "size": 13,
        "lineHeight": 18,
        "weight": 600
      },
      "labelSmall": {
        "size": 12,
        "lineHeight": 16,
        "weight": 600
      }
    },
    "rules": [
      "body >= 14sp, smallest label >= 12sp",
      "display font is Tier-3 product choice only",
      "Cinzel restricted to Infernal hero/auth brand moments"
    ]
  },
  "spacing": [
    2,
    4,
    8,
    12,
    16,
    24,
    32,
    48
  ],
  "spacingNames": {
    "space2": 2,
    "space4": 4,
    "space8": 8,
    "space12": 12,
    "space16": 16,
    "space24": 24,
    "space32": 32,
    "space48": 48
  },
  "radii": {
    "sm": 4,
    "md": 8,
    "lg": 12,
    "xl": 16,
    "pill": 999,
    "variant_none": "documented exception for dev-tool surfaces (review-site)"
  },
  "elevation": {
    "dark": "prefer 1px border-subtle hairlines over shadows; max 3 shadow levels",
    "light": "max 3 shadow levels",
    "card": "surface + border-subtle, surfaceTint transparent"
  },
  "breakpoints": {
    "compact": {
      "max": 599,
      "nav": "bottomNavigationBar <=5 destinations"
    },
    "medium": {
      "min": 600,
      "max": 1024,
      "nav": "navigationRail or adaptive split"
    },
    "expanded": {
      "min": 1025,
      "nav": "sidebar/drawer + multi-pane"
    }
  },
  "interaction": {
    "minTouchTarget": {
      "mobile": 48,
      "tablet": 56
    },
    "touchTargetSpacing": 8,
    "transitionMaxMs": 200,
    "focusRing": "2px accent @ offset 2px",
    "statusRule": "color + icon + text, never color alone",
    "destructive": "confirm or undo — never silent",
    "reducedMotion": "honor disableAnimations / prefers-reduced-motion",
    "contrast": {
      "minimum": "WCAG AA 4.5:1 text",
      "target": "AAA 7:1 body where feasible"
    },
    "themes": {
      "dark": "canonical",
      "light": "required for subaru + infernal; optional elsewhere"
    }
  }
} as const;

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
      `Unknown M3tal product id "${productId}". Known: ${M3TAL_PRODUCT_IDS.join(', ')}`,
    );
  }
  return { accent: { ...accent } };
}

/** All product ids — convenience re-export. */
export const productAccents = m3talTokens.productAccents;

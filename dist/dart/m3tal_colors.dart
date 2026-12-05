import 'package:flutter/material.dart';

/// GENERATED FILE — do not edit. Source: tokens/tokens.json
/// Regenerate: node tools/generate.mjs

/// Core (Tier-1) color tokens. Surfaces, text, borders, semantic
/// status. Product code must not fork these — override accent via
/// [M3talTheme.forProduct] only.
class M3talColors {
  const M3talColors._();

  // ---- dark ----
  static const Color darkBg = Color(0xFF0B0F14);
  static const Color darkSurface = Color(0xFF111824);
  static const Color darkSurfaceRaised = Color(0xFF1A2230);
  static const Color darkSurfaceOverlay = Color(0xFF242B3A);
  static const Color darkSurfaceSubtle = Color(0xFF0E141D);
  static const Color darkBorderSubtle = Color(0xFF253247);
  static const Color darkBorderStrong = Color(0xFF37475E);
  static const Color darkTextPrimary = Color(0xFFEDF2F7);
  static const Color darkTextSecondary = Color(0xFFA8B3C7);
  static const Color darkTextMuted = Color(0xFF7E8FA8);
  static const Color darkTextDisabled = Color(0xFF5A6B80);

  // semantic.dark.success
  static const Color darkSuccessFill = Color(0xFF22C55E);
  static const Color darkSuccessText = Color(0xFF4ADE80);
  static final Color darkSuccessBg = Color(0xFF22C55E).withValues(alpha: 0.15);

  // semantic.dark.warning
  static const Color darkWarningFill = Color(0xFFF5A524);
  static const Color darkWarningText = Color(0xFFFBBF24);
  static final Color darkWarningBg = Color(0xFFF5A524).withValues(alpha: 0.15);

  // semantic.dark.error
  static const Color darkErrorFill = Color(0xFFF43F5E);
  static const Color darkErrorText = Color(0xFFFB7185);
  static final Color darkErrorBg = Color(0xFFF43F5E).withValues(alpha: 0.15);

  // semantic.dark.info
  static const Color darkInfoFill = Color(0xFF1E88FF);
  static const Color darkInfoText = Color(0xFF60A5FA);
  static final Color darkInfoBg = Color(0xFF1E88FF).withValues(alpha: 0.15);

  // ---- light ----
  static const Color lightBg = Color(0xFFFAFAFA);
  static const Color lightSurface = Color(0xFFFFFFFF);
  static const Color lightSurfaceRaised = Color(0xFFFFFFFF);
  static const Color lightSurfaceOverlay = Color(0xFFF4F4F5);
  static const Color lightSurfaceSubtle = Color(0xFFF4F4F5);
  static const Color lightBorderSubtle = Color(0xFFE4E4E7);
  static const Color lightBorderStrong = Color(0xFFC9C9CF);
  static const Color lightTextPrimary = Color(0xFF0E0E10);
  static const Color lightTextSecondary = Color(0xFF5B5B63);
  static const Color lightTextMuted = Color(0xFF6B6B73);
  static const Color lightTextDisabled = Color(0xFFA1A1A8);

  // semantic.light.success
  static const Color lightSuccessFill = Color(0xFF16A34A);
  static const Color lightSuccessText = Color(0xFF15803D);
  static final Color lightSuccessBg = Color(0xFF16A34A).withValues(alpha: 0.12);

  // semantic.light.warning
  static const Color lightWarningFill = Color(0xFFD97706);
  static const Color lightWarningText = Color(0xFFB45309);
  static final Color lightWarningBg = Color(0xFFD97706).withValues(alpha: 0.12);

  // semantic.light.error
  static const Color lightErrorFill = Color(0xFFDC2626);
  static const Color lightErrorText = Color(0xFFB91C1C);
  static final Color lightErrorBg = Color(0xFFDC2626).withValues(alpha: 0.12);

  // semantic.light.info
  static const Color lightInfoFill = Color(0xFF1E88FF);
  static const Color lightInfoText = Color(0xFF0B4DFF);
  static final Color lightInfoBg = Color(0xFF1E88FF).withValues(alpha: 0.12);

  // ---- accent (shared by dark + light) ----
  static const Color accent = Color(0xFF1E88FF);
  static const Color accentDeep = Color(0xFF0B4DFF);
  static const Color onAccent = Color(0xFF000000);
  static final Color accentSoft = Color(0xFF1E88FF).withValues(alpha: 0.14);

  static const Color scrim = Color(0x99000000);

  /// focusRing spec: "2px accent, 2px offset"
  static const double focusRingWidth = 2;
  static const double focusRingOffset = 2;
}

/// Tier-3 product accent ramps. Keyed by product id.
class M3talProductAccent {
  const M3talProductAccent({
    required this.deep,
    this.onAccent,
    required this.primary,
    this.secondary,
    this.tertiary,
  });
  final Color deep;
  final Color? onAccent;
  final Color primary;
  final Color? secondary;
  final Color? tertiary;
}

abstract final class M3talProductAccents {
  static const M3tal = M3talProductAccent(
    primary: Color(0xFF1E88FF),
    deep: Color(0xFF0B4DFF),
    onAccent: Color(0xFF000000),
  );
  static const Monsterlab = M3talProductAccent(
    primary: Color(0xFF6C5CE7),
    deep: Color(0xFF4834D4),
    secondary: Color(0xFF00CEC9),
    onAccent: Color(0xFFFFFFFF),
  );
  static const Subaru = M3talProductAccent(
    primary: Color(0xFF1E88FF),
    deep: Color(0xFF0B4DFF),
    onAccent: Color(0xFF000000),
  );
  static const Infernal = M3talProductAccent(
    primary: Color(0xFFC92A2A),
    deep: Color(0xFF8E1B1B),
    secondary: Color(0xFF8E9AAF),
    tertiary: Color(0xFFC5A059),
    onAccent: Color(0xFFFFFFFF),
  );
  static const Redmusic = M3talProductAccent(
    primary: Color(0xFFE50914),
    deep: Color(0xFFB80710),
    secondary: Color(0xFFFF3B30),
    onAccent: Color(0xFFFFFFFF),
  );
  static const Cardgames = M3talProductAccent(
    primary: Color(0xFF8B5CF6),
    deep: Color(0xFF6D28D9),
    secondary: Color(0xFF06B6D4),
    onAccent: Color(0xFF000000),
  );
  static const Idleanimals = M3talProductAccent(
    primary: Color(0xFF0284C7),
    deep: Color(0xFF075985),
    secondary: Color(0xFF38BDF8),
    onAccent: Color(0xFF000000),
  );

  static const Map<String, M3talProductAccent> all = {
    'm3tal': M3tal,
    'monsterlab': Monsterlab,
    'subaru': Subaru,
    'infernal': Infernal,
    'redmusic': Redmusic,
    'cardgames': Cardgames,
    'idleanimals': Idleanimals,
  };
}

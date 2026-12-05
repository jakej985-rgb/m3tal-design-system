import 'package:flutter/material.dart';

import 'm3tal_colors.dart';
import 'm3tal_typography.dart';

/// GENERATED FILE — do not edit. Source: tokens/tokens.json
///
/// Tier-3 product theming. [forProduct] overrides ONLY the accent
/// ramp (+ optional display font). Surfaces, text, spacing, radii
/// and semantic status always come from core.
class M3talThemeExtension extends ThemeExtension<M3talThemeExtension> {
  const M3talThemeExtension({
    required this.accent,
    required this.accentDeep,
    required this.onAccent,
    this.accentSecondary,
    this.accentTertiary,
    this.displayFontFamily,
  });

  final Color accent;
  final Color accentDeep;
  final Color onAccent;
  final Color? accentSecondary;
  final Color? accentTertiary;
  final String? displayFontFamily;

  static const M3talThemeExtension m3tal = M3talThemeExtension(
    accent: M3talColors.accent,
    accentDeep: M3talColors.accentDeep,
    onAccent: M3talColors.onAccent,
  );

  @override
  M3talThemeExtension copyWith({
    Color? accent,
    Color? accentDeep,
    Color? onAccent,
    Color? accentSecondary,
    Color? accentTertiary,
    String? displayFontFamily,
  }) {
    return M3talThemeExtension(
      accent: accent ?? this.accent,
      accentDeep: accentDeep ?? this.accentDeep,
      onAccent: onAccent ?? this.onAccent,
      accentSecondary: accentSecondary ?? this.accentSecondary,
      accentTertiary: accentTertiary ?? this.accentTertiary,
      displayFontFamily: displayFontFamily ?? this.displayFontFamily,
    );
  }

  @override
  M3talThemeExtension lerp(covariant M3talThemeExtension? other, double t) {
    if (other == null) return this;
    return M3talThemeExtension(
      accent: Color.lerp(accent, other.accent, t)!,
      accentDeep: Color.lerp(accentDeep, other.accentDeep, t)!,
      onAccent: Color.lerp(onAccent, other.onAccent, t)!,
      accentSecondary: Color.lerp(accentSecondary, other.accentSecondary, t),
      accentTertiary: Color.lerp(accentTertiary, other.accentTertiary, t),
      displayFontFamily: t < 0.5 ? displayFontFamily : other.displayFontFamily,
    );
  }
}

/// Semantic status colors (Tier-1 core). Exposed as a ThemeExtension
/// so widgets read fill/text/bg triples via
/// Theme.of(context).extension<M3talSemanticColors>() — the
/// red-music-locker *Bg pattern, formalized.
class M3talSemanticColors extends ThemeExtension<M3talSemanticColors> {
  const M3talSemanticColors({
    required this.successFill,
    required this.successText,
    required this.successBg,
    required this.warningFill,
    required this.warningText,
    required this.warningBg,
    required this.errorFill,
    required this.errorText,
    required this.errorBg,
    required this.infoFill,
    required this.infoText,
    required this.infoBg,
  });

  final Color successFill;
  final Color successText;
  final Color successBg;
  final Color warningFill;
  final Color warningText;
  final Color warningBg;
  final Color errorFill;
  final Color errorText;
  final Color errorBg;
  final Color infoFill;
  final Color infoText;
  final Color infoBg;

  /// dark semantic colors.
  static final M3talSemanticColors dark = M3talSemanticColors(
    successFill: M3talColors.darkSuccessFill,
    successText: M3talColors.darkSuccessText,
    successBg: M3talColors.darkSuccessBg,
    warningFill: M3talColors.darkWarningFill,
    warningText: M3talColors.darkWarningText,
    warningBg: M3talColors.darkWarningBg,
    errorFill: M3talColors.darkErrorFill,
    errorText: M3talColors.darkErrorText,
    errorBg: M3talColors.darkErrorBg,
    infoFill: M3talColors.darkInfoFill,
    infoText: M3talColors.darkInfoText,
    infoBg: M3talColors.darkInfoBg,
  );

  /// light semantic colors.
  static final M3talSemanticColors light = M3talSemanticColors(
    successFill: M3talColors.lightSuccessFill,
    successText: M3talColors.lightSuccessText,
    successBg: M3talColors.lightSuccessBg,
    warningFill: M3talColors.lightWarningFill,
    warningText: M3talColors.lightWarningText,
    warningBg: M3talColors.lightWarningBg,
    errorFill: M3talColors.lightErrorFill,
    errorText: M3talColors.lightErrorText,
    errorBg: M3talColors.lightErrorBg,
    infoFill: M3talColors.lightInfoFill,
    infoText: M3talColors.lightInfoText,
    infoBg: M3talColors.lightInfoBg,
  );

  @override
  M3talSemanticColors copyWith({
    Color? successFill,
    Color? successText,
    Color? successBg,
    Color? warningFill,
    Color? warningText,
    Color? warningBg,
    Color? errorFill,
    Color? errorText,
    Color? errorBg,
    Color? infoFill,
    Color? infoText,
    Color? infoBg,
  }) {
    return M3talSemanticColors(
      successFill: successFill ?? this.successFill,
      successText: successText ?? this.successText,
      successBg: successBg ?? this.successBg,
      warningFill: warningFill ?? this.warningFill,
      warningText: warningText ?? this.warningText,
      warningBg: warningBg ?? this.warningBg,
      errorFill: errorFill ?? this.errorFill,
      errorText: errorText ?? this.errorText,
      errorBg: errorBg ?? this.errorBg,
      infoFill: infoFill ?? this.infoFill,
      infoText: infoText ?? this.infoText,
      infoBg: infoBg ?? this.infoBg,
    );
  }

  @override
  M3talSemanticColors lerp(covariant M3talSemanticColors? other, double t) {
    if (other == null) return this;
    return M3talSemanticColors(
      successFill: Color.lerp(successFill, other.successFill, t)!,
      successText: Color.lerp(successText, other.successText, t)!,
      successBg: Color.lerp(successBg, other.successBg, t)!,
      warningFill: Color.lerp(warningFill, other.warningFill, t)!,
      warningText: Color.lerp(warningText, other.warningText, t)!,
      warningBg: Color.lerp(warningBg, other.warningBg, t)!,
      errorFill: Color.lerp(errorFill, other.errorFill, t)!,
      errorText: Color.lerp(errorText, other.errorText, t)!,
      errorBg: Color.lerp(errorBg, other.errorBg, t)!,
      infoFill: Color.lerp(infoFill, other.infoFill, t)!,
      infoText: Color.lerp(infoText, other.infoText, t)!,
      infoBg: Color.lerp(infoBg, other.infoBg, t)!,
    );
  }
}

abstract final class M3talTheme {
  /// Dark theme — canonical M3tal theme with the M3tal blue accent.
  static ThemeData dark() => _build(Brightness.dark, M3talThemeExtension.m3tal);

  /// Light theme — same core tokens, light color values.
  static ThemeData light() =>
      _build(Brightness.light, M3talThemeExtension.m3tal);

  /// Product-branded theme. [productId] must be a key of
  /// [M3talProductAccents.all] (m3tal, monsterlab, subaru, infernal,
  /// redmusic, cardgames, idleanimals).
  ///
  /// Overrides ONLY accent + [displayFontFamily]; every surface, text,
  /// spacing, radius and semantic color still comes from core.
  static ThemeData forProduct(
    String productId, {
    Brightness brightness = Brightness.dark,
    String? displayFontFamily,
  }) {
    final accent = M3talProductAccents.all[productId];
    if (accent == null) {
      throw ArgumentError.value(
        productId,
        'productId',
        'Unknown M3tal product id. Known: ${M3talProductAccents.all.keys.join(', ')}',
      );
    }
    return _build(
      brightness,
      M3talThemeExtension(
        accent: accent.primary,
        accentDeep: accent.deep,
        onAccent: accent.onAccent ?? M3talColors.onAccent,
        accentSecondary: accent.secondary,
        accentTertiary: accent.tertiary,
        displayFontFamily: displayFontFamily,
      ),
    );
  }

  static ThemeData _build(Brightness brightness, M3talThemeExtension accent) {
    final dark = brightness == Brightness.dark;
    final bg = dark ? M3talColors.darkBg : M3talColors.lightBg;
    final surface = dark ? M3talColors.darkSurface : M3talColors.lightSurface;
    final textPrimary = dark
        ? M3talColors.darkTextPrimary
        : M3talColors.lightTextPrimary;

    final scheme = (dark ? ColorScheme.dark : ColorScheme.light)(
      primary: accent.accent,
      onPrimary: accent.onAccent,
      secondary: accent.accentDeep,
      surface: surface,
      onSurface: textPrimary,
      error: dark ? M3talColors.darkErrorFill : M3talColors.lightErrorFill,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: brightness,
      colorScheme: scheme,
      scaffoldBackgroundColor: bg,
      cardColor: surface,
      canvasColor: bg,
      dividerColor: dark
          ? M3talColors.darkBorderSubtle
          : M3talColors.lightBorderSubtle,
      textTheme: TextTheme(
        displayLarge: M3talTypography.displayLarge,
        displayMedium: M3talTypography.displayMedium,
        headlineLarge: M3talTypography.headlineLarge,
        headlineMedium: M3talTypography.headlineMedium,
        titleLarge: M3talTypography.titleLarge,
        titleMedium: M3talTypography.bodyLarge,
        titleSmall: M3talTypography.bodyMedium,
        bodyLarge: M3talTypography.bodyLarge,
        bodyMedium: M3talTypography.bodyMedium,
        bodySmall: M3talTypography.labelMedium,
        labelLarge: M3talTypography.labelLarge,
        labelMedium: M3talTypography.labelMedium,
        labelSmall: M3talTypography.labelSmall,
      ).apply(bodyColor: textPrimary, displayColor: textPrimary),
      extensions: <ThemeExtension<dynamic>>[
        accent,
        dark ? M3talSemanticColors.dark : M3talSemanticColors.light,
      ],
    );
  }
}

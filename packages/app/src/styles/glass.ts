/**
 * SoftGlass material tokens ported from the Compose Multiplatform renderer.
 *
 * The 13 `GlassToken` rows are the system material table: edge profile, Snell
 * refraction thickness, directional-light strength, colour grading and two blur
 * radii. Values stay in source pixels (authored at 3x density, matching miuix
 * `GlassDefaults.SourceDensity`) and are converted to points by `pxToDp`.
 *
 * `GlassMaterialLevel` tunes the whole app from one place, exactly like
 * SoftGlass' `GlassTuning`: components read the resolved tuning instead of
 * scattering per-widget ifs.
 */

export type GlassTokenName =
  | "BIONIC_MEDIUM_THIN"
  | "BIONIC_MEDIUM_NORMAL"
  | "BIONIC_MEDIUM_REGULAR"
  | "BIONIC_SEMIBOLD_MOTION"
  | "COMMON_SMALL_REGULAR"
  | "COMMON_SMALL_BOLD"
  | "COMMON_MEDIUM_THIN_LOW"
  | "COMMON_MEDIUM_REGULAR_DARK"
  | "COMMON_LARGE_REGULAR"
  | "COMMON_LARGE_DEMIBOLD"
  | "TINT_PURPLE"
  | "TINT_BLACK_REGULAR"
  | "TINT_BLACK_HEAVY";

export type GlassMaterialLevel = "SOFT" | "LIQUID" | "FROSTED" | "NONE";
export type GlassSurfaceRole = "control" | "panel" | "dialog" | "sheet";

export interface GlassTokenSpec {
  /** Bevel band width, source px. */
  edgePx: number;
  /** Refraction thickness, source px. */
  thicknessPx: number;
  /** Reflection sampling offset, source px. */
  reflectOffsetPx: number;
  reflectionLighten: number;
  reflectionStrength: number;
  refractIOR: number;
  lightIntensity: number;
  lightOppositeIntensity: number;
  saturation: number;
  brightness: number;
  darker: number;
  innerColorWhite: number;
  innerColorMix: number;
  colorPow: number;
  bgColorSaturation: number;
  burn: number;
  smallBlurPx: number;
  bigBlurPx: number;
}

/** Source value table, byte-for-byte the miuix/SoftGlass GlassToken rows. */
export const GLASS_TOKENS: Record<GlassTokenName, GlassTokenSpec> = {
  BIONIC_MEDIUM_THIN: {
    edgePx: 60,
    thicknessPx: 60,
    reflectOffsetPx: 1000,
    reflectionLighten: 1,
    reflectionStrength: 0.8,
    refractIOR: 3,
    lightIntensity: 1.2,
    lightOppositeIntensity: 0.8,
    saturation: 1.4,
    brightness: 0.08,
    darker: 0.2,
    innerColorWhite: 0.15,
    innerColorMix: 0.4,
    colorPow: 1.2,
    bgColorSaturation: 2.4,
    burn: 0,
    smallBlurPx: 40,
    bigBlurPx: 500,
  },
  BIONIC_MEDIUM_NORMAL: {
    edgePx: 60,
    thicknessPx: 80,
    reflectOffsetPx: 1200,
    reflectionLighten: 1,
    reflectionStrength: 0.8,
    refractIOR: 3,
    lightIntensity: 1.6,
    lightOppositeIntensity: 0.8,
    saturation: 1.4,
    brightness: -0.02,
    darker: 0.3,
    innerColorWhite: 0.2,
    innerColorMix: 0.3,
    colorPow: 1.2,
    bgColorSaturation: 2.6,
    burn: 0,
    smallBlurPx: 120,
    bigBlurPx: 120,
  },
  BIONIC_MEDIUM_REGULAR: {
    edgePx: 60,
    thicknessPx: 80,
    reflectOffsetPx: 600,
    reflectionLighten: 1,
    reflectionStrength: 0.8,
    refractIOR: 3,
    lightIntensity: 2.6,
    lightOppositeIntensity: 1.2,
    saturation: 1.8,
    brightness: -0.18,
    darker: 0.1,
    innerColorWhite: 0.16,
    innerColorMix: 0.3,
    colorPow: 1.2,
    bgColorSaturation: 2,
    burn: 1,
    smallBlurPx: 36,
    bigBlurPx: 500,
  },
  BIONIC_SEMIBOLD_MOTION: {
    edgePx: 60,
    thicknessPx: 80,
    reflectOffsetPx: 1200,
    reflectionLighten: 1,
    reflectionStrength: 0.8,
    refractIOR: 3,
    lightIntensity: 3,
    lightOppositeIntensity: 2,
    saturation: 2,
    brightness: -0.02,
    darker: 0.3,
    innerColorWhite: 0.15,
    innerColorMix: 0.9,
    colorPow: 1.2,
    bgColorSaturation: 2.6,
    burn: 0,
    smallBlurPx: 120,
    bigBlurPx: 120,
  },
  COMMON_SMALL_REGULAR: {
    edgePx: 18,
    thicknessPx: 100,
    reflectOffsetPx: 110,
    reflectionLighten: 1,
    reflectionStrength: 0.8,
    refractIOR: 3,
    lightIntensity: 1.1,
    lightOppositeIntensity: 0.5,
    saturation: 1.4,
    brightness: 0.14,
    darker: 0.2,
    innerColorWhite: 0.3,
    innerColorMix: 0.5,
    colorPow: 1.2,
    bgColorSaturation: 1,
    burn: 0,
    smallBlurPx: 8,
    bigBlurPx: 500,
  },
  COMMON_SMALL_BOLD: {
    edgePx: 60,
    thicknessPx: 80,
    reflectOffsetPx: 1200,
    reflectionLighten: 1,
    reflectionStrength: 0.8,
    refractIOR: 3,
    lightIntensity: 1.6,
    lightOppositeIntensity: 0.8,
    saturation: 1.4,
    brightness: 0.28,
    darker: 0.4,
    innerColorWhite: 0.2,
    innerColorMix: 0.3,
    colorPow: 1.2,
    bgColorSaturation: 2.6,
    burn: 0,
    smallBlurPx: 120,
    bigBlurPx: 120,
  },
  COMMON_MEDIUM_THIN_LOW: {
    edgePx: 60,
    thicknessPx: 60,
    reflectOffsetPx: 600,
    reflectionLighten: 1,
    reflectionStrength: 0.8,
    refractIOR: 3,
    lightIntensity: 1.2,
    lightOppositeIntensity: 0.8,
    saturation: 1.5,
    brightness: 0.2,
    darker: 0.1,
    innerColorWhite: 0,
    innerColorMix: 0.3,
    colorPow: 1.2,
    bgColorSaturation: 1,
    burn: 0,
    smallBlurPx: 36,
    bigBlurPx: 500,
  },
  COMMON_MEDIUM_REGULAR_DARK: {
    edgePx: 60,
    thicknessPx: 80,
    reflectOffsetPx: 600,
    reflectionLighten: 1,
    reflectionStrength: 0.8,
    refractIOR: 3,
    lightIntensity: 2.4,
    lightOppositeIntensity: 1.6,
    saturation: 3,
    brightness: 0.2,
    darker: 0,
    innerColorWhite: 0,
    innerColorMix: 0.8,
    colorPow: 1.2,
    bgColorSaturation: 0,
    burn: 0,
    smallBlurPx: 36,
    bigBlurPx: 500,
  },
  COMMON_LARGE_REGULAR: {
    edgePx: 50,
    thicknessPx: 80,
    reflectOffsetPx: 600,
    reflectionLighten: 1,
    reflectionStrength: 0.8,
    refractIOR: 3,
    lightIntensity: 1.6,
    lightOppositeIntensity: 0.8,
    saturation: 2.2,
    brightness: 0.08,
    darker: 0.2,
    innerColorWhite: 0.15,
    innerColorMix: 0.4,
    colorPow: 1.2,
    bgColorSaturation: 0,
    burn: 0,
    smallBlurPx: 80,
    bigBlurPx: 500,
  },
  COMMON_LARGE_DEMIBOLD: {
    edgePx: 50,
    thicknessPx: 80,
    reflectOffsetPx: 600,
    reflectionLighten: 1,
    reflectionStrength: 0.8,
    refractIOR: 3,
    lightIntensity: 2,
    lightOppositeIntensity: 1,
    saturation: 2,
    brightness: 0.18,
    darker: 0.26,
    innerColorWhite: 0.6,
    innerColorMix: 0.9,
    colorPow: 1.2,
    bgColorSaturation: 0,
    burn: 0,
    smallBlurPx: 50,
    bigBlurPx: 500,
  },
  TINT_PURPLE: {
    edgePx: 60,
    thicknessPx: 80,
    reflectOffsetPx: 600,
    reflectionLighten: 1,
    reflectionStrength: 0.8,
    refractIOR: 3,
    lightIntensity: 1.4,
    lightOppositeIntensity: 1,
    saturation: 1,
    brightness: 0.6,
    darker: 0.2,
    innerColorWhite: 0.5,
    innerColorMix: 0.8,
    colorPow: 1.2,
    bgColorSaturation: 0,
    burn: 0,
    smallBlurPx: 36,
    bigBlurPx: 500,
  },
  TINT_BLACK_REGULAR: {
    edgePx: 60,
    thicknessPx: 80,
    reflectOffsetPx: 1200,
    reflectionLighten: 1,
    reflectionStrength: 0.8,
    refractIOR: 3,
    lightIntensity: 3.4,
    lightOppositeIntensity: 2.6,
    saturation: 1.4,
    brightness: 0.1,
    darker: 0.3,
    innerColorWhite: 0.2,
    innerColorMix: 0.3,
    colorPow: 1.2,
    bgColorSaturation: 4,
    burn: 0,
    smallBlurPx: 120,
    bigBlurPx: 120,
  },
  TINT_BLACK_HEAVY: {
    edgePx: 72,
    thicknessPx: 80,
    reflectOffsetPx: 1000,
    reflectionLighten: 1,
    reflectionStrength: 0.8,
    refractIOR: 3,
    lightIntensity: 1.6,
    lightOppositeIntensity: 1,
    saturation: 1.2,
    brightness: 0,
    darker: 0.4,
    innerColorWhite: 0.26,
    innerColorMix: 0.3,
    colorPow: 1.2,
    bgColorSaturation: 0,
    burn: 0,
    smallBlurPx: 40,
    bigBlurPx: 500,
  },
};

export const DEFAULT_GLASS_TOKEN_BY_ROLE: Record<GlassSurfaceRole, GlassTokenName> = {
  control: "COMMON_SMALL_REGULAR",
  panel: "COMMON_MEDIUM_REGULAR_DARK",
  dialog: "COMMON_LARGE_REGULAR",
  sheet: "COMMON_LARGE_DEMIBOLD",
};

export interface GlassTuning {
  /** Blur radius in points for floating controls/bars. */
  blurDp: number;
  panelBlurDp: number;
  dialogBlurDp: number;
  sheetBlurDp: number;
  surfaceAlphaDropLight: number;
  surfaceAlphaDropDark: number;
  refractionScale: number;
  edgeHighlight: boolean;
  glassEffectsEnabled: boolean;
}

export const GLASS_TUNINGS: Record<GlassMaterialLevel, GlassTuning> = {
  SOFT: {
    blurDp: 6,
    panelBlurDp: 12,
    dialogBlurDp: 16,
    sheetBlurDp: 24,
    surfaceAlphaDropLight: 0.2,
    surfaceAlphaDropDark: 0.32,
    refractionScale: 1,
    edgeHighlight: true,
    glassEffectsEnabled: true,
  },
  LIQUID: {
    blurDp: 4,
    panelBlurDp: 8,
    dialogBlurDp: 12,
    sheetBlurDp: 20,
    surfaceAlphaDropLight: 0.2,
    surfaceAlphaDropDark: 0.32,
    refractionScale: 1,
    edgeHighlight: true,
    glassEffectsEnabled: true,
  },
  FROSTED: {
    blurDp: 6,
    panelBlurDp: 12,
    dialogBlurDp: 16,
    sheetBlurDp: 24,
    surfaceAlphaDropLight: 0,
    surfaceAlphaDropDark: 0,
    refractionScale: 0,
    edgeHighlight: false,
    glassEffectsEnabled: true,
  },
  NONE: {
    blurDp: 0,
    panelBlurDp: 0,
    dialogBlurDp: 0,
    sheetBlurDp: 0,
    surfaceAlphaDropLight: 0,
    surfaceAlphaDropDark: 0,
    refractionScale: 0,
    edgeHighlight: false,
    glassEffectsEnabled: false,
  },
};

export const GLASS_SOURCE_DENSITY = 3;

/** Minimum 0-100 intensity so even the compact control token reads as frosted. */
export const GLASS_BLUR_INTENSITY_MIN = 32;

export function glassPxToDp(px: number): number {
  return px / GLASS_SOURCE_DENSITY;
}

/**
 * Convert the resolved blur radius (points) into expo-blur's fixed 0-100
 * intensity. Blur radius is a material property, never an animated value.
 */
export function resolveGlassBlurIntensity(blurRadiusDp: number): number {
  if (!(blurRadiusDp > 0)) return 0;
  return Math.max(GLASS_BLUR_INTENSITY_MIN, Math.min(100, Math.round(blurRadiusDp * 4)));
}

const BASE_ALPHA_BY_ROLE: Record<GlassSurfaceRole, { light: number; dark: number }> = {
  control: { light: 0.44, dark: 0.46 },
  panel: { light: 0.4, dark: 0.44 },
  dialog: { light: 0.58, dark: 0.62 },
  sheet: { light: 0.6, dark: 0.64 },
};

export const GLASS_TINT_ALPHA_MIN = 0.22;
export const GLASS_TINT_ALPHA_MAX = 0.96;
/** Extra tint when no live backdrop is available behind the surface. */
export const GLASS_NO_BACKDROP_ALPHA_BOOST = 0.12;

export const GLASS_EDGE_BAND_MIN_DP = 8;
export const GLASS_EDGE_BAND_MAX_DP = 18;
export const GLASS_EDGE_BAND_SMALL_SIDE_RATIO = 0.2;
export const GLASS_EDGE_BAND_SMALL_SIDE_MIN_DP = 4;
export const GLASS_EDGE_GRAIN_CELL_DP = 2.4;

export interface GlassEdgeTextureSettings {
  /** Peak white highlight alpha at the strongest corner (top-left). */
  highlightAlpha: number;
  /** Dark inner shadow alpha on the side facing away from the light. */
  shadowAlpha: number;
  /** Weak opposite-corner rim highlight alpha (bottom-right). */
  oppositeAlpha: number;
  /** Cool dispersion alpha on the light-facing outer rim. */
  coolAlpha: number;
  /** Warm dispersion alpha on the opposite outer rim. */
  warmAlpha: number;
  /** Maximum white/black grain alpha per cell. */
  noiseAlpha: number;
  /** Corner brightness multiplier relative to the straight bevel band. */
  cornerBoost: number;
  /** Grain cell size in points (2-3px cell at 1x). */
  grainCellDp: number;
  lightIntensity: number;
  lightOppositeIntensity: number;
}

const GLASS_EDGE_TEXTURE_BY_SCHEME: Record<
  "light" | "dark",
  Omit<GlassEdgeTextureSettings, "lightIntensity" | "lightOppositeIntensity">
> = {
  light: {
    highlightAlpha: 0.36,
    shadowAlpha: 0.14,
    oppositeAlpha: 0.1,
    coolAlpha: 0.07,
    warmAlpha: 0.05,
    noiseAlpha: 0.03,
    cornerBoost: 1.5,
    grainCellDp: GLASS_EDGE_GRAIN_CELL_DP,
  },
  dark: {
    highlightAlpha: 0.34,
    shadowAlpha: 0.17,
    oppositeAlpha: 0.12,
    coolAlpha: 0.06,
    warmAlpha: 0.05,
    noiseAlpha: 0.035,
    cornerBoost: 1.44,
    grainCellDp: GLASS_EDGE_GRAIN_CELL_DP,
  },
};

export function resolveGlassEdgeTexture(
  scheme: "light" | "dark",
  token: GlassTokenSpec,
): GlassEdgeTextureSettings {
  return {
    ...GLASS_EDGE_TEXTURE_BY_SCHEME[scheme],
    lightIntensity: token.lightIntensity,
    lightOppositeIntensity: token.lightOppositeIntensity,
  };
}

/**
 * Shrink the bevel band on short surfaces so two bands cannot eat the content
 * area (for example a 28dp-tall control keeps ~17dp of clear interior).
 */
export function resolveGlassEdgeBandWidth(
  edgeWidthDp: number,
  width: number,
  height: number,
): number {
  const base = Math.max(GLASS_EDGE_BAND_MIN_DP, Math.min(GLASS_EDGE_BAND_MAX_DP, edgeWidthDp));
  const shortSide = Math.min(width, height);
  if (!(shortSide > 0)) return base;
  return Math.max(
    GLASS_EDGE_BAND_SMALL_SIDE_MIN_DP,
    Math.min(base, shortSide * GLASS_EDGE_BAND_SMALL_SIDE_RATIO),
  );
}

/** Low-alpha 1px text shadow for copy sitting directly on translucent glass. */
export function resolveGlassTextShadow(scheme: "light" | "dark") {
  return {
    textShadowColor: scheme === "dark" ? "rgba(0, 0, 0, 0.34)" : "rgba(0, 0, 0, 0.14)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  };
}

const ROLE_BLUR_KEY: Record<GlassSurfaceRole, keyof GlassTuning> = {
  control: "blurDp",
  panel: "panelBlurDp",
  dialog: "dialogBlurDp",
  sheet: "sheetBlurDp",
};

export interface ResolvedGlassAppearance {
  tokenName: GlassTokenName;
  token: GlassTokenSpec;
  level: GlassMaterialLevel;
  tuning: GlassTuning;
  role: GlassSurfaceRole;
  /** Backdrop blur radius in points. Zero means flat translucent fallback. */
  blurRadiusDp: number;
  /** Bevel/highlight band in points, clamped to 8-18dp before small-surface narrowing. */
  edgeWidthDp: number;
  /** Fallback/tint alpha after the material level's surface alpha drop. */
  tintAlpha: number;
  /** Resolved SkSL edge-light texture parameters for the active scheme/token. */
  edgeTexture: GlassEdgeTextureSettings;
  /** Edge highlight strength derived from reflectionLighten + lightIntensity. */
  edgeHighlightOpacity: number;
  /** Bottom inner glow from SoftGlass innerBottom/innerColorWhite. */
  innerGlowOpacity: number;
  /** Directional-highlight darkening/saturation hints used by glass styling. */
  darker: number;
  saturation: number;
  refractionScale: number;
  edgeHighlight: boolean;
  glassEffectsEnabled: boolean;
}

export function resolveGlassAppearance(input: {
  token?: GlassTokenName;
  level?: GlassMaterialLevel;
  role?: GlassSurfaceRole;
  scheme: "light" | "dark";
}): ResolvedGlassAppearance {
  const role = input.role ?? "panel";
  const level = input.level ?? "SOFT";
  const tokenName = input.token ?? DEFAULT_GLASS_TOKEN_BY_ROLE[role];
  const token = GLASS_TOKENS[tokenName];
  const tuning = GLASS_TUNINGS[level];
  const blurKey = ROLE_BLUR_KEY[role];
  const levelBlur = tuning[blurKey] as number;
  const tokenBlur = glassPxToDp(token.smallBlurPx);
  // Keep the level in charge of the broad budget while letting the token's
  // smallBlur shape the result (same intent as SoftGlass' small/big pyramid).
  const blurRadiusDp =
    level === "NONE" || levelBlur <= 0
      ? 0
      : Math.max(0.5, Math.round(((levelBlur + tokenBlur) / 2) * 10) / 10);
  const edgeWidthDp = Math.max(
    GLASS_EDGE_BAND_MIN_DP,
    Math.min(GLASS_EDGE_BAND_MAX_DP, glassPxToDp(token.edgePx)),
  );
  const baseAlpha = BASE_ALPHA_BY_ROLE[role][input.scheme];
  const drop =
    input.scheme === "light" ? tuning.surfaceAlphaDropLight : tuning.surfaceAlphaDropDark;
  const tintAlpha =
    level === "NONE"
      ? 1
      : Math.max(GLASS_TINT_ALPHA_MIN, Math.min(GLASS_TINT_ALPHA_MAX, baseAlpha - drop));
  const edgeTexture = resolveGlassEdgeTexture(input.scheme, token);
  const edgeHighlightOpacity = tuning.edgeHighlight
    ? Math.max(0.08, Math.min(0.72, (token.lightIntensity * token.reflectionStrength * 0.2) / 2))
    : 0;
  const innerGlowOpacity = Math.max(0.02, Math.min(0.18, token.innerColorWhite * 0.16));
  return {
    tokenName,
    token,
    level,
    tuning,
    role,
    blurRadiusDp,
    edgeWidthDp,
    tintAlpha,
    edgeTexture,
    edgeHighlightOpacity,
    innerGlowOpacity,
    darker: token.darker,
    saturation: token.saturation,
    refractionScale: level === "SOFT" || level === "LIQUID" ? tuning.refractionScale : 0,
    edgeHighlight: tuning.edgeHighlight,
    glassEffectsEnabled: tuning.glassEffectsEnabled,
  };
}

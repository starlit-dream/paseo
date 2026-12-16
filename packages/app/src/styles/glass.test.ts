import { describe, expect, it } from "vitest";
import {
  DEFAULT_GLASS_TOKEN_BY_ROLE,
  GLASS_TOKENS,
  GLASS_TUNINGS,
  glassPxToDp,
  resolveGlassAppearance,
  resolveGlassBlurIntensity,
  resolveGlassEdgeBandWidth,
  resolveGlassEdgeTexture,
  resolveGlassTextShadow,
} from "./glass";

describe("SoftGlass tokens", () => {
  it("ports all 13 GlassToken presets", () => {
    expect(Object.keys(GLASS_TOKENS)).toHaveLength(13);
    expect(GLASS_TOKENS.COMMON_SMALL_REGULAR).toMatchObject({
      edgePx: 18,
      thicknessPx: 100,
      smallBlurPx: 8,
      bigBlurPx: 500,
    });
    expect(GLASS_TOKENS.TINT_BLACK_HEAVY.edgePx).toBe(72);
    expect(glassPxToDp(60)).toBe(20);
  });

  it("keeps one tuning table per material level", () => {
    expect(GLASS_TUNINGS.SOFT).toMatchObject({
      blurDp: 6,
      panelBlurDp: 12,
      dialogBlurDp: 16,
      sheetBlurDp: 24,
      refractionScale: 1,
      edgeHighlight: true,
      glassEffectsEnabled: true,
    });
    expect(GLASS_TUNINGS.LIQUID).toMatchObject({
      blurDp: 4,
      panelBlurDp: 8,
      dialogBlurDp: 12,
      sheetBlurDp: 20,
    });
    expect(GLASS_TUNINGS.FROSTED).toMatchObject({
      refractionScale: 0,
      edgeHighlight: false,
      glassEffectsEnabled: true,
    });
    expect(GLASS_TUNINGS.NONE).toMatchObject({
      blurDp: 0,
      glassEffectsEnabled: false,
    });
  });

  it("resolves role defaults and degrades NONE to an opaque solid", () => {
    const panel = resolveGlassAppearance({ role: "panel", scheme: "dark" });
    expect(panel.tokenName).toBe(DEFAULT_GLASS_TOKEN_BY_ROLE.panel);
    expect(panel.blurRadiusDp).toBeGreaterThan(0);
    expect(panel.edgeHighlightOpacity).toBeGreaterThan(0);

    const none = resolveGlassAppearance({ role: "panel", level: "NONE", scheme: "dark" });
    expect(none.blurRadiusDp).toBe(0);
    expect(none.tintAlpha).toBe(1);
    expect(none.glassEffectsEnabled).toBe(false);
    expect(none.edgeHighlightOpacity).toBe(0);
  });

  it("uses low-alpha tints with the 0.22 floor and stricter edge bands", () => {
    const lightControl = resolveGlassAppearance({ role: "control", scheme: "light" });
    const darkControl = resolveGlassAppearance({ role: "control", scheme: "dark" });
    const lightPanel = resolveGlassAppearance({ role: "panel", scheme: "light" });
    const darkPanel = resolveGlassAppearance({ role: "panel", scheme: "dark" });
    const lightDialog = resolveGlassAppearance({ role: "dialog", scheme: "light" });
    const darkDialog = resolveGlassAppearance({ role: "dialog", scheme: "dark" });
    const lightSheet = resolveGlassAppearance({ role: "sheet", scheme: "light" });
    const darkSheet = resolveGlassAppearance({ role: "sheet", scheme: "dark" });

    expect(lightControl.tintAlpha).toBeCloseTo(0.24);
    expect(darkControl.tintAlpha).toBeCloseTo(0.22);
    expect(lightPanel.tintAlpha).toBeCloseTo(0.22);
    expect(darkPanel.tintAlpha).toBeCloseTo(0.22);
    expect(lightDialog.tintAlpha).toBeCloseTo(0.38);
    expect(darkDialog.tintAlpha).toBeCloseTo(0.3);
    expect(lightSheet.tintAlpha).toBeCloseTo(0.4);
    expect(darkSheet.tintAlpha).toBeCloseTo(0.32);

    // Control token edge 18px -> 6dp clamps to 8dp; panel 60px -> 20dp clamps to 18dp.
    expect(lightControl.edgeWidthDp).toBe(8);
    expect(lightPanel.edgeWidthDp).toBe(18);
  });

  it("narrows the bevel band on short surfaces", () => {
    expect(resolveGlassEdgeBandWidth(18, 360, 48)).toBeCloseTo(9.6);
    expect(resolveGlassEdgeBandWidth(8, 160, 28)).toBeCloseTo(5.6);
    expect(resolveGlassEdgeBandWidth(18, 0, 0)).toBe(18);
  });

  it("keeps light and dark edge texture alphas inside the glass budget", () => {
    for (const scheme of ["light", "dark"] as const) {
      const settings = resolveGlassEdgeTexture(scheme, GLASS_TOKENS.COMMON_MEDIUM_REGULAR_DARK);
      expect(settings.highlightAlpha).toBeGreaterThanOrEqual(0.3);
      expect(settings.highlightAlpha).toBeLessThanOrEqual(0.4);
      expect(settings.shadowAlpha).toBeGreaterThanOrEqual(0.12);
      expect(settings.shadowAlpha).toBeLessThanOrEqual(0.18);
      expect(settings.noiseAlpha).toBeGreaterThanOrEqual(0.02);
      expect(settings.noiseAlpha).toBeLessThanOrEqual(0.04);
      expect(settings.cornerBoost).toBeGreaterThanOrEqual(1.2);
      expect(settings.cornerBoost).toBeLessThanOrEqual(1.6);
      expect(settings.coolAlpha).toBeLessThanOrEqual(0.08);
      expect(settings.warmAlpha).toBeLessThanOrEqual(0.08);
      expect(settings.grainCellDp).toBeGreaterThanOrEqual(2);
      expect(settings.grainCellDp).toBeLessThanOrEqual(3);
    }
  });

  it("adds a low-alpha 1px shadow for text on glass", () => {
    expect(resolveGlassTextShadow("light")).toEqual({
      textShadowColor: "rgba(0, 0, 0, 0.14)",
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 1,
    });
    expect(resolveGlassTextShadow("dark")).toEqual({
      textShadowColor: "rgba(0, 0, 0, 0.34)",
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 1,
    });
  });

  it("maps each material to one fixed native blur intensity", () => {
    expect(resolveGlassBlurIntensity(0)).toBe(0);
    expect(resolveGlassBlurIntensity(12)).toBe(48);
    expect(resolveGlassBlurIntensity(4)).toBe(32);
    expect(resolveGlassBlurIntensity(60)).toBe(100);

    const soft = resolveGlassAppearance({ role: "panel", level: "SOFT", scheme: "dark" });
    const liquid = resolveGlassAppearance({ role: "panel", level: "LIQUID", scheme: "dark" });
    expect(resolveGlassBlurIntensity(soft.blurRadiusDp)).toBeGreaterThanOrEqual(32);
    expect(resolveGlassBlurIntensity(liquid.blurRadiusDp)).toBeGreaterThanOrEqual(32);
    expect(resolveGlassBlurIntensity(soft.blurRadiusDp)).toBe(
      resolveGlassBlurIntensity(soft.blurRadiusDp),
    );
  });
});

import { describe, expect, it } from "vitest";
import {
  DEFAULT_GLASS_TOKEN_BY_ROLE,
  GLASS_TOKENS,
  GLASS_TUNINGS,
  glassPxToDp,
  resolveGlassAppearance,
  resolveGlassBlurIntensity,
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

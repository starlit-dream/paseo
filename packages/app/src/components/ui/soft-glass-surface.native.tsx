import { memo, useMemo, type ReactElement } from "react";
import { Platform, StyleSheet as RNStyleSheet, View } from "react-native";
import { BlurView, type BlurMethod } from "expo-blur";
import { withUnistyles } from "react-native-unistyles";
import { hexColorWithAlpha } from "@/utils/color";
import {
  GLASS_NO_BACKDROP_ALPHA_BOOST,
  resolveGlassAppearance,
  resolveGlassBlurIntensity,
} from "@/styles/glass";
import type { Theme } from "@/styles/theme";
import { useGlassBlurTarget } from "./glass-blur-target";
import { GlassEdgeTexture } from "./glass-edge-texture";
import type { SoftGlassSurfaceProps, SoftGlassThemeProps } from "./soft-glass-surface.types";

export type { SoftGlassSurfaceProps } from "./soft-glass-surface.types";

type BaseProps = SoftGlassSurfaceProps & SoftGlassThemeProps;

const absoluteFill = { position: "absolute" as const, top: 0, right: 0, bottom: 0, left: 0 };
const ANDROID_BLUR_METHOD: BlurMethod = "dimezisBlurViewSdk31Plus";

function androidSupportsBackdrop(): boolean {
  const version =
    typeof Platform.Version === "number" ? Platform.Version : Number(Platform.Version);
  return version >= 31;
}

/**
 * SoftGlass-inspired surface on native:
 *  1. A real view-level blur (`expo-blur`) clipped by the surface corners. On iOS the
 *     system visual effect view samples what is behind it; on Android API 31+ the
 *     Dimezis BlurView samples an explicit `BlurTargetView` (the content behind the
 *     header/composer/overlay). Older Android and missing targets degrade to a
 *     translucent solid.
 *  2. SoftGlass token-driven tint, directional bevel highlight and bottom inner glow
 *     painted as cheap static views above the blur.
 *  3. Per-corner radius (continuous curve on iOS via `borderCurve`) as the clip mask.
 *
 * The blur radius is fixed per material/role/token, never animated. Avoid mounting
 * this over high-churn list rows; pass `blur={false}` for those.
 */
const SoftGlassSurfaceBase = memo(function SoftGlassSurfaceBase({
  children,
  style,
  token,
  level,
  role = "panel",
  radius = 22,
  corners,
  blur = true,
  blurTarget,
  scheme,
  surfaceTint,
  dialogTint,
  borderColor,
  highlightColor,
  shadowColor,
  ...props
}: BaseProps): ReactElement {
  const contextTarget = useGlassBlurTarget();
  const target = blurTarget !== undefined ? blurTarget : contextTarget;
  const appearance = useMemo(
    () => resolveGlassAppearance({ token, level, role, scheme }),
    [token, level, role, scheme],
  );
  const tint = role === "dialog" || role === "sheet" ? dialogTint : surfaceTint;
  const isAndroid = Platform.OS === "android";
  const canBackdrop =
    blur &&
    appearance.glassEffectsEnabled &&
    appearance.blurRadiusDp > 0 &&
    (!isAndroid || (androidSupportsBackdrop() && target != null));
  const blurIntensity = useMemo(
    () => resolveGlassBlurIntensity(appearance.blurRadiusDp),
    [appearance.blurRadiusDp],
  );

  const cornerStyle = useMemo(
    () =>
      corners
        ? {
            borderTopLeftRadius: corners.topLeft ?? radius,
            borderTopRightRadius: corners.topRight ?? radius,
            borderBottomRightRadius: corners.bottomRight ?? radius,
            borderBottomLeftRadius: corners.bottomLeft ?? radius,
            borderCurve: "continuous" as const,
          }
        : { borderRadius: radius, borderCurve: "continuous" as const },
    [corners, radius],
  );

  // Without a live backdrop, add opacity so text stays legible over busy content.
  const tintAlpha = canBackdrop
    ? appearance.tintAlpha
    : Math.min(1, appearance.tintAlpha + GLASS_NO_BACKDROP_ALPHA_BOOST);
  const tintColor = hexColorWithAlpha(tint, tintAlpha);
  const highlight = hexColorWithAlpha(highlightColor, appearance.edgeHighlightOpacity);
  const glow = hexColorWithAlpha(highlightColor, appearance.innerGlowOpacity);
  const hairline = hexColorWithAlpha(borderColor, scheme === "dark" ? 0.34 : 0.22);

  const surfaceStyle = useMemo(
    () => [
      styles.base,
      cornerStyle,
      {
        backgroundColor: canBackdrop ? "transparent" : tintColor,
        shadowColor,
        shadowOpacity: appearance.level === "NONE" ? 0 : 1,
      },
      style,
    ],
    [appearance.level, canBackdrop, cornerStyle, shadowColor, style, tintColor],
  );
  const blurStyle = useMemo(() => [styles.blur, cornerStyle], [cornerStyle]);

  return (
    <View {...props} style={surfaceStyle}>
      <GlassEffectLayers
        canBackdrop={canBackdrop}
        blurIntensity={blurIntensity}
        blurStyle={blurStyle}
        isAndroid={isAndroid}
        target={target}
        scheme={scheme}
        tintColor={tintColor}
        hairline={hairline}
        edgeHighlight={appearance.edgeHighlight}
        showEdgeTexture={appearance.glassEffectsEnabled && appearance.edgeHighlight}
        edgeTexture={appearance.edgeTexture}
        edgeWidthDp={appearance.edgeWidthDp}
        radius={radius}
        corners={corners}
        highlight={highlight}
        glow={glow}
      />
      {children}
    </View>
  );
});

function GlassEffectLayers({
  canBackdrop,
  blurIntensity,
  blurStyle,
  isAndroid,
  target,
  scheme,
  tintColor,
  hairline,
  edgeHighlight,
  showEdgeTexture,
  edgeTexture,
  edgeWidthDp,
  radius,
  corners,
  highlight,
  glow,
}: {
  canBackdrop: boolean;
  blurIntensity: number;
  blurStyle: object;
  isAndroid: boolean;
  target: SoftGlassSurfaceProps["blurTarget"] | null;
  scheme: "light" | "dark";
  tintColor: string;
  hairline: string;
  edgeHighlight: boolean;
  showEdgeTexture: boolean;
  edgeTexture: ReturnType<typeof resolveGlassAppearance>["edgeTexture"];
  edgeWidthDp: number;
  radius: number;
  corners: SoftGlassSurfaceProps["corners"];
  highlight: string;
  glow: string;
}) {
  return (
    <>
      {canBackdrop ? (
        <BlurView
          pointerEvents="none"
          style={blurStyle}
          tint={scheme === "dark" ? "systemUltraThinMaterialDark" : "systemUltraThinMaterial"}
          intensity={blurIntensity}
          {...(isAndroid
            ? { blurMethod: ANDROID_BLUR_METHOD, blurTarget: target ?? undefined }
            : {})}
        />
      ) : null}
      {canBackdrop ? (
        <View pointerEvents="none" style={[styles.fill, { backgroundColor: tintColor }]} />
      ) : null}
      {showEdgeTexture ? (
        <GlassEdgeTexture
          radius={radius}
          corners={corners}
          edgeWidthDp={edgeWidthDp}
          scheme={scheme}
          settings={edgeTexture}
        />
      ) : null}
      <View
        pointerEvents="none"
        style={[styles.fill, styles.hairline, { borderColor: hairline }]}
      />
      {edgeHighlight ? (
        <>
          <View
            pointerEvents="none"
            style={[
              styles.fill,
              styles.topHighlight,
              { borderTopColor: highlight, borderLeftColor: highlight },
            ]}
          />
          <View
            pointerEvents="none"
            style={[styles.fill, styles.bottomInnerGlow, { borderBottomColor: glow }]}
          />
        </>
      ) : null}
    </>
  );
}

const styles = RNStyleSheet.create({
  base: {
    position: "relative",
    overflow: "hidden",
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 22,
    elevation: 6,
  },
  blur: {
    ...absoluteFill,
  },
  fill: {
    ...absoluteFill,
  },
  topHighlight: {
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  bottomInnerGlow: {
    borderBottomWidth: 1,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  hairline: {
    borderWidth: 1,
  },
});

const glassThemeMapping = (theme: Theme): SoftGlassThemeProps => ({
  scheme: theme.colorScheme,
  surfaceTint: theme.colors.surfaceContainer,
  dialogTint: theme.colors.surface0,
  borderColor: theme.colors.borderAccent,
  highlightColor: theme.colors.palette.white,
  shadowColor: theme.colors.palette.black,
});

const ThemedSoftGlassSurface = withUnistyles(SoftGlassSurfaceBase, glassThemeMapping);

export function SoftGlassSurface(props: SoftGlassSurfaceProps): ReactElement {
  return <ThemedSoftGlassSurface {...props} />;
}

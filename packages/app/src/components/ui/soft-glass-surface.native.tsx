import { useCallback, useMemo, useState, type ReactElement } from "react";
import { Platform, View, type LayoutChangeEvent } from "react-native";
import { BackdropBlur, Canvas, LinearGradient, Path, Skia, vec } from "@shopify/react-native-skia";
import { StyleSheet, withUnistyles } from "react-native-unistyles";
import { hexColorWithAlpha } from "@/utils/color";
import { resolveGlassAppearance } from "@/styles/glass";
import { squirclePathData } from "@/styles/squircle";
import type { Theme } from "@/styles/theme";
import type { SoftGlassSurfaceProps, SoftGlassThemeProps } from "./soft-glass-surface.types";

export type { SoftGlassSurfaceProps } from "./soft-glass-surface.types";

type BaseProps = SoftGlassSurfaceProps & SoftGlassThemeProps;

const absoluteFill = { position: "absolute" as const, top: 0, right: 0, bottom: 0, left: 0 };
const pathStrokeStyle = "stroke" as const;

function supportsNativeBackdrop(): boolean {
  if (Platform.OS !== "android") return true;
  return typeof Platform.Version === "number"
    ? Platform.Version >= 31
    : Number(Platform.Version) >= 31;
}

/**
 * SoftGlass-inspired surface on native:
 *  1. miuix G2 continuous-corner path (squircle) as clip/mask;
 *  2. Skia backdrop blur inside that path (RN Skia's equivalent of miuix-blur's
 *     recorded layer + BlurEffect; the recording is the native backdrop itself,
 *     so fixed/floating layers pay one blur pass and scrolling lists can opt out);
 *  3. SoftGlass token-driven tint, bottom inner glow and a directional bevel
 *     stroke built from the GlassToken reflection/light values.
 *
 * True Snell displacement needs a recorded backdrop texture and a runtime
 * shader. RN Skia exposes neither portably, so the bevel is approximated with
 * layered gradients and the token's refraction thickness scales the highlight
 * width. Old Android (no RenderEffect backdrop) and NONE/`blur={false}`
 * degrade to the translucent solid below.
 */
function SoftGlassSurfaceBase({
  children,
  style,
  token,
  level,
  role = "panel",
  radius = 22,
  corners,
  blur = true,
  scheme,
  surfaceTint,
  dialogTint,
  borderColor,
  highlightColor,
  shadowColor,
  onLayout,
  ...props
}: BaseProps): ReactElement {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const appearance = useMemo(
    () => resolveGlassAppearance({ token, level, role, scheme }),
    [token, level, role, scheme],
  );
  const tint = role === "dialog" || role === "sheet" ? dialogTint : surfaceTint;
  const canBackdrop =
    blur &&
    appearance.glassEffectsEnabled &&
    appearance.blurRadiusDp > 0 &&
    supportsNativeBackdrop();
  const canDraw = canBackdrop && size.width > 0 && size.height > 0;
  const path = useMemo(() => {
    if (!canDraw) return null;
    return Skia.Path.MakeFromSVGString(
      squirclePathData(size.width, size.height, corners ?? radius),
    );
  }, [canDraw, corners, radius, size.height, size.width]);

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      onLayout?.(event);
      const { width, height } = event.nativeEvent.layout;
      setSize((current) => {
        if (Math.abs(current.width - width) < 0.5 && Math.abs(current.height - height) < 0.5) {
          return current;
        }
        return { width, height };
      });
    },
    [onLayout],
  );

  const tintColor = hexColorWithAlpha(tint, appearance.tintAlpha);
  const highlight = hexColorWithAlpha(highlightColor, appearance.edgeHighlightOpacity);
  const highlightZero = hexColorWithAlpha(highlightColor, 0);
  const glow = hexColorWithAlpha(highlightColor, appearance.innerGlowOpacity);
  const edgeWidth = Math.min(
    appearance.edgeWidthDp,
    Math.max(1, Math.min(size.width, size.height) / 2),
  );

  const surfaceStyle = useMemo(
    () => [
      styles.base,
      {
        borderRadius: radius,
        backgroundColor: canDraw ? "transparent" : tintColor,
        borderColor: canDraw
          ? "transparent"
          : hexColorWithAlpha(borderColor, scheme === "dark" ? 0.34 : 0.22),
        shadowColor,
        shadowOpacity: appearance.level === "NONE" ? 0 : 1,
      },
      style,
    ],
    [appearance.level, borderColor, canDraw, radius, scheme, shadowColor, style, tintColor],
  );

  return (
    <View {...props} style={surfaceStyle} onLayout={handleLayout}>
      {path ? (
        <Canvas pointerEvents="none" style={absoluteFill}>
          <BackdropBlur blur={appearance.blurRadiusDp} clip={path}>
            <Path path={path} color={tintColor}>
              <LinearGradient
                start={vec(0, 0)}
                end={vec(size.width, size.height)}
                colors={[
                  hexColorWithAlpha(highlightColor, appearance.tintAlpha * 0.12),
                  highlightZero,
                ]}
              />
            </Path>
          </BackdropBlur>
          {appearance.edgeHighlight ? (
            <Path path={path} style={pathStrokeStyle} strokeWidth={1.2}>
              <LinearGradient
                start={vec(0, 0)}
                end={vec(size.width, size.height)}
                colors={[highlight, highlightZero, highlight]}
                positions={[0, 0.5, 1]}
              />
            </Path>
          ) : null}
          <Path
            path={path}
            style={pathStrokeStyle}
            strokeWidth={Math.max(1, edgeWidth * 0.12)}
            opacity={0.32}
          >
            <LinearGradient
              start={vec(0, 0)}
              end={vec(0, size.height)}
              colors={[highlightZero, glow]}
            />
          </Path>
          <Path
            path={path}
            color={hexColorWithAlpha(borderColor, 0.18)}
            style={pathStrokeStyle}
            strokeWidth={1}
          />
        </Canvas>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create(() => ({
  base: {
    position: "relative",
    borderWidth: 1,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 22,
    elevation: 6,
  },
}));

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

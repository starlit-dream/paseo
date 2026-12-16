import { useMemo, type ReactElement } from "react";
import { View } from "react-native";
import { StyleSheet, withUnistyles } from "react-native-unistyles";
import { hexColorWithAlpha } from "@/utils/color";
import { resolveGlassAppearance } from "@/styles/glass";
import type { Theme } from "@/styles/theme";
import type { SoftGlassSurfaceProps, SoftGlassThemeProps } from "./soft-glass-surface.types";

export type { SoftGlassSurfaceProps } from "./soft-glass-surface.types";

type BaseProps = SoftGlassSurfaceProps & SoftGlassThemeProps;

/**
 * Web/test/old-platform fallback: the same tint, edge and radius geometry as the
 * Skia path, painted as a translucent solid so it stays legible with no GPU
 * backdrop read. Native replaces this module with `soft-glass-surface.native.tsx`.
 */
function SoftGlassSurfaceBase({
  children,
  style,
  token,
  level,
  role = "panel",
  radius = 22,
  corners: _corners,
  blur = true,
  scheme,
  surfaceTint,
  dialogTint,
  borderColor,
  highlightColor,
  shadowColor,
  ...props
}: BaseProps): ReactElement {
  const appearance = useMemo(
    () => resolveGlassAppearance({ token, level, role, scheme }),
    [token, level, role, scheme],
  );
  const tint = role === "dialog" || role === "sheet" ? dialogTint : surfaceTint;
  const surfaceStyle = useMemo(
    () => [
      styles.base,
      {
        borderRadius: radius,
        backgroundColor:
          appearance.level === "NONE"
            ? tint
            : hexColorWithAlpha(tint, Math.min(1, appearance.tintAlpha + (blur ? 0 : 0.12))),
        borderColor: hexColorWithAlpha(highlightColor, appearance.edgeHighlightOpacity),
        shadowColor,
        shadowOpacity: appearance.level === "NONE" ? 0 : 1,
      },
      style,
    ],
    [appearance, blur, highlightColor, radius, shadowColor, style, tint],
  );

  return (
    <View {...props} style={surfaceStyle}>
      <View
        pointerEvents="none"
        style={[
          styles.fallbackEdge,
          {
            borderColor: hexColorWithAlpha(borderColor, scheme === "dark" ? 0.34 : 0.22),
          },
        ]}
      />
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
  fallbackEdge: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderWidth: 1,
    pointerEvents: "none",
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

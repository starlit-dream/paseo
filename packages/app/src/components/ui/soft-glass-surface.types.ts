import type { ReactNode, RefObject } from "react";
import type { StyleProp, View, ViewProps, ViewStyle } from "react-native";
import type { GlassMaterialLevel, GlassSurfaceRole, GlassTokenName } from "@/styles/glass";
import type { SquircleCornerRadii } from "@/styles/squircle";

export interface SoftGlassSurfaceProps extends Omit<ViewProps, "style" | "children" | "role"> {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** SoftGlass GlassToken preset. Defaults to the role's token from the theme. */
  token?: GlassTokenName;
  /** Material quality level. `NONE` is the solid fallback. */
  level?: GlassMaterialLevel;
  /** Where the panel sits, which selects blur budget and default token. */
  role?: GlassSurfaceRole;
  /** Continuous corner radius. `corners` overrides individual corners. */
  radius?: number;
  corners?: SquircleCornerRadii;
  /**
   * Set false for surfaces over scrolling lists or other high-churn backdrops.
   * The surface keeps its tint, border and highlight, without a live backdrop.
   */
  blur?: boolean;
  /**
   * Android content region this surface samples, from a `GlassBlurTargetView`.
   * Defaults to the nearest `GlassBlurTargetProvider`; overlays pass the root target.
   */
  blurTarget?: RefObject<View | null> | null;
  /** Accessible label when the surface itself is a meaningful container. */
  accessibilityLabel?: string;
}

/** Internal props injected by withUnistyles so leaves never call useUnistyles(). */
export interface SoftGlassThemeProps {
  scheme: "light" | "dark";
  surfaceTint: string;
  dialogTint: string;
  borderColor: string;
  highlightColor: string;
  shadowColor: string;
}

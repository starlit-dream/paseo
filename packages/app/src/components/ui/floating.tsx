import { forwardRef, useMemo, type ComponentProps, type ReactElement, type ReactNode } from "react";
import {
  ScrollView,
  StyleSheet,
  type ScrollViewProps,
  type StyleProp,
  type View,
  type ViewStyle,
} from "react-native";
import Animated from "react-native-reanimated";
import { inlineUnistylesStyle } from "@/styles/unistyles-inline-style";
import { SoftGlassSurface } from "@/components/ui/soft-glass-surface";
import { useOverlayGlassBlurTarget } from "@/components/ui/glass-blur-target";
import type { GlassMaterialLevel, GlassSurfaceRole, GlassTokenName } from "@/styles/glass";

export interface FloatingSurfaceProps extends Omit<ComponentProps<typeof Animated.View>, "style"> {
  frameStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  /** Paint a reusable SoftGlass backdrop under the floating content. */
  glass?: boolean;
  glassToken?: GlassTokenName;
  glassLevel?: GlassMaterialLevel;
  glassRole?: GlassSurfaceRole;
  glassRadius?: number;
}

export const FloatingSurface = forwardRef<View, FloatingSurfaceProps>(function FloatingSurface(
  {
    frameStyle,
    style,
    glass = false,
    glassToken,
    glassLevel,
    glassRole = "panel",
    glassRadius = 20,
    children,
    ...props
  },
  ref,
): ReactElement {
  const inlineFrameStyle = useMemo(() => {
    const flattened = StyleSheet.flatten(frameStyle);
    return flattened ? inlineUnistylesStyle(stripUnistylesMetadata(flattened)) : undefined;
  }, [frameStyle]);
  const surfaceStyle = useMemo(
    () => appendStyle(style, inlineFrameStyle),
    [inlineFrameStyle, style],
  );
  const blurTarget = useOverlayGlassBlurTarget();
  return (
    <Animated.View {...props} ref={ref} style={surfaceStyle}>
      {glass ? (
        <SoftGlassSurface
          pointerEvents="none"
          token={glassToken}
          level={glassLevel}
          role={glassRole}
          radius={glassRadius}
          blurTarget={blurTarget}
          style={softGlassFill}
        />
      ) : null}
      {children as ReactNode}
    </Animated.View>
  );
});

const softGlassFill = { position: "absolute" as const, top: 0, right: 0, bottom: 0, left: 0 };

export interface FloatingScrollViewProps {
  bounces?: boolean;
  children: ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
  keyboardShouldPersistTaps?: ScrollViewProps["keyboardShouldPersistTaps"];
  showsVerticalScrollIndicator?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function FloatingScrollView({
  bounces,
  children,
  contentContainerStyle,
  keyboardShouldPersistTaps,
  showsVerticalScrollIndicator,
  style,
}: FloatingScrollViewProps): ReactElement {
  const inlineStyle = useMemo(() => {
    const flattened = StyleSheet.flatten(style);
    return flattened ? inlineUnistylesStyle(stripUnistylesMetadata(flattened)) : undefined;
  }, [style]);

  return (
    <ScrollView
      bounces={bounces}
      contentContainerStyle={contentContainerStyle}
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      style={inlineStyle}
    >
      {children}
    </ScrollView>
  );
}

function appendStyle(
  style: StyleProp<ViewStyle>,
  extraStyle: ViewStyle | undefined,
): StyleProp<ViewStyle> {
  if (!extraStyle) {
    return style;
  }
  if (Array.isArray(style)) {
    return [...style, extraStyle];
  }
  return [style, extraStyle];
}

function stripUnistylesMetadata(style: ViewStyle): ViewStyle {
  const cleanStyle: Record<string, unknown> = { ...style };
  for (const key of Object.keys(cleanStyle)) {
    if (key.startsWith("unistyles_")) {
      delete cleanStyle[key];
    }
  }
  return cleanStyle as ViewStyle;
}

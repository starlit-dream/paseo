import { useCallback, useMemo } from "react";
import {
  Pressable,
  View,
  type GestureResponderEvent,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  withSpring,
} from "react-native-reanimated";
import { StyleSheet, withUnistyles } from "react-native-unistyles";
import { switchGeometryForLayout, type SwitchGeometry } from "@/components/ui/control-geometry";
import { useContainedControlSize } from "@/components/ui/control-size";
import { useIsCompactFormFactor } from "@/constants/layout";
import type { Theme } from "@/styles/theme";
import { MOTION, toSpringConfig } from "@/styles/motion";

interface SwitchProps {
  /**
   * `null` while the value is not known yet, such as while it loads from a host. The switch's space
   * stays reserved and empty, so the switch takes it when the value arrives and nothing moves.
   */
  value: boolean | null;
  onValueChange?: (value: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

interface SwitchTrackProps {
  value: boolean;
  geometry: SwitchGeometry;
  trackOffColor: string;
  trackOnColor: string;
  thumbOffColor: string;
  thumbOnColor: string;
}

// Worklets run on the UI thread and cannot call imported JS functions, so resolve the
// config once on the JS thread and capture the plain object in the derived value.
const SWITCH_SPRING_CONFIG = toSpringConfig(MOTION.spring.pager);

function SwitchTrack({
  value,
  geometry,
  trackOffColor,
  trackOnColor,
  thumbOffColor,
  thumbOnColor,
}: SwitchTrackProps) {
  const reduceMotion = useReducedMotion();
  const progress = useDerivedValue(() => {
    const target = value ? 1 : 0;
    return reduceMotion ? target : withSpring(target, SWITCH_SPRING_CONFIG);
  });

  const trackAnimatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], [trackOffColor, trackOnColor]),
  }));

  const { thumbTravel } = geometry;
  const thumbAnimatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], [thumbOffColor, thumbOnColor]),
    transform: [{ translateX: progress.value * thumbTravel }],
  }));

  const trackSize = useMemo(
    () => ({
      width: geometry.trackWidth,
      height: geometry.trackHeight,
      borderRadius: geometry.trackHeight / 2,
      padding: (geometry.trackHeight - geometry.thumbSize) / 2,
    }),
    [geometry],
  );
  const thumbSize = useMemo(
    () => ({
      width: geometry.thumbSize,
      height: geometry.thumbSize,
      borderRadius: geometry.thumbSize / 2,
    }),
    [geometry],
  );
  const trackStyle = useMemo(
    () => [styles.switchTrack, trackSize, trackAnimatedStyle],
    [trackSize, trackAnimatedStyle],
  );
  const thumbStyle = useMemo(
    () => [thumbSize, styles.thumb, thumbAnimatedStyle],
    [thumbSize, thumbAnimatedStyle],
  );

  return (
    <Animated.View style={trackStyle}>
      <Animated.View style={thumbStyle} />
    </Animated.View>
  );
}

const ThemedSwitchTrack = withUnistyles(SwitchTrack, (theme: Theme) => ({
  trackOffColor: theme.colors.surface3,
  trackOnColor: theme.colors.accent,
  thumbOffColor: theme.colors.palette.white,
  thumbOnColor: theme.colors.accentForeground,
}));

export function Switch({
  value,
  onValueChange,
  disabled = false,
  accessibilityLabel,
  testID,
  style,
}: SwitchProps) {
  const handlePress = useCallback(
    (event: GestureResponderEvent) => {
      event.stopPropagation();
      if (disabled || value === null) return;
      onValueChange?.(!value);
    },
    [disabled, onValueChange, value],
  );

  const size = useContainedControlSize() ?? "md";
  const isCompact = useIsCompactFormFactor();
  const geometry = useMemo(() => switchGeometryForLayout(size, isCompact), [size, isCompact]);

  const accessibilityState = useMemo(
    () => ({ checked: value === true, disabled }),
    [value, disabled],
  );
  const pressableStyle = useMemo(
    () => [
      styles.switchControl,
      // The press area is a full control tall and grows out of the track; the layout only sees
      // the track.
      {
        minHeight: geometry.hitHeight,
        marginVertical: (geometry.trackHeight - geometry.hitHeight) / 2,
      },
      disabled ? styles.disabled : null,
      style,
    ],
    [disabled, geometry.hitHeight, geometry.trackHeight, style],
  );
  const unknownStyle = useMemo(
    () => [{ width: geometry.trackWidth, minHeight: geometry.trackHeight }, style],
    [geometry.trackWidth, geometry.trackHeight, style],
  );

  if (value === null) return <View style={unknownStyle} testID={testID} />;

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="switch"
      accessibilityState={accessibilityState}
      accessibilityLabel={accessibilityLabel}
      aria-checked={value}
      testID={testID}
      style={pressableStyle}
    >
      <ThemedSwitchTrack value={value} geometry={geometry} />
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => {
  return {
    switchControl: {
      justifyContent: "center",
    },
    switchTrack: {
      justifyContent: "center",
      borderWidth: theme.borderWidth[1],
      borderColor: theme.colors.borderAccent,
    },
    thumb: {
      shadowColor: "rgba(0, 0, 0, 0.28)",
      shadowOffset: { width: 0, height: 2 },
      shadowRadius: 4,
      shadowOpacity: 1,
      elevation: 3,
    },
    disabled: {
      opacity: theme.opacity[50],
    },
  };
});

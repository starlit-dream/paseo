import { useEffect, type ReactElement } from "react";
import { StyleSheet as RNStyleSheet, type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { withUnistyles } from "react-native-unistyles";
import { MOTION } from "@/styles/motion";
import type { Theme } from "@/styles/theme";

interface FocusRingThemeProps {
  borderColor: string;
  defaultRadius: number;
}

interface FocusRingProps extends FocusRingThemeProps {
  active: boolean;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

function FocusRingBase({
  active,
  radius,
  borderColor,
  defaultRadius,
  style,
  testID,
}: FocusRingProps): ReactElement {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(active ? 1 : 0);
  useEffect(() => {
    const target = active ? 1 : 0;
    if (reduceMotion) {
      progress.value = target;
      return;
    }
    progress.value = withTiming(target, {
      duration: MOTION.duration.content,
      easing: Easing.bezier(
        MOTION.easing.emphasized[0],
        MOTION.easing.emphasized[1],
        MOTION.easing.emphasized[2],
        MOTION.easing.emphasized[3],
      ),
    });
  }, [active, progress, reduceMotion]);
  const animatedStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
  return (
    <Animated.View
      pointerEvents="none"
      testID={testID}
      style={[
        ringStatic.ring,
        { borderColor, borderRadius: radius ?? defaultRadius },
        style,
        animatedStyle,
      ]}
    />
  );
}

const ringStatic = RNStyleSheet.create({
  ring: {
    position: "absolute",
    top: -1,
    right: -1,
    bottom: -1,
    left: -1,
    borderWidth: 1,
  },
});

const ThemedFocusRing = withUnistyles(FocusRingBase, (theme: Theme) => ({
  borderColor: theme.colors.surface4,
  defaultRadius: theme.borderRadius.lg,
}));

export function FocusRing(props: Omit<FocusRingProps, keyof FocusRingThemeProps>): ReactElement {
  return <ThemedFocusRing {...props} />;
}

import { useCallback } from "react";
import {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { MOTION, toSpringConfig } from "@/styles/motion";

/**
 * One-shot press feedback shared by buttons, segments and toolbar controls.
 * Runs on Reanimated's UI thread; reduced motion disables the spring entirely.
 */
export function usePressScale(scale: number = MOTION.scale.press) {
  const active = useSharedValue(0);
  const reduceMotion = useReducedMotion();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - active.value * (1 - scale) }],
  }));

  const onPressIn = useCallback(() => {
    active.value = reduceMotion ? 0 : withSpring(1, toSpringConfig(MOTION.spring.press));
  }, [active, reduceMotion]);

  const onPressOut = useCallback(() => {
    active.value = reduceMotion ? 0 : withSpring(0, toSpringConfig(MOTION.spring.press));
  }, [active, reduceMotion]);

  return { animatedStyle, onPressIn, onPressOut };
}

import { Stack } from "expo-router/js-stack";
import type {
  StackCardInterpolationProps,
  StackCardStyleInterpolator,
  StackNavigationOptions,
} from "expo-router/js-stack";
import {
  isValidElement,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  useCallback,
  useMemo,
} from "react";
import { Easing } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { withUnistyles } from "react-native-unistyles";
import { AppearanceStyleBoundary } from "@/components/appearance-style-boundary";
import { MOTION } from "@/styles/motion";

type NavigatorScreenOptions = Exclude<
  NonNullable<ComponentProps<typeof Stack>["screenOptions"]>,
  (...args: never[]) => unknown
>;

interface ThemedStackBaseProps {
  backgroundColor: string;
  children?: ReactNode;
  screenOptions?: NavigatorScreenOptions;
  // Screens whose content is another navigator. That navigator owns its own screens' appearance
  // boundary; wrapping it here would remount it.
  nestedNavigatorScreens?: readonly string[];
  /** Screens with retained lifetime owners update appearance at their own leaves. */
  screenOwnedAppearance?: readonly string[];
}

interface ScreenContent {
  route: { name: string };
  children: ReactNode;
}

function bezier(curve: readonly [number, number, number, number]) {
  return Easing.bezier(curve[0], curve[1], curve[2], curve[3]);
}

/**
 * Push/pop transition: the incoming card slides in while the card beneath recedes slightly and
 * dims, using the NexioSchedule enter/exit curves. Only transform + opacity are interpolated so
 * the whole transition runs on the native animation driver.
 */
const pushCardStyleInterpolator: StackCardStyleInterpolator = ({
  current,
  next,
  layouts,
}: StackCardInterpolationProps) => {
  const width = layouts.screen.width;
  const translateX = current.progress.interpolate({
    inputRange: [0, 1],
    outputRange: [width, 0],
    extrapolate: "clamp",
  });
  const opacity = current.progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.94, 1],
    extrapolate: "clamp",
  });
  const previousTranslateX = next
    ? next.progress.interpolate({
        inputRange: [0, 1],
        outputRange: [0, -width * 0.08],
        extrapolate: "clamp",
      })
    : 0;
  return {
    cardStyle: {
      opacity,
      transform: [{ translateX }, { translateX: previousTranslateX }],
    },
    overlayStyle: {
      opacity: next
        ? next.progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 0.08],
            extrapolate: "clamp",
          })
        : 0,
    },
  };
};

/** Modal transition: fade + scale 0.96 -> 1. */
const modalCardStyleInterpolator: StackCardStyleInterpolator = ({
  current,
}: StackCardInterpolationProps) => {
  const scale = current.progress.interpolate({
    inputRange: [0, 1],
    outputRange: [MOTION.scale.modalEnter, 1],
    extrapolate: "clamp",
  });
  const opacity = current.progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });
  return {
    cardStyle: {
      opacity,
      transform: [{ scale }],
    },
  };
};

export const PUSH_TRANSITION_SPEC: NonNullable<StackNavigationOptions["transitionSpec"]> = {
  open: {
    animation: "timing",
    config: {
      duration: MOTION.tween.navigation,
      easing: bezier(MOTION.easing.emphasized),
    },
  },
  close: {
    animation: "timing",
    config: {
      duration: MOTION.tween.sheet,
      easing: bezier(MOTION.easing.accelerate),
    },
  },
};

export const MODAL_TRANSITION_SPEC: NonNullable<StackNavigationOptions["transitionSpec"]> = {
  open: {
    animation: "timing",
    config: {
      duration: MOTION.tween.dialog,
      easing: bezier(MOTION.easing.emphasized),
    },
  },
  close: {
    animation: "timing",
    config: {
      duration: MOTION.duration.content,
      easing: bezier(MOTION.easing.accelerate),
    },
  },
};

export { modalCardStyleInterpolator, pushCardStyleInterpolator };

function resolveTransitionConfig(
  screenOptions: NavigatorScreenOptions | undefined,
  isModal: boolean,
  reduceMotion: boolean,
): Pick<
  NavigatorScreenOptions,
  "animation" | "gestureDirection" | "transitionSpec" | "cardStyleInterpolator"
> {
  const gestureDirection = screenOptions?.gestureDirection ?? (isModal ? "vertical" : "horizontal");
  if (reduceMotion || screenOptions?.animation === "none") {
    return {
      animation: "none",
      gestureDirection,
      transitionSpec: screenOptions?.transitionSpec,
      cardStyleInterpolator: screenOptions?.cardStyleInterpolator,
    };
  }
  const defaultSpec = isModal ? MODAL_TRANSITION_SPEC : PUSH_TRANSITION_SPEC;
  const defaultInterpolator = isModal ? modalCardStyleInterpolator : pushCardStyleInterpolator;
  return {
    animation: screenOptions?.animation ?? "default",
    gestureDirection,
    transitionSpec: screenOptions?.transitionSpec ?? defaultSpec,
    cardStyleInterpolator: screenOptions?.cardStyleInterpolator ?? defaultInterpolator,
  };
}

function resolveThemedScreenOptions(
  screenOptions: NavigatorScreenOptions | undefined,
  backgroundColor: string,
  reduceMotion: boolean,
): NavigatorScreenOptions {
  const presentation = screenOptions?.presentation;
  const isModal = presentation === "modal" || presentation === "transparentModal";
  return {
    ...screenOptions,
    ...resolveTransitionConfig(screenOptions, isModal, reduceMotion),
    cardStyle: [{ backgroundColor }, screenOptions?.cardStyle],
  };
}

function ThemedStackBase({
  backgroundColor,
  children,
  screenOptions,
  nestedNavigatorScreens,
  screenOwnedAppearance,
}: ThemedStackBaseProps) {
  const reduceMotion = useReducedMotion();
  const themedScreenOptions = useMemo(
    () => resolveThemedScreenOptions(screenOptions, backgroundColor, reduceMotion),
    [backgroundColor, reduceMotion, screenOptions],
  );
  // Appearance changes remount each screen's content below the navigator, so the navigator
  // and its screen containers keep their identity. See docs/unistyles.md.
  const screenLayout = useCallback(
    ({ route, children: content }: ScreenContent): ReactElement => {
      if (
        (nestedNavigatorScreens?.includes(route.name) ||
          screenOwnedAppearance?.includes(route.name)) &&
        isValidElement(content)
      )
        return content;
      return <AppearanceStyleBoundary>{content}</AppearanceStyleBoundary>;
    },
    [nestedNavigatorScreens, screenOwnedAppearance],
  );

  return (
    <Stack screenOptions={themedScreenOptions} screenLayout={screenLayout}>
      {children}
    </Stack>
  );
}

export const ThemedStack = withUnistyles(ThemedStackBase, (theme) => ({
  backgroundColor: theme.colors.surface0,
}));

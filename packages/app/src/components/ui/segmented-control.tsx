import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Pressable,
  StyleSheet as RNStyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type PressableStateCallbackType,
} from "react-native";
import type { StyleProp, TextStyle, ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { StyleSheet, withUnistyles } from "react-native-unistyles";
import { usePressScale } from "@/hooks/use-press-scale";
import { MOTION, toSpringConfig } from "@/styles/motion";
import {
  createControlGeometry,
  controlIconSize,
  type ControlSize,
} from "@/components/ui/control-geometry";
import { useContainedControlSize } from "@/components/ui/control-size";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Theme } from "@/styles/theme";

type SegmentedControlIconRenderer = (props: { color: string; size: number }) => ReactNode;

export interface SegmentedControlOption<T extends string> {
  value: T;
  label: string;
  icon?: SegmentedControlIconRenderer;
  disabled?: boolean;
  testID?: string;
  /** Shown below the segment while the pointer is over it. */
  tooltip?: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedControlOption<T>[];
  value: T | null;
  onValueChange: (value: T) => void;
  size?: ControlSize;
  hideLabels?: boolean;
  /** Share the container's width equally between the segments, for a control that heads a surface. */
  fill?: boolean;
  /** Let the segments run onto more lines when they do not fit on one. */
  wrap?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

interface SegmentLayout {
  x: number;
  width: number;
}

interface SegmentIconProps {
  icon: SegmentedControlIconRenderer;
  iconSize: number;
  iconColor: string;
}

function SegmentIcon({ icon, iconSize, iconColor }: SegmentIconProps) {
  return <View style={styles.iconContainer}>{icon({ color: iconColor, size: iconSize })}</View>;
}

const ThemedSegmentIcon = withUnistyles(SegmentIcon);

const selectedIconMapping = (theme: Theme) => ({ iconColor: theme.colors.foreground });
const mutedIconMapping = (theme: Theme) => ({ iconColor: theme.colors.foregroundMuted });

interface SlidingSegmentIndicatorProps {
  x: number;
  width: number;
  visible: boolean;
  reduceMotion: boolean;
  backgroundColor: string;
  borderColor: string;
  shadowColor: string;
}

function SlidingSegmentIndicatorBase({
  x,
  width,
  visible,
  reduceMotion,
  backgroundColor,
  borderColor,
  shadowColor,
}: SlidingSegmentIndicatorProps) {
  const translateX = useSharedValue(x);
  useEffect(() => {
    translateX.value = reduceMotion ? x : withSpring(x, toSpringConfig(MOTION.spring.pager));
  }, [reduceMotion, translateX, x]);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));
  const positionStyle = useMemo(() => ({ width, opacity: visible ? 1 : 0 }), [visible, width]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        indicatorStatic.indicator,
        { backgroundColor, borderColor, shadowColor },
        positionStyle,
        animatedStyle,
      ]}
    />
  );
}

const ThemedSlidingSegmentIndicator = withUnistyles(
  SlidingSegmentIndicatorBase,
  (theme: Theme) => ({
    backgroundColor: theme.colors.surface3,
    borderColor: theme.colors.borderAccent,
    shadowColor: "rgba(0, 0, 0, 0.14)",
  }),
);

export function SegmentedControl<T extends string>({
  options,
  value,
  onValueChange,
  size: sizeProp,
  hideLabels = false,
  fill = false,
  wrap = false,
  style,
  testID,
}: SegmentedControlProps<T>) {
  const containedSize = useContainedControlSize();
  const size = sizeProp ?? containedSize ?? "md";
  const reduceMotion = useReducedMotion();
  const [layouts, setLayouts] = useState<Record<string, SegmentLayout>>({});
  const sizeStyles = {
    sm: { container: styles.containerSm, segment: styles.segmentSm, label: styles.labelSm },
    md: { container: styles.containerMd, segment: styles.segmentMd, label: styles.labelMd },
  }[size];
  const containerSizeStyle = sizeStyles.container;
  const segmentSizeStyle = sizeStyles.segment;
  const labelSizeStyle = sizeStyles.label;
  const iconSize = controlIconSize[size];

  const handleSegmentLayout = useCallback((optionValue: string, event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    setLayouts((current) => {
      const previous = current[optionValue];
      if (previous && Math.abs(previous.x - x) < 0.5 && Math.abs(previous.width - width) < 0.5) {
        return current;
      }
      return { ...current, [optionValue]: { x, width } };
    });
  }, []);

  const selectedLayout = value != null ? layouts[value] : undefined;
  const useSlidingIndicator = !wrap && selectedLayout != null;

  const containerStyle = useMemo(
    () => [styles.container, containerSizeStyle, styles.track, wrap && styles.containerWrap, style],
    [containerSizeStyle, style, wrap],
  );

  return (
    <View style={containerStyle} testID={testID}>
      {!wrap ? (
        <ThemedSlidingSegmentIndicator
          x={selectedLayout?.x ?? 0}
          width={selectedLayout?.width ?? 0}
          visible={selectedLayout != null}
          reduceMotion={reduceMotion}
        />
      ) : null}
      {options.map((option) => {
        const isSelected = option.value === value;

        return (
          <SegmentItem
            key={option.value}
            option={option}
            isSelected={isSelected}
            iconSize={iconSize}
            hideLabels={hideLabels}
            fill={fill}
            showSelectedFill={!useSlidingIndicator}
            segmentSizeStyle={segmentSizeStyle}
            labelSizeStyle={labelSizeStyle}
            currentValue={value}
            onValueChange={onValueChange}
            onSegmentLayout={handleSegmentLayout}
          />
        );
      })}
    </View>
  );
}

function SegmentItem<T extends string>({
  option,
  isSelected,
  iconSize,
  hideLabels,
  fill,
  showSelectedFill,
  segmentSizeStyle,
  labelSizeStyle,
  currentValue,
  onValueChange,
  onSegmentLayout,
}: {
  option: SegmentedControlOption<T>;
  isSelected: boolean;
  iconSize: number;
  hideLabels: boolean;
  fill: boolean;
  showSelectedFill: boolean;
  segmentSizeStyle: StyleProp<ViewStyle>;
  labelSizeStyle: StyleProp<TextStyle>;
  currentValue: T | null;
  onValueChange: (value: T) => void;
  onSegmentLayout: (value: string, event: LayoutChangeEvent) => void;
}) {
  const labelStyle = useMemo(
    () => [styles.label, labelSizeStyle, isSelected && styles.labelSelected],
    [labelSizeStyle, isSelected],
  );
  const handlePress = useCallback(() => {
    if (!option.disabled && option.value !== currentValue) {
      onValueChange(option.value);
    }
  }, [option.disabled, option.value, currentValue, onValueChange]);
  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => onSegmentLayout(option.value, event),
    [onSegmentLayout, option.value],
  );
  const pressMotion = usePressScale(MOTION.scale.compactPress);
  const pressableStyle = useCallback(
    ({ hovered, pressed }: PressableStateCallbackType & { hovered?: boolean }) => [
      styles.segment,
      segmentSizeStyle,
      fill && styles.segmentFill,
      showSelectedFill && isSelected && styles.segmentSelected,
      Boolean(hovered) && !isSelected && styles.segmentHover,
      pressed && !isSelected && styles.segmentPressed,
      option.disabled && styles.segmentDisabled,
    ],
    [fill, isSelected, option.disabled, segmentSizeStyle, showSelectedFill],
  );
  const accessibilityState = useMemo(
    () => ({ selected: isSelected, disabled: option.disabled }),
    [isSelected, option.disabled],
  );
  const segment = (
    <Pressable
      accessibilityRole="button"
      accessibilityState={accessibilityState}
      aria-selected={isSelected}
      disabled={option.disabled}
      testID={option.testID}
      onLayout={handleLayout}
      onPress={handlePress}
      onPressIn={pressMotion.onPressIn}
      onPressOut={pressMotion.onPressOut}
      style={pressableStyle}
    >
      <Animated.View style={[segmentContentStatic.content, pressMotion.animatedStyle]}>
        {option.icon ? (
          <ThemedSegmentIcon
            icon={option.icon}
            iconSize={iconSize}
            uniProps={isSelected ? selectedIconMapping : mutedIconMapping}
          />
        ) : null}
        {hideLabels ? null : (
          <Text style={labelStyle} numberOfLines={1}>
            {option.label}
          </Text>
        )}
      </Animated.View>
    </Pressable>
  );
  if (!option.tooltip) return segment;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{segment}</TooltipTrigger>
      <TooltipContent side="bottom" offset={8}>
        <Text style={styles.tooltipText}>{option.tooltip}</Text>
      </TooltipContent>
    </Tooltip>
  );
}

const segmentContentStatic = RNStyleSheet.create({
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
});

const indicatorStatic = RNStyleSheet.create({
  indicator: {
    position: "absolute",
    top: 2,
    bottom: 2,
    left: 0,
    borderRadius: 9999,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 4,
    shadowOpacity: 0.5,
    elevation: 1,
  },
});

const styles = StyleSheet.create((theme) => {
  const geometry = createControlGeometry(theme);

  return {
    container: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "transparent",
      gap: theme.spacing[0.5],
      position: "relative",
    },
    track: {
      padding: 2,
      backgroundColor: theme.colors.surface2,
      borderRadius: theme.borderRadius.full,
    },
    containerWrap: {
      flexWrap: "wrap",
    },
    containerSm: {
      ...geometry.segmentedContainerSm,
    },
    containerMd: {
      ...geometry.segmentedContainerMd,
    },
    segment: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      gap: theme.spacing[1],
      borderWidth: theme.borderWidth[1],
      borderColor: "transparent",
      zIndex: 1,
    },
    segmentSm: {
      ...geometry.segmentedSegmentSm,
    },
    segmentMd: {
      ...geometry.segmentedSegmentMd,
    },
    segmentFill: {
      flexGrow: 1,
      flexBasis: 0,
      flexShrink: 1,
      minWidth: 0,
    },
    segmentSelected: {
      backgroundColor: theme.colors.surface3,
      borderColor: theme.colors.borderAccent,
      shadowColor: "rgba(0, 0, 0, 0.14)",
      shadowOffset: { width: 0, height: 1 },
      shadowRadius: 4,
      shadowOpacity: 0.5,
      elevation: 1,
    },
    segmentHover: {
      backgroundColor: theme.colors.surface2,
    },
    segmentPressed: {
      backgroundColor: theme.colors.surface3,
    },
    segmentDisabled: {
      opacity: theme.opacity[50],
    },
    iconContainer: {
      alignItems: "center",
      justifyContent: "center",
    },
    label: {
      color: theme.colors.foregroundMuted,
      fontWeight: theme.fontWeight.normal,
    },
    labelSm: {
      ...geometry.segmentedLabelSm,
    },
    labelMd: {
      ...geometry.segmentedLabelMd,
    },
    labelSelected: {
      color: theme.colors.foreground,
      fontWeight: theme.fontWeight.medium,
    },
    tooltipText: {
      fontSize: theme.fontSize.base,
      color: theme.colors.popoverForeground,
    },
  };
});

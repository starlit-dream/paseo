import { useEffect } from "react";
import { StyleSheet as RNStyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { useUnistyles } from "react-native-unistyles";
import {
  AGENT_LIFECYCLE_STATUSES,
  type AgentLifecycleStatus,
} from "@getpaseo/protocol/agent-lifecycle";
import { deriveSidebarStateBucket } from "@/utils/sidebar-agent-state";
import { getStatusDotColor } from "@/utils/status-dot-color";
import { STATUS_INDICATOR_FILLED_DOT_SIZE } from "@/utils/status-indicator-geometry";

export function AgentStatusDot({
  status,
  requiresAttention,
  attentionReason,
  pendingPermissionCount,
  showInactive = false,
}: {
  status: string | null | undefined;
  requiresAttention: boolean | null | undefined;
  attentionReason?: "finished" | "error" | "permission" | null;
  pendingPermissionCount?: number;
  showInactive?: boolean;
}) {
  const { theme } = useUnistyles();

  if (!status) {
    return null;
  }
  if (!isAgentLifecycleStatus(status)) {
    return null;
  }

  const bucket = deriveSidebarStateBucket({
    status,
    requiresAttention: Boolean(requiresAttention),
    attentionReason: attentionReason ?? null,
    pendingPermissionCount: pendingPermissionCount ?? 0,
  });
  const color = getStatusDotColor({ theme, bucket, showDoneAsInactive: showInactive });

  if (!color) {
    return null;
  }

  return <AgentStatusDotView color={color} pulse={bucket === "running"} />;
}

function AgentStatusDotView({ color, pulse }: { color: string; pulse: boolean }) {
  const reduceMotion = useReducedMotion();
  const breathing = useSharedValue(1);
  useEffect(() => {
    if (!pulse || reduceMotion) {
      breathing.value = 1;
      return;
    }
    breathing.value = withRepeat(
      withTiming(0.62, { duration: 900, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
    return () => {
      breathing.value = 1;
    };
  }, [breathing, pulse, reduceMotion]);
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: breathing.value,
    transform: [{ scale: 0.9 + breathing.value * 0.1 }],
  }));
  return <Animated.View style={[dotStatic.dot, { backgroundColor: color }, animatedStyle]} />;
}

function isAgentLifecycleStatus(value: string): value is AgentLifecycleStatus {
  return AGENT_LIFECYCLE_STATUSES.some((status) => status === value);
}

const dotStatic = RNStyleSheet.create({
  dot: {
    width: STATUS_INDICATOR_FILLED_DOT_SIZE,
    height: STATUS_INDICATOR_FILLED_DOT_SIZE,
    borderRadius: STATUS_INDICATOR_FILLED_DOT_SIZE / 2,
  },
});

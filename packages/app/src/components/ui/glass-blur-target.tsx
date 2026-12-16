import { View, type ViewProps } from "react-native";
import type { GlassBlurTargetRef } from "./glass-blur-target.shared";
export type { GlassBlurTargetRef } from "./glass-blur-target.shared";

export {
  GlassBlurTargetProvider,
  rootGlassBlurTargetRef,
  useGlassBlurTarget,
  useOverlayGlassBlurTarget,
} from "./glass-blur-target.shared";

export interface GlassBlurTargetViewProps extends ViewProps {
  targetRef?: GlassBlurTargetRef;
}

/** Web/test fallback: a plain view; only Android needs a native blur target. */
export function GlassBlurTargetView({ targetRef, ...props }: GlassBlurTargetViewProps) {
  return <View ref={targetRef} {...props} />;
}

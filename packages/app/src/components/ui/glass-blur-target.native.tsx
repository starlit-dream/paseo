import { BlurTargetView } from "expo-blur";
import type { ViewProps } from "react-native";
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

/**
 * Wraps the content a native `BlurView` should sample. On Android expo-blur requires
 * a real `BlurTargetView` host; on iOS expo-blur uses the system visual effect view
 * and this is just a plain View.
 */
export function GlassBlurTargetView({ targetRef, ...props }: GlassBlurTargetViewProps) {
  return <BlurTargetView ref={targetRef as never} {...props} />;
}

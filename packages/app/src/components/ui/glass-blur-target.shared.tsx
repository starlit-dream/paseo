import { createContext, useContext, type ReactNode, type RefObject } from "react";
import type { View } from "react-native";

/** Ref to the `GlassBlurTargetView` that wraps the content behind a glass surface. */
export type GlassBlurTargetRef = RefObject<View | null>;

const GlassBlurTargetContext = createContext<GlassBlurTargetRef | null>(null);

/**
 * The app-surface target used by overlays rendered outside the screen tree (bottom
 * sheets, modal dialogs, menus). Expo Router portals resolve context at the host, so
 * overlays read this module ref instead of relying on the screen's provider.
 */
export const rootGlassBlurTargetRef: GlassBlurTargetRef = { current: null };

export function GlassBlurTargetProvider({
  targetRef,
  children,
}: {
  targetRef: GlassBlurTargetRef;
  children: ReactNode;
}) {
  return (
    <GlassBlurTargetContext.Provider value={targetRef}>{children}</GlassBlurTargetContext.Provider>
  );
}

/** Target for a glass surface rendered over a local content region (header, composer). */
export function useGlassBlurTarget(): GlassBlurTargetRef | null {
  return useContext(GlassBlurTargetContext);
}

/** Target for portaled overlays: always the app-surface target, never the local region. */
export function useOverlayGlassBlurTarget(): GlassBlurTargetRef {
  return rootGlassBlurTargetRef;
}

import type { ReactElement } from "react";
import type { GlassEdgeTextureProps } from "./glass-edge-texture.types";

export type { GlassEdgeTextureProps } from "./glass-edge-texture.types";

/**
 * Web/shared fallback: the native module draws the bevel with a single SkSL
 * runtime shader; web keeps the existing CSS/RN tint and hairline layers.
 */
export function GlassEdgeTexture(_props: GlassEdgeTextureProps): ReactElement | null {
  return null;
}

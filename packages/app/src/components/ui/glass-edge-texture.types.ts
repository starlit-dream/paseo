import type { GlassEdgeTextureSettings } from "@/styles/glass";
import type { SquircleCornerRadii } from "@/styles/squircle";

export interface GlassEdgeTextureProps {
  /** Base corner radius; `corners` overrides individual corners. */
  radius: number;
  corners?: SquircleCornerRadii;
  /** Token bevel band in points (already clamped to 8-18dp). */
  edgeWidthDp: number;
  scheme: "light" | "dark";
  settings: GlassEdgeTextureSettings;
}

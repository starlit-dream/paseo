import { memo, useCallback, useMemo, useState, type ReactElement } from "react";
import { View, type LayoutChangeEvent } from "react-native";
import { Canvas, Fill, Shader, Skia } from "@shopify/react-native-skia";
import { resolveGlassEdgeBandWidth } from "@/styles/glass";
import type { GlassEdgeTextureProps } from "./glass-edge-texture.types";

export type { GlassEdgeTextureProps } from "./glass-edge-texture.types";

/**
 * One static SkSL pass paints the SoftGlass-style bevel: rounded-rect SDF,
 * directional edge light from the top-left, dark inner shadow on the opposite
 * side, corner arcs, faint cool/warm dispersion and a fine hash grain.
 *
 * Parameters follow SoftGlass' GlassToken edge/light fields, but the shader is
 * an independent approximation: RN cannot sample the backdrop pixels here, so
 * this layer only adds the lit bevel texture above blur+tint.
 */
const GLASS_EDGE_SKSL = `
uniform float2 uSize;
uniform float4 uRadii;
uniform float uBandWidth;
uniform float uHighlightAlpha;
uniform float uShadowAlpha;
uniform float uOppositeAlpha;
uniform float uCoolAlpha;
uniform float uWarmAlpha;
uniform float uNoiseAlpha;
uniform float uCornerBoost;
uniform float uGrainCell;
uniform float uLightIntensity;
uniform float uLightOpposite;

float hash21(float2 p) {
  p = fract(p * float2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float4 layerOver(float4 dst, float3 src, float srcAlpha) {
  float a = clamp(srcAlpha, 0.0, 1.0);
  return float4(src * a + dst.rgb * (1.0 - a), a + dst.a * (1.0 - a));
}

half4 main(float2 fragCoord) {
  float2 halfSize = uSize * 0.5;
  float2 p = fragCoord - halfSize;

  float r = (p.x < 0.0)
    ? ((p.y < 0.0) ? uRadii.x : uRadii.w)
    : ((p.y < 0.0) ? uRadii.y : uRadii.z);
  r = min(max(r, 0.0), min(halfSize.x, halfSize.y));

  float2 box = abs(p) - halfSize + r;
  float2 boxMax = max(box, 0.0);
  float sd = min(max(box.x, box.y), 0.0) + length(boxMax) - r;
  if (sd > 0.0) {
    return half4(0.0);
  }

  float2 signs = float2(p.x < 0.0 ? -1.0 : 1.0, p.y < 0.0 ? -1.0 : 1.0);
  float boxLen = length(boxMax);
  float2 nrm = boxLen > 0.0001 ? (boxMax / boxLen) * signs : float2(0.0);

  // Circle-map bevel profile: strongest at the rim (t=0, bevel=1), tightening
  // smoothly to zero at the inner band edge (t=1, bevel=0).
  float t = clamp(-sd / max(uBandWidth, 1.0), 0.0, 1.0);
  float w = 1.0 - sqrt(max(1.0 - t * t, 0.0));
  float bevel = 1.0 - w;

  float2 lightDir = float2(-0.70710678, -0.70710678);
  float ndl = dot(nrm, lightDir);
  float primary = clamp(ndl, 0.0, 1.0);
  float shadow = clamp(-ndl, 0.0, 1.0);

  // Corner region: both axes are inside the corner radius box.
  float2 cornerLocal = abs(p) - (halfSize - r);
  float cornerActive = step(0.0, r) * step(0.0, cornerLocal.x) * step(0.0, cornerLocal.y);
  float cornerMask = cornerActive * smoothstep(0.0, max(r * 0.55, 1.0), min(cornerLocal.x, cornerLocal.y));

  float cornerBoost = uCornerBoost;
  float cornerArc = 1.0;
  if (p.x < 0.0 && p.y < 0.0) {
    cornerBoost = uCornerBoost;
    cornerArc = 1.0;
  } else if (p.x >= 0.0 && p.y >= 0.0) {
    cornerBoost = uCornerBoost * 0.94;
    cornerArc = 0.42;
  } else if (p.x >= 0.0) {
    cornerBoost = uCornerBoost * 0.92;
    cornerArc = 0.68;
  } else {
    cornerBoost = uCornerBoost * 0.88;
    cornerArc = 0.68;
  }

  float boost = mix(1.0, cornerBoost, cornerMask);
  float arc = mix(0.0, cornerArc, cornerMask);
  float lightPower = mix(0.88, 1.0, clamp(uLightIntensity / 3.0, 0.0, 1.0));
  float shadePower = mix(0.72, 1.0, clamp(uLightOpposite / 2.0, 0.0, 1.0));

  float lightShape = max(primary * lightPower, arc);
  float highlightAlpha = bevel * (uHighlightAlpha / max(uCornerBoost, 1.0)) * boost * lightShape;
  float shadowAlpha = bevel * shadow * uShadowAlpha * shadePower;

  float outerEdge = smoothstep(0.65, 1.0, bevel);
  float cornerWeight = mix(0.35, 1.0, cornerMask);
  float coolMask = outerEdge * primary * cornerWeight;
  float warmMask = outerEdge * shadow * cornerWeight;

  float bottomRight = step(0.0, p.x) * step(0.0, p.y);
  float oppositeAlpha = outerEdge * cornerMask * bottomRight * uOppositeAlpha;

  float4 color = float4(0.0);
  color = layerOver(color, float3(0.0), shadowAlpha);
  color = layerOver(color, float3(1.0), highlightAlpha);
  color = layerOver(color, float3(0.66, 0.82, 1.0), coolMask * uCoolAlpha);
  color = layerOver(color, float3(1.0, 0.82, 0.64), warmMask * uWarmAlpha);
  color = layerOver(color, float3(1.0), oppositeAlpha);

  float grain = hash21(floor(fragCoord / max(uGrainCell, 1.0)));
  float grainLight = max(grain - 0.5, 0.0) * 2.0;
  float grainDark = max(0.5 - grain, 0.0) * 2.0;
  color = layerOver(color, float3(1.0), grainLight * uNoiseAlpha);
  color = layerOver(color, float3(0.0), grainDark * uNoiseAlpha);

  return half4(color.r, color.g, color.b, color.a);
}
`;

let cachedEffect: ReturnType<typeof Skia.RuntimeEffect.Make> | undefined;

function getGlassEdgeEffect() {
  if (cachedEffect !== undefined) return cachedEffect;
  try {
    cachedEffect = Skia.RuntimeEffect.Make(GLASS_EDGE_SKSL);
  } catch {
    cachedEffect = null;
  }
  return cachedEffect;
}

const absoluteFill = { position: "absolute" as const, top: 0, right: 0, bottom: 0, left: 0 };

export const GlassEdgeTexture = memo(function GlassEdgeTexture({
  radius,
  corners,
  edgeWidthDp,
  settings,
}: GlassEdgeTextureProps): ReactElement {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const effect = getGlassEdgeEffect();

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize((current) => {
      if (Math.abs(current.width - width) < 0.5 && Math.abs(current.height - height) < 0.5) {
        return current;
      }
      return { width, height };
    });
  }, []);

  const radii = useMemo(
    () =>
      corners
        ? [
            corners.topLeft ?? radius,
            corners.topRight ?? radius,
            corners.bottomRight ?? radius,
            corners.bottomLeft ?? radius,
          ]
        : [radius, radius, radius, radius],
    [corners, radius],
  );

  const bandWidth = useMemo(
    () => resolveGlassEdgeBandWidth(edgeWidthDp, size.width, size.height),
    [edgeWidthDp, size.height, size.width],
  );

  const uniforms = useMemo(
    () => ({
      uSize: [size.width, size.height],
      uRadii: radii,
      uBandWidth: bandWidth,
      uHighlightAlpha: settings.highlightAlpha,
      uShadowAlpha: settings.shadowAlpha,
      uOppositeAlpha: settings.oppositeAlpha,
      uCoolAlpha: settings.coolAlpha,
      uWarmAlpha: settings.warmAlpha,
      uNoiseAlpha: settings.noiseAlpha,
      uCornerBoost: settings.cornerBoost,
      uGrainCell: settings.grainCellDp,
      uLightIntensity: settings.lightIntensity,
      uLightOpposite: settings.lightOppositeIntensity,
    }),
    [bandWidth, radii, settings, size.height, size.width],
  );

  return (
    <View pointerEvents="none" style={absoluteFill} onLayout={handleLayout}>
      {effect && size.width > 0 && size.height > 0 ? (
        <Canvas pointerEvents="none" style={absoluteFill}>
          <Fill>
            <Shader source={effect} uniforms={uniforms} />
          </Fill>
        </Canvas>
      ) : null}
    </View>
  );
});

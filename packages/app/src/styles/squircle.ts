/**
 * Continuous rounded corner geometry ported from miuix-squircle
 * (top.yukonga.miuix.kmp.squircle.SquirclePath) and SoftGlass' G2 shape field.
 *
 * A continuous corner is not a quarter circle: the shoulder runs a cubic Hermite
 * contour with zero curvature where it meets the straight edge, then hands off to
 * an arc-like cap. The default extension (1.1x the corner radius) matches
 * `SquircleDefaults.Extension`.
 *
 * The helper writes into a tiny path sink so the same geometry feeds Skia.Path on
 * native and an SVG `d` string in tests, previews, or the web fallback.
 */

export const SQUIRCLE_DEFAULT_EXTENSION = 1.1;
export const SQUIRCLE_EXTENSION_MIN = 1;
export const SQUIRCLE_EXTENSION_MAX = 2;

// Distance from either rectangle edge to the 45 degree point on a unit circular corner.
const CIRCULAR_DIAGONAL_INSET = 0.29289323;

export interface SquirclePathSink {
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  cubicTo(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): void;
  close(): void;
}

export interface SquircleCornerRadii {
  topLeft?: number;
  topRight?: number;
  bottomRight?: number;
  bottomLeft?: number;
}

interface CornerGeometry {
  width: number;
  height: number;
  smoothingX: number;
  smoothingY: number;
}

const EMPTY_CORNER: CornerGeometry = { width: 0, height: 0, smoothingX: 0, smoothingY: 0 };

function sanitizeExtension(extension: number): number {
  if (!Number.isFinite(extension)) return SQUIRCLE_DEFAULT_EXTENSION;
  return Math.min(SQUIRCLE_EXTENSION_MAX, Math.max(SQUIRCLE_EXTENSION_MIN, extension));
}

function sanitizeCorner(radius: number | undefined, limit: number): number {
  if (radius === undefined || !(radius > 0)) return 0;
  return Math.min(radius, limit);
}

// Set each term of the implicit contour to 1/2 at the circular corner's 45 degree point.
function smoothingForScale(scale: number): number {
  if (scale <= 1) return 0;
  const value = Math.log(0.5) / Math.log1p(-CIRCULAR_DIAGONAL_INSET / scale) - 2;
  return Math.max(0, value);
}

function resolveCorner(
  radius: number,
  smoothing: number,
  halfWidth: number,
  halfHeight: number,
  scale: number,
): CornerGeometry {
  if (radius === 0) return EMPTY_CORNER;
  const desiredSpan = radius * scale;
  const x = Math.min(desiredSpan, radius + (halfWidth - radius) * 0.5);
  const y = Math.min(desiredSpan, radius + (halfHeight - radius) * 0.5);
  const smoothingX = x === desiredSpan ? smoothing : smoothingForScale(x / radius);
  let smoothingY: number;
  if (y === x) {
    smoothingY = smoothingX;
  } else if (y === desiredSpan) {
    smoothingY = smoothing;
  } else {
    smoothingY = smoothingForScale(y / radius);
  }
  return { width: x, height: y, smoothingX, smoothingY };
}

function cornerHeight(q: number, exponent: number, otherExponent: number): number {
  if (q === 0) return 1;
  return Math.pow(1 - Math.pow(q, exponent), 1 / otherExponent);
}

function cornerSlope(q: number, height: number, exponent: number, otherExponent: number): number {
  if (q === 0) return 0;
  return (
    (-exponent * Math.pow(q, exponent - 1)) / (otherExponent * Math.pow(height, otherExponent - 1))
  );
}

function addCornerHalf(
  sink: SquirclePathSink,
  cx: number,
  cy: number,
  dx: number,
  dy: number,
  smoothing: number,
  otherSmoothing: number,
  horizontal: boolean,
  reverse: boolean,
): void {
  const exponent = 2 + smoothing;
  const otherExponent = 2 + otherSmoothing;
  const end = Math.pow(0.5, 1 / exponent);
  const first = end * 0.2 * Math.min(smoothing, 1);
  const segments = first > 0 ? 4 : 3;

  const position = (index: number): number => {
    const step = reverse ? segments - index : index;
    if (step === 0) return 0;
    if (step === segments) return end;
    return first + ((end - first) * (step - (segments - 3))) / 3;
  };

  let q = position(0);
  let v = cornerHeight(q, exponent, otherExponent);
  let slope = cornerSlope(q, v, exponent, otherExponent);

  for (let index = 1; index <= segments; index++) {
    const nextQ = position(index);
    const nextV = cornerHeight(nextQ, exponent, otherExponent);
    const nextSlope = cornerSlope(nextQ, nextV, exponent, otherExponent);
    const handle = (nextQ - q) / 3;
    const u1 = q + handle;
    const u2 = nextQ - handle;
    // Keep the first/last control point on the straight edge for zero curvature.
    const v1 = smoothing > 0 && nextQ === 0 ? nextV : v + handle * slope;
    const v2 = smoothing > 0 && q === 0 ? v : nextV - handle * nextSlope;
    if (horizontal) {
      sink.cubicTo(
        cx + dx * u1,
        cy + dy * v1,
        cx + dx * u2,
        cy + dy * v2,
        cx + dx * nextQ,
        cy + dy * nextV,
      );
    } else {
      sink.cubicTo(
        cx + dx * v1,
        cy + dy * u1,
        cx + dx * v2,
        cy + dy * u2,
        cx + dx * nextV,
        cy + dy * nextQ,
      );
    }
    q = nextQ;
    v = nextV;
    slope = nextSlope;
  }
}

function addCorner(
  sink: SquirclePathSink,
  corner: CornerGeometry,
  cx: number,
  cy: number,
  dx: number,
  dy: number,
  horizontalFirst: boolean,
): void {
  if (corner.width === 0) return;
  const firstSmoothing = horizontalFirst ? corner.smoothingX : corner.smoothingY;
  const secondSmoothing = horizontalFirst ? corner.smoothingY : corner.smoothingX;
  addCornerHalf(sink, cx, cy, dx, dy, firstSmoothing, secondSmoothing, horizontalFirst, false);
  addCornerHalf(sink, cx, cy, dx, dy, secondSmoothing, firstSmoothing, !horizontalFirst, true);
}

/**
 * Append the miuix continuous-corner silhouette to a path sink. Width and height
 * are in the sink's coordinate space (points on native, CSS pixels on web).
 */
export function appendSquirclePath(
  sink: SquirclePathSink,
  width: number,
  height: number,
  radii: number | SquircleCornerRadii,
  extension: number = SQUIRCLE_DEFAULT_EXTENSION,
): void {
  if (!(width > 0 && height > 0)) return;
  const scale = sanitizeExtension(extension);
  const halfWidth = width * 0.5;
  const halfHeight = height * 0.5;
  const halfMin = Math.min(halfWidth, halfHeight);
  const radiusInput =
    typeof radii === "number"
      ? { topLeft: radii, topRight: radii, bottomRight: radii, bottomLeft: radii }
      : radii;
  const tl = sanitizeCorner(radiusInput.topLeft, halfMin);
  const tr = sanitizeCorner(radiusInput.topRight, halfMin);
  const br = sanitizeCorner(radiusInput.bottomRight, halfMin);
  const bl = sanitizeCorner(radiusInput.bottomLeft, halfMin);
  const smoothing = smoothingForScale(scale);
  const topLeft = resolveCorner(tl, smoothing, halfWidth, halfHeight, scale);
  const topRight = tr === tl ? topLeft : resolveCorner(tr, smoothing, halfWidth, halfHeight, scale);
  const bottomRight =
    br === tl ? topLeft : resolveCorner(br, smoothing, halfWidth, halfHeight, scale);
  const bottomLeft =
    bl === tl ? topLeft : resolveCorner(bl, smoothing, halfWidth, halfHeight, scale);

  if (Math.max(tl, tr, br, bl) === 0) {
    sink.moveTo(0, 0);
    sink.lineTo(width, 0);
    sink.lineTo(width, height);
    sink.lineTo(0, height);
    sink.close();
    return;
  }

  sink.moveTo(topLeft.width, 0);
  sink.lineTo(width - topRight.width, 0);
  addCorner(
    sink,
    topRight,
    width - topRight.width,
    topRight.height,
    topRight.width,
    -topRight.height,
    true,
  );
  sink.lineTo(width, height - bottomRight.height);
  addCorner(
    sink,
    bottomRight,
    width - bottomRight.width,
    height - bottomRight.height,
    bottomRight.width,
    bottomRight.height,
    false,
  );
  sink.lineTo(bottomLeft.width, height);
  addCorner(
    sink,
    bottomLeft,
    bottomLeft.width,
    height - bottomLeft.height,
    -bottomLeft.width,
    bottomLeft.height,
    true,
  );
  sink.lineTo(0, topLeft.height);
  addCorner(sink, topLeft, topLeft.width, topLeft.height, -topLeft.width, -topLeft.height, false);
  sink.close();
}

function formatNumber(value: number): string {
  return Number.isInteger(value) ? `${value}` : value.toFixed(2).replace(/\.?0+$/, "");
}

/** SVG path data for the same contour, useful for snapshots, previews and tests. */
export function squirclePathData(
  width: number,
  height: number,
  radii: number | SquircleCornerRadii,
  extension: number = SQUIRCLE_DEFAULT_EXTENSION,
): string {
  const commands: string[] = [];
  appendSquirclePath(
    {
      moveTo(x, y) {
        commands.push(`M${formatNumber(x)} ${formatNumber(y)}`);
      },
      lineTo(x, y) {
        commands.push(`L${formatNumber(x)} ${formatNumber(y)}`);
      },
      cubicTo(x1, y1, x2, y2, x3, y3) {
        commands.push(
          `C${formatNumber(x1)} ${formatNumber(y1)} ${formatNumber(x2)} ${formatNumber(y2)} ${formatNumber(x3)} ${formatNumber(y3)}`,
        );
      },
      close() {
        commands.push("Z");
      },
    },
    width,
    height,
    radii,
    extension,
  );
  return commands.join(" ");
}

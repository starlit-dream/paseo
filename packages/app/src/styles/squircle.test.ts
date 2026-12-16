import { describe, expect, it } from "vitest";
import { appendSquirclePath, squirclePathData } from "./squircle";

function collectCommands(width: number, height: number, radius: number, extension?: number) {
  const calls: string[] = [];
  appendSquirclePath(
    {
      moveTo: () => calls.push("M"),
      lineTo: () => calls.push("L"),
      cubicTo: () => calls.push("C"),
      close: () => calls.push("Z"),
    },
    width,
    height,
    radius,
    extension,
  );
  return calls;
}

describe("squircle geometry", () => {
  it("emits a closed continuous-corner outline with cubic shoulders", () => {
    const path = squirclePathData(120, 64, 20);
    expect(path.startsWith("M")).toBe(true);
    expect(path.endsWith("Z")).toBe(true);
    expect(path).toContain("C");

    const calls = collectCommands(120, 64, 20);
    expect(calls[0]).toBe("M");
    expect(calls.at(-1)).toBe("Z");
    // Four corners, each split into two Hermite halves with 3-4 cubics per half.
    expect(calls.filter((command) => command === "C").length).toBeGreaterThanOrEqual(24);
  });

  it("falls back to a plain rectangle for zero radii", () => {
    const path = squirclePathData(40, 40, 0);
    expect(path).toBe("M0 0 L40 0 L40 40 L0 40 Z");
  });

  it("supports independent corner radii and clamps oversized radii", () => {
    const path = squirclePathData(100, 80, {
      topLeft: 18,
      topRight: 0,
      bottomRight: 32,
      bottomLeft: 1000,
    });
    expect(path).toContain("C");
    expect(path).toContain("Z");
  });
});

import { describe, expect, it } from "vitest";
import {
  MOTION_DURATION,
  MOTION_EASING,
  MOTION_SCALE,
  MOTION_SPRING,
  springFromResponse,
  springFromStiffness,
  toSpringConfig,
} from "./motion";

describe("motion tokens", () => {
  it("keeps the NexioSchedule tween table and curve pairs", () => {
    expect(MOTION_DURATION).toMatchObject({
      content: 180,
      medium: 200,
      dialog: 220,
      sheet: 280,
      slow: 320,
      page: 350,
      emphasize: 420,
    });
    expect(MOTION_EASING.accelerate).toEqual([0.4, 0, 1, 1]);
    expect(MOTION_EASING.emphasized).toEqual([0.2, 0.8, 0.2, 1]);
  });

  it("converts Folme response/damping into stiffness and damping", () => {
    const spring = springFromResponse(0.6, 0.9);
    expect(spring.stiffness).toBeCloseTo(109.6622, 3);
    expect(spring.dampingRatio).toBe(0.9);
    expect(spring.damping).toBeCloseTo(2 * 0.9 * Math.sqrt(spring.stiffness), 6);
  });

  it("carries the press, sheet and pager springs", () => {
    expect(MOTION_SPRING.press).toMatchObject({ stiffness: 800, dampingRatio: 0.95 });
    expect(MOTION_SPRING.sheet).toMatchObject({ stiffness: 220, dampingRatio: 0.78 });
    expect(MOTION_SPRING.pager).toMatchObject({ stiffness: 320, dampingRatio: 1 });
    expect(MOTION_SCALE.press).toBe(0.95);
    expect(MOTION_SCALE.modalEnter).toBe(0.96);
  });

  it("builds Reanimated-compatible spring configs without dampingRatio", () => {
    const spring = springFromStiffness(220, 0.78);
    expect(toSpringConfig(spring)).toEqual({
      stiffness: 220,
      damping: spring.damping,
      mass: 1,
    });
    expect(toSpringConfig(spring)).not.toHaveProperty("dampingRatio");
  });
});

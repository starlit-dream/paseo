/**
 * Motion tokens mapped from NexioSchedule / HyperOS-style motion parameters.
 *
 * Sources (read-only reference, values re-authored here):
 * - `MainScheduleScreen.kt` tween mask: 180ms with cubic-bezier(0.4,0,1,1) /
 *   cubic-bezier(0.2,0.8,0.2,1), open spring (damping 0.95, stiffness 800), mask alpha 180ms.
 * - `PageSwitchState.kt`: DampingRatioNoBouncy spring, stiffness 320 (tap) and 300 (snap).
 * - `ExpandOverlay.kt`: spring damping 0.78, stiffness 220.
 * - `CustomizeScheduleScreen.kt` / `CustomizePageEasing`: 280/320/350/420ms page + sheet tweens.
 * - `AddCourseDialog.kt`: 200ms enter/exit.
 * - `CrossWeekDropHint.kt`: fadeIn 220ms / fadeOut 160ms.
 * - `HyperOSActivationScreen.kt` `springStep`: Folme response -> stiffness = (2π / response)²,
 *   dampingRatio = ζ.
 *
 * Keep perpetual indicators on the existing `indicator-motion` clock (30fps steps, native
 * driver). These values are for one-shot transitions: press release, panels, dialogs,
 * collapsible rows and page content.
 */

export const MOTION_DURATION = {
  instant: 0,
  fast: 80,
  short: 100,
  micro: 120,
  pressDown: 150,
  exit: 160,
  content: 180,
  medium: 200,
  dialog: 220,
  sheet: 280,
  slow: 320,
  page: 350,
  emphasize: 420,
} as const;

/** Tween durations required by the NexioSchedule table. */
export const MOTION_TWEEN = {
  fade: 180,
  enter: 200,
  dialog: 220,
  sheet: 280,
  navigation: 320,
  page: 350,
  menu: 420,
} as const;

export const MOTION_EASING = {
  /** Generic in-out curve. */
  standard: [0.33, 0, 0.67, 1] as const,
  /** Generic iOS-like decelerate. */
  decelerate: [0.16, 1, 0.3, 1] as const,
  /** NexioSchedule mask close / exit curve. */
  accelerate: [0.4, 0, 1, 1] as const,
  /** NexioSchedule mask enter / content enter curve. */
  emphasized: [0.2, 0.8, 0.2, 1] as const,
  /** ShortcutMenu enter (overshoot) and exit. */
  menuEnter: [0.3, 1.25, 0.32, 1] as const,
  menuExit: [0.3, 1, 0.3, 1] as const,
} as const;

export interface MotionSpring {
  stiffness: number;
  /** Derived absolute damping coefficient for mass 1. */
  damping: number;
  mass: number;
  dampingRatio: number;
}

/**
 * FolmeEase.spring(damping, response) conversion from `HyperOSActivationScreen.kt`:
 * ω₀ = 2π / response (response in seconds), stiffness = ω₀², dampingRatio = ζ.
 */
export function springFromResponse(
  responseSeconds: number,
  dampingRatio: number,
  mass = 1,
): MotionSpring {
  const safeResponse = Math.max(0.001, responseSeconds);
  const stiffness = ((2 * Math.PI) / safeResponse) ** 2;
  return springFromStiffness(stiffness, dampingRatio, mass);
}

/** Compose-style spring(stiffness, dampingRatio) converted to a mass+damping spring. */
export function springFromStiffness(
  stiffness: number,
  dampingRatio: number,
  mass = 1,
): MotionSpring {
  const safeMass = Math.max(0.001, mass);
  return {
    stiffness,
    damping: 2 * dampingRatio * Math.sqrt(stiffness * safeMass),
    mass: safeMass,
    dampingRatio,
  };
}

/** Reanimated's `withSpring` config. `dampingRatio` is not accepted alongside stiffness. */
export function toSpringConfig(spring: MotionSpring): {
  stiffness: number;
  damping: number;
  mass: number;
} {
  return { stiffness: spring.stiffness, damping: spring.damping, mass: spring.mass };
}

const pressSpring = springFromStiffness(800, 0.95);
const sheetSpring = springFromStiffness(220, 0.78);
const pagerSpring = springFromStiffness(320, 1);
const pagerSnapSpring = springFromStiffness(300, 1);

/** Damping/stiffness equivalents of NexioSchedule / HyperOS springs. */
export const MOTION_SPRING = {
  default: springFromResponse(0.6, 0.9),
  press: pressSpring,
  pressDown: pressSpring,
  pressUp: pressSpring,
  sheet: sheetSpring,
  dialog: sheetSpring,
  panel: sheetSpring,
  pager: pagerSpring,
  pagerSnap: pagerSnapSpring,
  popup: springFromStiffness(260, 0.9),
  mask: pressSpring,
} as const;

export const MOTION_SCALE = {
  press: 0.95,
  compactPress: 0.96,
  dialogEnter: 0.96,
  panelEnter: 0.96,
  modalEnter: 0.96,
  listOffset: 8,
} as const;

export const MOTION = {
  duration: MOTION_DURATION,
  tween: MOTION_TWEEN,
  easing: MOTION_EASING,
  spring: MOTION_SPRING,
  scale: MOTION_SCALE,
} as const;

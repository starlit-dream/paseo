/**
 * Motion tokens mapped from miuix `GlassMotion` springs/tweens.
 *
 * Keep perpetual indicators on the existing `indicator-motion` clock (30fps
 * steps, native driver). These values are for one-shot transitions: press
 * release, panels, dialogs, collapsible rows and page content.
 */

export const MOTION_DURATION = {
  instant: 0,
  fast: 80,
  short: 100,
  pressDown: 150,
  pressUp: 300,
  content: 150,
  medium: 200,
  dialog: 220,
  exit: 160,
  slow: 320,
} as const;

export const MOTION_EASING = {
  standard: [0.33, 0, 0.67, 1] as const,
  decelerate: [0.16, 1, 0.3, 1] as const,
  accelerate: [0.4, 0, 1, 1] as const,
};

/** Damping/stiffness equivalents of miuix Frost/Folme springs. */
export const MOTION_SPRING = {
  default: { damping: 19, stiffness: 220, mass: 0.75 },
  pressDown: { damping: 21, stiffness: 360, mass: 0.55 },
  pressUp: { damping: 20, stiffness: 260, mass: 0.7 },
  panel: { damping: 21, stiffness: 240, mass: 0.8 },
  dialog: { damping: 20, stiffness: 230, mass: 0.85 },
  popup: { damping: 16, stiffness: 260, mass: 0.75 },
} as const;

export const MOTION_SCALE = {
  press: 0.97,
  compactPress: 0.985,
  dialogEnter: 0.97,
  panelEnter: 0.98,
} as const;

export const MOTION = {
  duration: MOTION_DURATION,
  easing: MOTION_EASING,
  spring: MOTION_SPRING,
  scale: MOTION_SCALE,
} as const;

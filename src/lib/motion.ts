/**
 * The spring used for motion in scripts (Web Animations): it settles without overshoot, like
 * --spring in global.css. Where such curves are not supported, a close ease-out is used.
 */
const SPRING_CURVE =
  "linear(0, 0.029, 0.099, 0.189, 0.286, 0.382, 0.472, 0.553, 0.626, 0.688, 0.742, 0.788, 0.826, 0.858, 0.885, 0.907, 0.925, 0.939, 0.951, 0.961, 0.969, 0.975, 0.98, 0.984, 0.987, 0.99, 0.992, 0.994, 0.995, 0.996, 0.997, 0.998, 1)";

export const SPRING = typeof CSS !== "undefined" && CSS.supports("transition-timing-function", SPRING_CURVE) ? SPRING_CURVE : "cubic-bezier(0.2, 0.85, 0.25, 1)";

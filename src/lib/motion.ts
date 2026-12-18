/**
 * Born Elite Unisex Salon & Spa — Unified Motion Design System
 * One language across public site, customer portals, and admin dashboard:
 * same easing curves, shared border radii, transform/opacity only (60fps),
 * calm and fast in portals/admin, cinematic on public showcase.
 */

export const EASE_GLASS: [number, number, number, number] = [0.16, 1, 0.3, 1]; // ease-out-expo
export const EASE_CALM: [number, number, number, number] = [0.22, 1, 0.36, 1]; // responsive portal & admin
export const EASE_SHUTTER: [number, number, number, number] = [0.19, 1, 0.22, 1]; // masked line & image scale

export const DURATION = {
  heroReveal: 0.78,
  sectionReveal: 0.62,
  cardStagger: 0.055, // 55ms (within 40-80ms target)
  portalStep: 0.28,
  adminPanel: 0.18,
  modalScale: 0.2,
  toastSlide: 0.22,
} as const;

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.15,
} as const;

export const SHAKE_KEYFRAMES = [0, -6, 6, -4, 4, 0];

export const SPRING_MAGNETIC = {
  stiffness: 260,
  damping: 22,
  mass: 0.5,
} as const;

export const SPRING_PROGRESS = {
  stiffness: 220,
  damping: 30,
  mass: 0.4,
} as const;

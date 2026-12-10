// Mutowalny stan sceny: GSAP (scroll/intro) i wskaźnik piszą, useFrame czyta.
export type Pose = {
  x: number; // ułamek połowy szerokości viewportu
  y: number; // ułamek połowy wysokości (desktop)
  my: number; // y na telefonie (karta zawsze u góry)
  rx: number;
  ry: number;
  rz: number;
  s: number;
  spread: number; // jak daleko rozlatuje się gruz
};

export const POSES: Record<string, Pose> = {
  hero: { x: 0.16, y: 0.3, my: 0.5, rx: -0.38, ry: -0.36, rz: 0.2, s: 0.9, spread: 0 },
  control: { x: -0.48, y: 0, my: 0.5, rx: 0.12, ry: 0.62, rz: -0.06, s: 0.92, spread: 0.3 },
  numbers: { x: 0.5, y: 0.02, my: 0.5, rx: -0.12, ry: Math.PI - 0.5, rz: 0.08, s: 0.92, spread: 0.55 },
  finishes: { x: 0, y: 0.36, my: 0.5, rx: -0.2, ry: Math.PI * 2, rz: 0, s: 0.74, spread: 0.3 },
  closing: { x: 0, y: 0.6, my: 0.6, rx: -0.3, ry: Math.PI * 2 + 0.3, rz: -0.1, s: 0.44, spread: 1 },
};

export const live = {
  pose: { ...POSES.hero },
  intro: { p: 0 },
  pointer: { x: 0, y: 0 },
  reduced: false,
};

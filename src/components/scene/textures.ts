import * as THREE from "three";

export function roundedRectShape(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Płaska ściana z UV znormalizowanym do 0..1 (ShapeGeometry daje UV w jednostkach świata). */
export function shapePlane(shape: THREE.Shape, w: number, h: number) {
  const g = new THREE.ShapeGeometry(shape, 16);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  }
  uv.needsUpdate = true;
  return g;
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

/** Szczotkowany metal: szare tło + tysiące poziomych rys. Kolor nadaje material.color. */
function brush(x: CanvasRenderingContext2D, w: number, h: number) {
  x.fillStyle = "#8e8f96";
  x.fillRect(0, 0, w, h);
  for (let i = 0; i < 5200; i++) {
    const y = Math.random() * h;
    const len = w * (0.15 + Math.random() * 0.85);
    const sx = Math.random() * w - len * 0.3;
    x.strokeStyle =
      Math.random() < 0.5
        ? `rgba(255,255,255,${Math.random() * 0.09})`
        : `rgba(0,0,0,${Math.random() * 0.11})`;
    x.lineWidth = 0.3 + Math.random() * 1.2;
    x.beginPath();
    x.moveTo(sx, y);
    x.lineTo(sx + len, y);
    x.stroke();
  }
}

function toTexture(c: HTMLCanvasElement, color = true) {
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export type CardTextures = {
  brushed: THREE.Texture;
  logo: THREE.Texture;
  chip: THREE.Texture;
  back: THREE.Texture;
  dispose: () => void;
};

export function buildCardTextures(font: string): CardTextures {
  // Front — metal
  const [bc, bx] = canvas(1024, 648);
  brush(bx, 1024, 648);

  // Logo + zbliżeniowe — alphaMap (biel = widoczne srebro)
  const [lc, lx] = canvas(2048, 1296);
  lx.fillStyle = "#000";
  lx.fillRect(0, 0, 2048, 1296);
  lx.fillStyle = "#fff";
  lx.textAlign = "center";
  lx.textBaseline = "middle";
  lx.font = `500 340px ${font}`;
  if ("letterSpacing" in lx) (lx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "-10px";
  lx.fillText("velora", 1024, 690);
  lx.strokeStyle = "#fff";
  lx.lineWidth = 12;
  lx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    lx.beginPath();
    lx.arc(1780, 300, 26 + i * 30, -0.62, 0.62);
    lx.stroke();
  }
  lx.textAlign = "right";
  lx.font = `400 60px ${font}`;
  if ("letterSpacing" in lx) (lx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "8px";
  lx.fillText("DEBIT", 1900, 1170);

  // Chip
  const [cc, cx] = canvas(256, 200);
  const g = cx.createLinearGradient(0, 0, 256, 200);
  g.addColorStop(0, "#f6dfa6");
  g.addColorStop(1, "#c3954c");
  cx.fillStyle = g;
  cx.fillRect(0, 0, 256, 200);
  cx.strokeStyle = "rgba(90,62,20,0.75)";
  cx.lineWidth = 5;
  cx.strokeRect(92, 58, 72, 84);
  [[0, 66, 92, 66], [0, 134, 92, 134], [164, 66, 256, 66], [164, 134, 256, 134], [128, 0, 128, 58], [128, 142, 128, 200]].forEach(
    ([a, b, c, d]) => {
      cx.beginPath();
      cx.moveTo(a, b);
      cx.lineTo(c, d);
      cx.stroke();
    },
  );

  // Rewers
  const [rc, rx] = canvas(1024, 648);
  brush(rx, 1024, 648);
  rx.fillStyle = "#0a0a12";
  rx.fillRect(0, 64, 1024, 118);
  rx.fillStyle = "#dcdce4";
  rx.fillRect(60, 240, 560, 78);
  rx.strokeStyle = "rgba(0,0,0,0.07)";
  rx.lineWidth = 6;
  for (let i = -80; i < 560; i += 18) {
    rx.beginPath();
    rx.moveTo(60 + i, 318);
    rx.lineTo(60 + i + 78, 240);
    rx.stroke();
  }
  rx.fillStyle = "#f6f6fb";
  rx.textBaseline = "middle";
  rx.font = `500 34px ${font}`;
  rx.fillText("•••", 650, 282);
  rx.font = `400 50px ${font}`;
  rx.fillText("••••  ••••  ••••  2026", 60, 438);
  rx.font = `400 24px ${font}`;
  rx.fillText("WAŻNA DO  12/31", 60, 506);
  rx.fillStyle = "rgba(246,246,251,0.6)";
  rx.font = `400 20px ${font}`;
  rx.fillText("Projekt koncepcyjny — to nie jest prawdziwa karta.", 60, 596);
  rx.fillStyle = "#f6f6fb";
  rx.textAlign = "right";
  rx.font = `500 64px ${font}`;
  rx.fillText("velora", 964, 588);

  const textures = {
    brushed: toTexture(bc),
    logo: toTexture(lc, false),
    chip: toTexture(cc),
    back: toTexture(rc),
  };
  return {
    ...textures,
    dispose: () => Object.values(textures).forEach((t) => t.dispose()),
  };
}

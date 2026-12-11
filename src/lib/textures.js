import { CanvasTexture } from "three";

// Chấm tròn mềm dùng cho hạt (thiên hà, tinh vân)
export function makeDotTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,255,255,0.6)");
  g.addColorStop(0.6, "rgba(255,255,255,0.15)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new CanvasTexture(canvas);
}

// Hào quang Mặt Trời: tâm vàng sáng -> cam -> trong suốt
export function makeGlowTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(255, 232, 170, 1)");
  gradient.addColorStop(0.18, "rgba(255, 190, 100, 0.7)");
  gradient.addColorStop(0.45, "rgba(255, 130, 45, 0.22)");
  gradient.addColorStop(0.75, "rgba(255, 90, 25, 0.06)");
  gradient.addColorStop(1, "rgba(255, 80, 20, 0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return new CanvasTexture(canvas);
}

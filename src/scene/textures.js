import * as THREE from 'three';
import { drawProject } from './illustrations.js';

/*
 * Tabelaların üzerindeki yazılar Canvas 2D ile çizilip CanvasTexture'a
 * dönüştürülür. Font dosyası yükleyip TextGeometry üretmekten çok daha
 * hafif: her tabela = 1 doku + 1 düz yüzey.
 */

const FONT_SIGN = (s) => `400 ${s}px Anton, Impact, sans-serif`;
const FONT_BOLD = (s) => `800 ${s}px Archivo, 'Arial Black', sans-serif`;
const FONT_SEMI = (s) => `700 ${s}px Archivo, Arial, sans-serif`;

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finish(canvas, aniso, { repeat = false } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  if (repeat) t.wrapS = THREE.RepeatWrapping;
  return t;
}

/** Yazıyı verilen kutuya sığacak en büyük boyutta ayarla */
function fitFont(ctx, text, font, maxW, maxH) {
  let size = maxH;
  ctx.font = font(size);
  const w = ctx.measureText(text).width;
  if (w > maxW) size *= maxW / w;
  ctx.font = font(size);
  return size;
}

/** Büyük harflerin görsel ortasını (x, y)'ye oturt */
function drawCentered(ctx, text, x, y, align = 'center') {
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  const m = ctx.measureText(text);
  ctx.fillText(text, x, y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
}

/** Sarı isim tabelası */
export function yellowSignTexture(text, w, h, aniso) {
  const W = 2048;
  const H = Math.round((W * h) / w);
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#f7e14a';
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(255,255,255,0.16)');
  g.addColorStop(1, 'rgba(120,90,0,0.07)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#121212';
  fitFont(ctx, text, FONT_SIGN, W - H * 1.3, H * 0.72);
  drawCentered(ctx, text, W / 2, H / 2);

  // Perçinler
  for (const x of [H * 0.3, W - H * 0.3]) {
    ctx.fillStyle = '#d2bd2e';
    ctx.beginPath();
    ctx.arc(x, H / 2, H * 0.055, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(x - H * 0.015, H / 2 - H * 0.015, H * 0.022, 0, Math.PI * 2);
    ctx.fill();
  }
  return finish(c, aniso);
}

/** Mavi ok tabelada kayan yazı: tek bir "birim" çiziyoruz, doku yatayda tekrar ediyor */
export function marqueeTexture(text, aniso) {
  const H = 256;
  const probe = makeCanvas(8, 8).getContext('2d');
  probe.font = FONT_SEMI(132);
  const W = Math.round(probe.measureText(text).width);

  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2445ea';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffffff';
  ctx.font = FONT_SEMI(132);
  drawCentered(ctx, text, 0, H / 2, 'left');

  return { texture: finish(c, aniso, { repeat: true }), aspect: W / H };
}

/** Beyaz yön tabelası (mavi çerçeve + ok) */
export function contactSignTexture({ title, sub }, w, h, aniso) {
  const W = 1024;
  const H = Math.round((W * h) / w);
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const blue = '#2448d8';

  ctx.fillStyle = '#fbfbf8';
  ctx.fillRect(0, 0, W, H);

  // Çerçeve
  const inset = W * 0.04;
  ctx.strokeStyle = blue;
  ctx.lineWidth = W * 0.016;
  ctx.beginPath();
  ctx.roundRect(inset, inset, W - inset * 2, H - inset * 2, W * 0.03);
  ctx.stroke();

  // Başlık
  ctx.fillStyle = blue;
  fitFont(ctx, title, FONT_BOLD, W * 0.72, H * 0.26);
  drawCentered(ctx, title, W / 2, H * 0.34);

  // Ok
  const y = H * 0.64;
  const x0 = W * 0.14;
  const x1 = W * 0.84;
  const head = H * 0.13;
  ctx.fillRect(x0 + head * 0.9, y - H * 0.03, x1 - x0 - head * 0.9, H * 0.06);
  ctx.beginPath();
  ctx.moveTo(x0, y);
  ctx.lineTo(x0 + head * 1.2, y - head);
  ctx.lineTo(x0 + head * 1.2, y + head);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x1 - W * 0.012, y - head * 0.8, W * 0.024, head * 1.6);

  // Alt yazı
  ctx.font = FONT_SEMI(H * 0.085);
  drawCentered(ctx, sub, W / 2, H * 0.84);
  return finish(c, aniso);
}

/** İstanbul tarzı lacivert sokak plakası */
export function aboutPlateTexture({ district, street, small }, w, h, aniso) {
  const W = 1536;
  const H = Math.round((W * h) / w);
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#183a8e';
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(255,255,255,0.08)');
  g.addColorStop(1, 'rgba(0,0,0,0.12)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const inset = H * 0.07;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = H * 0.025;
  ctx.beginPath();
  ctx.roundRect(inset, inset, W - inset * 2, H - inset * 2, H * 0.06);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = FONT_SEMI(H * 0.1);
  drawCentered(ctx, district, inset * 2.2, H * 0.25, 'left');
  drawCentered(ctx, small, W - inset * 2.2, H * 0.25, 'right');
  ctx.fillRect(inset * 2, H * 0.36, W - inset * 4, H * 0.012);

  fitFont(ctx, street, FONT_BOLD, W * 0.82, H * 0.36);
  drawCentered(ctx, street, W / 2, H * 0.64);
  return finish(c, aniso);
}

/**
 * Aynada görünen proje görseli. Fotoğraf yüklenene kadar proje rengi
 * (ya da `draw` verilmişse illüstrasyon) görünür; fotoğraf gelince
 * aynı tuvale çizilir ve doku yerinde güncellenir.
 */
export function projectTexture(project, aniso) {
  const S = 1024;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  if (project.draw) drawProject(ctx, project.draw, S);
  else {
    ctx.fillStyle = project.color || '#888';
    ctx.fillRect(0, 0, S, S);
  }
  const t = finish(c, aniso);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

/** Fotoğrafı kare dokuya "cover" olarak kırpıp çiz. focus = [x, y] (0..1) */
export function drawPhoto(texture, img, [fx, fy] = [0.5, 0.5]) {
  const c = texture.image;
  const S = c.width;
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const s = Math.max(S / iw, S / ih);
  const w = iw * s;
  const h = ih * s;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, (S - w) * fx, (S - h) * fy, w, h);
  texture.needsUpdate = true;
}

/** Trafik lambası için yumuşak parıltı */
export function glowTexture() {
  const S = 128;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.45)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

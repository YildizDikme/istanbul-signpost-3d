import { mulberry32 } from './environment.js';

/*
 * Aynanın içinde görünen "projeler". Hepsi Canvas 2D ile, kodla çizildi.
 * Görüntünün merkezi en önemli bölge: ayna shader'ı kenarları sıkıştırır.
 */
export function drawProject(ctx, kind, S) {
  ctx.save();
  (DRAWERS[kind] || drawGalata)(ctx, S);
  ctx.restore();
}

const DRAWERS = { galata: drawGalata, bogaz: drawBogaz, vapur: drawVapur, simit: drawSimit };

/* ───────────────────────── yardımcılar ───────────────────────── */

function linear(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}

function radial(ctx, x, y, r0, r1, stops) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}

function gull(ctx, x, y, s, color = 'rgba(30,25,55,0.85)') {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.12);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s, y);
  ctx.quadraticCurveTo(x - s * 0.5, y - s * 0.55, x, y);
  ctx.quadraticCurveTo(x + s * 0.5, y - s * 0.55, x + s, y);
  ctx.stroke();
}

function mosque(ctx, cx, by, w) {
  ctx.beginPath();
  ctx.rect(cx - w * 0.42, by - w * 0.28, w * 0.84, w * 0.28);
  ctx.moveTo(cx - w * 0.42, by - w * 0.28);
  ctx.arc(cx - w * 0.27, by - w * 0.28, w * 0.15, Math.PI, 0);
  ctx.moveTo(cx + w * 0.12, by - w * 0.28);
  ctx.arc(cx + w * 0.27, by - w * 0.28, w * 0.15, Math.PI, 0);
  ctx.rect(cx - w * 0.25, by - w * 0.38, w * 0.5, w * 0.12);
  ctx.moveTo(cx - w * 0.25, by - w * 0.38);
  ctx.arc(cx, by - w * 0.38, w * 0.25, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(cx - w * 0.008, by - w * 0.71, w * 0.016, w * 0.09);
  for (const s of [-1, 1]) {
    const mx = cx + s * w * 0.56;
    const mw = w * 0.045;
    const mh = w * 0.95;
    ctx.fillRect(mx - mw / 2, by - mh, mw, mh);
    ctx.fillRect(mx - mw * 0.9, by - mh * 0.72, mw * 1.8, w * 0.022);
    ctx.beginPath();
    ctx.moveTo(mx - mw * 0.62, by - mh);
    ctx.lineTo(mx, by - mh - w * 0.22);
    ctx.lineTo(mx + mw * 0.62, by - mh);
    ctx.fill();
  }
}

function cloud(ctx, x, y, s, alpha = 0.95) {
  ctx.fillStyle = `rgba(255,255,255,${alpha})`;
  ctx.beginPath();
  ctx.arc(x, y, s * 0.5, 0, Math.PI * 2);
  ctx.arc(x + s * 0.55, y + s * 0.08, s * 0.38, 0, Math.PI * 2);
  ctx.arc(x - s * 0.55, y + s * 0.12, s * 0.32, 0, Math.PI * 2);
  ctx.arc(x + s * 0.2, y - s * 0.25, s * 0.36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - s * 0.85, y + s * 0.1, s * 1.75, s * 0.34);
}

/* ───────────────────────── 01 GALATA ───────────────────────── */

function drawGalata(ctx, S) {
  const r = mulberry32(7);
  const hz = S * 0.7;

  ctx.fillStyle = linear(ctx, 0, 0, 0, hz, [
    [0, '#4b5cc6'],
    [0.42, '#b98bd2'],
    [0.75, '#ff9d8a'],
    [1, '#ffd79e'],
  ]);
  ctx.fillRect(0, 0, S, S);

  // Güneş
  const sx = S * 0.66;
  const sy = S * 0.6;
  ctx.fillStyle = radial(ctx, sx, sy, 0, S * 0.34, [
    [0, 'rgba(255,246,220,1)'],
    [0.22, 'rgba(255,232,180,1)'],
    [0.24, 'rgba(255,205,160,0.5)'],
    [1, 'rgba(255,170,150,0)'],
  ]);
  ctx.fillRect(0, 0, S, S);

  // Uzak siluet (karşı kıyı)
  ctx.fillStyle = 'rgba(150,112,178,0.85)';
  mosque(ctx, S * 0.2, hz, S * 0.17);
  mosque(ctx, S * 0.88, hz, S * 0.12);
  for (let x = 0; x < S; x += S * 0.025) {
    const h = S * (0.006 + r() * 0.02);
    ctx.fillRect(x, hz - h, S * 0.026, h);
  }

  // Deniz
  ctx.fillStyle = linear(ctx, 0, hz, 0, S, [
    [0, '#c193c9'],
    [0.4, '#6a57a8'],
    [1, '#2c2766'],
  ]);
  ctx.fillRect(0, hz, S, S - hz);

  // Güneş yansıması
  for (let i = 0; i < 28; i++) {
    const y = hz + 6 + i * i * 0.5 + i * 4;
    const w = S * 0.14 * (1 - i / 32) * (0.5 + r() * 0.9);
    ctx.fillStyle = `rgba(255,226,180,${0.75 - i * 0.022})`;
    ctx.fillRect(sx - w / 2 + (r() - 0.5) * 24, y, w, 3 + i * 0.25);
  }

  // Galata Kulesi
  galataTower(ctx, S * 0.4, S * 0.8, S);

  // Ön plandaki yamaç ve evler
  const slope = (x) => S * 0.9 - S * 0.13 * Math.exp(-(((x - S * 0.4) / (S * 0.28)) ** 2));
  ctx.fillStyle = '#3b2d66';
  ctx.beginPath();
  ctx.moveTo(0, S);
  let hx = 0;
  const windows = [];
  while (hx < S) {
    const hw = S * (0.035 + r() * 0.045);
    const hy = slope(hx) - S * (0.015 + r() * 0.05);
    ctx.lineTo(hx, hy);
    ctx.lineTo(hx + hw * 0.5, hy - S * 0.018);
    ctx.lineTo(hx + hw, hy);
    if (r() > 0.35) windows.push([hx + hw * 0.3, hy + S * 0.02]);
    hx += hw;
  }
  ctx.lineTo(S, S);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,214,150,0.9)';
  windows.forEach(([x, y]) => ctx.fillRect(x, y, S * 0.008, S * 0.012));

  // Martılar
  gull(ctx, S * 0.25, S * 0.3, S * 0.035);
  gull(ctx, S * 0.31, S * 0.36, S * 0.022);
  gull(ctx, S * 0.62, S * 0.24, S * 0.028);
}

function galataTower(ctx, x, base, S) {
  const W = S * 0.095;
  const H = S * 0.36;
  const top = base - H;

  const body = linear(ctx, x - W / 2, 0, x + W / 2, 0, [
    [0, '#ffb89c'],
    [0.45, '#c97a8f'],
    [1, '#3d2c66'],
  ]);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(x - W * 0.55, base);
  ctx.lineTo(x - W * 0.46, top);
  ctx.lineTo(x + W * 0.46, top);
  ctx.lineTo(x + W * 0.55, base);
  ctx.fill();

  // Pencereler
  ctx.fillStyle = 'rgba(42,26,72,0.75)';
  for (let row = 0; row < 7; row++) {
    const wy = top + H * 0.1 + row * H * 0.115;
    for (const ox of [-0.25, 0.1]) {
      const wx = x + ox * W;
      const ww = W * 0.13;
      ctx.beginPath();
      ctx.rect(wx, wy, ww, H * 0.045);
      ctx.arc(wx + ww / 2, wy, ww / 2, Math.PI, 0);
      ctx.fill();
    }
  }

  // Galeri katı
  const gy = top - S * 0.04;
  ctx.fillStyle = body;
  ctx.fillRect(x - W * 0.56, gy, W * 1.12, S * 0.04);
  ctx.fillStyle = 'rgba(42,26,72,0.85)';
  for (let i = 0; i < 5; i++) ctx.fillRect(x - W * 0.48 + i * W * 0.2, gy + S * 0.01, W * 0.09, S * 0.022);
  ctx.fillStyle = '#efa592';
  ctx.fillRect(x - W * 0.68, top - S * 0.004, W * 1.36, S * 0.012);

  // Külah
  ctx.fillStyle = linear(ctx, x - W * 0.6, 0, x + W * 0.6, 0, [
    [0, '#8a62a6'],
    [1, '#2a1e4e'],
  ]);
  ctx.beginPath();
  ctx.moveTo(x - W * 0.64, gy + 2);
  ctx.lineTo(x, gy - S * 0.15);
  ctx.lineTo(x + W * 0.64, gy + 2);
  ctx.fill();
  ctx.fillStyle = '#2a1e4e';
  ctx.fillRect(x - 3, gy - S * 0.185, 6, S * 0.04);
  ctx.beginPath();
  ctx.arc(x, gy - S * 0.188, 7, 0, Math.PI * 2);
  ctx.fill();
}

/* ───────────────────────── 02 BOĞAZ ───────────────────────── */

function drawBogaz(ctx, S) {
  const r = mulberry32(21);
  const hz = S * 0.66;
  const deck = S * 0.6;

  ctx.fillStyle = linear(ctx, 0, 0, 0, hz, [
    [0, '#0a1135'],
    [0.45, '#252e6c'],
    [0.82, '#7a4f90'],
    [1, '#f08b6c'],
  ]);
  ctx.fillRect(0, 0, S, S);

  // Yıldızlar
  for (let i = 0; i < 140; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.6})`;
    const s = r() * 2.4 + 0.6;
    ctx.fillRect(r() * S, r() * S * 0.45, s, s);
  }

  // Ay
  ctx.fillStyle = radial(ctx, S * 0.76, S * 0.2, 0, S * 0.14, [
    [0, 'rgba(255,246,220,0.35)'],
    [1, 'rgba(255,246,220,0)'],
  ]);
  ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = '#fff4d8';
  ctx.beginPath();
  ctx.arc(S * 0.76, S * 0.2, S * 0.042, 0, Math.PI * 2);
  ctx.fill();

  // Karşı yaka tepeleri + ışıklar
  ctx.fillStyle = '#171c45';
  ctx.beginPath();
  ctx.moveTo(0, hz);
  for (let x = 0; x <= S; x += S / 40) {
    ctx.lineTo(x, hz - S * 0.03 - Math.sin(x * 0.006) * S * 0.02 - r() * S * 0.01);
  }
  ctx.lineTo(S, hz);
  ctx.fill();
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(255,${190 + r() * 50},${120 + r() * 60},${0.4 + r() * 0.5})`;
    ctx.fillRect(r() * S, hz - r() * S * 0.04, 2.5, 2.5);
  }

  // Su
  ctx.fillStyle = linear(ctx, 0, hz, 0, S, [
    [0, '#252c66'],
    [1, '#070b26'],
  ]);
  ctx.fillRect(0, hz, S, S - hz);

  // Köprü
  const t1 = S * 0.26;
  const t2 = S * 0.74;
  const top = S * 0.3;
  const led = linear(ctx, 0, 0, S, 0, [
    [0, '#ff52d9'],
    [0.35, '#7480ff'],
    [0.65, '#3fe2ff'],
    [1, '#ff52d9'],
  ]);

  const quad = (p0, p1, p2, t) => (1 - t) * (1 - t) * p0 + 2 * (1 - t) * t * p1 + t * t * p2;
  const spans = [
    [-S * 0.04, deck - S * 0.03, S * 0.1, deck - S * 0.06, t1, top],
    [t1, top, S * 0.5, deck + S * 0.04, t2, top],
    [t2, top, S * 0.9, deck - S * 0.06, S * 1.04, deck - S * 0.03],
  ];

  // Askı halatları
  ctx.strokeStyle = 'rgba(160,170,255,0.55)';
  ctx.lineWidth = 2;
  spans.forEach(([x0, y0, cx, cy, x1, y1]) => {
    for (let t = 0.04; t < 1; t += 0.04) {
      const bx = quad(x0, cx, x1, t);
      const by = quad(y0, cy, y1, t);
      if (by < deck) {
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx, deck);
        ctx.stroke();
      }
    }
  });

  // Ana kablo (LED)
  ctx.save();
  ctx.shadowColor = '#8c7bff';
  ctx.shadowBlur = 22;
  ctx.strokeStyle = led;
  ctx.lineWidth = 6;
  spans.forEach(([x0, y0, cx, cy, x1, y1]) => {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
  });
  ctx.restore();

  // Kuleler
  ctx.fillStyle = '#cfd4f6';
  for (const tx of [t1, t2]) {
    ctx.fillRect(tx - S * 0.016, top - S * 0.01, S * 0.01, hz - top + S * 0.01);
    ctx.fillRect(tx + S * 0.006, top - S * 0.01, S * 0.01, hz - top + S * 0.01);
    ctx.fillRect(tx - S * 0.016, top + S * 0.01, S * 0.032, S * 0.012);
    ctx.fillRect(tx - S * 0.016, deck - S * 0.06, S * 0.032, S * 0.01);
  }

  // Yol tabliyesi + lambalar
  ctx.fillStyle = '#2b3065';
  ctx.fillRect(0, deck, S, S * 0.014);
  ctx.save();
  ctx.shadowColor = '#ffd59a';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#ffe2b0';
  for (let x = 6; x < S; x += 14) ctx.fillRect(x, deck - 3, 4, 4);
  ctx.restore();

  // Sudaki yansımalar
  for (let i = 0; i < 160; i++) {
    const x = r() * S;
    const y = hz + Math.pow(r(), 1.4) * (S - hz);
    const w = 10 + r() * 46;
    const hue = x / S;
    const col = hue < 0.33 ? '255,82,217' : hue < 0.66 ? '116,128,255' : '63,226,255';
    ctx.fillStyle = `rgba(${col},${0.12 + r() * 0.25})`;
    ctx.fillRect(x - w / 2, y, w, 2 + r() * 2);
  }
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(255,226,176,${0.2 + r() * 0.3})`;
    ctx.fillRect(r() * S, hz + 4 + r() * S * 0.12, 6 + r() * 18, 2);
  }
}

/* ───────────────────────── 03 VAPUR ───────────────────────── */

function drawVapur(ctx, S) {
  const r = mulberry32(3);
  const hz = S * 0.6;

  ctx.fillStyle = linear(ctx, 0, 0, 0, hz, [
    [0, '#8fd0ff'],
    [1, '#eef9ff'],
  ]);
  ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = radial(ctx, S * 0.25, S * 0.18, 0, S * 0.35, [
    [0, 'rgba(255,255,235,0.9)'],
    [1, 'rgba(255,255,235,0)'],
  ]);
  ctx.fillRect(0, 0, S, S);

  cloud(ctx, S * 0.3, S * 0.3, S * 0.12);
  cloud(ctx, S * 0.72, S * 0.22, S * 0.09, 0.85);
  cloud(ctx, S * 0.88, S * 0.4, S * 0.07, 0.8);

  // Karşı kıyı
  ctx.fillStyle = '#93b9c9';
  ctx.beginPath();
  ctx.moveTo(0, hz);
  for (let x = 0; x <= S; x += S / 30) ctx.lineTo(x, hz - S * 0.025 - Math.sin(x * 0.01 + 1) * S * 0.012);
  ctx.lineTo(S, hz);
  ctx.fill();
  ctx.fillStyle = 'rgba(120,160,178,0.9)';
  mosque(ctx, S * 0.16, hz - S * 0.02, S * 0.08);

  // Kız Kulesi
  const kx = S * 0.8;
  ctx.fillStyle = '#6e8f99';
  ctx.beginPath();
  ctx.ellipse(kx, hz + 2, S * 0.05, S * 0.012, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eef4f4';
  ctx.fillRect(kx - S * 0.03, hz - S * 0.03, S * 0.06, S * 0.03);
  ctx.fillRect(kx - S * 0.008, hz - S * 0.085, S * 0.018, S * 0.06);
  ctx.fillStyle = '#5c7e8a';
  ctx.beginPath();
  ctx.moveTo(kx - S * 0.014, hz - S * 0.085);
  ctx.lineTo(kx + 1, hz - S * 0.115);
  ctx.lineTo(kx + S * 0.016, hz - S * 0.085);
  ctx.fill();

  // Deniz
  ctx.fillStyle = linear(ctx, 0, hz, 0, S, [
    [0, '#5fd3d6'],
    [0.5, '#1f8fad'],
    [1, '#0d5c7e'],
  ]);
  ctx.fillRect(0, hz, S, S - hz);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 30; i++) {
    const y = hz + 10 + i * i * 0.45 + i * 3;
    const x = r() * S;
    const w = 30 + r() * 80;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 4, x + w, y);
    ctx.stroke();
  }

  // Vapur
  const cx = S * 0.47;
  const wl = S * 0.72;
  const L = S * 0.62;
  const sternX = cx - L / 2;
  const bowX = cx + L / 2;

  // Köpük izi
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 26; i++) {
    const t = i / 26;
    ctx.beginPath();
    ctx.ellipse(sternX - t * S * 0.3, wl + 4 + t * 10, S * 0.03 * (1 - t) + 6, 5 * (1 - t) + 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gövde
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(sternX, wl - S * 0.075);
  ctx.lineTo(bowX + S * 0.035, wl - S * 0.095);
  ctx.quadraticCurveTo(bowX + S * 0.01, wl - S * 0.02, bowX - S * 0.04, wl + S * 0.012);
  ctx.lineTo(sternX + S * 0.03, wl + S * 0.012);
  ctx.quadraticCurveTo(sternX - S * 0.005, wl - S * 0.02, sternX, wl - S * 0.075);
  ctx.closePath();
  ctx.fillStyle = linear(ctx, 0, wl - S * 0.1, 0, wl, [
    [0, '#ffffff'],
    [1, '#dfe5ea'],
  ]);
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = '#1d2b4e';
  ctx.fillRect(0, wl - S * 0.022, S, S * 0.05);
  ctx.fillStyle = '#d8343c';
  ctx.fillRect(0, wl - S * 0.03, S, S * 0.008);
  ctx.restore();

  // Lumbozlar
  ctx.fillStyle = '#26365c';
  for (let x = sternX + S * 0.05; x < bowX - S * 0.04; x += S * 0.034) {
    ctx.beginPath();
    ctx.arc(x, wl - S * 0.052, S * 0.0075, 0, Math.PI * 2);
    ctx.fill();
  }

  // Üst güverteler
  const deck1 = wl - S * 0.075;
  const deckBlock = (x0, x1, yb, h) => {
    ctx.fillStyle = '#fbfbf8';
    ctx.fillRect(x0, yb - h, x1 - x0, h);
    ctx.fillStyle = '#2d4371';
    for (let x = x0 + S * 0.012; x < x1 - S * 0.02; x += S * 0.03) ctx.fillRect(x, yb - h * 0.75, S * 0.02, h * 0.42);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let x = x0 + S * 0.012; x < x1 - S * 0.02; x += S * 0.03) ctx.fillRect(x + 2, yb - h * 0.75 + 2, S * 0.006, h * 0.2);
    ctx.fillStyle = '#cfd6dd';
    ctx.fillRect(x0 - 3, yb - h - 4, x1 - x0 + 6, 5);
  };
  deckBlock(cx - L * 0.42, cx + L * 0.36, deck1, S * 0.062);
  const deck2 = deck1 - S * 0.062 - 4;
  deckBlock(cx - L * 0.3, cx + L * 0.2, deck2, S * 0.052);

  // Kaptan köşkü
  ctx.fillStyle = '#fbfbf8';
  ctx.fillRect(cx + L * 0.05, deck2 - S * 0.052 - S * 0.04, L * 0.13, S * 0.04);
  ctx.fillStyle = '#2d4371';
  ctx.fillRect(cx + L * 0.07, deck2 - S * 0.052 - S * 0.032, L * 0.1, S * 0.016);

  // Baca
  const fx = cx - L * 0.08;
  const fy = deck2 - S * 0.052;
  ctx.fillStyle = '#f3c42e';
  ctx.beginPath();
  ctx.moveTo(fx - S * 0.03, fy);
  ctx.lineTo(fx - S * 0.018, fy - S * 0.11);
  ctx.lineTo(fx + S * 0.038, fy - S * 0.11);
  ctx.lineTo(fx + S * 0.03, fy);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.moveTo(fx - S * 0.02, fy - S * 0.09);
  ctx.lineTo(fx - S * 0.018, fy - S * 0.11);
  ctx.lineTo(fx + S * 0.038, fy - S * 0.11);
  ctx.lineTo(fx + S * 0.036, fy - S * 0.09);
  ctx.fill();
  // Duman
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(fx - i * S * 0.03, fy - S * 0.13 - i * S * 0.012, S * (0.014 + i * 0.006), 0, Math.PI * 2);
    ctx.fill();
  }

  // Direk + bayrak
  const mx = cx + L * 0.3;
  ctx.fillStyle = '#5b6470';
  ctx.fillRect(mx, deck1 - S * 0.2, 4, S * 0.135);
  ctx.fillStyle = '#e30a17';
  ctx.fillRect(mx + 4, deck1 - S * 0.2, S * 0.05, S * 0.033);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(mx + 4 + S * 0.018, deck1 - S * 0.2 + S * 0.0165, S * 0.009, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e30a17';
  ctx.beginPath();
  ctx.arc(mx + 4 + S * 0.021, deck1 - S * 0.2 + S * 0.0165, S * 0.0072, 0, Math.PI * 2);
  ctx.fill();

  // Gövde yansıması
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  for (let i = 0; i < 10; i++) ctx.fillRect(sternX + r() * L, wl + S * 0.02 + i * 6, S * 0.06 + r() * S * 0.08, 3);

  gull(ctx, S * 0.2, S * 0.48, S * 0.03, 'rgba(40,60,80,0.85)');
  gull(ctx, S * 0.27, S * 0.43, S * 0.022, 'rgba(40,60,80,0.85)');
  gull(ctx, S * 0.62, S * 0.36, S * 0.026, 'rgba(40,60,80,0.85)');
}

/* ───────────────────────── 04 SİMİT & ÇAY ───────────────────────── */

function drawSimit(ctx, S) {
  const r = mulberry32(99);

  ctx.fillStyle = radial(ctx, S * 0.45, S * 0.4, 0, S * 0.75, [
    [0, '#ffe6d2'],
    [1, '#ff9b7c'],
  ]);
  ctx.fillRect(0, 0, S, S);

  // Masa
  ctx.fillStyle = linear(ctx, 0, S * 0.66, 0, S, [
    [0, '#f6c7a2'],
    [1, '#e59a77'],
  ]);
  ctx.fillRect(0, S * 0.66, S, S * 0.34);

  const cx = S * 0.42;
  const cy = S * 0.55;
  const rOut = S * 0.29;
  const rIn = S * 0.14;
  const rMid = (rOut + rIn) / 2;

  // Gölge
  ctx.fillStyle = radial(ctx, cx + S * 0.02, cy + S * 0.13, 0, rOut * 1.1, [
    [0, 'rgba(90,30,10,0.35)'],
    [1, 'rgba(90,30,10,0)'],
  ]);
  ctx.save();
  ctx.translate(cx + S * 0.02, cy + S * 0.13);
  ctx.scale(1, 0.32);
  ctx.translate(-(cx + S * 0.02), -(cy + S * 0.13));
  ctx.beginPath();
  ctx.arc(cx + S * 0.02, cy + S * 0.13, rOut * 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, 0.82);

  const ring = new Path2D();
  ring.arc(0, 0, rOut, 0, Math.PI * 2);
  ring.arc(0, 0, rIn, 0, Math.PI * 2, true);

  ctx.fillStyle = radial(ctx, 0, 0, rIn, rOut, [
    [0, '#7d3610'],
    [0.45, '#d58436'],
    [0.7, '#c06a26'],
    [1, '#7a3311'],
  ]);
  ctx.fill(ring);
  ctx.clip(ring);

  // Burgu çizgileri
  const polar = (rad, a) => [Math.cos(a) * rad, Math.sin(a) * rad];
  for (let k = 0; k < 26; k++) {
    const a = (k / 26) * Math.PI * 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(105,40,10,0.55)';
    ctx.lineWidth = S * 0.008;
    ctx.beginPath();
    ctx.moveTo(...polar(rIn, a));
    ctx.quadraticCurveTo(...polar(rMid, a + 0.16), ...polar(rOut, a + 0.3));
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,196,120,0.45)';
    ctx.lineWidth = S * 0.01;
    ctx.beginPath();
    ctx.moveTo(...polar(rIn, a + 0.08));
    ctx.quadraticCurveTo(...polar(rMid, a + 0.24), ...polar(rOut, a + 0.38));
    ctx.stroke();
  }

  // Susamlar
  for (let i = 0; i < 520; i++) {
    const a = r() * Math.PI * 2;
    const rad = rIn + 6 + r() * (rOut - rIn - 12);
    const [x, y] = polar(rad, a);
    ctx.fillStyle = r() > 0.15 ? '#fcefc8' : '#e8c98a';
    ctx.beginPath();
    ctx.ellipse(x, y, S * 0.0075, S * 0.0038, r() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Parlaklık
  ctx.fillStyle = radial(ctx, -rMid * 0.6, -rMid * 0.7, 0, rOut, [
    [0, 'rgba(255,240,210,0.45)'],
    [1, 'rgba(255,240,210,0)'],
  ]);
  ctx.fillRect(-rOut, -rOut, rOut * 2, rOut * 2);
  ctx.restore();

  // Çay bardağı
  teaGlass(ctx, S * 0.79, S * 0.68, S);
}

function teaGlass(ctx, x, base, S) {
  const h = S * 0.22;
  const top = base - h;

  // Tabak
  ctx.fillStyle = '#f2f5f8';
  ctx.beginPath();
  ctx.ellipse(x, base + S * 0.008, S * 0.11, S * 0.026, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d6a43a';
  ctx.lineWidth = 3;
  ctx.stroke();

  const glass = new Path2D();
  glass.moveTo(x - S * 0.058, top);
  glass.bezierCurveTo(x - S * 0.06, top + h * 0.3, x - S * 0.03, top + h * 0.42, x - S * 0.032, top + h * 0.55);
  glass.bezierCurveTo(x - S * 0.034, top + h * 0.7, x - S * 0.058, top + h * 0.85, x - S * 0.05, base);
  glass.lineTo(x + S * 0.05, base);
  glass.bezierCurveTo(x + S * 0.058, top + h * 0.85, x + S * 0.034, top + h * 0.7, x + S * 0.032, top + h * 0.55);
  glass.bezierCurveTo(x + S * 0.03, top + h * 0.42, x + S * 0.06, top + h * 0.3, x + S * 0.058, top);
  glass.closePath();

  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fill(glass);
  ctx.save();
  ctx.clip(glass);
  ctx.fillStyle = linear(ctx, 0, top + h * 0.14, 0, base, [
    [0, '#e2421f'],
    [1, '#741205'],
  ]);
  ctx.fillRect(x - S * 0.07, top + h * 0.14, S * 0.14, h);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillRect(x - S * 0.045, top + h * 0.05, S * 0.008, h * 0.85);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2.5;
  ctx.stroke(glass);

  // Buhar
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const ox of [-0.018, 0.016]) {
    ctx.beginPath();
    ctx.moveTo(x + S * ox, top - S * 0.01);
    ctx.bezierCurveTo(x + S * (ox - 0.02), top - S * 0.04, x + S * (ox + 0.02), top - S * 0.06, x + S * ox, top - S * 0.09);
    ctx.stroke();
  }
}

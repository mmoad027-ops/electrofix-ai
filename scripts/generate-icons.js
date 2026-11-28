/* يولّد أيقونات PWA محلية بدون الاعتماد على خدمات خارجية. */
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');

const OUT = path.join(__dirname, '..', 'public', 'icons');
const SS = 2; // دقة مضاعفة ثم تصغير للحصول على حواف ناعمة

const COLORS = {
  bg: [8, 19, 34],
  panel: [15, 34, 51],
  border: [30, 76, 92],
  teal: [46, 230, 197],
  gold: [255, 200, 87],
  pale: [190, 235, 232],
};

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function blend(png, x, y, color, alpha = 1) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 0 || y < 0 || x >= png.width || y >= png.height) return;
  const a = clamp(alpha, 0, 1);
  const i = (y * png.width + x) * 4;
  for (let c = 0; c < 3; c++) png.data[i + c] = color[c] * a + png.data[i + c] * (1 - a);
  png.data[i + 3] = 255;
}

function cover(distance) {
  return clamp(0.5 - distance, 0, 1);
}

function fillRect(png, x0, y0, x1, y1, color) {
  for (let y = Math.floor(y0); y < Math.ceil(y1); y++) {
    for (let x = Math.floor(x0); x < Math.ceil(x1); x++) blend(png, x, y, color);
  }
}

function sdRoundRect(px, py, cx, cy, hw, hh, r) {
  const qx = Math.abs(px - cx) - (hw - r);
  const qy = Math.abs(py - cy) - (hh - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

function fillRoundRect(png, cx, cy, hw, hh, r, color, alpha = 1) {
  for (let y = Math.floor(cy - hh - 1); y < Math.ceil(cy + hh + 1); y++) {
    for (let x = Math.floor(cx - hw - 1); x < Math.ceil(cx + hw + 1); x++) {
      blend(png, x, y, color, cover(sdRoundRect(x, y, cx, cy, hw, hh, r)) * alpha);
    }
  }
}

function strokeRoundRect(png, cx, cy, hw, hh, r, width, color, alpha = 1) {
  for (let y = Math.floor(cy - hh - 2); y < Math.ceil(cy + hh + 2); y++) {
    for (let x = Math.floor(cx - hw - 2); x < Math.ceil(cx + hw + 2); x++) {
      const d = Math.abs(sdRoundRect(x, y, cx, cy, hw, hh, r)) - width / 2;
      blend(png, x, y, color, cover(d) * alpha);
    }
  }
}

function segmentDistance(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  const t = lenSq === 0 ? 0 : clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function strokeLine(png, ax, ay, bx, by, width, color, alpha = 1) {
  const pad = width / 2 + 2;
  for (let y = Math.floor(Math.min(ay, by) - pad); y < Math.ceil(Math.max(ay, by) + pad); y++) {
    for (let x = Math.floor(Math.min(ax, bx) - pad); x < Math.ceil(Math.max(ax, bx) + pad); x++) {
      const d = segmentDistance(x, y, ax, ay, bx, by) - width / 2;
      blend(png, x, y, color, cover(d) * alpha);
    }
  }
}

function fillCircle(png, cx, cy, r, color, alpha = 1) {
  for (let y = Math.floor(cy - r - 1); y < Math.ceil(cy + r + 1); y++) {
    for (let x = Math.floor(cx - r - 1); x < Math.ceil(cx + r + 1); x++) {
      blend(png, x, y, color, cover(Math.hypot(x - cx, y - cy) - r) * alpha);
    }
  }
}

function strokeCircle(png, cx, cy, r, width, color, alpha = 1) {
  for (let y = Math.floor(cy - r - width - 1); y < Math.ceil(cy + r + width + 1); y++) {
    for (let x = Math.floor(cx - r - width - 1); x < Math.ceil(cx + r + width + 1); x++) {
      const d = Math.abs(Math.hypot(x - cx, y - cy) - r) - width / 2;
      blend(png, x, y, color, cover(d) * alpha);
    }
  }
}

function draw(size, maskable) {
  const S = size * SS;
  const png = new PNG({ width: S, height: S });
  fillRect(png, 0, 0, S, S, COLORS.bg);

  const tx = (n) => {
    const v = maskable ? 0.5 + (n - 0.5) * 0.82 : n;
    return v * S;
  };
  const sx = (n) => n * S;

  if (!maskable) {
    fillRoundRect(png, S / 2, S / 2, S * 0.44, S * 0.44, S * 0.2, COLORS.panel);
    strokeRoundRect(png, S / 2, S / 2, S * 0.44, S * 0.44, S * 0.2, sx(0.004), COLORS.border);
  }

  const pads = [
    [0.18, 0.18, 0.3, 0.18, 0.3, 0.3],
    [0.82, 0.18, 0.7, 0.18, 0.7, 0.3],
    [0.18, 0.82, 0.3, 0.82, 0.3, 0.7],
    [0.82, 0.82, 0.7, 0.82, 0.7, 0.7],
  ];
  for (const [px, py, cx, cy, ex, ey] of pads) {
    strokeLine(png, tx(px), tx(py), tx(cx), tx(cy), sx(0.009), COLORS.teal, 0.75);
    strokeLine(png, tx(cx), tx(cy), tx(ex), tx(ey), sx(0.009), COLORS.teal, 0.75);
    fillCircle(png, tx(px), tx(py), sx(0.032), COLORS.gold);
    fillCircle(png, tx(px), tx(py), sx(0.013), COLORS.bg);
  }

  const lensX = tx(0.46);
  const lensY = tx(0.42);
  const lensR = sx(0.19);
  fillCircle(png, lensX, lensY, lensR, COLORS.panel, 0.55);
  strokeCircle(png, lensX, lensY, lensR, sx(0.022), COLORS.teal);

  for (let a = 205; a <= 250; a += 5) {
    const rad = (a * Math.PI) / 180;
    const rad2 = ((a + 5) * Math.PI) / 180;
    strokeLine(
      png,
      lensX + Math.cos(rad) * (lensR - sx(0.012)),
      lensY + Math.sin(rad) * (lensR - sx(0.012)),
      lensX + Math.cos(rad2) * (lensR - sx(0.012)),
      lensY + Math.sin(rad2) * (lensR - sx(0.012)),
      sx(0.012),
      COLORS.pale,
      0.75,
    );
  }

  const zigzag = [
    [0.34, 0.42], [0.38, 0.42], [0.4, 0.385], [0.43, 0.455],
    [0.46, 0.385], [0.49, 0.455], [0.52, 0.385], [0.55, 0.42], [0.58, 0.42],
  ];
  for (let i = 1; i < zigzag.length; i++) {
    strokeLine(png, tx(zigzag[i - 1][0]), tx(zigzag[i - 1][1]), tx(zigzag[i][0]), tx(zigzag[i][1]), sx(0.014), COLORS.gold);
  }

  strokeLine(png, tx(0.6), tx(0.56), tx(0.76), tx(0.72), sx(0.072), COLORS.bg);
  strokeLine(png, tx(0.6), tx(0.56), tx(0.76), tx(0.72), sx(0.052), COLORS.gold);

  const small = new PNG({ width: size, height: size });
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      for (let c = 0; c < 4; c++) {
        let sum = 0;
        for (let dy = 0; dy < SS; dy++) {
          for (let dx = 0; dx < SS; dx++) sum += png.data[((y * SS + dy) * S + x * SS + dx) * 4 + c];
        }
        small.data[i + c] = Math.round(sum / (SS * SS));
      }
    }
  }
  return PNG.sync.write(small);
}

fs.mkdirSync(OUT, { recursive: true });
for (const [file, size, maskable] of [
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['icon-maskable-512.png', 512, true],
  ['apple-touch-icon.png', 180, false],
]) {
  fs.writeFileSync(path.join(OUT, file), draw(size, maskable));
  console.log(`created ${file}`);
}

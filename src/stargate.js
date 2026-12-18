import * as THREE from 'three';

// ---------------------------------------------------------------------------
//  Love story frames: an arched photo with a fine gold line, wrapped in a
//  constellation that grows chapter by chapter. It starts as two separate
//  stars (him, her) and ends as one closed ring.
// ---------------------------------------------------------------------------

const GOLD = '#e9cf9a';
const ASPECT = 0.8; // photo width / height
const MARGIN = 0.05; // room around the photo for the gold line, as a share of its width
const TEX_W = 900;

// Star positions around the arch; ±1 is the edge of the photo
const POINTS = [
  [-1.36, 0.05], // him
  [-1.2, 0.64],
  [-0.78, 1.08],
  [-0.08, 1.25],
  [0.68, 1.11],
  [1.2, 0.7],
  [1.34, 0.12], // her
  [1.24, -0.52],
  [0.66, -1.13],
  [-0.3, -1.17],
  [-1.22, -0.6],
];
const HIM = 0;
const HER = 6;
// What each step of the story adds to the ring
const STEPS = [
  [],
  [[0, 1], [6, 5], [1, 2], [5, 4], [2, 3], [4, 3]], // they reach for each other
  [[0, 10], [6, 7]],
  [[10, 9], [7, 8]],
  [[9, 8]], // the ring closes
];

function archPath(ctx, x, y, w, h, r = 0) {
  const R = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + R);
  ctx.arc(x + R, y + R, R, Math.PI, 0);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.closePath();
}

/** Paints the arch, its gold line and (once loaded) the cropped photo. */
function paintFrame(canvas, img, crop) {
  const ctx = canvas.getContext('2d');
  const m = (TEX_W * MARGIN) / (1 + 2 * MARGIN);
  const w = TEX_W - 2 * m;
  const h = w / ASPECT;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  archPath(ctx, m, m, w, h, 5);
  ctx.clip();
  ctx.fillStyle = '#10193a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (img) {
    // crop = [left, top, width] as shares of the photo; default: centred
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const sw = Math.min(crop ? crop[2] * iw : iw, ih * ASPECT);
    const sh = sw / ASPECT;
    const sx = Math.min(crop ? crop[0] * iw : (iw - sw) / 2, iw - sw);
    const sy = Math.min(crop ? crop[1] * ih : (ih - sh) / 3, ih - sh);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, sw, sh, m, m, w, h);
  }
  ctx.restore();
  const gap = m * 0.28; // distance from the canvas edge to the line
  archPath(ctx, gap, gap, TEX_W - 2 * gap, canvas.height - 2 * gap, 12);
  ctx.strokeStyle = GOLD;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 4.5;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function starTexture() {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.09, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.2, 'rgba(255,255,255,0.25)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.05)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  // a slim four-point glint
  ctx.globalCompositeOperation = 'lighter';
  for (const [w, h] of [[s, 3], [3, s]]) {
    const l = w > h ? ctx.createLinearGradient(0, 0, s, 0) : ctx.createLinearGradient(0, 0, 0, s);
    l.addColorStop(0.1, 'rgba(255,255,255,0)');
    l.addColorStop(0.5, 'rgba(255,255,255,0.8)');
    l.addColorStop(0.9, 'rgba(255,255,255,0)');
    ctx.fillStyle = l;
    ctx.fillRect((s - w) / 2, (s - h) / 2, w, h);
  }
  return new THREE.CanvasTexture(c);
}

/** A line with soft edges, so it stays smooth without antialiasing. */
function threadTexture() {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 16;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 16);
  g.addColorStop(0.15, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, 'rgba(255,255,255,1)');
  g.addColorStop(0.85, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 16);
  return new THREE.CanvasTexture(c);
}

let shared;

/**
 * @param photo  { src, crop }
 * @param index  chapter number, from 0
 * @param count  number of chapters; the last one always closes the ring
 */
export function createStargate({ photo, index, count, glowTexture, anisotropy }) {
  shared ??= { plane: new THREE.PlaneGeometry(1, 1), star: starTexture(), thread: threadTexture() };
  const group = new THREE.Group();

  const glowMat = new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0xc9a25a,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glow = new THREE.Sprite(glowMat);
  glow.position.z = -0.3;

  const canvas = document.createElement('canvas');
  canvas.width = TEX_W;
  canvas.height = Math.round((TEX_W / (1 + 2 * MARGIN)) * (1 / ASPECT + 2 * MARGIN));
  paintFrame(canvas, null);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  const photoMat = new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false, depthWrite: false });
  const photoMesh = new THREE.Mesh(shared.plane, photoMat);
  const img = new Image();
  img.onload = () => {
    paintFrame(canvas, img, photo.crop);
    texture.needsUpdate = true;
  };
  img.src = photo.src;

  // ---- constellation, a little behind the photo so it shifts as you glide past
  const sky = new THREE.Group();
  sky.position.z = -0.14;
  const step = index === count - 1 ? STEPS.length - 1 : Math.min(index, STEPS.length - 2);
  const edges = STEPS.slice(0, step + 1).flat();
  const used = [...new Set([HIM, HER, ...edges.flat()])];

  const stars = used.map((p) => {
    const main = p === HIM || p === HER;
    const mat = new THREE.SpriteMaterial({
      map: shared.star,
      color: p === HER ? 0xe6ecff : main ? 0xffdf9e : 0xf3e3bd,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const sprite = new THREE.Sprite(mat);
    sky.add(sprite);
    // a star appears when the thread reaches it
    const at = main ? 0 : (edges.findIndex((e) => e[1] === p) + 1) / edges.length;
    return { p, sprite, mat, at, size: main ? 0.34 : 0.17 + ((p * 7) % 3) * 0.03 };
  });
  const threads = edges.map(([a, b]) => {
    const mat = new THREE.MeshBasicMaterial({ map: shared.thread, color: 0xe9cf9a, transparent: true, depthWrite: false, toneMapped: false });
    const mesh = new THREE.Mesh(shared.plane, mat);
    sky.add(mesh);
    return { a, b, mesh, mat };
  });
  group.add(glow, sky, photoMesh);

  let halfW = 0.5;
  let halfH = 0.625;

  return {
    group,
    index,
    baseY: 0,

    /** Largest arch that fits the box. */
    fit(boxW, boxH) {
      const w = Math.min(boxW, boxH * ASPECT);
      const h = w / ASPECT;
      halfW = w / 2;
      halfH = h / 2;
      photoMesh.scale.set(w * (1 + 2 * MARGIN), h + w * 2 * MARGIN, 1);
      glow.scale.setScalar(h * 2.2);
      for (const s of stars) s.sprite.position.set(POINTS[s.p][0] * halfW, POINTS[s.p][1] * halfH, 0);
    },

    /** alpha: visibility; drawn: 0..1, how much of the constellation is traced. */
    update(t, alpha, drawn) {
      group.visible = alpha > 0.01;
      if (!group.visible) return;
      photoMat.opacity = alpha;
      glowMat.opacity = 0.16 * alpha;
      for (const s of stars) {
        const on = THREE.MathUtils.smoothstep(drawn, s.at - 0.12, s.at + 0.001);
        s.mat.opacity = alpha * on * (0.82 + 0.18 * Math.sin(t * 1.6 + s.p * 2.1));
        s.sprite.scale.setScalar(s.size * (0.6 + 0.4 * on));
      }
      threads.forEach((l, i) => {
        const k = clamp01(drawn * threads.length - i);
        l.mesh.visible = k > 0;
        if (!l.mesh.visible) return;
        const ax = POINTS[l.a][0] * halfW;
        const ay = POINTS[l.a][1] * halfH;
        const dx = (POINTS[l.b][0] * halfW - ax) * k;
        const dy = (POINTS[l.b][1] * halfH - ay) * k;
        l.mesh.position.set(ax + dx / 2, ay + dy / 2, -0.005);
        l.mesh.rotation.z = Math.atan2(dy, dx);
        l.mesh.scale.set(Math.hypot(dx, dy), 0.018, 1);
        l.mat.opacity = 0.6 * alpha;
      });
    },
  };
}

const clamp01 = (v) => Math.min(1, Math.max(0, v));

import * as THREE from 'three';

// ---------------------------------------------------------------------------
//  Love story frames: a round photo set in a moon. The moon waxes chapter by
//  chapter, from a thin crescent to full, while two stars (him, her) travel
//  around it and meet at the top in the last chapter.
// ---------------------------------------------------------------------------

const EXTENT = 1.95; // half the plane, in photo radii (leaves room for the glow)
const ORBIT = 1.31; // the stars' path, in photo radii

// Terminator: 1 = new moon, 0 = half, -1 = full
const PHASES = [0.9, 0.35, -0.3, -0.78, -1];
// Each star's distance from the top of the moon, in degrees
const ANGLES = [122, 94, 66, 38, 5];

const vertexShader = /* glsl */ `
  varying vec2 vP;
  void main() {
    vP = position.xy * 2.0 * ${EXTENT.toFixed(2)};
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Colours are written as they should appear; output is premultiplied, so the
// glow (alpha 0) simply adds light to whatever is behind it.
const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uLoaded;
  uniform float uAlpha;
  uniform float uPhase;
  uniform float uSeed;
  varying vec2 vP;

  const float RIM = 1.15;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
  }

  void main() {
    float r = length(vP);
    float aa = fwidth(r) * 1.1;

    // the sunlit part of the moon
    float chord = sqrt(max(RIM * RIM - vP.y * vP.y, 0.0));
    float lit = uPhase <= -0.999 ? 1.0 : smoothstep(-0.035, 0.045, vP.x - uPhase * chord);

    vec2 q = vP * 5.0 + uSeed;
    float n = noise(q) * 0.6 + noise(q * 2.7) * 0.3 + noise(q * 6.1) * 0.1;
    vec3 surface = mix(vec3(0.87, 0.80, 0.66), vec3(1.0, 0.96, 0.87), smoothstep(0.15, 0.8, n));
    vec3 dark = vec3(0.075, 0.105, 0.22) + 0.05 * n;
    vec3 moon = mix(dark, surface, lit);
    moon += vec3(0.25, 0.22, 0.16) * smoothstep(RIM - 0.02, RIM, r) * (0.3 + 0.7 * lit); // bright limb

    // the photo, with a soft shadow where it sits in the moon
    vec3 photo = mix(vec3(0.06, 0.09, 0.2), texture2D(uMap, vP * 0.5 + 0.5).rgb, uLoaded);
    photo *= 1.0 - 0.35 * smoothstep(0.86, 1.0, r);
    float inPhoto = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, r);
    moon *= mix(0.45, 1.0, smoothstep(1.0, 1.035, r));
    vec3 col = mix(moon, photo, inPhoto);

    float disc = 1.0 - smoothstep(RIM - aa, RIM + aa, r);

    // moonlight spills from the lit side and grows with the phase
    float full = (1.0 - uPhase) * 0.5;
    float side = mix(smoothstep(-0.5, 1.0, vP.x / max(r, 0.001)), 1.0, smoothstep(0.55, 1.0, full));
    float d = max(r - RIM, 0.0);
    float edge = 1.0 - smoothstep(1.5, ${EXTENT.toFixed(2)}, r);
    float halo = (exp(-d * 13.0) * 0.4 + exp(-d * 4.5) * 0.26) * side * (0.35 + 0.65 * full) * edge;
    vec3 glow = vec3(0.98, 0.87, 0.65) * halo * (1.0 - disc);

    gl_FragColor = vec4((col * disc + glow) * uAlpha, disc * uAlpha);
  }
`;

/** Cuts the square part of the photo that fills the moon. */
function cropPhoto(img, crop, size) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  // crop = [left, top, width] as shares of the photo; default: centred
  const s = Math.min(crop ? crop[2] * iw : iw, iw, ih);
  const x = Math.min(crop ? crop[0] * iw : (iw - s) / 2, iw - s);
  const y = Math.min(crop ? crop[1] * ih : (ih - s) / 3, ih - s);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, x, y, s, s, 0, 0, size, size);
  return canvas;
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

/** Reads a value along a list, spreading the list over any number of chapters. */
function along(list, index, count) {
  const at = count < 2 ? list.length - 1 : (Math.max(0, index) / (count - 1)) * (list.length - 1);
  const i = Math.min(Math.floor(at), list.length - 2);
  return THREE.MathUtils.lerp(list[i], list[i + 1], at - i);
}

let shared;

/**
 * @param photo  { src, crop }
 * @param index  chapter number, from 0
 * @param count  number of chapters; the last one is always the full moon
 * @param size   photo texture size in pixels
 * @param upload sends the finished texture to the graphics card
 */
export function createMoonframe({ photo, index, count, size, anisotropy, upload }) {
  shared ??= { plane: new THREE.PlaneGeometry(1, 1), star: starTexture() };
  const group = new THREE.Group();

  const uniforms = {
    uMap: { value: null },
    uLoaded: { value: 0 },
    uAlpha: { value: 0 },
    uPhase: { value: 1 },
    uSeed: { value: index * 3.7 },
  };
  const disc = new THREE.Mesh(
    shared.plane,
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
    }),
  );
  group.add(disc);

  const img = new Image();
  img.src = photo.src;
  // decode and upload ahead of time, so nothing stutters when the chapter appears
  img
    .decode()
    .then(() => {
      const tex = new THREE.CanvasTexture(cropPhoto(img, photo.crop, size));
      tex.anisotropy = anisotropy;
      upload(tex);
      uniforms.uMap.value = tex;
      uniforms.uLoaded.value = 1;
    })
    .catch((err) => console.warn('Story photo failed to load:', err));

  // him on the left (gold), her on the right (pearl)
  const stars = [
    [-1, 0xffdf9e],
    [1, 0xe6ecff],
  ].map(([side, color]) => {
    const mat = new THREE.SpriteMaterial({
      map: shared.star,
      color,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.z = 0.1; // a little in front, so it shifts as you glide past
    group.add(sprite);
    return { side, sprite, mat };
  });

  // each chapter starts where the previous one ended
  const phase = [index ? along(PHASES, index - 1, count) : 1, along(PHASES, index, count)];
  const angle = [index ? along(ANGLES, index - 1, count) : 150, along(ANGLES, index, count)];
  const last = index === count - 1;
  let radius = 0.5;

  return {
    group,
    baseY: 0,
    index,

    setRadius(r) {
      radius = r;
      disc.scale.setScalar(r * 2 * EXTENT);
    },

    /** alpha: visibility; arrived: 0..1, how far the moon has waxed to its phase. */
    update(t, alpha, arrived) {
      group.visible = alpha > 0.01;
      if (!group.visible) return;
      const { lerp, degToRad } = THREE.MathUtils;
      uniforms.uAlpha.value = alpha;
      uniforms.uPhase.value = lerp(phase[0], phase[1], arrived);
      const a = degToRad(lerp(angle[0], angle[1], arrived) + Math.sin(t * 0.5 + index) * (last ? 0.6 : 2));
      for (const s of stars) {
        s.sprite.position.x = s.side * Math.sin(a) * ORBIT * radius;
        s.sprite.position.y = Math.cos(a) * ORBIT * radius;
        s.sprite.scale.setScalar(radius * (last ? 0.6 : 0.48));
        s.mat.opacity = alpha * (0.85 + 0.15 * Math.sin(t * 1.6 + s.side));
      }
    },
  };
}

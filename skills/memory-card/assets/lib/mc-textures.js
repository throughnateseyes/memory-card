// mc-textures.js: small painted textures, made in code. A console had 4 MB for everything on screen, so every surface is one
// little square, tiled. All of them wrap. Sizes are in texels; `m` is how many metres one tile covers.
import * as THREE from 'three';

export function rng(seed = 1) {
  let h = 1779033703 ^ 0;
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 3432918353), h = (h << 13) | (h >>> 19);
  return () => { h = (h + 0x6d2b79f5) | 0; let x = Math.imul(h ^ (h >>> 15), 1 | h); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s + 11, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const mod = (a, n) => ((a % n) + n) % n;
// value noise that repeats every `p` cells. x and y in cells.
export function pnoise(x, y, p, s = 0, q = p) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  // the four corners, as hash(mod(xi + i, p), mod(yi + j, q), s) gives them. Written out, because most of the time a place takes to build is spent here
  const x0 = xi >= 0 && xi < p ? xi : mod(xi, p), y0 = yi >= 0 && yi < q ? yi : mod(yi, q), x1 = x0 + 1 < p ? x0 + 1 : mod(xi + 1, p), y1 = y0 + 1 < q ? y0 + 1 : mod(yi + 1, q);
  const k = Math.imul(s + 11, 1274126177), a = Math.imul(x0, 374761393), b = Math.imul(x1, 374761393), c = Math.imul(y0, 668265263) ^ k, d = Math.imul(y1, 668265263) ^ k;
  const h00 = corner(a ^ c), h10 = corner(b ^ c), h01 = corner(a ^ d), h11 = corner(b ^ d), e = h00 + (h10 - h00) * u, f = h01 + (h11 - h01) * u; return e + (f - e) * v;
}
function corner(h) { h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
// u, v in 0..1 over the tile
export const fbm = (u, v, p = 4, s = 0, oct = 4, qk = 1) => { let a = 0.5, f = 0, n = 0; for (let o = 0; o < oct; o++) { const k = p << o; f += a * pnoise(u * k, v * k * qk, k, s + o * 17, Math.max(1, Math.round(k * qk))); n += a; a *= 0.5; } return f / n; };
// nearest and second nearest cell on a wrapped jittered grid
export function cells(u, v, n, s = 0, jitter = 0.9, m = n) {
  const x = u * n, y = v * m, xi = Math.floor(x), yi = Math.floor(y); let d1 = 9, d2 = 9, id = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const cx = mod(xi + i, n), cy = mod(yi + j, m), px = xi + i + 0.5 + (hash(cx, cy, s) - 0.5) * jitter, py = yi + j + 0.5 + (hash(cx, cy, s + 5) - 0.5) * jitter, d = Math.hypot(px - x, py - y);
    if (d < d1) { d2 = d1; d1 = d; id = hash(cx, cy, s + 9); } else if (d < d2) d2 = d;
  }
  return { d1, d2, edge: d2 - d1, id };
}
const C = new THREE.Color();
export const rgb = (hex) => { C.set(hex); const c = C.getHex(THREE.SRGBColorSpace); return [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255]; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];

export function finish(canvas, { m = 2, srgb = true, wrap = true, alpha = false, mips = true, name = '' } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.anisotropy = 2;
  t.userData = { m, alpha, mc: true }; t.name = name;
  return t;
}
export function canvas(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
// paint(size, (u, v, x, y) => [r, g, b, a?]) in sRGB 0..1
export function paint(size, f, opts = {}) {
  const [w, h] = Array.isArray(size) ? size : [size, size], c = canvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const p = f((x + 0.5) / w, (y + 0.5) / h, x, y); d[i] = clamp(p[0]) * 255; d[i + 1] = clamp(p[1]) * 255; d[i + 2] = clamp(p[2]) * 255; d[i + 3] = (p[3] ?? 1) * 255; }
  g.putImageData(im, 0, 0); return finish(c, opts);
}
// average colour, for bounce light
export function meanOf(t) {
  if (!t?.image) return new THREE.Color(1, 1, 1); if (t.userData.mean) return t.userData.mean;
  const c = canvas(8), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(t.image, 0, 0, 8, 8);
  const d = g.getImageData(0, 0, 8, 8).data; let r = 0, gg = 0, b = 0, a = 0;
  for (let i = 0; i < d.length; i += 4) { const k = d[i + 3] / 255; r += d[i] * k; gg += d[i + 1] * k; b += d[i + 2] * k; a += k; }
  a = Math.max(a, 1e-3) * 255; return (t.userData.mean = new THREE.Color().setRGB(r / a, gg / a, b / a, THREE.SRGBColorSpace));
}

/* ---------- surfaces: name -> (options) => texture ---------- */
const S = 256;
export const SURFACES = {
  // never pure white: soft drifts with blue in the hollows, so it still has a shape at noon and does not burn at night
  snow: ({ color = '#bccae5', shade = '#7d97d0', drift = 0.6, seed = 1, m = 5 } = {}) => { const a = rgb(color), b = rgb(shade); return paint(S, (u, v) => {
    const n = fbm(u, v, 3, seed, 4), fine = fbm(u, v, 48, seed + 2, 2), lee = fbm(u, v + 0.03, 3, seed, 4) - n, spark = hash(Math.floor(u * S), Math.floor(v * S), seed + 9) > 0.9965 ? 0.16 : 0;
    return mul(mix(a, b, drift * clamp(step(0.62, 0.3, n) * 0.55 + lee * 2.2)), 0.965 + fine * 0.07 + spark); }, { m, name: 'snow' }); },
  plaster: ({ color = '#f6ead0', stain = 0.38, seed = 1, m = 4 } = {}) => { const a = rgb(color), dark = mul(mix(a, rgb('#b08a58'), 0.45), 0.8); return paint(S, (u, v) => {
    const n = fbm(u, v, 4, seed, 5), streak = fbm(u, v, 16, seed + 3, 3, 0.125), chip = step(0.66, 0.72, fbm(u, v, 6, seed + 8, 4)), g = fbm(u, v, 64, seed + 5, 2);
    let c = mix(a, dark, stain * clamp(step(0.45, 0.85, n) * 0.6 + step(0.5, 0.8, streak) * 0.55)); c = mix(c, mul(mix(a, rgb('#a5805c'), 0.5), 0.82), chip * stain * 0.7); return mul(c, 0.93 + g * 0.14); }, { m, name: 'plaster' }); },
  concrete: ({ color = '#b9b6ab', seed = 1, m = 4, seams = true } = {}) => { const a = rgb(color); return paint(S, (u, v) => {
    const n = fbm(u, v, 4, seed, 5), g = fbm(u, v, 64, seed + 2, 2), stain = step(0.55, 0.8, fbm(u, v, 3, seed + 6, 4)); const e = seams ? Math.min(mod(u * 2, 1), 1 - mod(u * 2, 1), mod(v * 2, 1), 1 - mod(v * 2, 1)) : 1;
    return mul(mix(a, mul(a, 0.72), stain * 0.6), (0.8 + n * 0.22 + g * 0.18) * (0.62 + 0.38 * step(0.004, 0.018, e))); }, { m, name: 'concrete' }); },
  stone: ({ color = '#c9b48c', gap = '#6f5c3e', n = 5, rows = 7, seed = 1, m = 3, moss = 0 } = {}) => { const a = rgb(color), k = rgb(gap), gr = rgb('#5f8a3a'); return paint(S, (u, v) => {
    const row = Math.floor(v * rows), off = (row % 2) * 0.5 + hash(row, 1, seed) * 0.25, wob = (fbm(u, v, 8, seed + 4, 3) - 0.5) * 0.05, x = mod(u * n + off + wob * n, n), y = mod(v * rows + wob * rows * 0.6, rows);
    const cx = Math.floor(x), cy = Math.floor(y), fx = x - cx, fy = y - cy, e = Math.min(fx, 1 - fx, (fy) * rows / n * 0.9, (1 - fy) * rows / n * 0.9), id = hash(cx, cy, seed + 7), t = step(0.03, 0.12, e);
    const g = fbm(u, v, 32, seed + 2, 3), big = fbm(u, v, 4, seed + 3, 4); let c = mul(mix(a, mix(a, rgb(id > 0.5 ? '#e8d6ac' : '#94876d'), 0.5), Math.abs(id - 0.5) * 1.6), 0.72 + g * 0.35 + big * 0.18 + (fy < 0.25 ? 0.08 : 0));
    c = mix(k, c, t); return moss ? mix(c, mul(gr, 0.7 + g * 0.6), moss * step(0.5, 0.7, fbm(u, v, 5, seed + 21, 5) + (1 - t) * 0.12)) : c; }, { m, name: 'stone' }); },
  cobble: ({ color = '#a99f90', gap = '#57503f', n = 7, seed = 1, m = 2.5, moss = 0.2 } = {}) => { const a = rgb(color), k = rgb(gap), gr = rgb('#6d9440'); return paint(S, (u, v) => {
    const c0 = cells(u, v, n, seed, 0.75), t = step(0.04, 0.22, c0.edge), g = fbm(u, v, 32, seed + 2, 3); let c = mix(k, mul(mix(a, rgb(c0.id > 0.5 ? '#c9bda6' : '#837b72'), Math.abs(c0.id - 0.5) * 1.5), 0.75 + g * 0.3 + (1 - c0.d1) * 0.18), t);
    return mix(c, mul(gr, 0.7 + g * 0.5), moss * (1 - t)); }, { m, name: 'cobble' }); },
  tiles: ({ color = '#3fb7bd', alt = null, grout = '#d8efe9', n = 8, seed = 1, m = 2, vary = 0.35, wear = 0.3 } = {}) => { const a = rgb(color), b = alt ? rgb(alt) : null, k = rgb(grout); return paint(S, (u, v) => {
    const x = u * n, y = v * n, cx = Math.floor(x), cy = Math.floor(y), fx = x - cx, fy = y - cy, e = Math.min(fx, fy, 1 - fx, 1 - fy), id = hash(cx, cy, seed), t = step(0.03, 0.07, e), g = fbm(u, v, 32, seed + 2, 3);
    let c = b && (cx + cy) % 2 ? b : a; c = mul(c, 1 - vary / 2 + id * vary); c = mul(c, 0.92 + 0.14 * (1 - fy) + g * 0.06); c = mix(c, mul(k, 0.8), wear * step(0.6, 0.75, fbm(u, v, 5, seed + 9, 4))); return mix(mul(k, 0.75 + g * 0.3), c, t); }, { m, name: 'tiles' }); },
  brick: ({ color = '#b4583c', gap = '#d6c4a6', seed = 1, m = 2, rows = 12 } = {}) => { const a = rgb(color), k = rgb(gap), n = rows / 2; return paint(S, (u, v) => {
    const y = v * rows, cy = Math.floor(y), x = mod(u * n + (cy % 2) * 0.5, n), cx = Math.floor(x), fx = x - cx, fy = y - cy, e = Math.min(fx * 2, 2 - fx * 2, fy, 1 - fy), id = hash(cx, cy, seed), g = fbm(u, v, 32, seed + 2, 3);
    return mix(mul(k, 0.7 + g * 0.4), mul(mix(a, rgb('#7c3a34'), id * 0.6), 0.75 + g * 0.45), step(0.05, 0.14, e)); }, { m, name: 'brick' }); },
  roof: ({ color = '#c9663e', seed = 1, m = 2.4, n = 8, rows = 8 } = {}) => { const a = rgb(color); return paint(S, (u, v) => {
    const x = u * n, cx = Math.floor(x), fx = x - cx, y = v * rows + (cx % 2) * 0.12, cy = mod(Math.floor(y), rows), fy = y - Math.floor(y), id = hash(cx, cy, seed), g = fbm(u, v, 32, seed, 3), arch = Math.sin(fx * Math.PI);
    return mul(mul(a, 1 + (id - 0.45) * 0.55), (0.42 + 0.62 * arch) * (0.72 + 0.35 * fy) * (0.8 + g * 0.35)); }, { m, name: 'roof' }); },
  wood: ({ color = '#9a6c42', planks = 4, seed = 1, m = 1.6, paintWorn = null } = {}) => { const a = rgb(color), p = paintWorn ? rgb(paintWorn) : null; return paint(S, (u, v) => {
    const x = u * planks, cx = Math.floor(x), fx = x - cx, id = hash(cx, 3, seed), gr = fbm(mod(u + id, 1), v, 32, seed + cx, 3, 0.0625), kn = fbm(u, v, 4, seed + 7, 4), e = Math.min(fx, 1 - fx);
    let c = mul(mix(a, mul(a, 0.55), gr * 0.8), 0.82 + id * 0.3 + kn * 0.12); if (p) c = mix(c, mul(p, 0.82 + gr * 0.25), step(0.38, 0.5, 1 - fbm(u, v, 6, seed + 11, 5) * 1.05)); return mul(c, 0.42 + 0.58 * step(0.01, 0.05, e)); }, { m, name: 'wood' }); },
  grass: ({ color = '#4c8a38', dry = '#8d9c4c', seed = 1, m = 3 } = {}) => { const a = rgb(color), b = rgb(dry); return paint(S, (u, v) => {
    const n = fbm(u, v, 4, seed, 5), bl = fbm(u, v, 64, seed + 2, 2, 0.5), fl = fbm(u, v, 16, seed + 4, 3); return mul(mix(a, b, step(0.45, 0.8, n) * 0.6), 0.55 + bl * 0.55 + fl * 0.35); }, { m, name: 'grass' }); },
  dirt: ({ color = '#a87f52', seed = 1, m = 3 } = {}) => { const a = rgb(color); return paint(S, (u, v) => { const n = fbm(u, v, 4, seed, 5), g = fbm(u, v, 64, seed + 2, 2), c0 = cells(u, v, 14, seed); return mul(mix(a, mul(a, 1.35), step(0.16, 0.05, c0.d1) * step(0.6, 0.9, c0.id)), 0.62 + n * 0.4 + g * 0.3); }, { m, name: 'dirt' }); },
  sand: ({ color = '#f0dcae', seed = 1, m = 3 } = {}) => { const a = rgb(color); return paint(S, (u, v) => { const n = fbm(u, v, 4, seed, 4), g = fbm(u, v, 128, seed + 2, 1), r = Math.sin((v * 10 + fbm(u, v, 4, seed + 3, 3) * 3) * 6.283) * 0.04; return mul(a, 0.8 + n * 0.16 + g * 0.14 + r); }, { m, name: 'sand' }); },
  rock: ({ color = '#b49a77', seed = 1, m = 5, moss = 0 } = {}) => { const a = rgb(color), gr = rgb('#5f9236'); return paint(S, (u, v) => { const n = fbm(u, v, 3, seed, 6), cr = Math.abs(fbm(u, v, 5, seed + 4, 5) - 0.5), st = fbm(u, v, 2, seed + 8, 4, 4); let c = mul(mix(a, mul(a, 0.6), st * 0.7), 0.5 + n * 0.75); c = mul(c, 0.6 + 0.4 * step(0, 0.05, cr)); return mix(c, mul(gr, 0.5 + n), moss * step(0.5, 0.66, fbm(u, v, 4, seed + 15, 5))); }, { m, name: 'rock' }); },
  metal: ({ color = '#cfd6dc', seed = 1, m = 2, panels = 2, rust = 0.15 } = {}) => { const a = rgb(color), ru = rgb('#8a4a22'); return paint(S, (u, v) => { const x = mod(u * panels, 1), y = mod(v * panels, 1), e = Math.min(x, y, 1 - x, 1 - y), n = fbm(u, v, 4, seed, 5), sc = fbm(u, v, 64, seed + 3, 2, 0.0625); let c = mul(a, 0.8 + sc * 0.18 + n * 0.12); c = mul(c, 0.55 + 0.45 * step(0.004, 0.016, e)); const riv = Math.hypot(Math.min(x, 1 - x) - 0.05, mod(y * 6, 1) / 6 - 1 / 12); if (riv < 0.014) c = mul(c, riv < 0.008 ? 1.2 : 0.7); return mix(c, ru, rust * step(0.6, 0.8, fbm(u, v, 5, seed + 9, 5) + (0.05 - e) * 2)); }, { m, name: 'metal' }); },
  bark: ({ color = '#8a6a48', seed = 1, m = 1, rings = false } = {}) => { const a = rgb(color); return paint(128, (u, v) => { const n = fbm(u, v, 16, seed, 3, 0.25), r = rings ? mod(v * 8 + fbm(u, v, 4, seed, 3) * 0.6, 1) : 0.6; return mul(a, 0.45 + n * 0.6 + r * 0.3); }, { m, name: 'bark' }); },
  asphalt: ({ color = '#5b5d63', seed = 1, m = 3 } = {}) => { const a = rgb(color); return paint(S, (u, v) => { const g = fbm(u, v, 128, seed, 1), n = fbm(u, v, 4, seed + 1, 4), cr = Math.abs(fbm(u, v, 3, seed + 4, 5) - 0.5); return mul(a, (0.68 + g * 0.35 + n * 0.25) * (0.7 + 0.3 * step(0, 0.012, cr))); }, { m, name: 'asphalt' }); },
  leaves: ({ color = '#3f8a2c', light = '#9ad04a', seed = 1, m = 1.6, n = 11 } = {}) => { const a = rgb(color), b = rgb(light); return paint(S, (u, v) => { const c0 = cells(u, v, n, seed), c1 = cells(u, v, n * 2 - 3, seed + 3), k = fbm(u, v, 4, seed, 4); return mul(mix(a, b, c0.id * 0.6 + (0.6 - c0.d1) * 0.4), (0.35 + 0.75 * step(0, 0.4, c0.edge)) * (0.7 + c1.id * 0.35) * (0.7 + k * 0.5)); }, { m, name: 'leaves' }); },
  // a wall of windows for far buildings: lit(0..1) is the share of windows that glow at night (used by the emissive twin)
  facade: ({ color = '#d9cfc0', glass = '#4f86b8', cols = 4, rows = 5, seed = 1, m = 12, lit = 0, style = 'grid' } = {}) => { const a = rgb(color), gl = rgb(glass), sky = rgb('#cfeaff'); return paint(S, (u, v) => {
    const x = u * cols, y = v * rows, cx = Math.floor(x), cy = Math.floor(y), fx = x - cx, fy = y - cy, n = fbm(u, v, 4, seed, 5), g = fbm(u, v, 64, seed + 1, 2), id = hash(cx, cy, seed + 4);
    const inX = style === 'band' ? 1 : step(0.14, 0.17, fx) * step(0.86, 0.83, fx), inY = step(0.2, 0.23, fy) * step(0.8, 0.77, fy), w = inX * inY, mull = style === 'band' ? step(0.02, 0.05, Math.min(fx, 1 - fx)) : step(0.012, 0.03, Math.abs(fx - 0.5));
    let c = mul(a, 0.78 + n * 0.24 + g * 0.12); c = mul(c, 1 - 0.25 * step(0.8, 0.84, fy) * step(0.92, 0.86, fy)); if (lit) return w * mull > 0.5 && id < lit ? mul(rgb(id < lit * 0.25 ? '#9fd8ff' : '#ffd58a'), 0.65 + 0.35 * fy) : [0, 0, 0];
    const refl = mix(gl, sky, clamp((1 - fy) * 0.8 + (id - 0.5) * 0.5) * 0.7); return mix(c, mul(refl, mull * 0.6 + 0.4), w); }, { m, name: 'facade' }); },
};
// what a texture artist added by hand: light on every upper edge, cracks, rain streaks.
//        edge: how carved it looks   crack, drip: how worn    (worn: 0 in tex() switches it off, 2 doubles it)
const HAND = { plaster: [0.6, 0.8, 0.34], concrete: [0.6, 0.8, 0.4], stone: [1.15, 0.5, 0.35], cobble: [1.1, 0, 0], tiles: [0.8, 0.45, 0], brick: [1, 0.4, 0.5], roof: [0.9, 0, 0.3], wood: [0.9, 0.3, 0], grass: [0.9, 0, 0], dirt: [0.9, 0.35, 0], sand: [0.6, 0, 0], rock: [1.2, 0.7, 0.3], metal: [0.7, 0, 0.6], bark: [0.9, 0, 0], asphalt: [0.4, 0.8, 0], leaves: [1, 0, 0], facade: [0.6, 0, 0.45] };
function byHand(t, [edge, crack, drip], worn = 1, seed = 1) {
  const c = t.image, w = c.width, h = c.height, g = c.getContext('2d', { willReadFrequently: true }), im = g.getImageData(0, 0, w, h), d = im.data, Lm = new Float32Array(w * h), at = (x, y) => Lm[mod(y, h) * w + mod(x, w)]; for (let i = 0; i < Lm.length; i++) Lm[i] = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const u = x / w, v = y / h; let k = 1 + clamp((at(x, y) - at(x - 1, y - 1)) * 1.1 + (at(x + 1, y + 1) - at(x - 2, y - 2)) * 0.4, -0.3, 0.3) * edge * 1.5;
    if (crack) { const a = Math.abs(fbm(u, v, 4, seed + 31, 5) - 0.5), b = Math.abs(fbm(u + 1.5 / w, v + 1.5 / h, 4, seed + 31, 5) - 0.5), on = step(0.5, 0.64, fbm(u, v, 3, seed + 37, 3)) * crack * worn; k *= 1 - 0.62 * on * step(0.011, 0.003, a); k *= 1 + 0.2 * on * step(0.011, 0.003, b) * step(0.003, 0.011, a); }
    if (drip) { const q = fbm(u, v, 12, seed + 41, 3, 0.0834), z = fbm(u, v, 3, seed + 43, 3); k *= 1 - 0.42 * drip * worn * step(0.54, 0.74, q) * step(0.44, 0.7, z); }
    const warm = k < 1 ? (1 - k) * 0.12 : 0; d[i] = clamp(d[i] / 255 * (k + warm)) * 255; d[i + 1] = clamp(d[i + 1] / 255 * k) * 255; d[i + 2] = clamp(d[i + 2] / 255 * (k - warm * 0.3)) * 255; }
  g.putImageData(im, 0, 0); t.needsUpdate = true; return t;
}
const made = new Map();
// tex('stone', { color, m }): the same request twice gives the same texture
export function tex(name, o = {}) {
  if (name?.isTexture) return name;
  if (!SURFACES[name]) throw new Error(`memory card: no texture "${name}". Textures: ${Object.keys(SURFACES).join(', ')}. For a flat colour use { color }, for a picture use photo('refs/a.jpg').`);
  const k = name + JSON.stringify(o); if (!made.has(k)) { const t = SURFACES[name](o); made.set(k, HAND[name] && !o.lit && o.worn !== 0 ? byHand(t, HAND[name], o.worn ?? 1, o.seed ?? 1) : t); } return made.get(k);
}
// photo('refs/wall.jpg', { crop: [x, y, w, h] in 0..1, size: 128, m: 3 }): a reference picture crushed to console size. wrap: 'mirror' hides the seam, false is for one whole door. bright: 1.4 lifts a dark photo.
export async function photo(url, { crop = [0, 0, 1, 1], size = 128, m = 3, wrap = 'mirror', colors = 0, bright = 1, ...o } = {}) {
  const im = new Image(); im.crossOrigin = 'anonymous'; im.src = globalThis.__mcFiles?.[url.replace(/^\.\//, '')] ?? url; try { await im.decode(); } catch { throw new Error('memory card: could not open the picture ' + url); }
  const [w, h] = Array.isArray(size) ? size : [size, size], sx = crop[0] * im.width, sy = crop[1] * im.height, sw = crop[2] * im.width, sh = crop[3] * im.height;
  const c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high';
  let a = canvas(Math.max(w, sw | 0), Math.max(h, sh | 0)); a.getContext('2d').drawImage(im, sx, sy, sw, sh, 0, 0, a.width, a.height);          // halve until close, so nothing sparkles
  while (a.width > w * 2 || a.height > h * 2) { const b = canvas(Math.max(w, a.width >> 1), Math.max(h, a.height >> 1)), bg = b.getContext('2d'); bg.imageSmoothingQuality = 'high'; bg.drawImage(a, 0, 0, b.width, b.height); a = b; }
  g.drawImage(a, 0, 0, w, h);
  if (bright !== 1) { const d = g.getImageData(0, 0, w, h); for (let i = 0; i < d.data.length; i++) if (i % 4 < 3) d.data[i] = 255 * Math.pow(d.data[i] / 255, 1 / bright); g.putImageData(d, 0, 0); }
  if (colors) { const d = g.getImageData(0, 0, w, h), q = 255 / (Math.max(2, Math.round(Math.cbrt(colors))) - 1); for (let i = 0; i < d.data.length; i++) if (i % 4 < 3) d.data[i] = Math.round(d.data[i] / q) * q; g.putImageData(d, 0, 0); }
  const t = finish(c, { m, name: 'photo', ...o }); t.wrapS = t.wrapT = wrap === 'mirror' ? THREE.MirroredRepeatWrapping : wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; return t;
}
// sign('OPEN', { bg, color, w, h, font, draw(g, w, h) }): painted lettering or your own 2D drawing
export function sign(text = '', { bg = '#e4572e', color = '#fff6e0', w = 128, h = 64, font = 'bold 40px "Arial Black", Impact, sans-serif', border = null, draw, alpha = false, m = 1 } = {}) {
  const c = canvas(w, h), g = c.getContext('2d'); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
  if (border) { g.strokeStyle = border; g.lineWidth = Math.max(3, h / 14); g.strokeRect(g.lineWidth, g.lineWidth, w - g.lineWidth * 2, h - g.lineWidth * 2); }
  if (text) { g.font = font; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; const lines = String(text).split('\n'), px = +(/(\d+)px/.exec(font)?.[1] ?? 40); lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * px * 1.1, w * 0.9)); }
  draw?.(g, w, h); return finish(c, { wrap: false, alpha, m, name: 'sign' });
}

/* ---------- cut-out cards: plants drawn as strokes, with see-through backgrounds ---------- */
const cut = (w, h, draw, seed) => { const c = canvas(w, h), g = c.getContext('2d'); draw(g, w, h, rng(seed)); bleed(c); return finish(c, { wrap: false, alpha: true, name: 'card' }); };
// push colour into the clear pixels, so edges do not go dark when the card is small on screen
function bleed(c) { const g = c.getContext('2d'), w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), d = im.data; let r = 0, gg = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; } n = n || 1; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { d[i] = r / n; d[i + 1] = gg / n; d[i + 2] = b / n; d[i + 3] = 1; } g.putImageData(im, 0, 0); }
const hsl = (h, s, l) => `hsl(${h},${s}%,${l}%)`;
export const CARDS = {
  frond: ({ seed = 1, hue = 92 } = {}) => cut(128, 256, (g, w, h, r) => { g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const k = i / 46, y = h * (0.97 - k * 0.93), len = w * 0.5 * Math.sin(Math.PI * Math.pow(0.1 + k * 0.86, 0.8)) * (0.9 + r() * 0.2) + 4; for (const s of [-1, 1]) { g.strokeStyle = hsl(hue + r() * 22 - 8, 55 + r() * 20, 22 + k * 14 + r() * 20); g.lineWidth = 5.5 - k * 2.5; g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w / 2 + s * len * 0.6, y - 12, w / 2 + s * len, y + 10 + r() * 8 - k * 26); g.stroke(); } } g.strokeStyle = hsl(68, 50, 52); g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, h * 0.05); g.stroke(); }, seed),
  grass: ({ seed = 1, hue = 90, flowers = null } = {}) => cut(128, 128, (g, w, h, r) => { g.lineCap = 'round'; for (let i = 0; i < 80; i++) { const x = w * (0.08 + r() * 0.84), t = h * (0.12 + r() * 0.55), dx = (r() - 0.5) * 46; g.strokeStyle = hsl(hue + r() * 26 - 13, 55 + r() * 25, 22 + r() * 32); g.lineWidth = 1.5 + r() * 3; g.beginPath(); g.moveTo(x, h + 2); g.quadraticCurveTo(x, h * 0.6, Math.max(3, Math.min(w - 3, x + dx)), t); g.stroke(); } if (flowers) for (let i = 0; i < 11; i++) { const x = w * (0.1 + r() * 0.8), y = h * (0.1 + r() * 0.5), c = flowers[(r() * flowers.length) | 0]; for (let p = 0; p < 6; p++) { g.fillStyle = c; g.beginPath(); g.arc(x + Math.cos(p * 1.047) * 4, y + Math.sin(p * 1.047) * 4, 3.3, 0, 7); g.fill(); } g.fillStyle = '#ffd23c'; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); } }, seed),
  bush: ({ seed = 1, hue = 100, flowers = null, light = 0 } = {}) => cut(128, 128, (g, w, h, r) => { for (let i = 0; i < 330; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 0.44, x = w * (0.5 + Math.cos(a) * d), y = h * (0.53 + Math.sin(a) * d * 0.95), k = i / 330; g.save(); g.translate(x, y); g.rotate(r() * 6.3); g.fillStyle = hsl(hue + r() * 30 - 15, 50 + r() * 25, 14 + k * 24 + (1 - y / h) * 16 + light); g.beginPath(); g.ellipse(0, 0, 3 + r() * 5, 2 + r() * 2.4, 0, 0, 7); g.fill(); g.restore(); } if (flowers) for (let i = 0; i < 34; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 0.4, x = w * (0.5 + Math.cos(a) * d), y = h * (0.5 + Math.sin(a) * d), c = flowers[(r() * flowers.length) | 0]; g.fillStyle = c; for (let p = 0; p < 5; p++) { g.beginPath(); g.arc(x + Math.cos(p * 1.256) * 3, y + Math.sin(p * 1.256) * 3, 2.7, 0, 7); g.fill(); } g.fillStyle = '#fff3b0'; g.fillRect(x - 1, y - 1, 2, 2); } }, seed),
  ivy: ({ seed = 1, hue = 104, flowers = null } = {}) => cut(128, 256, (g, w, h, r) => { for (let s = 0; s < 9; s++) { let x = w * (0.1 + s * 0.1), len = h * (0.45 + r() * 0.52); for (let y = 0; y < len; y += 5) { x += (r() - 0.5) * 6; const k = 1 - y / len * 0.5; for (let j = 0; j < 3; j++) { g.save(); g.translate(Math.max(8, Math.min(w - 8, x + (r() - 0.5) * 22)), y); g.rotate(r() * 6.3); g.fillStyle = hsl(hue + r() * 24 - 12, 50 + r() * 20, 16 + r() * 26); g.beginPath(); g.ellipse(0, 0, (4 + r() * 4) * k, (3 + r() * 2.5) * k, 0, 0, 7); g.fill(); g.restore(); } if (flowers && r() < 0.16) { const c = flowers[(r() * flowers.length) | 0], fx = Math.max(8, Math.min(w - 8, x + (r() - 0.5) * 24)); g.fillStyle = c; for (let p = 0; p < 5; p++) { g.beginPath(); g.arc(fx + Math.cos(p * 1.256) * 3.6, y + Math.sin(p * 1.256) * 3.6, 3.2, 0, 7); g.fill(); } } } } }, seed),
  lily: ({ seed = 1 } = {}) => cut(128, 128, (g, w, h, r) => { g.fillStyle = hsl(98, 48, 36); g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 58, 0.25, 6.0); g.closePath(); g.fill(); for (let i = 0; i < 17; i++) { const a = 0.35 + i / 17 * 5.6; g.strokeStyle = hsl(86, 50, 52); g.lineWidth = 2; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); g.stroke(); } for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(210,255,140,${r() * 0.15})`; g.beginPath(); g.arc(r() * w, r() * h, r() * 8, 0, 7); g.globalCompositeOperation = 'source-atop'; g.fill(); } g.globalCompositeOperation = 'source-over'; }, seed),
};
export function card(name, o = {}) { if (!CARDS[name]) throw new Error('memory card: no card "' + name + '". Cards: ' + Object.keys(CARDS).join(', ')); const k = '#' + name + JSON.stringify(o); if (!made.has(k)) made.set(k, CARDS[name](o)); return made.get(k); }

/* ---------- light on water ---------- */
// caustics: the bright net on a pool floor. Two wrapped cell patterns, sharpened. Greyscale, linear.
export const caustics = () => { if (!made.has('caustic')) made.set('caustic', paint(256, (u, v) => { const wx = (fbm(u, v, 4, 3, 3) - 0.5) * 0.12, wy = (fbm(u, v, 4, 9, 3) - 0.5) * 0.12, a = cells(u + wx, v + wy, 5, 2, 0.95), b = cells(u - wy, v + wx, 8, 8, 0.95), k = Math.pow(1 - clamp(a.edge * 1.7), 5) + 0.45 * Math.pow(1 - clamp(b.edge * 1.6), 5); return [k * 0.8, k * 0.8, k * 0.8]; }, { srgb: false, m: 4, name: 'caustic' })); return made.get('caustic'); };
// ripples: a wrapped height field stored as a normal in rg and the height in b
export const ripples = () => { if (!made.has('ripple')) { const n = 256, H = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / n, wx = (fbm(u, v, 3, 31, 3) - 0.5) * 0.2; H[y * n + x] = 1 - Math.abs(2 * fbm(u + wx, v + wx, 4, 5, 4) - 1) * 1.4 + fbm(u, v, 12, 11, 2) * 0.3; } const at = (x, y) => H[mod(y, n) * n + mod(x, n)]; made.set('ripple', paint(n, (u, v, x, y) => [0.5 + (at(x + 1, y) - at(x - 1, y)) * 3.2, 0.5 + (at(x, y + 1) - at(x, y - 1)) * 3.2, at(x, y) * 0.6], { srgb: false, m: 5, name: 'ripple' })); } return made.get('ripple'); };

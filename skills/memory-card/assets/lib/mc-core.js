// mc-core.js: the console. Renders a scene the way a 2001 machine would have: few triangles, small textures, light baked into
// the corners of every polygon, a low-resolution picture and a lot of glow. Everything is a function of time, so a film is exact.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshBVH } from 'three-mesh-bvh';
import { loudness } from './mc-synth.js';
import { tex, caustics, ripples, meanOf, rng } from './mc-textures.js';

export { THREE, rng };
export const clamp01 = (x) => Math.min(1, Math.max(0, x)), lerp = (a, b, t) => a + (b - a) * t, lin = (a, b, x) => clamp01((x - a) / (b - a));
export const smooth = (a, b, x) => { const t = lin(a, b, x); return t * t * (3 - 2 * t); };
export const FORMATS = { '1080p': [1920, 1080], '720p': [1280, 720], '4k': [3840, 2160], reel: [1080, 1920], feed: [1080, 1350], square: [1080, 1080], crt: [1440, 1080] };

/* ---------- consoles: what the machine could and could not do ---------- */
// lines: picture height in pixels (the short side when tall). ss: supersampling. bloom, haze: glow. snap: corners jump to a grid. affine: textures swim.
// texel: how hard the texture's own pixels are (0 smooth, 1 every texel, 0.5 half as many). grime: contrast painted into every surface. shade: how black the corners go.
// expo, black, punch, vib: exposure, black point, contrast, colour. shadow: the colour dark places lean to. vig: dark edges.
// Newer fields, all off when left out. palette: a name from PALETTES or a list of colours; ramp: the picture becomes that palette's shades from dark to light, by brightness.
// level: 0..1, the picture stretches itself between its own darkest and lightest, so a night room and a noon beach both use every shade. flat: textures melt towards one colour.
// bands: light falls in flat steps, that many to each doubling of it. edge: dark outlines where the depth jumps. ink: and where the colour changes. mono: how much red, green and blue count as brightness on a ramp. checker: neat two-pixel dither. smear: textures blurred and stretched. blurx: the picture smeared sideways.
// grain: dither that crawls. lcd: a faint grid between the pixels. fog: { near, far, dark, sky } pulls the fog in, darkens it, or colours it like the sky. native: as many lines as the screen has.
// hud, hudLines: how fine words are drawn, and how tall the screen counts for them (480 unless given; fewer makes words larger). era: shown in the menu.
// The order here is the order in the menu: oldest first.
export const CONSOLES = {
  '8bit': { label: '8-bit', era: '1986', lines: 224, ss: 1, bloom: 0, soft: 0, haze: 0.4, snap: 0, affine: 0, dither: 0, bits: 8, nearest: true, sat: 1.3, texel: 0.25, grime: 1.2, shade: 1.3, expo: 0.9, black: 0.02, punch: 0.6, vib: 1.5, vig: 0, flare: 0, flat: 0.8, bands: 1, level: 0.75, palette: 'harsh', paldither: 0.4, edge: 0.8, hud: 2, hudLines: 336, note: 'The oldest: a handful of harsh colours, flat and blocky' },
  handheld: { label: 'Handheld', era: '1989', lines: 144, ss: 1, bloom: 0, soft: 0, haze: 0.5, snap: 0, affine: 0, dither: 0.45, bits: 8, nearest: true, sat: 1, texel: 0.5, grime: 1.3, shade: 1.3, expo: 0.9, black: 0.02, punch: 0.5, vib: 1, vig: 0, flare: 0, flat: 0.6, level: 1, palette: 'green', ramp: true, mono: [0.45, 0.5, 0.05], edge: 0.7, ink: 0.7, lcd: 0.16, hud: 2, hudLines: 288, note: 'A pocket screen: four shades of green, and the dots between them' },
  '16bit': { label: '16-bit', era: '1991', lines: 224, ss: 1, bloom: 0, soft: 0, haze: 0.7, snap: 0, affine: 0, dither: 0, bits: 3, checker: 1, nearest: true, sat: 1.15, texel: 0.5, grime: 1.6, shade: 1.3, expo: 0.9, black: 0.03, punch: 0.5, vib: 1.4, vig: 0, flare: 0, flat: 0.35, bands: 1.4, level: 0.25, edge: 0.6, hudLines: 360, note: 'Drawn by hand: crisp pixels, outlines, light in flat steps' },
  pixel: { label: '32-bit', era: '1996', lines: 270, ss: 1, bloom: 0, soft: 0, haze: 0.9, snap: 0, affine: 0, dither: 1.1, bits: 5, nearest: true, sat: 1.1, texel: 0.5, grime: 2.7, shade: 1.5, expo: 0.86, black: 0.035, punch: 0.5, vib: 1.3, shadow: [0.92, 0.95, 1.1], vig: 0.12, flare: 0, note: 'Fat pixels, dirty walls, loud costumes' },
  ps1: { label: 'Wobble', era: '1997', lines: 240, ss: 1, bloom: 0, soft: 0, haze: 1.1, snap: 0.75, affine: 1.25, dither: 1.7, grain: 0.6, bits: 5, nearest: true, sat: 0.95, texel: 0.5, grime: 2.8, shade: 1.7, expo: 0.8, black: 0.05, punch: 0.55, vib: 1.05, shadow: [0.9, 0.96, 1.08], vig: 0.35, flare: 0, interlace: 0.5, fog: { near: 0.4, far: 0.5, dark: 0.55 }, note: '1997: corners that jitter, textures that swim, grain, and a dark distance' },
  n64: { label: '64-bit', era: '1998', lines: 240, ss: 2, bloom: 0, soft: 0, haze: 1.2, snap: 0, affine: 0, dither: 0.35, bits: 5.5, nearest: false, sat: 1.2, texel: 0, smear: 2.2, blurx: 0.6, grime: 1.3, shade: 1.25, expo: 0.92, black: 0.03, punch: 0.4, vib: 1.5, vig: 0, flare: 0, fog: { near: 0.2, far: 0.4, sky: 0.5 }, note: 'Chunky and soft: smeared textures, blurred edges, thick coloured fog' },
  ps2: { label: '128-bit', era: '2001', lines: 360, ss: 1, bloom: 0.12, soft: 0, haze: 1, snap: 0, affine: 0, dither: 0.9, bits: 5.5, nearest: true, sat: 0.95, texel: 1, grime: 2.4, shade: 1.8, expo: 0.7, black: 0.07, punch: 0.45, vib: 1.02, shadow: [1.02, 1, 0.86], vig: 0.45, flare: 0.4, note: 'Moody, earthy, photographic textures, jagged edges' },
  cube: { label: 'Cube', era: '2002', lines: 360, ss: 1, bloom: 0.1, soft: 0, haze: 0.6, snap: 0, affine: 0, dither: 0.5, bits: 6, nearest: true, sat: 1.22, texel: 1, grime: 2.5, shade: 1.6, expo: 0.8, black: 0.06, punch: 0.5, vib: 1.45, shadow: [0.86, 0.95, 1.25], vig: 0, flare: 0.5, note: 'Tropical: acid greens, cyan and purple, painted stone' },
  dream: { label: 'Dream', era: 'memory', lines: 540, ss: 2, bloom: 0.8, soft: 0.3, haze: 1, snap: 0, affine: 0, dither: 0.6, bits: 6, nearest: false, sat: 1.22, note: 'How you remember it: a pre-rendered intro movie' },
  hd: { label: 'Remaster', era: 'today', lines: 1080, native: true, ss: 2, bloom: 0.1, soft: 0, haze: 0.8, snap: 0, affine: 0, dither: 0, bits: 8, nearest: false, sat: 1.08, texel: 0, grime: 1.5, shade: 1.3, expo: 0.9, black: 0.03, punch: 0.45, vib: 1.2, vig: 0, flare: 0.3, hud: 1, note: 'The re-release: the same models and textures, clean and sharp' },
};
// palettes for the machines that had one. A scene made for such a machine can bring its own: settings.look = { palette: 'pocket' }, or a list of colours
export const PALETTES = {
  green: ['#1a2b14', '#3d5c24', '#8aa02e', '#c8d47e'], pocket: ['#1d1d1a', '#5c5c54', '#a3a396', '#dedece'],
  harsh: ['#0a0a12', '#f8f8f0', '#86868e', '#3a3a5c', '#d82c20', '#f08030', '#f8d038', '#58d854', '#107838', '#38c8d8', '#3c7cf8', '#1830a8', '#8038c8', '#f070b8', '#f8b890', '#a05028'],
};
// other names people use for a machine. consoleKey(name) gives the real one, or says which there are
export const ALIASES = { nes: '8bit', gameboy: 'handheld', gb: 'handheld', snes: '16bit', remaster: 'hd' };
export function consoleKey(name) { const n = String(name ?? '').trim().toLowerCase().replace(/[\s_]+/g, ''), keys = Object.keys(CONSOLES), k = keys.includes(n) ? n : Object.hasOwn(ALIASES, n) ? ALIASES[n] : keys.find((q) => [CONSOLES[q].label.toLowerCase(), CONSOLES[q].label.toLowerCase().replace(/-/g, '')].includes(n)); if (!k) throw new Error('memory card: no console "' + name + '". Consoles: ' + keys.join(', ') + ' (also ' + Object.entries(ALIASES).map(([a, b]) => a + ' for ' + b).join(', ') + ')'); return k; }

/* ---------- times of day ---------- */
// top, mid, low: sky colours. sun: colour, power, [azimuth, height] in degrees. amb: how strongly the sky fills shadows. fog: colour, near, far.
export const TIMES = {
  morning: { top: '#2f7fd6', mid: '#8fd0f5', low: '#fff0cf', sun: '#fff0c8', power: 3.6, at: [70, 28], amb: 0.95, ground: '#b9a27c', fog: ['#d9ecf2', 30, 190], cloud: 0.5, bloom: 1.1 },
  noon: { top: '#0a3fb8', mid: '#3a97ee', low: '#c9eeff', sun: '#fff6dd', power: 3.5, at: [38, 52], amb: 0.95, ground: '#b8a888', fog: ['#a9daf5', 45, 260], cloud: 0.55, bloom: 1 },
  golden: { top: '#2f62c4', mid: '#f2a98f', low: '#ffe3a8', sun: '#ffc98a', power: 3.7, at: [-62, 17], amb: 0.85, ground: '#9a7a6a', fog: ['#f3bfa6', 40, 260], cloud: 0.6, bloom: 1.25 },
  dusk: { top: '#1c2466', mid: '#7a4fa8', low: '#ff9a7a', sun: '#ff8f6a', power: 1.7, at: [-75, 9], amb: 0.95, ground: '#6a5080', fog: ['#8d62a0', 22, 170], cloud: 0.55, bloom: 1.2, stars: 0.35, night: 0.6 },
  night: { top: '#050a2a', mid: '#122a63', low: '#2f5f9a', sun: '#9fc4ff', power: 1.1, at: [-40, 46], amb: 0.8, ground: '#1a2440', fog: ['#1c3a6b', 20, 150], cloud: 0.4, bloom: 1.35, stars: 1, night: 1 },
  overcast: { top: '#8fa3b5', mid: '#b8c6cf', low: '#dfe5e2', sun: '#eef2ee', power: 0.9, at: [30, 60], amb: 1.15, ground: '#8a8a80', fog: ['#c3cdd0', 14, 95], cloud: 1, bloom: 0.8 },
};

/* ---------- shared shader values ---------- */
export const U = {
  uLoop: { value: 0 }, uTime: { value: 0 }, uLen: { value: 14 }, uSnap: { value: new THREE.Vector2(0, 0) }, uAffine: { value: 0 }, uTexel: { value: 0 }, uGrime: { value: 1 }, uShade: { value: 1 },
  uSkyUp: { value: new THREE.Color() }, uSkyMid: { value: new THREE.Color() }, uGround: { value: new THREE.Color() }, uAmb: { value: 1 },
  uCaustic: { value: null }, uWaterY: { value: -999 }, uCausticOn: { value: 0 }, uSunCol: { value: new THREE.Color() }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uCausticBox: { value: new THREE.Vector4(-1e4, -1e4, 1e4, 1e4) },
  uLampP: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, -999, 0, 1)) }, uLampC: { value: Array.from({ length: 8 }, () => new THREE.Color(0, 0, 0)) },
  uEnv: { value: null }, uWind: { value: 1 }, uMode: { value: 0 }, uClipY: { value: -1e4 }, uSkyTop: { value: new THREE.Color() }, uSkyLow: { value: new THREE.Color() },
  uFlat: { value: 0 }, uSmear: { value: 0 }, uBands: { value: 0 },
};
const MATS = new Set(), CONTROL = { nearest: false, newer: false }, NEWER_MAT = ['flat', 'smear', 'bands'];   // newer: the surfaces carry the newer machines' tricks. The first five machines get the surface they always had, to the letter

// mat({ map, color, ... }): the one surface everything is made of.
//   map: texture or its name    color: tint    alpha: cut-out    glow: 0..n shows its own colour in the dark    shine: 0..1 fake chrome (sphere map)
//   fine: keep every texel (people and animals)    wind: 0..1 sways (more at the top)    twoSided    see: 0..1 transparent    scroll: [u, v] whole tiles per loop
export function mat({ map = null, color = '#ffffff', alpha = false, glow = 0, glowMap = null, shine = 0, wind = 0, twoSided = false, see = null, scroll = null, baked = false, flat = false, additive = false, unlit = false, flutter = 0, fine = false } = {}) {
  const t = typeof map === 'string' ? tex(map) : map;
  const m = new THREE.MeshLambertMaterial({ map: t, color, side: twoSided || alpha ? THREE.DoubleSide : THREE.FrontSide, vertexColors: false, flatShading: flat });
  if (alpha || t?.userData.alpha) { m.alphaTest = 0.42; m.side = THREE.DoubleSide; }
  if (see != null) { m.transparent = true; m.opacity = see; m.depthWrite = false; }
  if (additive) { m.transparent = true; m.blending = THREE.AdditiveBlending; m.depthWrite = false; m.fog = false; }
  const own = { uGlow: { value: glow }, uShine: { value: shine }, uWindK: { value: wind }, uFlutter: { value: flutter }, uScroll: { value: new THREE.Vector2(...(scroll ?? [0, 0])) }, uGlowMap: { value: glowMap }, uUnlit: { value: unlit || additive ? 1 : 0 }, uFine: { value: fine ? 1 : 0 } };
  m.userData = { mc: true, own, glow, shine, wind, baked };
  m.defines = { ...(CONTROL.newer && { NEWER: 1 }), ...(baked && { BAKED: 1 }), ...(glowMap && { GLOWMAP: 1 }), ...((wind || flutter) && { WIND: 1 }), ...((alpha || t?.userData.alpha) && { CARD: 1 }) };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, own);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform float uLoop, uWindK, uWind, uAffine, uFlutter; uniform vec2 uSnap, uScroll; uniform vec3 uSkyUp, uSkyMid, uGround; uniform float uAmb; uniform vec4 uLampP[8]; uniform vec3 uLampC[8];
      #ifdef BAKED
        attribute vec3 bake;
      #endif
      varying vec3 vBake; varying vec3 vWp; varying vec3 vWn; varying float vAff; varying vec2 vAffUv;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef WIND
        { mat4 im = mat4(1.0);
          #ifdef USE_INSTANCING
            im = instanceMatrix;
          #endif
          vec4 wp0 = modelMatrix * im * vec4(transformed, 1.0); vec3 root = (modelMatrix * im * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
          float ph = root.x * 0.21 + root.z * 0.17, h = max(0.0, wp0.y - root.y);
          float a = sin(6.28318 * (uLoop * 4.0 + ph)) + 0.5 * sin(6.28318 * (uLoop * 7.0 + ph * 2.3 + wp0.x * 0.12)) + 0.25 * sin(6.28318 * (uLoop * 15.0 + wp0.z * 0.5));
          vec3 push = vec3(0.8, 0.0, 0.45) * a * uWindK * uWind * 0.045 * min(h * h * 0.6 + h * 0.25, 3.0);
          push += normal * uFlutter * uv.x * 0.22 * (sin(6.28318 * (uLoop * 13.0 - uv.x * 1.2 + ph)) + 0.4 * sin(6.28318 * (uLoop * 19.0 - uv.x * 2.1 + uv.y)));
          transformed += (inverse(mat3(modelMatrix) * mat3(im)) * push); }
      #endif`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 wp = vec4(transformed, 1.0); vec3 on = objectNormal;
        #ifdef USE_INSTANCING
          wp = instanceMatrix * wp; on = mat3(instanceMatrix) * on;
        #endif
        vWp = (modelMatrix * wp).xyz; vec3 wn = normalize(mat3(modelMatrix) * on); vWn = wn;
        #ifdef CARD
          wn = normalize(mix(wn, vec3(0.0, 1.0, 0.0), 0.7));
        #endif
        #ifdef BAKED
          vBake = bake;
        #else
          vBake = uAmb * mix(mix(uGround, uSkyMid, clamp(wn.y + 1.0, 0.0, 1.0)), uSkyUp, clamp(wn.y, 0.0, 1.0));
          vec3 lamp = vec3(0.0); for (int i = 0; i < 8; i++) { vec3 d = uLampP[i].xyz - vWp; float l2 = dot(d, d); lamp += uLampC[i] * (0.35 + 0.65 * max(0.0, dot(wn, d / sqrt(l2 + 1e-4)))) / (1.0 + l2 / (uLampP[i].w * uLampP[i].w)) ; }
          vBake += lamp / (1.0 + 1.5 * max(0.0, max(lamp.r, max(lamp.g, lamp.b)) - 0.35));   // several lamps together never bleach somebody's clothes
        #endif
        if (uSnap.x > 0.0) { vec4 p = gl_Position; vec2 g = uSnap; p.xy = floor(p.xy / p.w * g + 0.5) / g * p.w; gl_Position = p; }
        vAff = mix(1.0, gl_Position.w, uAffine);
        #ifdef USE_MAP
          vMapUv += uScroll * uLoop; vAffUv = vMapUv * vAff;
        #else
          vAffUv = vec2(0.0);
        #endif
      }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      #ifdef NEWER
        uniform float uFlat, uSmear, uBands;
      #endif
      uniform float uTexel, uGrime, uShade, uFine; uniform float uGlow, uShine, uAffine, uWaterY, uCausticOn, uLoop, uUnlit, uClipY; uniform sampler2D uCaustic, uEnv; uniform vec3 uSunCol, uSunDir; uniform vec4 uCausticBox;
      #ifdef GLOWMAP
        uniform sampler2D uGlowMap;
      #endif
      varying vec3 vBake; varying vec3 vWp; varying vec3 vWn; varying float vAff; varying vec2 vAffUv;`)
      .replace('#include <map_fragment>', `if (vWp.y < uClipY) discard;
      #ifdef USE_MAP
        vec4 sampledDiffuseColor = texture2D(map, vAffUv / vAff); 
        { vec2 q = vAffUv / vAff; vec2 gx = dFdx(q), gy = dFdy(q);
          #ifdef NEWER
            if (uSmear > 0.0) { float sm = exp2(uSmear * (1.0 - 0.75 * uFine));
              #ifdef CARD
                sm = min(sm, 1.6);
              #endif
              gx *= sm; gy *= sm; }
          #endif
          if (uTexel > 0.0) { vec2 ts = vec2(textureSize(map, 0)) * mix(uTexel, 1.0, uFine); q = (floor(q * ts) + 0.5) / ts; } sampledDiffuseColor = textureGrad(map, q, gx, gy);
          if (uGrime > 1.0) { const vec3 W = vec3(0.3, 0.59, 0.11); float la = dot(sampledDiffuseColor.rgb, W) + 0.004, lm = dot(textureLod(map, q, 4.0).rgb, W) + 0.004; float top = max(sampledDiffuseColor.r, max(sampledDiffuseColor.g, sampledDiffuseColor.b)) + 1e-3; sampledDiffuseColor.rgb *= min(clamp(pow(la / lm, (uGrime - 1.0) * (1.0 - 0.72 * uFine)), 0.2, 1.9), max(1.0, 0.96 / top)); }
          #ifdef NEWER
            if (uFlat > 0.0) sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, textureLod(map, q, 5.0).rgb, uFlat * (1.0 - uFine));
          #endif
        }
        diffuseColor *= sampledDiffuseColor;
      #endif`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        vec3 vb = vBake; if (uShade > 1.0) { float L = max(vb.r, max(vb.g, vb.b)); vb *= clamp(pow(L / 0.62, uShade - 1.0), 0.08, 1.12); } reflectedLight.indirectDiffuse += vb * diffuseColor.rgb;
        #ifdef NEWER
        if (uBands > 0.0) { vec3 lt = (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) / max(diffuseColor.rgb, vec3(1e-3)); float L = max(lt.r, max(lt.g, lt.b)); if (L > 1e-4) { float k = exp2((floor(log2(L) * uBands) + 0.5) / uBands) / L; reflectedLight.directDiffuse *= k; reflectedLight.indirectDiffuse *= k; } }
        #endif
        if (uCausticOn > 0.0 && vWp.y < uWaterY + 1.6 && vWp.x > uCausticBox.x && vWp.z > uCausticBox.y && vWp.x < uCausticBox.z && vWp.z < uCausticBox.w) {
          // light through water: on the floor below it, and thrown up faintly on walls just above
          vec2 cuv = (vWp.xz - uSunDir.xz / max(uSunDir.y, 0.3) * (vWp.y - uWaterY)) * 0.24; if (abs(vWn.y) < 0.5) cuv = vec2(vWp.x + vWp.z, vWp.y * 1.3) * 0.24;
          float a = texture2D(uCaustic, cuv + vec2(uLoop, uLoop)).r, b = texture2D(uCaustic, cuv * 0.79 + vec2(-uLoop, uLoop) + 0.37).r;
          float k = min(a, b) * 2.6 + a * b * 1.6; float up = vWp.y > uWaterY ? 0.32 * (1.0 - smoothstep(0.0, 1.6, vWp.y - uWaterY)) : 1.0;
          reflectedLight.directDiffuse += diffuseColor.rgb * (uSunCol * 0.55 + 0.12) * k * up * uCausticOn; }`)
      .replace('#include <opaque_fragment>', `
        if (uShine > 0.0) { vec3 vv = normalize(vWp - cameraPosition), rr = reflect(vv, normalize(vWn)); vec2 suv = vec2(atan(rr.z, rr.x) * 0.15915 + 0.5, rr.y * 0.5 + 0.5); vec3 e = texture2D(uEnv, suv).rgb; float fr = pow(1.0 - max(0.0, dot(-vv, normalize(vWn))), 3.0); outgoingLight = mix(outgoingLight, e, uShine * (0.35 + 0.65 * fr)) + pow(max(0.0, dot(rr, uSunDir)), 60.0) * uSunCol * uShine; }
        outgoingLight = mix(outgoingLight, diffuseColor.rgb, uUnlit);
        #ifdef GLOWMAP
          outgoingLight += texture2D(uGlowMap, vAffUv / vAff).rgb * uGlow;
        #else
          outgoingLight += diffuseColor.rgb * uGlow;
        #endif
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'mc' + JSON.stringify(m.defines) + (m.alphaTest > 0);
  MATS.add(m); return m;
}

/* ---------- fullscreen passes ---------- */
const QV = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const pass = (frag, uniforms, extra = {}) => new THREE.ShaderMaterial({ vertexShader: QV, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, ...extra });

const SKY_F = `varying vec3 vD; uniform vec3 uSkyTop, uSkyMid2, uSkyLow, uSunCol, uSunDir; uniform sampler2D uCloud, uBank; uniform float uBankK, uCover, uStars, uLoop, uHaze, uDisc;
  float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  void main(){ vec3 d = normalize(vD); float y = d.y; vec3 c = mix(uSkyLow, uSkyMid2, smoothstep(-0.02, 0.2, y)); c = mix(c, uSkyTop, smoothstep(0.12, 0.75, y));
    float s = max(0.0, dot(d, uSunDir)); c += uSunCol * (pow(s, 6.0) * 0.10 + pow(s, 48.0) * 0.28) * uHaze;
    if (uStars > 0.0 && y > 0.0) { vec2 g = vec2(atan(d.z, d.x) * 60.0, asin(y) * 75.0), id = floor(g); float r = h21(id); vec2 q = fract(g) - 0.5 - (vec2(h21(id + 3.1), h21(id + 7.7)) - 0.5) * 0.6; float tw = 0.6 + 0.4 * sin(6.2831 * (uLoop * floor(3.0 + r * 9.0) + r)); c += vec3(0.8, 0.9, 1.0) * step(0.9, r) * smoothstep(0.16, 0.0, length(q)) * tw * uStars * smoothstep(0.02, 0.3, y) * 1.5; }
    if (y > 0.015) { vec2 p = d.xz / (y + 0.16); float a = texture2D(uCloud, p * 0.11 + vec2(0.0, 0.0) + vec2(uLoop * 0.0)).r, b = texture2D(uCloud, p * 0.27 + 0.4).r, sh = texture2D(uCloud, (p + uSunDir.xz * 0.35) * 0.11).r;
      float m = a * 0.72 + b * 0.36, k = smoothstep(1.02 - uCover * 0.62, 1.30 - uCover * 0.62, m) * smoothstep(0.015, 0.16, y); float lit = clamp(0.62 + (a - sh) * 2.2, 0.0, 1.0);
      vec3 cc = mix(mix(uSkyMid2, uSkyLow, 0.35) * 0.86, uSunCol * 0.42 + uSkyLow * 0.62, lit); c = mix(c, cc, k * 0.9); }
    { float el = asin(clamp(y, -1.0, 1.0)), v = el / 0.62; if (v > 0.0 && v < 1.0) { vec4 b = texture2D(uBank, vec2(atan(d.z, d.x) * 0.159155 * 2.0, v)); vec3 cs = mix(uSkyMid2 * 0.72 + uSkyLow * 0.12, uSunCol * 0.62 + uSkyLow * 0.62, b.r); cs = mix(cs, uSkyLow, (1.0 - smoothstep(0.0, 0.3, v)) * 0.55); c = mix(c, cs, b.a * uBankK); } }
    c += uSunCol * smoothstep(0.9993 - uDisc * 0.001, 0.9998, s) * 6.0 * uDisc;
    gl_FragColor = vec4(c, 1.0); }`;

const FINAL_F = `varying vec2 vUv; uniform sampler2D tLow, tSoft, tB1, tB2, tB3, tDepth, tHud; uniform vec2 uRes, uOut, uSunUv; uniform float uBloom, uSoft, uSat, uDither, uBits, uInter, uFlare, uHudOn, uFade, uNear, uGrain, uFrame, uCrt, uExpo, uBlack, uPunch, uVib, uVig; uniform vec3 uShadow; uniform vec3 uSunCol, uTint, uFadeCol; 
  #ifdef NEWER
  uniform sampler2D tMeter; uniform vec3 uPal[16]; uniform float uPalN, uRamp, uPalDither, uLevel, uEdge, uChecker, uBlurX, uLcd, uGrainK, uGam, uInk; uniform vec2 uNF, uLvK; uniform vec3 uMono;
  float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float wAt(vec2 p){ return 1.0 - texture2D(tDepth, p).r * (1.0 - uNF.x / uNF.y); }   // one over the distance, up to scale: flat things give a straight line of it across the screen
  #endif
  float bayer(vec2 p){ vec2 q = mod(p, 4.0); float a = mod(q.x, 2.0), b = mod(q.y, 2.0), c = floor(q.x / 2.0), d = floor(q.y / 2.0); return ((2.0 * abs(a - b) + b) * 4.0 + 2.0 * abs(c - d) + d) / 16.0 - 0.47; }
  vec3 enc(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
  float disc(vec2 p, vec2 c, float r, float s){ p -= c; p.x *= uOut.x / uOut.y; return smoothstep(r, r - s, length(p)); }
  void main(){ vec2 uv = vUv; if (uCrt > 0.0) { vec2 q = uv * 2.0 - 1.0; q *= 1.0 + 0.045 * dot(q.yx, q.yx) * uCrt; uv = q * 0.5 + 0.5; }
    vec2 px = floor(uv * uRes); vec2 tx = 1.0 / uRes; vec3 c = uNear > 0.5 ? texture2D(tLow, (px + 0.5) / uRes).rgb : texture2D(tLow, uv).rgb;
    if (uNear < 0.5) { vec3 n = texture2D(tLow, uv + vec2(tx.x, 0.0)).rgb + texture2D(tLow, uv - vec2(tx.x, 0.0)).rgb + texture2D(tLow, uv + vec2(0.0, tx.y)).rgb + texture2D(tLow, uv - vec2(0.0, tx.y)).rgb; c = max(vec3(0.0), c + (c - n * 0.25) * 0.28); }
    #ifdef NEWER
    if (uBlurX > 0.0) c = mix(c, texture2D(tLow, uv).rgb * 0.4 + (texture2D(tLow, uv + vec2(tx.x * 1.25, 0.0)).rgb + texture2D(tLow, uv - vec2(tx.x * 1.25, 0.0)).rgb) * 0.3, uBlurX);
    #endif
    vec3 b1 = texture2D(tB1, uv).rgb, b2 = texture2D(tB2, uv).rgb, b3 = texture2D(tB3, uv).rgb;
    vec3 veil = b1 * 0.3 + b2 * 0.42 + b3 * 0.5; vec3 mist = texture2D(tSoft, uv).rgb; c = mix(c, max(c, mist * 1.12), uSoft) * (1.0 - uSoft * 0.06) + veil * uBloom * 0.6;
    if (uFlare > 0.0) { float vis = 0.0; for (int i = 0; i < 9; i++) { vec2 o = vec2(float(i - (i / 3) * 3) - 1.0, float(i / 3) - 1.0) * 0.012; vec2 s = uSunUv + o; if (s.x > 0.0 && s.x < 1.0 && s.y > 0.0 && s.y < 1.0) vis += step(0.99999, texture2D(tDepth, s).r); } vis /= 9.0; vis *= uFlare;
      if (vis > 0.0) { vec2 d = vec2(0.5) - uSunUv; vec2 e = uv - uSunUv; e.x *= uOut.x / uOut.y; float r = length(e), a = atan(e.y, e.x); c += uSunCol * vis * (exp(-r * 7.0) * 0.55 + exp(-r * 26.0) * 0.9 + 0.12 * exp(-r * 4.5) * pow(abs(cos(a * 3.0 + 0.4)), 24.0) * 3.0);
        c += vis * (vec3(0.25, 0.5, 0.2) * disc(uv, uSunUv + d * 0.62, 0.035, 0.008) * 0.16 + vec3(0.6, 0.35, 0.15) * disc(uv, uSunUv + d * 1.25, 0.075, 0.012) * 0.10 + vec3(0.2, 0.4, 0.7) * disc(uv, uSunUv + d * 1.55, 0.03, 0.01) * 0.2 + vec3(0.35, 0.2, 0.55) * disc(uv, uSunUv + d * 1.95, 0.12, 0.05) * 0.08); } }
    c *= uTint * uExpo; float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = max(vec3(0.0), mix(vec3(l), c, uSat));
    c = c * (1.0 + c * 0.10) / (1.0 + c * 0.32); c = enc(clamp(c, 0.0, 1.0)); c = mix(c, c * c * (3.0 - 2.0 * c), uPunch); c = max(vec3(0.0), (c - uBlack) / (1.0 - uBlack));
    { float g = dot(c, vec3(0.3, 0.59, 0.11)); float skin = smoothstep(0.02, 0.12, c.r - c.g) * smoothstep(0.02, 0.12, c.g - c.b); c = clamp(mix(vec3(g), c, mix(uVib, 1.0 + (uVib - 1.0) * 0.25, skin)), 0.0, 1.0); c *= mix(uShadow, vec3(1.0), smoothstep(0.0, 0.6, g)); vec2 e = uv - 0.5; c *= 1.0 - uVig * smoothstep(0.15, 0.62, dot(e, e) * 1.5); }
    #ifdef NEWER
    if (uEdge > 0.0) { vec2 p0 = (px + 0.5) / uRes; float w0 = wAt(p0), a = wAt(p0 + vec2(tx.x, 0.0)) + wAt(p0 - vec2(tx.x, 0.0)), b = wAt(p0 + vec2(0.0, tx.y)) + wAt(p0 - vec2(0.0, tx.y)); c *= 1.0 - uEdge * smoothstep(0.03, 0.07, max(w0 - 0.5 * a, w0 - 0.5 * b) / w0) * smoothstep(uNF.x / 140.0, uNF.x / 50.0, w0); }
    if (uInk > 0.0) { vec2 p0 = (px + 0.5) / uRes; vec3 a = texture2D(tLow, p0).rgb; float la = dot(a, vec3(0.3, 0.59, 0.11)), m = 0.0; for (int i = 0; i < 4; i++) { vec2 o = i == 0 ? vec2(tx.x, 0.0) : i == 1 ? vec2(-tx.x, 0.0) : i == 2 ? vec2(0.0, tx.y) : vec2(0.0, -tx.y); vec3 b = texture2D(tLow, p0 + o).rgb; float lb = dot(b, vec3(0.3, 0.59, 0.11)); m = max(m, step(la, lb) * length(a - b) / (length(a) + length(b) + 1e-3)); } c *= 1.0 - uInk * smoothstep(0.14, 0.26, m); }
    if (uLevel > 0.0) { vec2 st = texture2D(tMeter, vec2(0.5)).rg; float sd = sqrt(max(st.y - st.x * st.x, 0.0)), lo = max(0.0, st.x - uLvK.x * sd), hi = max(min(1.0, st.x + uLvK.y * sd), lo + 0.2); c = mix(c, clamp((c - lo) / (hi - lo), 0.0, 1.0), uLevel); }
    float q = pow(2.0, uBits) - 1.0;
    if (uPalN > 0.5) {   // a machine with a palette: words and fades go through it too, as they did
      c = mix(c, uFadeCol, uFade); float clear = 1.0;
      if (uHudOn > 0.5) { vec2 gr = uRes * 2.0, g0 = floor(uv * gr) + 0.5; vec4 h = texture2D(tHud, g0 / gr); float a = smoothstep(0.15, 0.5, h.a), ring = 0.0;   // words: twice as fine as the picture, hard-edged, and on a ramp ringed with the darkest shade so they read on any ground
        if (uRamp > 0.5) { for (int i = 0; i < 9; i++) ring = max(ring, texture2D(tHud, (g0 + vec2(float(i - (i / 3) * 3) - 1.0, float(i / 3) - 1.0)) / gr).a); ring = smoothstep(0.3, 0.6, ring) * (1.0 - a); }
        vec3 hc = h.rgb / max(h.a, 1e-3); if (uRamp > 0.5) { float l = dot(hc, vec3(0.299, 0.587, 0.114)); hc = vec3(smoothstep(0.5, 0.9, l)); }   // four shades: panels go dark, letters go light
        c = mix(mix(c, vec3(0.0), ring), hc, a); clear = 1.0 - max(a, ring); }
      if (uRamp > 0.5) { float n = uPalN - 1.0, g = pow(clamp(dot(c, uMono), 0.0, 1.0), uGam); c = uPal[int(clamp(floor(g * n + 0.5 + bayer(px) * uDither * clear), 0.0, n))]; }
      else { float d1 = 1e9, d2 = 1e9; vec3 c1 = c, c2 = c; for (int i = 0; i < 16; i++) { if (float(i) >= uPalN) break; vec3 e = c - uPal[i]; float d = dot(e * e, vec3(0.3, 0.5, 0.2)); if (d < d1) { d2 = d1; c2 = c1; d1 = d; c1 = uPal[i]; } else if (d < d2) { d2 = d; c2 = uPal[i]; } }
        c = sqrt(d1) / (sqrt(d1) + sqrt(d2) + 1e-5) > 0.5 - 0.16 * uPalDither * clear && mod(px.x + px.y, 2.0) > 0.5 ? c2 : c1; }
      if (uLcd > 0.0) { vec2 cell = uOut / uRes, f = fract(uv * uRes) * cell; c = mix(c, uPal[int(uPalN) - 1], max(step(f.x, 1.0), step(f.y, 1.0)) * uLcd * smoothstep(2.5, 5.0, min(cell.x, cell.y))); } }
    else if (uChecker > 0.5) { vec3 v = c * q, f = fract(v); c = (floor(v) + mix(step(vec3(0.5), f), vec3(mod(px.x + px.y, 2.0)), step(vec3(0.3), f) * step(f, vec3(0.7)))) / q; }
    else if (uGrainK > 0.0) c = floor(c * q + 0.5 + (bayer(px) + (h12(px + uFrame * 17.0) - 0.5) * uGrainK) * uDither) / q;
    else c = floor(c * q + 0.5 + bayer(px) * uDither) / q;
    if (uInter > 0.0) c *= 1.0 - uInter * 0.10 * step(1.0, mod(px.y, 2.0));
    if (uPalN < 0.5) c = mix(c, uFadeCol, uFade);
    if (uHudOn > 0.5 && uPalN < 0.5)
    #else
    float q = pow(2.0, uBits) - 1.0; c = floor(c * q + 0.5 + bayer(px) * uDither) / q;
    if (uInter > 0.0) c *= 1.0 - uInter * 0.10 * step(1.0, mod(px.y, 2.0));
    c = mix(c, uFadeCol, uFade);
    if (uHudOn > 0.5)
    #endif
    { vec4 h = vec4(0.0); if (uNear > 0.5) { vec2 gr = uRes * (uRes.y < 300.0 || uRes.x < 300.0 ? 2.0 : 1.0), g0 = floor(uv * gr); for (int i = 0; i < 9; i++) h += texture2D(tHud, (g0 + (vec2(float(i - (i / 3) * 3), float(i / 3)) + 0.5) / 3.0) / gr) / 9.0; } else h = texture2D(tHud, uv); c = mix(c, h.rgb / max(h.a, 1e-3), h.a); }
    if (uCrt > 0.0) { vec2 o = floor(uv * uOut); c *= 1.0 - 0.16 * uCrt * (0.5 + 0.5 * cos(uv.y * uRes.y * 6.28318)); c *= mix(vec3(1.0), vec3(mod(o.x, 3.0) < 1.0 ? 1.1 : 0.94, mod(o.x, 3.0) >= 1.0 && mod(o.x, 3.0) < 2.0 ? 1.1 : 0.94, mod(o.x, 3.0) >= 2.0 ? 1.1 : 0.94), uCrt); vec2 q = uv * 2.0 - 1.0; c *= 1.0 - 0.35 * uCrt * pow(max(abs(q.x), abs(q.y)), 8.0); if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) c = vec3(0.0); }
    gl_FragColor = vec4(c, 1.0); }`;

/* ---------- the stage ---------- */
export function createStage(canvas, settings = {}) {
  const opt = { console: 'pixel', time: 'noon', seconds: 14, lens: 48, wind: 1, seed: 1, bake: 24, tint: '#ffffff', ...settings };
  opt.console = consoleKey(opt.console); if (opt.madeFor) opt.madeFor = consoleKey(opt.madeFor);   // 'gameboy' and 'Handheld' are 'handheld' from here on
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.autoClear = false; renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(opt.lens, 16 / 9, 0.08, 900), fxScene = new THREE.Scene(), fxCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; fxScene.add(quad);
  U.uCaustic.value = caustics(); U.uLen.value = opt.seconds; U.uWind.value = opt.wind;
  scene.fog = new THREE.Fog('#ffffff', 40, 250);
  const sun = new THREE.DirectionalLight('#ffffff', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 3.2; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.045; scene.add(sun, sun.target);

  const cloudTex = (() => { const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n); const { fbm } = stage0; for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) { const u = x / n, v = y / n, a = fbm(u, v, 3, opt.seed + 40, 6), b = 1 - Math.abs(2 * fbm(u, v, 5, opt.seed + 44, 5) - 1); im.data[i] = im.data[i + 1] = im.data[i + 2] = Math.min(255, Math.max(0, (a * 0.72 + b * 0.34) * 255)); im.data[i + 3] = 255; } g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; return t; })();
  const skyU = { uSkyTop: U.uSkyTop, uSkyMid2: { value: new THREE.Color() }, uSkyLow: U.uSkyLow, uSunCol: { value: new THREE.Color() }, uSunDir: U.uSunDir, uCloud: { value: cloudTex }, uBank: { value: cloudBank(opt.seed) }, uBankK: { value: 1 }, uCover: { value: 0.5 }, uStars: { value: 0 }, uLoop: U.uLoop, uHaze: { value: 1 }, uDisc: { value: 1 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: true, uniforms: skyU, vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.0); gl_Position = p.xyww; }', fragmentShader: SKY_F }));
  sky.frustumCulled = false; sky.renderOrder = -10; sky.userData.nobake = true; sky.name = 'sky'; scene.add(sky);

  const hud = document.createElement('canvas'), hudTex = new THREE.CanvasTexture(hud); hudTex.colorSpace = THREE.NoColorSpace; hudTex.minFilter = hudTex.magFilter = THREE.LinearFilter; hudTex.generateMipmaps = false; hudTex.premultiplyAlpha = true;
  let rtA, rtB, low, soft, blur = [], W = 0, H = 0, lw = 0, lh = 0;
  const HF = THREE.HalfFloatType, mk = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: HF, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
  const down = pass('varying vec2 vUv; uniform sampler2D t; uniform vec2 px; void main(){ gl_FragColor = vec4(min(vec3(40.0), 0.25 * (texture2D(t, vUv + px * vec2(-0.5, -0.5)).rgb + texture2D(t, vUv + px * vec2(0.5, -0.5)).rgb + texture2D(t, vUv + px * vec2(-0.5, 0.5)).rgb + texture2D(t, vUv + px * vec2(0.5, 0.5)).rgb)), 1.0); }', { t: { value: null }, px: { value: new THREE.Vector2() } });
  const bright = pass('varying vec2 vUv; uniform sampler2D t; uniform float k; void main(){ vec3 c = texture2D(t, vUv).rgb; float l = mix(max(c.r, max(c.g, c.b)), dot(c, vec3(0.3, 0.59, 0.11)), 0.35); gl_FragColor = vec4(min(c, vec3(5.0)) * smoothstep(k, k + 0.7, l), 1.0); }', { t: { value: null }, k: { value: 0.62 } });
  const gauss = pass('varying vec2 vUv; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = texture2D(t, vUv).rgb * 0.227; c += (texture2D(t, vUv + d * 1.385).rgb + texture2D(t, vUv - d * 1.385).rgb) * 0.316; c += (texture2D(t, vUv + d * 3.231).rgb + texture2D(t, vUv - d * 3.231).rgb) * 0.0703; gl_FragColor = vec4(c, 1.0); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
  const copyD = pass('varying vec2 vUv; uniform sampler2D t, d; void main(){ gl_FragColor = texture2D(t, vUv); gl_FragDepth = texture2D(d, vUv).r; }', { t: { value: null }, d: { value: null } }, { depthTest: true, depthWrite: true, depthFunc: THREE.AlwaysDepth });
  const meterA = mk(8, 8, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), meterB = mk(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const meter = pass('varying vec2 vUv; uniform sampler2D t; uniform vec3 uTint; uniform float uExpo, uSat, uPunch, uBlack; void main(){ vec2 m = vec2(0.0); for (int j = 0; j < 6; j++) for (int i = 0; i < 6; i++) { vec3 c = texture2D(t, (floor(vUv * 8.0) + (vec2(float(i), float(j)) + 0.5) / 6.0) / 8.0).rgb * uTint * uExpo; float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = max(vec3(0.0), mix(vec3(l), c, uSat)); c = clamp(c * (1.0 + c * 0.10) / (1.0 + c * 0.32), 0.0, 1.0); c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); c = mix(c, c * c * (3.0 - 2.0 * c), uPunch); c = max(vec3(0.0), (c - uBlack) / (1.0 - uBlack)); float g = dot(c, vec3(0.3, 0.59, 0.11)); m += vec2(g, g * g); } gl_FragColor = vec4(m / 36.0, 0.0, 1.0); }', { t: { value: null }, uTint: null, uExpo: null, uSat: null, uPunch: null, uBlack: null });
  const meter2 = pass('varying vec2 vUv; uniform sampler2D t; void main(){ vec2 m = vec2(0.0); for (int j = 0; j < 8; j++) for (int i = 0; i < 8; i++) m += texelFetch(t, ivec2(i, j), 0).rg; gl_FragColor = vec4(m / 64.0, 0.0, 1.0); }', { t: { value: null } });
  const final = pass(FINAL_F, { tLow: { value: null }, tSoft: { value: null }, tB1: { value: null }, tB2: { value: null }, tB3: { value: null }, tDepth: { value: null }, tHud: { value: hudTex }, uRes: { value: new THREE.Vector2() }, uOut: { value: new THREE.Vector2() }, uSunUv: { value: new THREE.Vector2() }, uBloom: { value: 1 }, uSoft: { value: 0 }, uSat: { value: 1 }, uDither: { value: 1 }, uBits: { value: 6 }, uInter: { value: 0 }, uFlare: { value: 0 }, uHudOn: { value: 0 }, uFade: { value: 0 }, uFadeCol: { value: new THREE.Color(0, 0, 0) }, uNear: { value: 0 }, uExpo: { value: 1 }, uBlack: { value: 0 }, uPunch: { value: 0.42 }, uVib: { value: 1 }, uVig: { value: 0 }, uShadow: { value: new THREE.Vector3(1, 1, 1) }, uGrain: { value: 0 }, uFrame: { value: 0 }, uCrt: { value: 0 }, uSunCol: skyU.uSunCol, uTint: { value: new THREE.Color(opt.tint) },
    tMeter: { value: meterB.texture }, uPal: { value: Array.from({ length: 16 }, () => new THREE.Vector3()) }, uPalN: { value: 0 }, uRamp: { value: 0 }, uPalDither: { value: 0 }, uLevel: { value: 0 }, uEdge: { value: 0 }, uChecker: { value: 0 }, uBlurX: { value: 0 }, uLcd: { value: 0 }, uGrainK: { value: 0 }, uGam: { value: 1 }, uInk: { value: 0 }, uMono: { value: new THREE.Vector3(0.3, 0.59, 0.11) }, uNF: { value: new THREE.Vector2(0.08, 900) }, uLvK: { value: new THREE.Vector2(1.7, 1.7) } });
  for (const k of ['uTint', 'uExpo', 'uSat', 'uPunch', 'uBlack']) meter.uniforms[k] = final.uniforms[k];
  const finalNew = pass(FINAL_F, final.uniforms, { defines: { NEWER: 1 } }), NEWER = ['palette', 'level', 'edge', 'ink', 'checker', 'blurx', 'lcd', 'grain'];   // the first five machines keep the last pass they always had, to the letter; the others get the one with the newer tricks in it
  // a machine's palette as the colours the screen shows: a name, or a list of 2 to 16 colours. A ramp is put in order, dark to light
  const paletteOf = (v, ramp) => { if (v == null) return []; const list = typeof v === 'string' ? PALETTES[v] : v; if (!Array.isArray(list) || list.length < 2 || list.length > 16) throw new Error('memory card: look.palette is ' + JSON.stringify(v) + '. Give one of ' + Object.keys(PALETTES).join(', ') + ', or a list of 2 to 16 colours'); const P = list.map((h) => { const x = new THREE.Color(h).getHex(THREE.SRGBColorSpace); return [(x >> 16 & 255) / 255, (x >> 8 & 255) / 255, (x & 255) / 255]; }); if (ramp) P.sort((a, b) => (a[0] * 0.3 + a[1] * 0.59 + a[2] * 0.11) - (b[0] * 0.3 + b[1] * 0.59 + b[2] * 0.11)); return P; };
  // fog as this machine saw it: pulled in, darkened, or coloured like the sky. The scene's own fog is kept, and goes back on when the machine is changed
  let fog0 = null; const fogFor = (p) => { const F = scene.fog; if (!p.fog && !fog0) return; fog0 ??= { c: F.color.clone(), near: F.near, far: F.far }; F.color.copy(fog0.c); F.near = fog0.near; F.far = fog0.far; const g = p.fog; if (!g) { fog0 = null; return; } F.near *= g.near ?? 1; F.far *= g.far ?? 1; if (g.sky) F.color.lerp(U.uSkyLow.value, g.sky); if (g.dark) { const l = F.color.r * 0.3 + F.color.g * 0.59 + F.color.b * 0.11; F.color.lerp(new THREE.Color(l, l, l * 1.1), 0.4).multiplyScalar(1 - g.dark); } };
  const draw = (m, target) => { quad.material = m; renderer.setRenderTarget(target); renderer.render(fxScene, fxCam); };

  const ownConsole = opt.madeFor ?? (settings.console ? opt.console : 'pixel'), ownTime = opt.time, looks = Object.fromEntries(Object.entries(opt.looks ?? {}).map(([k, v]) => [consoleKey(k), v]));                                                             // settings.sky is for the scene's own hour; the other hours stay as they are
  const stage = {
    THREE, scene, camera, renderer, canvas, hud, options: opt, shots: {}, cuts: [], ticks: [], lamps: [], waters: [], solids: [], actors: [], overlays: [], t: 0, ready: false, error: null, U, sun, sky, mode: 'film', view: null, size: [W, H],
    get duration() { return opt.seconds; }, get hasFilm() { return stage.cuts.length > 0; }, get consoleName() { return opt.console; }, get timeName() { return opt.time; },
    get lines() { return [lw, lh]; },
    /* the machine with this scene's own palette on it: settings.look = { vib, sat, expo, black, punch, shadow, vig, lines ... }. Only on the scene's own console, so the others stay themselves; settings.looks = { n64: { expo: 0.6 }, hd: {...} } tunes any machine when it is the one shown */
    machine() { return { ...CONSOLES[opt.console], ...(opt.console === ownConsole ? opt.look : null), ...looks[opt.console] }; },
    /* add(object, tick?): put something in the world. Things that never move get their light baked in; pass a tick, or { moves: true }, for the rest */
    add(o, tick, { moves = !!tick, solid = !moves } = {}) {
      if (!o?.isObject3D) throw new Error('memory card: stage.add() takes one thing to put in the world, and got ' + (o === undefined ? 'nothing' : Array.isArray(o) ? 'a list: add them one by one' : typeof o)); if (tick?.isObject3D) throw new Error('memory card: stage.add() takes one thing at a time: s.add(a); s.add(b)');
      if (typeof tick === 'object' && tick) { ({ moves = false, solid = !moves } = tick); tick = null; }
      if (o.userData.moves) moves = true; if (o.userData.solid === false) solid = false;
      scene.add(o); if (moves) o.traverse((q) => { q.userData.nobake = true; }); else o.userData.still = true;
      if (solid && !moves) stage.solids.push(o); if (tick) stage.ticks.push(tick); if (typeof o.tick === 'function') stage.ticks.push(o.tick); if (o.userData.actor) stage.actors.push(o); return o;
    },
    // a light that can change while the film runs: level(t, stage) is 0 to 1. Costs more than a lamp, so three or four at most
    bulb(at, { color = '#ffc070', power = 1, reach = 3, level = null } = {}) { const l = new THREE.PointLight(color, power, reach, 1.4); l.position.set(...at); stage.scene.add(l); stage.ticks.push((t) => { l.intensity = power * Math.max(0, level ? level(t, stage) : 1); }); return l; },
    tick(f) { stage.ticks.push(f); },
    /* lamp([x, y, z], { color, power, reach }): a light that is baked into the walls and felt by whoever walks past */
    lamp(at, { color = '#ffc070', power = 1, reach = 3, night = false } = {}) { const l = { at: new THREE.Vector3(...at), color: new THREE.Color(color), power, reach, night }; stage.lamps.push(l); return l; },
    shot(name, o) { stage.shots[name] = o; return o; },
    /* film([{ shot, seconds, move?, fade?, title?, say? }, ...]) */
    film(cuts) { let at = 0; stage.cuts = cuts.map((c) => { if (!stage.shots[c.shot]) throw new Error(`memory card: the film uses a shot called "${c.shot}" that does not exist. Shots: ${Object.keys(stage.shots).join(', ')}`); const k = { ...c, from: at }; at += c.seconds; return k; }); opt.seconds = Math.round(at * 1000) / 1000; U.uLen.value = opt.seconds; return stage.cuts; },
    cutAt(t) { const u = ((t % opt.seconds) + opt.seconds) % opt.seconds; return stage.cuts.find((c) => u >= c.from && u < c.from + c.seconds) ?? stage.cuts[stage.cuts.length - 1]; },
    use(name) { if (name === 'film') { stage.mode = 'film'; stage.view = null; } else if (stage.shots[name]) { stage.mode = 'shot'; stage.view = name; } else throw new Error(`memory card: no shot "${name}". Shots: ${Object.keys(stage.shots).join(', ')}`); stage.onCamera?.(name); },
    /* whole cycles per loop, so everything lines up at the seam */
    phase(every = 1, offset = 0) { return ((stage.t / opt.seconds) * Math.max(1, Math.round(opt.seconds / every)) + offset) * Math.PI * 2; },
    wave(every = 1, size = 1, offset = 0) { return Math.sin(stage.phase(every, offset)) * size; },
    setConsole(n) { n = consoleKey(n); opt.console = n; const p = CONSOLES[n], newer = NEWER_MAT.some((k) => stage.machine()[k]); if (CONTROL.newer !== newer) { CONTROL.newer = newer; for (const m of MATS) { if (newer) m.defines.NEWER = 1; else delete m.defines.NEWER; m.needsUpdate = true; } } if (CONTROL.nearest !== p.nearest) { CONTROL.nearest = p.nearest; for (const m of MATS) if (m.map) { m.map.magFilter = p.nearest ? THREE.NearestFilter : THREE.LinearFilter; m.map.minFilter = p.nearest ? THREE.NearestMipmapNearestFilter : THREE.LinearMipmapLinearFilter; m.map.needsUpdate = true; } } stage.resize(); stage.onLook?.(); },
    setTime(n, over = {}) { const base = TIMES[n]; if (!base) throw new Error('memory card: no time "' + n + '". Times: ' + Object.keys(TIMES).join(', ')); opt.time = n; const T = { ...base, ...(n === ownTime ? opt.sky ?? {} : {}), ...over }; stage.light = T; const col = (h) => new THREE.Color(h);
      U.uSkyTop.value.set(T.top); skyU.uSkyMid2.value.set(T.mid); U.uSkyLow.value.set(T.low); skyU.uCover.value = T.cloud; skyU.uBankK.value = T.bank ?? 1; skyU.uStars.value = T.stars ?? 0;
      const [az, el] = T.at.map((d) => d * Math.PI / 180); U.uSunDir.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); sun.color.set(T.sun); sun.intensity = T.power; skyU.uSunCol.value.set(T.sun).multiplyScalar(Math.min(1.3, T.power * 0.4)); U.uSunCol.value.set(T.sun).multiplyScalar(T.power * 0.42);
      { const c = col(T.mid).lerp(col(T.top), 0.25), g = c.r * 0.3 + c.g * 0.59 + c.b * 0.11; c.lerp(new THREE.Color(g * 1.08, g, g * 0.94), 0.45 * (1 - 0.6 * (T.night ?? 0))); U.uSkyUp.value.copy(c).multiplyScalar(T.amb * 0.92); }   // part grey: a pure sky fill turns every shadow bright blue. The light from the side and from the ground (uSkyMid, uGround) stays as it is all day on purpose: tied to the hour, shade goes black at dusk
      scene.fog.color.set(T.fog[0]); scene.fog.near = T.fog[1]; scene.fog.far = T.fog[2]; fog0 = null; fogFor(stage.machine());
      stage.night = T.night ?? 0; stage.glowOn();
      stage.lampsOn(); aimSun(); envMap(); stage.onLook?.(); if (stage.ready) { stage.bake(); stage.seek(stage.t); } },
    lampsOn() { const near = [...stage.lamps].map((l) => ({ l, d: l.at.distanceToSquared(stage.focus ?? camera.position) })).sort((a, b) => a.d - b.d).slice(0, 8); for (let i = 0; i < 8; i++) { const l = near[i]?.l, k = l ? (l.night ? stage.night ?? 0 : 1) * l.power : 0; if (l) U.uLampP.value[i].set(l.at.x, l.at.y, l.at.z, l.reach); U.uLampC.value[i].copy(l ? l.color : new THREE.Color(0, 0, 0)).multiplyScalar(k); } },
    resize(w = canvas.clientWidth || 1280, h = canvas.clientHeight || 720, exact = false) {
      if (stage.fixed && !exact) [w, h] = stage.fixed; const p = stage.machine(), dpr = exact || stage.fixed ? 1 : Math.min(2, window.devicePixelRatio || 1); W = Math.round(w * dpr); H = Math.round(h * dpr); renderer.setSize(W, H, false); stage.size = [W, H];
      const k = (p.native ? Math.min(2160, Math.max(360, Math.min(W, H))) : p.lines) / Math.min(W, H); lw = Math.round(W * k); lh = Math.round(H * k); const ss = Math.max(1, Math.min(p.ss, stage.quality ?? 9, p.native ? Math.sqrt(8.4e6 / (lw * lh)) : 9)), hw = Math.round(lw * ss), hh = Math.round(lh * ss);
      [rtA, rtB, low, ...blur.flat()].forEach((r) => r?.dispose()); rtA?.depthTexture?.dispose();
      const dt = new THREE.DepthTexture(hw, hh, THREE.UnsignedIntType); rtA = mk(hw, hh, { depthBuffer: true, depthTexture: dt }); rtB = mk(hw, hh, { depthBuffer: true }); low = mk(lw, lh, p.nearest ? { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter } : {});
      soft?.[0].dispose(); soft?.[1].dispose(); soft = [mk(lw / 3, lh / 3), mk(lw / 3, lh / 3)]; blur = [2, 5, 14].map((q) => [mk(lw / q, lh / q), mk(lw / q, lh / q)]);
      const hk = p.hud ?? (p.nearest ? 1 : 2); hud.width = Math.round(lw * hk); hud.height = Math.round(lh * hk); hudTex.dispose(); stage.hudScale = hud.height / ((p.hudLines ?? 480) * lh / Math.min(lw, lh)) ;
      U.uSnap.value.set(p.snap ? lw / 2 * p.snap : 0, p.snap ? lh / 2 * p.snap : 0); U.uAffine.value = p.affine * 0.8; camera.aspect = W / H; camera.updateProjectionMatrix();
      const f = final.uniforms; f.uRes.value.set(lw, lh); f.uOut.value.set(W, H); f.uSat.value = p.sat; f.uDither.value = p.dither; f.uBits.value = p.bits; f.uInter.value = p.interlace ?? 0; f.uNear.value = p.nearest ? 1 : 0; f.uExpo.value = p.expo ?? 1; f.uBlack.value = p.black ?? 0; f.uPunch.value = p.punch ?? 0.42; f.uVib.value = p.vib ?? 1; f.uVig.value = p.vig ?? 0; f.uShadow.value.set(...(p.shadow ?? [1, 1, 1])); U.uTexel.value = p.texel ?? 0; U.uGrime.value = p.grime ?? 1; U.uShade.value = p.shade ?? 1; f.uSoft.value = p.soft; skyU.uHaze.value = p.haze;
      { const P = paletteOf(p.palette, p.ramp); f.uPalN.value = P.length; P.forEach((c, i) => f.uPal.value[i].set(...c)); f.uRamp.value = p.ramp ? 1 : 0; f.uPalDither.value = p.paldither ?? 0; f.uLevel.value = p.level ?? 0; f.uLvK.value.set(...(p.levels ?? [1.7, 1.7])); f.uEdge.value = p.edge ?? 0; f.uChecker.value = p.checker ?? 0; f.uBlurX.value = p.blurx ?? 0; f.uLcd.value = p.lcd ?? 0; f.uGrainK.value = p.grain ?? 0; f.uGam.value = p.gamma ?? 1; f.uInk.value = p.ink ?? 0; f.uMono.value.set(...(p.mono ?? [0.3, 0.59, 0.11])); U.uFlat.value = p.flat ?? 0; U.uSmear.value = p.smear ?? 0; U.uBands.value = p.bands ?? 0; fogFor(p); }
      stage.onResize?.(W, H); if (stage.ready) stage.render(); },
    /* dim(0..1): the lights go down on the whole picture, for a closing time or a power cut. From a tick or a beat's function: s.dim(k) */
    dim(k = 0) { const e = clamp01(k), h = (v) => Math.round(255 * v).toString(16).padStart(2, '0'); stage.dimmed = e; opt.tint = e ? '#' + h(1 - 0.54 * e) + h(1 - 0.36 * e) + h(1 - 0.14 * e) : '#ffffff'; },
    // spray, mist and glass that stand over water are drawn after it, or it would paint them out
    sortOverlays() { if (!stage.waters.length) return; const y = Math.min(...stage.waters.map((w) => w.getWorldPosition(new THREE.Vector3()).y)), b = new THREE.Box3(); for (const o of scene.children) { if (o.isLight || o === sky || stage.waters.includes(o) || stage.overlays.includes(o) || o.userData.actor) continue; let n = 0, all = true; o.traverse((m) => { if (m.isMesh || m.isPoints || m.isSprite) { n++; if (!m.material.transparent || m.material.depthWrite) all = false; } }); if (n && all && b.setFromObject(o).max.y > y) stage.overlays.push(o); } },
    glowOn() { for (const m of MATS) if (m.userData.nightGlow != null) m.userData.own.uGlow.value = (m.userData.glow ?? 0) + m.userData.nightGlow * stage.night; },
    /* seek(t): put the whole world at second t and draw it */
    seek(t) { stage.t = t; U.uTime.value = t; U.uLoop.value = t / opt.seconds; stage.aim(t); for (const f of stage.ticks) f(t, stage); stage.aim(t); stage.render(); },   // aimed twice: things that face the camera need this frame's, and a camera that follows needs this frame's things
    aim(t) {
      if (stage.driver && stage.mode === 'play') { stage.driver(t); return; }
      let name = stage.view, k = 0.5, cut = null; if (stage.mode === 'film' && stage.cuts.length) { cut = stage.cutAt(t); name = cut.shot; k = ((t % opt.seconds) - cut.from) / cut.seconds; } else k = (t % opt.seconds) / opt.seconds;
      name = name ?? Object.keys(stage.shots)[0]; const s = stage.shots[name]; if (!s) { camera.position.set(8, 5, 10); camera.lookAt(0, 1, 0); return; }
      stage.current = name; stage.pose(s, k, t, cut); },
    pose(s, k, t, cut) {
      const tall = W < H, g = (v) => (typeof v === 'function' ? v(t, k) : v), P = V(g((tall && s.tallFrom) || s.from)), Q = V(g((tall && s.tallTo) || s.to)), lens = (tall && s.tallLens) || s.lens || opt.lens, r = { pos: P, tgt: Q, lens, roll: s.roll ?? 0 };
      for (const m of [s.move, cut?.move].flat().filter(Boolean)) m(k, t, r, stage);
      camera.position.copy(r.pos); camera.up.set(Math.sin(r.roll), Math.cos(r.roll), 0); camera.lookAt(r.tgt);
      // lens is the angle across the short side on a tall frame, and up-down on a wide one, so a scene keeps its size
      camera.fov = tall ? Math.min(100, 2 * Math.atan(Math.tan(r.lens * Math.PI / 360) * (s.tallKeep ?? 1.25)) * 180 / Math.PI) : r.lens; camera.aspect = W / H; camera.updateProjectionMatrix(); },
    render() {
      if (stage.building || !rtA) return; const p = stage.machine(); camera.updateMatrixWorld(); sky.position.copy(camera.position); stage.focus = camera.position; if (stage.lamps.length > 8) stage.lampsOn();
      renderer.shadowMap.needsUpdate = true;
      // water needs the picture mirrored first, then everything under it, then itself on top
      const wet = stage.waters.filter((w) => w.visible); for (const w of stage.waters) w.visible = false; const over = stage.overlays.filter((o) => o.visible); for (const o of over) o.visible = false;
      for (const w of wet.slice(0, 1)) w.userData.mirror?.(renderer, scene, camera, lw, lh);
      renderer.setRenderTarget(rtA); renderer.setClearColor(0, 1); renderer.clear(); renderer.render(scene, camera);
      copyD.uniforms.t.value = rtA.texture; copyD.uniforms.d.value = rtA.depthTexture; renderer.setRenderTarget(rtB); renderer.clear(); draw(copyD, rtB);
      if (wet.length || over.length) { const hid = []; scene.children.forEach((c) => { if (c.visible && !c.isLight && !wet.includes(c) && !over.includes(c)) { c.visible = false; hid.push(c); } }); renderer.shadowMap.needsUpdate = false; for (const w of wet) { w.visible = true; w.userData.feed?.(rtA, camera, hudTex); } for (const o of over) o.visible = true; renderer.setRenderTarget(rtB); renderer.render(scene, camera); hid.forEach((c) => { c.visible = true; }); }
      for (const w of stage.waters) if (!wet.includes(w)) w.visible = w.userData.shown ?? false;
      down.uniforms.t.value = rtB.texture; down.uniforms.px.value.set(1 / rtB.width, 1 / rtB.height); draw(down, low);
      const f = final.uniforms, bl = p.bloom * (stage.light?.bloom ?? 1) * (opt.bloom ?? 1); f.uBloom.value = bl;
      if (p.level > 0) { f.uTint.value.set(opt.tint); meter.uniforms.t.value = low.texture; draw(meter, meterA); meter2.uniforms.t.value = meterA.texture; draw(meter2, meterB); }   // measured from this frame alone, so a film comes out the same every time
      f.uFrame.value = Math.floor(stage.t * 15 + 1e-4); f.uNF.value.set(camera.near, camera.far);
      if (bl > 0) { bright.uniforms.t.value = low.texture; draw(bright, blur[0][0]); blur.forEach(([a, b], i) => { if (i) { down.uniforms.t.value = blur[i - 1][0].texture; down.uniforms.px.value.set(1 / blur[i - 1][0].width, 1 / blur[i - 1][0].height); draw(down, a); } for (let n = 0; n < 2; n++) { gauss.uniforms.t.value = a.texture; gauss.uniforms.d.value.set((1 + n) / a.width, 0); draw(gauss, b); gauss.uniforms.t.value = b.texture; gauss.uniforms.d.value.set(0, (1 + n) / a.height); draw(gauss, a); } }); }
      if (p.soft > 0) { down.uniforms.t.value = low.texture; down.uniforms.px.value.set(1 / lw * 1.5, 1 / lh * 1.5); draw(down, soft[0]); for (let n = 0; n < 2; n++) { gauss.uniforms.t.value = soft[0].texture; gauss.uniforms.d.value.set((1 + n) / soft[0].width, 0); draw(gauss, soft[1]); gauss.uniforms.t.value = soft[1].texture; gauss.uniforms.d.value.set(0, (1 + n) / soft[0].height); draw(gauss, soft[0]); } } f.tSoft.value = soft[0].texture;
      f.tLow.value = low.texture; f.tB1.value = blur[0][0].texture; f.tB2.value = blur[1][0].texture; f.tB3.value = blur[2][0].texture; f.tDepth.value = rtA.depthTexture;
      const sd = tmp.copy(U.uSunDir.value).multiplyScalar(500).add(camera.position).project(camera), facing = U.uSunDir.value.dot(camera.getWorldDirection(tmp2)) > 0; f.uSunUv.value.set(sd.x * 0.5 + 0.5, sd.y * 0.5 + 0.5); f.uFlare.value = facing && !p.nearest && opt.flare !== 0 ? (opt.flare ?? 1) * (p.flare ?? 1) * Math.min(1, (stage.light?.power ?? 1) / 2.4) : 0;
      const g = hud.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, hud.width, hud.height); stage.fade = 0; let used = false;
      const c = stage.mode === 'film' && stage.cuts.length ? stage.cutAt(stage.t) : null; if (c?.fade) { const u = (stage.t % opt.seconds) - c.from, d = c.fade === true ? 0.6 : c.fade; stage.fade = Math.max(1 - lin(0, d, u) * (c.fadeIn === false ? 0 : 1) - (c.fadeIn === false ? 0 : 0), c.fadeOut ? lin(c.seconds - d, c.seconds, u) : 0); if (c.fadeIn === false) stage.fade = c.fadeOut ? lin(c.seconds - d, c.seconds, u) : 0; }
      if (stage.drawHud) { g.save(); g.scale(stage.hudScale, stage.hudScale); used = stage.drawHud(g, hud.width / stage.hudScale, hud.height / stage.hudScale, stage.t, stage) !== false; g.restore(); }
      f.uHudOn.value = used ? 1 : 0; if (used) hudTex.needsUpdate = true; f.uFade.value = stage.fade; f.uCrt.value = opt.crt ? (opt.crt === true ? 1 : opt.crt) : 0; f.uTint.value.set(opt.tint);
      draw(NEWER.some((k) => p[k]) ? finalNew : final, null); stage.onFrame?.(); },
    /* numbers for the checks */
    measure() { const c = document.createElement('canvas'); c.width = 160; c.height = 90; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(renderer.domElement, 0, 0, 160, 90); const d = g.getImageData(0, 0, 160, 90).data; let L = 0, S = 0, blown = 0, dark = 0; const hues = new Array(12).fill(0); for (let i = 0; i < d.length; i += 4) { const r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), l = r * 0.299 + gg * 0.587 + b * 0.114; L += l; S += mx ? (mx - mn) / mx : 0; if (mn > 0.97) blown++; if (mx < 0.06) dark++; if (mx - mn > 0.12) { const h = mx === r ? ((gg - b) / (mx - mn) + 6) % 6 : mx === gg ? (b - r) / (mx - mn) + 2 : (r - gg) / (mx - mn) + 4; hues[Math.min(11, Math.floor(h * 2))]++; } } const n = d.length / 4; let tris = 0, pieces = 0; scene.traverse((o) => { if (o.isMesh && o.geometry && o !== sky) { pieces += o.isInstancedMesh ? o.count : 1; const q = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; tris += q * (o.isInstancedMesh ? o.count : 1); } }); return { brightness: +(L / n).toFixed(2), saturation: +(S / n).toFixed(2), blownPct: +(blown / n * 100).toFixed(1), blackPct: +(dark / n * 100).toFixed(1), hueFamilies: hues.filter((x) => x > n * 0.03).length, pieces, triangles: Math.round(tris), bakeMs: stage.bakeMs }; },
    playing: false, clock: 0,
    play() { if (stage.playing) return; stage.playing = true; let last = performance.now(), acc = 0; const go = (now) => { if (!stage.playing) return; requestAnimationFrame(go); const dt = Math.min(0.1, (now - last) / 1000); last = now; acc += dt; if (acc < 1 / 62) return; stage.clock += acc; stage.dt = acc; acc = 0; stage.before?.(stage.dt); stage.seek(stage.mode === 'play' ? stage.clock : stage.clock % opt.seconds); }; requestAnimationFrame(go); },
    pause() { stage.playing = false; },
    /* record(): the film as an MP4 (Uint8Array), drawn frame by frame, so it never drops one */
    async record({ width = 1920, height = 1080, fps = 30, from = 0, seconds = opt.seconds, sound = true, onProgress, quality = 0.14 } = {}) {
      if (!('VideoEncoder' in window)) throw new Error('This browser cannot save video. Use a recent Chrome or Edge.');
      const { Muxer, ArrayBufferTarget } = await import('mp4-muxer'), was = stage.playing, wasFixed = stage.fixed, t0 = stage.t; stage.pause(); stage.fixed = [width, height]; stage.resize();
      try { const buf = sound && stage.sound ? await stage.sound.buffer() : null, audio = buf && 'AudioEncoder' in window && (await AudioEncoder.isConfigSupported({ codec: 'mp4a.40.2', sampleRate: buf.sampleRate, numberOfChannels: 2, bitrate: 192000 })).supported ? buf : null; let bad = null;
        const mux = new Muxer({ target: new ArrayBufferTarget(), video: { codec: 'avc', width, height, frameRate: fps }, ...(audio && { audio: { codec: 'aac', sampleRate: audio.sampleRate, numberOfChannels: 2 } }), fastStart: 'in-memory' });
        const enc = new VideoEncoder({ output: (c, m) => mux.addVideoChunk(c, m), error: (e) => { bad = e; } }); const conf = { codec: width * height > 2.3e6 ? 'avc1.640034' : 'avc1.64002a', width, height, bitrate: Math.round(width * height * fps * quality), framerate: fps, latencyMode: 'quality' }; if (!(await VideoEncoder.isConfigSupported(conf)).supported) throw new Error(`This browser cannot encode ${width}x${height}.`); enc.configure(conf);
        const n = Math.round(seconds * fps); for (let i = 0; i < n; i++) { if (bad) throw bad; stage.seek(from + (i + 0.001) / fps); const fr = new VideoFrame(canvas, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) }); enc.encode(fr, { keyFrame: i % (fps * 2) === 0 }); fr.close(); while (enc.encodeQueueSize > 6) await new Promise((r) => setTimeout(r, 2)); if (i % 10 === 0) { onProgress?.(i / n); await new Promise((r) => setTimeout(r, 0)); } }
        await enc.flush(); enc.close();
        if (audio) { const ae = new AudioEncoder({ output: (c, m) => mux.addAudioChunk(c, m), error: (e) => { bad = e; } }); ae.configure({ codec: 'mp4a.40.2', sampleRate: audio.sampleRate, numberOfChannels: 2, bitrate: 192000 }); const L = audio.getChannelData(0), R = audio.getChannelData(audio.numberOfChannels > 1 ? 1 : 0), sr = audio.sampleRate, lead = 2112 /* the AAC encoder's own delay */, s0 = Math.round(from * sr) + lead, N = Math.round(seconds * sr) - lead; let top = 1e-4; for (let i = 0; i < L.length; i++) { const v = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (v > top) top = v; } const lufs = loudness([L, R]), lift = Math.max(1, Math.min(1.9, 0.8 / top, Number.isFinite(lufs) ? 10 ** ((-14.5 - lufs) / 20) : 1)); /* a quiet film is raised, as phones expect: never past the ceiling, never by more than 5.5 dB */ for (let i = 0; i < N; i += 1024) { const m = Math.min(1024, N - i), d = new Float32Array(m * 2); for (let j = 0; j < m; j++) { const q = (s0 + i + j) % L.length; d[j] = L[q] * lift; d[m + j] = R[q] * lift; } const ad = new AudioData({ format: 'f32-planar', sampleRate: sr, numberOfFrames: m, numberOfChannels: 2, timestamp: Math.round(i / sr * 1e6), data: d }); ae.encode(ad); ad.close(); } await ae.flush(); ae.close(); }
        if (bad) throw bad; mux.finalize(); onProgress?.(1); return new Uint8Array(mux.target.buffer);
      } finally { stage.fixed = wasFixed; stage.resize(); stage.seek(t0); if (was) stage.play(); } },
  };
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();

  // the middle of what gets sharp shadows: of the whole place, unless something big and far away has pulled that off what the cameras look at
  function seenMiddle(c, r, whole) { if (whole <= r) return c; const P = Object.values(stage.shots).filter((q) => Array.isArray(q.from) && Array.isArray(q.to)).map((q) => { const a = new THREE.Vector3(...q.from), d = new THREE.Vector3(...q.to).sub(a), l = d.length() || 1; return a.addScaledVector(d, Math.min(l, 12) / l); }); if (!P.length) return c; const m = P.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / P.length); return m.distanceTo(c) > r * 0.6 ? m : c; }
  function aimSun() { const b = stage.bounds ?? new THREE.Box3(new THREE.Vector3(-20, -2, -20), new THREE.Vector3(20, 12, 20)), s = b.getBoundingSphere(new THREE.Sphere()), r = Math.min(s.radius, opt.shadowReach ?? 60), c = opt.shadowAt ? new THREE.Vector3(...opt.shadowAt) : seenMiddle(s.center, r, s.radius); sun.shadow.normalBias = Math.max(0.006, Math.min(0.045, r * 0.003));   // a small place gets finer shadows, so a cat has one under its chin
    sun.target.position.copy(c); sun.position.copy(c).addScaledVector(U.uSunDir.value, r * 2 + 10); const q = sun.shadow.camera; q.left = q.bottom = -r; q.right = q.top = r; q.near = 1; q.far = r * 4 + 20; q.updateProjectionMatrix(); sun.target.updateMatrixWorld(); sun.updateMatrixWorld(); }
  // a small round picture of the sky for chrome and still water
  function envMap() { const w = 128, h = 64, d = new Float32Array(w * h * 4), T = stage.light, top = new THREE.Color(T.top), mid = new THREE.Color(T.mid), lo = new THREE.Color(T.low), gr = new THREE.Color(T.ground), c = new THREE.Color(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const e = (y + 0.5) / h * 2 - 1; if (e < 0) c.copy(lo).multiplyScalar(0.55).lerp(gr, Math.min(1, -e * 3)).multiplyScalar(e > -0.06 ? 0.4 : 1); else c.copy(lo).lerp(mid, Math.min(1, e * 4)).lerp(top, smooth(0.2, 0.8, e)); const i = (y * w + x) * 4; d[i] = c.r; d[i + 1] = c.g; d[i + 2] = c.b; d[i + 3] = 1; } U.uEnv.value?.dispose(); const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.FloatType); t.wrapS = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uEnv.value = t; }
  stage.aimSun = aimSun;

  /* ---------- baking: the light of a whole scene, worked out once and kept in the corners ---------- */
  stage.gather = () => { scene.updateMatrixWorld(true); const list = []; const walk = (o) => { if (o.userData.nobake || !o.visible) return; if (o.isMesh && o.material?.userData?.mc && !o.isSkinnedMesh) list.push(o); o.children.forEach(walk); }; scene.children.forEach(walk); return list; };
  stage.solidBVH = () => stage.bvh;
  // Light worked out earlier. bundle.mjs --light bakes the packed scene once and puts the result in the page (#mc-light); here it is found again by its sun, sky and lamps, and thing by thing by
  // where its corners stand. Whatever does not match (another look, something taken away or moved) is worked out on the spot, as always. stage.keepLight = [] collects it
  const standing = (o) => { const g = o.geometry.attributes, p = g.position, m = o.isInstancedMesh ? o.count : p.count, q = new THREE.Vector3(), w = new THREE.Matrix4(), r = [0, 0, 0]; for (let j = 0; j < 12; j++) { const i = Math.floor(j * (m - 1) / 11); if (o.isInstancedMesh) { o.getMatrixAt(i, w); q.setFromMatrixPosition(w); } else q.fromBufferAttribute(p, i); q.applyMatrix4(o.matrixWorld); r[0] += q.x * (1 + j * 0.1); r[1] += q.y * (1 + j * 0.1); r[2] += q.z * (1 + j * 0.1); } return r; };
  const near = (a, b, e) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < e);
  stage.bake = () => {
    const t0 = performance.now(), list = stage.gather(), geos = [], tint = []; let nTri = 0; const v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3(), im = new THREE.Matrix4(), mm = new THREE.Matrix4();
    for (const o of list) { const see = o.material.transparent || o.material.alphaTest > 0 && !o.userData.shade; if (see) continue; let c0 = null; const own = o.material, colour = () => (c0 ??= own.color.clone().multiply(meanOf(own.map))); const put = (M) => { const g = new THREE.BufferGeometry(), p = o.geometry.attributes.position.clone(); p.applyMatrix4(M); g.setAttribute('position', p); g.setIndex(o.geometry.index ? o.geometry.index.clone() : null); if (!g.index) g.setIndex([...Array(p.count).keys()]); geos.push(g); const k = g.index.count / 3; tint.push({ to: nTri + k, get col() { return colour(); }, glow: o.material.userData.glow * (o.material.userData.glowMap ? 0 : 1), solid: o.userData.solid !== false && !o.userData.ghost }); nTri += k; }; if (o.isInstancedMesh) { if (o.count * (o.geometry.index?.count ?? 0) < 90000) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, im); put(mm.multiplyMatrices(o.matrixWorld, im)); } } else put(o.matrixWorld); }
    if (!geos.length) return; const world = mergeGeometries(geos.map((g) => { g.deleteAttribute('normal'); return g; })); geos.forEach((g) => g.dispose()); world.computeBoundingBox(); if (!stage.bounds) stage.bounds = world.boundingBox.clone(); const ends = tint.map((q) => q.to), of = new Uint32Array(nTri); { let a = 0; tint.forEach((q, i) => { of.fill(i, a, q.to); a = q.to; }); }
    const bvh = new MeshBVH(world, { indirect: true, maxLeafTris: 6 }); stage.bvh = bvh; stage.bvhInfo = { of, tint };
    const N = opt.bake, dirs = []; for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, a = i * 2.39996323, r = Math.sqrt(u); dirs.push([r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - u)]); }
    const ray = new THREE.Ray(), S = U.uSunDir.value, sunC = sun.color.clone().multiplyScalar(sun.intensity / Math.PI), up = U.uSkyUp.value, mid = U.uSkyMid.value, gr = U.uGround.value, tx = new THREE.Vector3(), bx = new THREE.Vector3(), acc = new THREE.Color(), one = new THREE.Color(), cache = new Map(), on = stage.lamps.map((l) => ({ ...l, k: l.power * (l.night ? stage.night ?? 0 : 1) })).filter((l) => l.k > 0);
    const sign = [N, ...S.toArray(), sunC.r, sunC.g, sunC.b, up.r, up.g, up.b, mid.r, mid.g, mid.b, gr.r, gr.g, gr.b, ...on.flatMap((l) => [...l.at.toArray(), l.k, l.reach, l.color.r, l.color.g, l.color.b])], had = stage.litAhead?.find((q) => near(q.sign, sign, 2e-3)), left = had && new Map(); if (had) for (const q of had.things) { if (!left.has(q.n)) left.set(q.n, []); left.get(q.n).push(q); }
    const keep = stage.keepLight ? { sign, things: [] } : null; if (keep) stage.keepLight.push(keep);
    const known = (o, n3) => { if (!had) return null; const L = left.get(n3); if (!L) return null; const at = standing(o), i = L.findIndex((q) => near(q.at, at, 0.02)); return i < 0 ? null : L.splice(i, 1)[0].read(); };
    const noted = (o, a) => { if (keep) keep.things.push({ n: a.length, at: standing(o), light: a.slice() }); return a; };   // a copy: a scene may blend its light live
    const skyAt = (y, out) => { if (y < 0) out.copy(mid).lerp(gr, Math.min(1, -y * 2)); else out.copy(mid).lerp(up, y); return out; };
    const lit = (p, nn) => { acc.setRGB(0, 0, 0); if (Math.abs(nn.y) < 0.9) tx.set(0, 1, 0).cross(nn).normalize(); else tx.set(1, 0, 0).cross(nn).normalize(); bx.copy(nn).cross(tx); ray.origin.copy(p).addScaledVector(nn, 0.03);
      for (const d of dirs) { ray.direction.set(0, 0, 0).addScaledVector(tx, d[0]).addScaledVector(bx, d[1]).addScaledVector(nn, d[2]); const h = bvh.raycastFirst(ray, THREE.DoubleSide); if (!h || h.distance > 60) { acc.add(skyAt(ray.direction.y, one)); continue; }
        const q = tint[of[h.faceIndex]]; const fn = h.face.normal; if (fn.dot(ray.direction) > 0) fn.negate(); const hx = h.point; let sunK = Math.max(0, fn.dot(S)); if (sunK > 0.02) { const oo = ray.origin.clone(), od = ray.direction.clone(); ray.origin.copy(hx).addScaledVector(fn, 0.04); ray.direction.copy(S); if (bvh.raycastFirst(ray, THREE.DoubleSide)) sunK = 0; ray.origin.copy(oo); ray.direction.copy(od); } skyAt(fn.y, one).multiplyScalar(0.5); one.r += sunC.r * sunK * Math.PI * 0.32; one.g += sunC.g * sunK * Math.PI * 0.32; one.b += sunC.b * sunK * Math.PI * 0.32; one.multiply(q.col); if (q.glow) { one.r += q.col.r * q.glow; one.g += q.col.g * q.glow; one.b += q.col.b * q.glow; } const far = Math.min(1, h.distance / 1.2); acc.r += one.r * (0.55 + 0.45 * far); acc.g += one.g * (0.55 + 0.45 * far); acc.b += one.b * (0.55 + 0.45 * far); }
      acc.multiplyScalar(1 / N);
      for (const l of on) { const d = tmp.copy(l.at).sub(p), L = d.length(); if (L > l.reach * 9) continue; d.multiplyScalar(1 / Math.max(L, 1e-3)); const k = Math.max(0, d.dot(nn)); if (k <= 0) continue; ray.origin.copy(p).addScaledVector(nn, 0.04); ray.direction.copy(d); const h = bvh.raycastFirst(ray, THREE.DoubleSide); if (h && h.distance < L - 0.45) continue; const a = l.k * k / (1 + L * L / (l.reach * l.reach)); acc.r += l.color.r * a; acc.g += l.color.g * a; acc.b += l.color.b * a; }
      return acc; };
    let count = 0; const bakeInto = (o, M) => { const p = o.geometry.attributes.position, nr = o.geometry.attributes.normal, out = new Float32Array(p.count * 3); nm.getNormalMatrix(M); const isCard = !!o.material.defines.CARD; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); n.fromBufferAttribute(nr, i).applyMatrix3(nm).normalize(); if (isCard) n.lerp(tmp2.set(0, 1, 0), 0.7).normalize(); const key = `${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)},${n.x.toFixed(1)},${n.y.toFixed(1)},${n.z.toFixed(1)}`; let c = cache.get(key); if (!c) { const a = lit(v, n); c = [a.r, a.g, a.b]; cache.set(key, c); count++; } out[i * 3] = c[0]; out[i * 3 + 1] = c[1]; out[i * 3 + 2] = c[2]; } return out; };
    const swap = (o, itemsPer) => { if (!o.material.defines.BAKED) { const key = 'baked'; if (!o.material.userData[key]) { const m = o.material.clone(); m.userData = { ...o.material.userData, own: o.material.userData.own, baked: true }; m.defines = { ...o.material.defines, BAKED: 1 }; m.onBeforeCompile = o.material.onBeforeCompile; m.customProgramCacheKey = () => 'mc' + JSON.stringify(m.defines) + (m.alphaTest > 0); MATS.add(m); o.material.userData[key] = m; } o.material = o.material.userData[key]; } };
    for (const o of list) { if (o.isInstancedMesh) { const was = known(o, o.count * 3), cols = was ?? new Float32Array(o.count * 3); if (!was) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, im); mm.multiplyMatrices(o.matrixWorld, im); if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); v.copy(o.geometry.boundingSphere.center); v.y += o.geometry.boundingSphere.radius * 0.4; v.applyMatrix4(mm); const a = lit(v, tmp2.set(0, 1, 0)); count++; cols[i * 3] = a.r; cols[i * 3 + 1] = a.g; cols[i * 3 + 2] = a.b; } if (o.geometry.userData.owned !== o.uuid) { o.geometry = o.geometry.clone(); o.geometry.userData.owned = o.uuid; } o.geometry.setAttribute('bake', new THREE.InstancedBufferAttribute(noted(o, cols), 3)); swap(o); }
      else { if (o.geometry.userData.owned !== o.uuid) { o.geometry = o.geometry.clone(); o.geometry.userData.owned = o.uuid; } o.geometry.setAttribute('bake', new THREE.BufferAttribute(noted(o, known(o, o.geometry.attributes.position.count * 3) ?? bakeInto(o, o.matrixWorld)), 3)); swap(o); } }
    stage.bakeMs = Math.round(performance.now() - t0); stage.baked = count; };
  return stage;
}
import { fbm as fbm0 } from './mc-textures.js';
const stage0 = { fbm: fbm0 };
const V = (p) => (p?.isVector3 ? p.clone() : p?.isObject3D ? p.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(...p));

// moves: camera moves for a shot or a cut. k runs 0 to 1 over the cut.
const ease = (k) => k * k * (3 - 2 * k);
export const drift = (x = 0.6, y = 0, z = 0) => (k, t, r) => { const f = r.tgt.clone().sub(r.pos).normalize(), s = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), q = k - 0.5; r.pos.addScaledVector(s, x * q).addScaledVector(f, z * q); r.pos.y += y * q; r.tgt.addScaledVector(s, x * q * 0.6); r.tgt.y += y * q * 0.4; };
export const pushIn = (m = 1.5) => (k, t, r) => { r.pos.addScaledVector(r.tgt.clone().sub(r.pos).normalize(), m * ease(k)); };
export const pullBack = (m = 1.5) => (k, t, r) => { r.pos.addScaledVector(r.tgt.clone().sub(r.pos).normalize(), -m * ease(k)); };
export const orbit = (deg = 20) => (k, t, r) => { r.pos.sub(r.tgt).applyAxisAngle(new THREE.Vector3(0, 1, 0), (k - 0.5) * deg * Math.PI / 180).add(r.tgt); };
export const crane = (up = 2, look = 0) => (k, t, r) => { r.pos.y += up * ease(k); r.tgt.y += look * ease(k); };
export const pan = (deg = 15, tilt = 0) => (k, t, r) => { const d = r.tgt.clone().sub(r.pos); d.applyAxisAngle(new THREE.Vector3(0, 1, 0), -(ease(k) - 0.5) * deg * Math.PI / 180); d.y += Math.tan(tilt * Math.PI / 180) * d.length() * (ease(k) - 0.5); r.tgt.copy(r.pos).add(d); };
// turn the look direction: right and up are positive degrees
const turn = (r, deg, tilt) => { const d = r.tgt.clone().sub(r.pos), l = Math.hypot(d.x, d.z) || 1e-3, len = d.length(), a = Math.atan2(d.x, -d.z) + deg * Math.PI / 180, b = Math.max(-1.4, Math.min(1.4, Math.atan2(d.y, l) + tilt * Math.PI / 180)); r.tgt.set(r.pos.x + Math.sin(a) * Math.cos(b) * len, r.pos.y + Math.sin(b) * len, r.pos.z - Math.cos(a) * Math.cos(b) * len); };
const slide = (r, x, y, z) => { const f = r.tgt.clone().sub(r.pos).normalize(), s = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), q = s.multiplyScalar(x).addScaledVector(f, z); q.y += y; r.pos.add(q); r.tgt.add(q); };
// sway(degrees, metres): a small pan there and back that ends where it began, so one shot loops for ever. The camera slides a little too, or nothing near would part from the far
export const sway = (deg = 5, m = 0.5, tilt = 0) => (k, t, r) => { const a = Math.sin(k * Math.PI * 2) / 2; slide(r, m * a, 0, m * 0.35 * (1 - Math.cos(k * Math.PI * 2)) / 2); turn(r, deg * a, tilt * (1 - Math.cos(k * Math.PI * 2)) / 2); };
// asFilmed([[k, right, up, closer], ...]): the camera move scripts/from.mjs read out of a clip. right and up in degrees, closer: 1.2 is 20% larger. size: 0.5 halves the move. back: there and back again, so it loops. track: metres slid sideways per degree, for a camera that walked instead of turned
export const asFilmed = (keys, { size = 1, back = false, track = 0 } = {}) => (k, t, r) => { let u = back ? 1 - Math.abs(2 * k - 1) : k; if (back) u = ease(u); let i = 0; while (i < keys.length - 2 && keys[i + 1][0] < u) i++; const A = keys[i], B = keys[i + 1] ?? A, q = B === A ? 0 : Math.max(0, Math.min(1, (u - A[0]) / (B[0] - A[0] || 1))), O = keys[i - 1] ?? A, C = keys[i + 2] ?? B, v = (j, d) => { const a = A[j] ?? d, b = B[j] ?? d, h = B[0] - A[0], m = (b - (O[j] ?? d)) / (B[0] - O[0] || 1) * h, n = ((C[j] ?? d) - a) / (C[0] - A[0] || 1) * h; return a + (m + (3 * (b - a) - 2 * m - n + (m + n - 2 * (b - a)) * q) * q) * q; }, z = 1 + (v(3, 1) - 1) * size, dist = r.tgt.distanceTo(r.pos); slide(r, track * v(1, 0) * size, 0, dist * (1 - 1 / Math.max(0.2, z))); turn(r, v(1, 0) * size * (track ? 0.35 : 1), v(2, 0) * size); };
// level(height, horizon, lens): a camera at that height whose eye level sits `horizon` of the way down the picture (0.5 looks straight ahead, 0.3 looks down)
export const level = (height = 1.6, horizon = 0.5, lens = 45) => ({ from: [0, height, 0], to: [0, height + 10 * (horizon - 0.5) * 2 * Math.tan(lens * Math.PI / 360), -10], lens, tallKeep: 1 });   // tallKeep 1: a tall frame shows what a tall photo showed, not a quarter more
// matched({ eye, yaw, pitch, roll, lens, aspect }): the camera scripts/match.mjs worked out from a photo, as a shot. Degrees: yaw to the right of -z, pitch up, roll when the top leans right. The walls of the place then run along x and z
export function matched({ eye = [0, 1.6, 0], yaw = 0, pitch = 0, roll = 0, lens = 50, aspect = 16 / 9 } = {}) { const [a, b, c] = [yaw, pitch, roll].map((d) => d * Math.PI / 180), sx = Math.cos(a) * Math.cos(c) + Math.sin(a) * Math.sin(b) * Math.sin(c), sy = -Math.cos(b) * Math.sin(c); return { from: [...eye], to: [eye[0] + Math.sin(a) * Math.cos(b) * 10, eye[1] + Math.sin(b) * 10, eye[2] - Math.cos(a) * Math.cos(b) * 10], roll: Math.atan2(-sy, sx), lens, aspect, tallKeep: 1 }; }   // a shot's own roll turns about the world's z, so a turned camera needs a little more of it
// look out from a shot through a spot of its picture: where it stands (P) and which way that is (d, one metre deep)
const through = (shot, u, v, { aspect = shot.aspect ?? 16 / 9, turn: deg = 0, tilt = 0 } = {}) => { const rr = { pos: V(shot.from), tgt: V(shot.to) }; if (deg || tilt) turn(rr, deg, tilt); const P = rr.pos, f = rr.tgt.clone().sub(P).normalize(), s = new THREE.Vector3().crossVectors(f, new THREE.Vector3(Math.sin(shot.roll ?? 0), Math.cos(shot.roll ?? 0), 0)).normalize(), up = new THREE.Vector3().crossVectors(s, f), h = Math.tan((shot.lens ?? 50) * Math.PI / 360); return { P, d: f.addScaledVector(s, (u - 0.5) * 2 * h * aspect).addScaledVector(up, (0.5 - v) * 2 * h) }; };
// seen(shot, u, v, { y, far, wall, over, aspect, turn }): where in the world is that spot of the picture? u 0 left to 1 right, v 0 top to 1 bottom. This is how a photo is rebuilt: read a thing's foot off the grid, and stand it there
//   on the ground, or on anything level at height y     far: that many metres away     wall: { x: -2.1 } or { z: -4 }, or [[x, z], [x, z]] for one that stands askew     over: [x, y, z], straight above (or below) that point, which gives heights
export function seen(shot, u, v, { y = 0, far = null, wall = null, over = null, ...o } = {}) { const { P, d } = through(shot, u, v, o); let k, why = 'is above the horizon, so it never meets the ground. Give { far: metres }, or the { wall } it is on.';
  if (over) { const p = [over[0] - P.x, over[2] - P.z], q = (p[0] * d.x + p[1] * d.z) / (d.x * d.x + d.z * d.z); if (q > 0) return [over[0], P.y + d.y * q, over[2]].map((n) => Math.round(n * 1000) / 1000); why = 'does not look towards that point.'; }
  else if (wall) { const [a, b] = Array.isArray(wall) ? wall : wall.x != null ? [[wall.x, 0], [wall.x, 1]] : [[0, wall.z], [1, wall.z]], n = [a[1] - b[1], b[0] - a[0]]; k = (n[0] * (a[0] - P.x) + n[1] * (a[1] - P.z)) / (n[0] * d.x + n[1] * d.z); why = 'does not look at that wall.'; }
  else k = far != null ? far : (y - P.y) / d.y; if (!(k > 0 && k < 1e6)) throw new Error(`memory card: seen(${u}, ${v}) ${why}`); const p = P.addScaledVector(d, k); return [p.x, p.y, p.z].map((n) => Math.round(n * 1000) / 1000); }
// seenBox(shot, [[u, v], [u, v], [u, v]], { y, top }): three corners in order, on the ground or on a table top at height y, to { size: [w, h, d], at, rot } for box(). top: [u, v], the spot straight above (or below) the middle corner, gives the height
export function seenBox(shot, corners, { y = 0, top = null, ...o } = {}) { const [A, B, C] = corners.map(([u, v]) => seen(shot, u, v, { y, ...o })), a = [A[0] - B[0], A[2] - B[2]], c = [C[0] - B[0], C[2] - B[2]], la = Math.hypot(...a), lc = Math.hypot(...c), side = Math.sign(a[0] * c[1] - a[1] * c[0]) || 1; let t = Math.atan2(a[1], a[0]), t2 = Math.atan2(c[1], c[0]) - side * Math.PI / 2; t2 += Math.round((t - t2) / Math.PI / 2) * Math.PI * 2; t = (t * la + t2 * lc) / (la + lc);
  const i = [Math.cos(t), Math.sin(t)], j = [-side * i[1], side * i[0]]; let w = Math.abs(a[0] * i[0] + a[1] * i[1]), d = Math.abs(c[0] * j[0] + c[1] * j[1]), rot = -t; const at = [B[0] + (i[0] * w + j[0] * d) / 2, 0, B[2] + (i[1] * w + j[1] * d) / 2]; while (rot > Math.PI / 4) { rot -= Math.PI / 2; [w, d] = [d, w]; } while (rot <= -Math.PI / 4) { rot += Math.PI / 2; [w, d] = [d, w]; } if (Math.abs(rot) < 0.1) rot = 0;      // read by eye, nearly square is square
  const h = top ? seen(shot, top[0], top[1], { over: B, ...o })[1] : 0; at[1] = top ? Math.min(y, h) : 0; const r3 = (n) => Math.round(n * 1000) / 1000; return { size: [w, top ? Math.abs(h - y) : y || 0.5, d].map(r3), at: at.map(r3), rot: r3(rot) }; }
export const follow = (ob, amount = 1) => (k, t, r) => { const p = V(ob); r.pos.add(p.clone().multiplyScalar(amount)); r.tgt.add(p.multiplyScalar(amount)); };   // from and to become offsets from the thing followed
export const hand = (m = 1) => (k, t, r) => { const a = U.uLoop.value * Math.PI * 2; r.tgt.x += Math.sin(a * 3) * 0.012 * m; r.tgt.y += Math.sin(a * 4 + 1) * 0.012 * m; };
export const path = (points, looks) => { const a = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), b = looks && new THREE.CatmullRomCurve3(looks.map((p) => new THREE.Vector3(...p))); return (k, t, r) => { a.getPoint(ease(clamp01(k)), r.pos); if (b) b.getPoint(ease(clamp01(k)), r.tgt); }; };

/* Baked light as bytes, for a packed page. Per look: its sign, then per thing its count, where it stands, and its light in steps of 1/4095 of the brightest (by square root, so the dark keeps its steps) */
export function lightOut(bakes) { const head = [], body = []; let at = 0; for (const b of bakes) { const things = b.things.map((q) => { let top = 1e-4; for (const v of q.light) if (v > top) top = v; const u = new Uint8Array(q.n * 2); for (let i = 0; i < q.n; i++) { const v = Math.round(Math.sqrt(Math.max(0, q.light[i]) / top) * 4095); u[i] = v >> 4; u[q.n + i] = (v & 15) << 4; } body.push(u); const r = [q.n, at, +top.toPrecision(7), ...q.at.map((v) => Math.round(v * 1e4) / 1e4)]; at += u.length; return r; }); head.push({ sign: b.sign.map((v) => +v.toPrecision(7)), things }); }
  const h = new TextEncoder().encode(JSON.stringify(head)), out = new Uint8Array(4 + h.length + at); new DataView(out.buffer).setUint32(0, h.length); out.set(h, 4); let o = 4 + h.length; for (const u of body) { out.set(u, o); o += u.length; } return out; }
async function lightIn() { const el = document.getElementById('mc-light'); if (!el) return null; try { const z = Uint8Array.from(atob(el.textContent), (c) => c.charCodeAt(0)), all = new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); el.remove(); const n = new DataView(all.buffer).getUint32(0), head = JSON.parse(new TextDecoder().decode(all.subarray(4, 4 + n))), B = 4 + n;
    return head.map((b) => ({ sign: b.sign, things: b.things.map(([m, at, top, ...w]) => ({ n: m, at: w, read: () => { const f = new Float32Array(m), a = B + at; for (let i = 0; i < m; i++) { const v = ((all[a + i] << 4) | (all[a + m + i] >> 4)) / 4095; f[i] = v * v * top; } return f; } })) })); } catch (e) { console.warn('memory card: the light in this page could not be read, so it is worked out again', e); return null; } }
const breath = () => new Promise((r) => setTimeout(r));                                   // building is long work: a pause in it lets a page around this one answer a click

// Boot a page: build, bake, draw one frame, then play (unless ?hold, which capture.mjs uses).
export async function mount(canvas, scene, settings = {}) {
  let wrong = null; const key = (n) => { try { return n ? consoleKey(n) : undefined; } catch (e) { wrong ??= e; return undefined; } };
  const q = new URLSearchParams(location.search), made = key(settings.console), asked = key(q.get('console')), stage = createStage(canvas, { ...settings, ...(made && { console: made }), madeFor: made, ...(asked && { console: asked }), ...(q.get('time') && { time: q.get('time') }) }); window.__mc = stage;
  const size = /^(\d+)x(\d+)$/.exec(q.get('size') ?? ''); if (size) stage.fixed = [+size[1], +size[2]];
  if (window.innerWidth < 800) stage.quality = 1.25;
  try { if (wrong) throw wrong; const t0 = performance.now(); stage.building = true; if (globalThis.__mcKeepLight) { stage.keepLight = []; stage.lightOut = () => lightOut(stage.keepLight); } stage.litAhead = await lightIn(); stage.setTime(stage.options.time); await scene(stage); await breath(); stage.glowOn(); stage.ticks.forEach((f) => f(0, stage)); stage.gather(); stage.bake(); await breath(); stage.sortOverlays(); stage.aimSun(); stage.building = false; stage.resize(); stage.setConsole(stage.options.console); if (q.get('shot')) stage.use(q.get('shot')); stage.lampsOn(); stage.seek(0); stage.ready = true; stage.buildMs = Math.round(performance.now() - t0); addEventListener('resize', () => stage.resize()); if (!q.has('hold')) stage.play(); }
  catch (e) { stage.error = String(e.stack || e); console.error(e); }
  return stage;
}

// the big painted clouds along the horizon: puffs stacked on puffs, lit from above. r is the light on them, a the shape
function cloudBank(seed) {
  const W = 1024, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = rng('bank' + seed);
  const puff = (x, y, q, light, a) => { for (const o of [-W, 0, W]) { if (x + o + q < 0 || x + o - q > W) continue; const k = g.createRadialGradient(x + o - q * 0.2, y - q * 0.35, q * 0.05, x + o, y, q), L = Math.round(255 * light), D = Math.round(255 * light * 0.62); k.addColorStop(0, `rgba(${L},${L},${L},${a})`); k.addColorStop(0.62, `rgba(${Math.round((L + D) / 2)},0,0,${a * 0.9})`); k.addColorStop(1, `rgba(${D},0,0,0)`); g.fillStyle = k; g.beginPath(); g.arc(x + o, y, q, 0, 7); g.fill(); } };
  const cloud = (cx, base, w, h) => { const n = Math.round(w * 0.9); for (let pass = 0; pass < 3; pass++) for (let i = 0; i < n; i++) { const u = r() * 2 - 1, dome = Math.pow(1 - u * u, 0.6) * (0.65 + 0.35 * Math.sin(u * 7 + cx)), v = Math.pow(r(), 0.7) * dome, q = (6 + r() * 15) * (0.55 + 0.5 * (1 - Math.abs(u))) * (1 - pass * 0.22); puff(cx + u * w, base - v * h - q * 0.3, q, 0.36 + 0.6 * Math.min(1, v * 0.75 + pass * 0.2 + r() * 0.12), 0.5 + pass * 0.12); } };
  for (let i = 0; i < 9; i++) cloud(r() * W, H * (0.93 + r() * 0.05), 40 + r() * 80, 22 + r() * 60);                 // far, low
  for (let i = 0; i < 4; i++) cloud((i + 0.2 + r() * 0.6) * W / 4, H * (0.8 + r() * 0.1), 55 + r() * 55, 80 + r() * 80);   // the towers
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; return t;
}
/* glow(object, k): how strongly something shines, live. A sign that flickers, a window that goes dark: s.tick((t) => glow(sign, t % 4 < 0.1 ? 0 : 1)) */
export const glow = (o, k) => o.traverse((m) => { const u = m.material?.userData?.own?.uGlow; if (u) u.value = k; });

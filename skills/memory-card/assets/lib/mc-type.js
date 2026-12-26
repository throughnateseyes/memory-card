// mc-type.js: the typeface. Drawn here as pen strokes and turned into a real font file in memory when the page opens, so menus,
// dialogue and titles look the same on every machine and nothing is downloaded. Two widths: SLOT for reading, SLOT WIDE for titles.
// A glyph is [width between stem centres, strokes, side bearings]. In a stroke: M x y start, L x y line, Z close,
// h x y a rounded corner that sets off sideways and lands going up or down, v x y one that sets off up or down and lands sideways.
const G = {
  A: [540, 'M0 0L270 700L540 0M88 225L452 225', 'dd'], B: [470, 'M0 0L0 700L260 700h440 535v270 372L0 372M270 372h470 188v270 0L0 0', 'sr'],
  C: [510, 'M510 545v275 700h0 350v275 0h510 155', 'ro'], D: [530, 'M0 0L0 700L220 700h530 350v220 0L0 0', 'sr'], E: [410, 'M400 700L0 700L0 0L410 0M0 362L360 362', 'so'],
  F: [395, 'M395 700L0 700L0 0M0 345L345 345', 'so'], G: [540, 'M525 555v285 700h0 350v285 0h540 215L540 325L320 325', 'rs'], H: [510, 'M0 0L0 700M510 0L510 700M0 362L510 362', 'ss'],
  I: [0, 'M0 0L0 700', 'ss'], J: [345, 'M345 700L345 200v165 0h0 165', 'os'], K: [460, 'M0 0L0 700M445 700L0 270M170 434L460 0', 'sd'], L: [380, 'M0 700L0 0L380 0', 'so'],
  M: [620, 'M0 0L0 700L310 215L620 700L620 0', 'ss'], N: [520, 'M0 0L0 700L520 0L520 700', 'ss'], O: [580, 'M290 700h580 350v290 0h0 350v290 700Z', 'rr'], P: [460, 'M0 0L0 700L265 700h460 495v265 290L0 290', 'sr'],
  Q: [580, 'M290 700h580 350v290 0h0 350v290 700ZM385 165L585 -45', 'rr'], R: [470, 'M0 0L0 700L260 700h450 505v260 312L0 312M265 312L470 0', 'sd'], S: [455, 'M435 555v228 700h18 528v228 362h455 180v228 0h0 148', 'rr'],
  T: [480, 'M0 700L480 700M240 700L240 0', 'dd'], U: [510, 'M0 700L0 240v255 0h510 240L510 700', 'ss'], V: [530, 'M0 700L265 0L530 700', 'dd'], W: [780, 'M0 700L195 0L390 640L585 0L780 700', 'dd'],
  X: [490, 'M0 0L490 700M0 700L490 0', 'dd'], Y: [510, 'M0 700L255 325L510 700M255 325L255 0', 'dd'], Z: [460, 'M10 700L455 700L0 0L460 0', 'oo'],
  a: [385, 'M22 395v200 500h385 335L385 0M385 288L190 288h0 142v180 0h385 140', 'rs'], b: [415, 'M0 700L0 0M0 250v210 500h415 250v210 0h0 250', 'sr'], c: [370, 'M370 385v205 500h0 250v205 0h370 115', 'ro'],
  d: [415, 'M415 700L415 0M415 250v205 500h0 250v205 0h415 250', 'rs'], e: [415, 'M0 258L415 258L415 268v208 500h0 250v212 0h396 108', 'rr'], f: [250, 'M250 700h90 545L90 0M0 490L235 490', 'oo'],
  g: [415, 'M415 500L415 -30v205 -200h18 -92M415 250v205 500h0 250v205 0h415 250', 'rs'], h: [395, 'M0 0L0 700M0 290v200 500h395 290L395 0', 'ss'], i: [0, 'M0 0L0 500M0 690L0 698', 'ss'], j: [110, 'M110 500L110 -65v0 -200M110 690L110 698', 'os'],
  k: [370, 'M0 0L0 700M350 500L0 178M128 296L370 0', 'sd'], l: [95, 'M0 700L0 105v95 0', 'so'], m: [620, 'M0 0L0 500M0 315v162 500h310 315L310 0M310 315v472 500h620 315L620 0', 'ss'], n: [395, 'M0 0L0 500M0 290v200 500h395 290L395 0', 'ss'],
  o: [430, 'M215 500h430 250v215 0h0 250v215 500Z', 'rr'], p: [415, 'M0 500L0 -200M0 250v210 500h415 250v210 0h0 250', 'sr'], q: [415, 'M415 500L415 -200M415 250v205 500h0 250v205 0h415 250', 'rs'], r: [240, 'M0 0L0 500M0 285v185 500L240 497', 'so'],
  s: [355, 'M338 392v178 500h14 374v178 258h355 128v178 0h0 106', 'rr'], t: [245, 'M88 650L88 125v205 0L245 0M0 490L238 490', 'oo'], u: [395, 'M0 500L0 205v190 0h395 205M395 500L395 0', 'ss'], v: [400, 'M0 500L200 0L400 500', 'dd'],
  w: [610, 'M0 500L152 0L305 455L458 0L610 500', 'dd'], x: [375, 'M0 0L375 500M0 500L375 0', 'dd'], y: [400, 'M0 500L204 0M400 500L190 -30v20 -200', 'dd'], z: [355, 'M5 500L350 500L0 0L355 0', 'oo'],
  0: [450, 'M225 700h450 350v225 0h0 350v225 700Z', 'rr'], 1: [450, 'M95 560L265 700L265 0', 'rr'], 2: [450, 'M10 535v225 700h440 505C440 330 0 185 0 0L450 0', 'rr'], 3: [450, 'M15 570v220 700h428 530v210 372L165 372M215 372h450 186v215 0h0 145', 'rr'],
  4: [470, 'M345 0L345 700L0 190L470 190', 'rr'], 5: [450, 'M415 700L55 700L32 372C80 425 150 445 215 445h450 222v215 0h0 128', 'rr'], 6: [450, 'M412 590v235 700h0 330L0 222v225 0h450 222v225 440h0 222', 'rr'], 7: [450, 'M0 700L450 700L145 0', 'rr'],
  8: [450, 'M225 700h425 535v225 372h25 535v225 700ZM225 372h450 186v225 0h0 186v225 372Z', 'rr'], 9: [450, 'M38 110v215 0h450 370L450 478v225 700h0 478v225 260h450 478', 'rr'],
  ' ': [120, '', 'ss'], '.': [0, 'M0 0L0 10', 'rr'], ',': [30, 'M30 10L0 -105', 'rr'], ':': [0, 'M0 40L0 50M0 420L0 430', 'rr'], ';': [30, 'M30 40L0 -75M30 420L30 430', 'rr'], '!': [0, 'M0 700L0 215M0 0L0 10', 'ss'],
  '?': [390, 'M0 545v195 700h390 535v190 330L190 210M190 0L190 10', 'rr'], "'": [0, 'M0 700L0 555', 'rr'], '"': [150, 'M0 700L0 555M150 700L150 555', 'rr'], '-': [230, 'M0 270L230 270', 'rr'], '_': [460, 'M0 -90L460 -90', 'dd'],
  '+': [400, 'M0 300L400 300M200 100L200 500', 'rr'], '=': [400, 'M0 210L400 210M0 390L400 390', 'rr'], '/': [310, 'M0 -50L310 740', 'dd'], '\\': [310, 'M0 740L310 -50', 'dd'], '(': [130, 'M130 775C-43 560 -43 100 130 -115', 'ro'], ')': [130, 'M0 775C173 560 173 100 0 -115', 'or'],
  '[': [130, 'M130 750L0 750L0 -90L130 -90', 'so'], ']': [130, 'M0 750L130 750L130 -90L0 -90', 'os'], '&': [560, 'M545 0L105 520v235 700h370 565C370 420 0 380 0 175v205 0C390 0 520 130 545 330', 'rr'], '%': [600, 'M50 0L550 700M130 700h260 560v130 420h0 560v130 700ZM470 280h600 140v470 0h340 140v470 280Z', 'rr'],
  '#': [500, 'M170 0L230 700M330 0L390 700M20 470L500 470M0 230L480 230', 'rr'], '*': [260, 'M130 700L130 400M0 625L260 475M260 625L0 475', 'rr'], '@': [640, 'M450 230L450 480M450 350v320 480h190 350v320 220h450 350M450 290v540 205h640 370v320 700h0 330v320 0L470 0', 'rr'], '~': [420, 'M0 230C60 400 160 380 210 300C260 220 360 200 420 370', 'rr'],
  '<': [340, 'M340 560L0 300L340 40', 'rr'], '>': [340, 'M0 560L340 300L0 40', 'rr'], '|': [0, 'M0 780L0 -120', 'ss'], '$': [455, 'M435 555v228 650h18 510v228 352h455 190v228 50h0 160M228 760L228 -60', 'rr'],
  '\u2013': [380, 'M0 270L380 270', 'rr'], '\u2014': [620, 'M0 270L620 270', 'rr'], '\u2026': [500, 'M0 0L0 10M250 0L250 10M500 0L500 10', 'rr'], '\u00b7': [0, 'M0 285L0 295', 'rr'], '\u2022': [0, 'M-12 290L12 290M0 280L0 300', 'rr'], '\u00d7': [310, 'M0 145L310 455M0 455L310 145', 'rr'],
  '\u2018': [30, 'M0 700L30 575', 'rr'], '\u2019': [30, 'M30 700L0 575', 'rr'], '\u201c': [180, 'M0 700L30 575M150 700L180 575', 'rr'], '\u201d': [180, 'M30 700L0 575M180 700L150 575', 'rr'], '\u00b0': [170, 'M85 700h170 612v85 525h0 612v85 700Z', 'rr'], '\u2192': [500, 'M0 290L500 290M310 480L500 290L310 100', 'rr'], '\u2190': [500, 'M500 290L0 290M190 480L0 290L190 100', 'rr'],
  '\u00a9': [660, 'M330 700h660 350v330 0h0 350v330 700ZM440 435v335 520h215 350v335 180h440 265', 'rr'], '\u00df': [430, 'M0 0L0 520v205 700h400 545L240 385h430 185v250 0L175 0', 'sr'], '\u00f8': [430, 'M215 500h430 250v215 0h0 250v215 500ZM20 -30L410 530', 'rr'], '\u00d8': [580, 'M290 700h580 350v290 0h0 350v290 700ZM40 -40L540 740', 'rr'], '\u0131': [0, 'M0 0L0 500', 'ss'], '\u00bf': [390, 'M390 -45v195 -200h0 -35v200 170L200 290M200 490L200 500', 'rr'], '\u00a1': [0, 'M0 -200L0 285M0 490L0 500', 'ss'],
};
// accents sit over (or under) the letter: [half width, strokes around x = 0 above an x-height letter]
const MARKS = { '\u0300': 'M-80 720L50 610', '\u0301': 'M80 720L-50 610', '\u0302': 'M-110 610L0 720L110 610', '\u0303': 'M-120 640C-70 730 -30 710 0 670C30 630 70 610 120 700', '\u0308': 'M-95 665L-95 673M95 665L95 673', '\u030a': 'M0 750h75 675v0 600h-75 675v0 750Z', '\u030c': 'M-110 720L0 610L110 720', '\u0327': 'M10 0L-20 -90C40 -90 60 -200 -60 -200' };
const ACCENTED = 'àáâãäåçèéêëìíîïñòóôõöùúûüýÿčěšžřÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜÝČŠŽ';
const KERN = { AV: -70, AW: -50, AY: -70, AT: -70, Av: -40, Ay: -40, LT: -80, LV: -80, LY: -90, Ly: -50, PA: -70, 'P.': -110, 'P,': -110, 'F.': -100, 'F,': -100, FA: -55, 'T.': -90, 'T,': -90, Ta: -80, Te: -80, To: -80, Tr: -55, Tu: -55, Ty: -55, TA: -70, 'V.': -90, 'V,': -90, VA: -70, Va: -50, Ve: -50, Vo: -50, 'W.': -60, WA: -50, Wa: -35, We: -35, Wo: -35, 'Y.': -100, 'Y,': -100, YA: -70, Ya: -80, Ye: -80, Yo: -80, 'r.': -70, 'r,': -70, 'v.': -60, 'v,': -60, 'y.': -60, 'y,': -60, 'w.': -45, 'w,': -45, "L'": -80, 'L\u2019': -80, 'f.': -30, ro: -12, KO: -30, Ko: -25, ke: -14, RT: -20 };
const SIDE = { s: 62, r: 42, d: 16, o: 26 };

// strokes -> lists of points
function lines(d, sq) {
  const out = []; let P = null, x = 0, y = 0;
  for (const [, c, a] of d.matchAll(/([MLhvCZ])([^MLhvCZ]*)/g)) { const n = a.trim() ? a.trim().split(/\s+/).map(Number) : [];
    if (c === 'M') { P = { p: [[n[0], n[1]]], z: false }; out.push(P); [x, y] = n; } else if (c === 'L') { P.p.push([n[0], n[1]]); [x, y] = n; } else if (c === 'Z') P.z = true;
    else { const [X, Y] = n.slice(-2), q = c === 'C' ? n : c === 'h' ? [x + sq * (X - x), y, X, Y - sq * (Y - y)] : [x, y + sq * (Y - y), X - sq * (X - x), Y], N = 12; for (let i = 1; i <= N; i++) { const t = i / N, u = 1 - t, b = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; P.p.push([b[0] * x + b[1] * q[0] + b[2] * q[2] + b[3] * X, b[0] * y + b[1] * q[1] + b[2] * q[3] + b[3] * Y]); } x = X; y = Y; } }
  return out;
}
// a list of points -> the outline of a round pen drawn along it. Every outline turns the same way, so where two overlap they add up
function pen({ p, z }, r) {
  p = p.filter((a, i) => !i || Math.hypot(a[0] - p[i - 1][0], a[1] - p[i - 1][1]) > 0.5); if (z && Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) < 0.5) p = p.slice(0, -1);
  const arc = (o, c, a, b) => { let d = b - a; while (d > 1e-6) d -= Math.PI * 2; while (d < -Math.PI * 2) d += Math.PI * 2; const n = Math.max(1, Math.ceil(-d / 0.3)); for (let i = 0; i <= n; i++) o.push([c[0] + Math.cos(a + d * i / n) * r, c[1] + Math.sin(a + d * i / n) * r]); };
  if (p.length < 2) { const o = []; for (let i = 0; i < 20; i++) o.push([p[0][0] + Math.cos(-i * Math.PI / 10) * r, p[0][1] + Math.sin(-i * Math.PI / 10) * r]); return [o]; }
  const side = (q, loop) => { const o = [], n = q.length, seg = loop ? n : n - 1, A = []; for (let i = 0; i < seg; i++) { const a = q[i], b = q[(i + 1) % n]; A.push(Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2); }
    const at = (c, a) => o.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]);
    if (!loop) at(q[0], A[0]); for (let i = loop ? 0 : 1; i < (loop ? n : n - 1); i++) { const a = A[(i - 1 + seg) % seg], b = A[i % seg]; let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; if (Math.abs(d) < 0.45) at(q[i], a + d / 2); else if (d < 0) arc(o, q[i], a, a + d); else { at(q[i], a); o.push([...q[i]]); at(q[i], b); } } if (!loop) arc(o, q[n - 1], A[seg - 1], A[seg - 1] - Math.PI); return o; };
  const back = [...p].reverse(); return z ? [side(p, true), side(back, true)] : [side(p, false).concat(side(back, false))];
}

// the font file itself: only the tables a browser insists on
function build(name, { weight, wide, square, thin = 0.88, css }) {
  const W = weight, sy = (700 - W * thin) / 700, r = W / 2, defs = new Map(), put = (ch, w, d, s) => defs.set(ch.codePointAt(0), { w, d, s });
  for (const [ch, [w, d, s]] of Object.entries(G)) put(ch, w, lines(d, square), s);
  for (const ch of ACCENTED) { const n = ch.normalize('NFD'), b = n[0] === 'i' ? '\u0131' : n[0], [w, d, s] = G[b], up = b === b.toUpperCase() && b !== '\u0131' ? 195 : 0, low = n[1] === '\u0327'; put(ch, w, [...lines(d, square), ...lines(MARKS[n[1]], 0.55).map((q) => ({ z: q.z, mark: true, p: q.p.map(([x, y]) => [x / wide + w / 2, y + (low ? 0 : up)]) }))], s); }
  defs.set(0xa0, defs.get(32));
  const codes = [...defs.keys()].sort((a, b) => a - b), glyphs = [{ adv: 500, c: [] }, ...codes.map((k) => { const { w, d, s } = defs.get(k), l = SIDE[s[0]] * (0.7 + 0.3 * wide), e = SIDE[s[1]] * (0.7 + 0.3 * wide); return { adv: Math.round(l + e + W + w * wide), c: d.flatMap((q) => pen({ z: q.z, p: q.p.map(([x, y]) => [l + r + x * wide, (r * thin + y * sy) / thin]) }, q.mark ? r * 0.9 : r)).map((o) => o.map(([x, y]) => [Math.round(x), Math.round(y * thin)])) }; })];
  const B = () => { const a = []; return { a, u8: (v) => a.push(v & 255), u16(...v) { for (const q of v) a.push(q >> 8 & 255, q & 255); }, u32(...v) { for (const q of v) a.push(q >>> 24 & 255, q >>> 16 & 255, q >>> 8 & 255, q & 255); }, str: (s) => { for (const c of s) a.push(c.charCodeAt(0)); }, pad: (n) => { while (a.length % n) a.push(0); } }; };
  const T = {}, glyf = B(), loca = B(), hmtx = B(); let mp = 0, mc = 0, X0 = 0, Y0 = 0, X1 = 0, Y1 = 0, first = true, sumW = 0;
  for (const g of glyphs) { loca.u32(glyf.a.length); let x0 = 0, x1 = 0, y0 = 0, y1 = 0; const n = g.c.reduce((a, o) => a + o.length, 0); if (n) { const xs = g.c.flat().map((p) => p[0]), ys = g.c.flat().map((p) => p[1]); x0 = Math.min(...xs); x1 = Math.max(...xs); y0 = Math.min(...ys); y1 = Math.max(...ys); X0 = Math.min(X0, x0); X1 = Math.max(X1, x1); Y0 = Math.min(Y0, y0); Y1 = Math.max(Y1, y1);
      glyf.u16(g.c.length, x0, y0, x1, y1); let e = -1; for (const o of g.c) glyf.u16(e += o.length); glyf.u16(0); for (let i = 0; i < n; i++) glyf.u8(i ? 1 : 0x41); let a = 0; for (const x of xs) { glyf.u16(x - a); a = x; } a = 0; for (const y of ys) { glyf.u16(y - a); a = y; } glyf.pad(4); mp = Math.max(mp, n); mc = Math.max(mc, g.c.length); } hmtx.u16(g.adv, x0); sumW += g.adv; }
  loca.u32(glyf.a.length); T.glyf = glyf; T.loca = loca; T.hmtx = hmtx;
  const head = T.head = B(); head.u32(0x10000, 0x10000, 0, 0x5f0f3cf5); head.u16(0x000b, 1000); head.u32(0, 0xd0000000, 0, 0xd0000000); head.u16(X0, Y0, X1, Y1, W > 110 ? 1 : 0, 6, 2, 1, 0);
  const hhea = T.hhea = B(); hhea.u32(0x10000); hhea.u16(960, -260, 0, 1200, 0, 0, X1, 1, 0, 0, 0, 0, 0, 0, 0, glyphs.length);
  const maxp = T.maxp = B(); maxp.u32(0x10000); maxp.u16(glyphs.length, mp, mc, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0);
  const runs = []; codes.forEach((c, i) => { const l = runs.at(-1); if (l && c === l[1] + 1) l[1] = c; else runs.push([c, c, i + 1]); }); runs.push([0xffff, 0xffff, 0]);
  const cm = T.cmap = B(), n = runs.length, sr = 2 * 2 ** Math.floor(Math.log2(n)); cm.u16(0, 1, 3, 1); cm.u32(12); cm.u16(4, 16 + n * 8, 0, n * 2, sr, Math.log2(sr / 2), n * 2 - sr); cm.u16(...runs.map((q) => q[1])); cm.u16(0); cm.u16(...runs.map((q) => q[0])); cm.u16(...runs.map((q) => (q[0] === 0xffff ? 1 : q[2] - q[0]))); cm.u16(...runs.map(() => 0));
  const nm = T.name = B(), rec = [[1, name], [2, 'Regular'], [3, name + css], [4, name], [5, 'Version 1.0'], [6, name.replace(/ /g, '') + css]]; nm.u16(0, rec.length, 6 + rec.length * 12); let off = 0; for (const [i, s] of rec) { nm.u16(3, 1, 0x409, i, s.length * 2, off); off += s.length * 2; } for (const [, s] of rec) for (const c of s) nm.u16(c.charCodeAt(0));
  const os = T['OS/2'] = B(); os.u16(4, Math.round(sumW / glyphs.length), css, 5, 0, 650, 600, 0, 75, 650, 600, 0, 350, 50, 280, 0); for (let i = 0; i < 10; i++) os.u8(0); os.u32(3, 0, 0, 0); os.str('MCRD'); os.u16(0x40, 32, 0xfffd, 960, -260, 0, 960, 260); os.u32(1, 0); os.u16(Math.round(500 * sy + W * thin), 700, 0, 32, 1);
  const post = T.post = B(); post.u32(0x30000, 0); post.u16(-120, 60); post.u32(0, 0, 0, 0, 0);
  const id = (ch) => codes.indexOf(ch.codePointAt(0)) + 1, kp = Object.entries(KERN).map(([k, v]) => [id(k[0]), id(k.slice(1)), v]).filter((q) => q[0] && q[1]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), kr = 6 * 2 ** Math.floor(Math.log2(kp.length)), kn = T.kern = B(); kn.u16(0, 1, 0, 14 + kp.length * 6, 1, kp.length, kr, Math.log2(kr / 6), kp.length * 6 - kr); for (const q of kp) kn.u16(q[0], q[1], Math.round(q[2] * wide));
  const tags = Object.keys(T).sort((a, b) => (a < b ? -1 : 1)), F = B(), nt = tags.length, ss = 16 * 2 ** Math.floor(Math.log2(nt)); F.u32(0x10000); F.u16(nt, ss, Math.log2(ss / 16), nt * 16 - ss); let at = 12 + nt * 16; const sum = (a) => { let s = 0; for (let i = 0; i < a.length; i += 4) s = (s + ((a[i] << 24 | a[i + 1] << 16 | a[i + 2] << 8 | a[i + 3]) >>> 0)) >>> 0; return s; };
  for (const t of tags) { const a = T[t].a, len = a.length; T[t].pad(4); F.str(t); F.u32(sum(a), at, len); at += a.length; }
  const out = new Uint8Array(at); out.set(F.a, 0); let o = F.a.length; for (const t of tags) { out.set(T[t].a, o); o += T[t].a.length; } return out;
}

const CUTS = [['MC Slot', 400, 66, 0.84, 0.64], ['MC Slot', 600, 92, 0.86, 0.64], ['MC Slot', 800, 128, 0.9, 0.64], ['MC Slot Wide', 300, 40, 1.08, 0.7], ['MC Slot Wide', 600, 92, 1.1, 0.7], ['MC Slot Wide', 800, 142, 1.12, 0.7]];
let made = false;
// fonts(): put the typeface on the page. A font handed over as bytes is ready at once, so the first frame already has it.
export function fonts() { if (made || typeof FontFace === 'undefined') return; made = true; for (const [name, css, weight, wide, square] of CUTS) { try { const f = new FontFace(name, build(name, { weight, wide, square, css }).buffer, { weight: String(css) }); document.fonts.add(f); f.load().catch((e) => console.warn('memory card: the typeface did not load', e)); } catch (e) { console.warn('memory card: the typeface did not load', e); } } }
export const fontBytes = (i = 0) => { const [name, css, weight, wide, square] = CUTS[i]; return build(name, { weight, wide, square, css }); };
// what to ask for in canvas or CSS: SLOT for reading, WIDE for titles, BOOK for paper
export const SLOT = '"MC Slot", "Avenir Next", "Trebuchet MS", system-ui, sans-serif';
export const WIDE = '"MC Slot Wide", "MC Slot", "Avenir Next", "Trebuchet MS", sans-serif';
export const BOOK = 'Palatino, "Palatino Linotype", "Book Antiqua", "Iowan Old Style", Georgia, serif';
fonts();

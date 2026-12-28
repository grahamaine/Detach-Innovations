// Draws the dimensioned drawings for every product and measures the steel in them.
//
// Each product is modelled once, in metres, as steel members in 3D:
//   x = length along the front, y = depth from the front, z = height above floor level.
// The drawings and the metres of steel in the materials list both come from that model,
// so change a size here and both follow. Prices live in lib/rates.ts.
//
// Run after changing a size:  node scripts/draw_products.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'public/images/drawings');
const W = 1600, H = 1000;
const INK = '#1e293b', SOFT = '#64748b', GLASS = '#bfe3ea', WALL = '#e2e8f0', GROUND = '#94a3b8', GREEN = '#0f5a3d', TIMBER = '#e9d5ae';
const SECTIONS = {
  rhs100: { label: '100 × 50 × 3 mm', color: '#1e293b', w: 9 },
  shs50: { label: '50 × 50 × 3 mm', color: '#0f7a52', w: 6.5 },
  shs40: { label: '40 × 40 × 2 mm', color: '#c2570c', w: 5 },
  shs25: { label: '25 × 25 × 1.5 mm', color: '#2563eb', w: 3 },
};
const r = (n) => Math.round(n * 10) / 10;
const mm = (n) => Math.round(n * 1000).toLocaleString('en-US');
const range = (n) => Array.from({ length: n }, (_, i) => i);

// ---------- steel model ----------
function model() {
  const m = [];
  const add = (sec, a, b) => m.push({ sec, a, b });
  return {
    m, add,
    /** Closed rectangle in the x-y plane at height z. */
    ring(sec, x0, y0, x1, y1, z) {
      add(sec, [x0, y0, z], [x1, y0, z]); add(sec, [x1, y0, z], [x1, y1, z]);
      add(sec, [x1, y1, z], [x0, y1, z]); add(sec, [x0, y1, z], [x0, y0, z]);
    },
    metres() {
      const t = {};
      for (const { sec, a, b } of m) t[sec] = (t[sec] ?? 0) + Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      return Object.fromEntries(Object.entries(t).map(([k, v]) => [k, Math.round(v * 10) / 10]));
    },
  };
}

// ---------- drawing sheet ----------
function sheet(title, sub, box, pad = { l: 190, r: 90, t: 190, b: 150 }) {
  const [u0, v0, u1, v1] = box;
  const s = Math.min((W - pad.l - pad.r) / (u1 - u0), (H - pad.t - pad.b) / (v1 - v0));
  const ox = pad.l + (W - pad.l - pad.r - s * (u1 - u0)) / 2, oy = H - pad.b - (H - pad.t - pad.b - s * (v1 - v0)) / 2;
  const P = (u, v) => [ox + (u - u0) * s, oy - (v - v0) * s];
  const out = [], trace = [];
  const o = {
    P, s, trace,
    line(a, b, w = 2, c = INK, dash = '') { out.push(`<line x1="${r(a[0])}" y1="${r(a[1])}" x2="${r(b[0])}" y2="${r(b[1])}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`); },
    seg(u0, v0, u1, v1, w = 2, c = INK, dash = '') { o.line(P(u0, v0), P(u1, v1), w, c, dash); },
    poly(pts, fill, stroke = INK, w = 2, op = 1) { out.push(`<polygon points="${pts.map((p) => P(...p).map(r).join(',')).join(' ')}" fill="${fill}" fill-opacity="${op}" stroke="${stroke}" stroke-width="${w}"/>`); },
    rect(a, b, c, d, fill = 'none', stroke = INK, w = 2, op = 1) { o.poly([[a, b], [c, b], [c, d], [a, d]], fill, stroke, w, op); },
    circle(u, v, rad, fill = 'none', stroke = INK, w = 2) { const [x, y] = P(u, v); out.push(`<circle cx="${r(x)}" cy="${r(y)}" r="${r(rad * s)}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`); },
    raw(x, y, t, size = 28, anchor = 'middle', c = INK, wt = 500, rot = 0) {
      out.push(`<text x="${r(x)}" y="${r(y)}" font-size="${size}" text-anchor="${anchor}" fill="${c}" font-weight="${wt}" stroke="#fff" stroke-width="7" paint-order="stroke" stroke-linejoin="round"${rot ? ` transform="rotate(${rot} ${r(x)} ${r(y)})"` : ''}>${t}</text>`);
    },
    text(u, v, t, size = 26, c = INK) { const [x, y] = P(u, v); o.raw(x, y + size / 3, t, size, 'middle', c); },
    /** Dimension along u, drawn `off` px below v. */
    dimH(a, b, v, off = 46, t = mm(b - a)) {
      const [x0, y] = P(a, v), [x1] = P(b, v), yy = y + off, sg = Math.sign(off);
      o.line([x0, yy], [x1, yy], 2, SOFT);
      for (const x of [x0, x1]) { o.line([x, y + 8 * sg], [x, yy + 8 * sg], 1.5, SOFT); o.line([x - 7, yy + 7], [x + 7, yy - 7], 3, SOFT); }
      o.raw((x0 + x1) / 2, yy + (off > 0 ? 34 : -12), t, 28);
    },
    dimV(a, b, u, off = -46, t = mm(b - a)) {
      const [x, y0] = P(u, a), [, y1] = P(u, b), xx = x + off, sg = Math.sign(off);
      o.line([xx, y0], [xx, y1], 2, SOFT);
      for (const y of [y0, y1]) { o.line([x + 8 * sg, y], [xx + 8 * sg, y], 1.5, SOFT); o.line([xx - 7, y + 7], [xx + 7, y - 7], 3, SOFT); }
      o.raw(xx + (off < 0 ? -12 : 32), (y0 + y1) / 2, t, 28, 'middle', INK, 500, -90);
    },
    steel(members, view, only) {
      for (const { sec, a, b } of members) {
        if (only && !only(a, b)) continue;
        const p = P(...view(a)), q = P(...view(b)), S = SECTIONS[sec];
        if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.5) continue;
        o.line(p, q, S.w, S.color); trace.push([...p, ...q].map(Math.round));
      }
    },
    legend(secs) {
      let x = 80;
      for (const k of secs) { o.line([x, H - 48], [x + 60, H - 48], S(k).w + 2, S(k).color); o.raw(x + 74, H - 39, S(k).label, 28, 'start'); x += 360; }
    },
    save(name) {
      const grid = [...range(31).map((i) => `M${(i + 1) * 50} 0V${H}`), ...range(19).map((i) => `M0 ${(i + 1) * 50}H${W}`)].join('');
      writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="'Arial Narrow','Roboto Condensed',Arial,sans-serif">
<rect width="${W}" height="${H}" fill="#fff"/><path d="${grid}" stroke="#334155" stroke-opacity=".07" fill="none"/>
<text x="70" y="82" font-size="44" font-weight="700" fill="${INK}">${title}</text><text x="70" y="124" font-size="28" fill="${SOFT}">${sub}</text>
${out.join('\n')}
</svg>
`);
      trace.sort((a, b) => Math.max(b[1], b[3]) - Math.max(a[1], a[3]));
      return [`/images/drawings/${name}.svg`, { w: W, h: H, lines: trace }];
    },
  };
  const S = (k) => SECTIONS[k];
  return o;
}
const TOPDIM = { l: 190, r: 120, t: 260, b: 130 };
const DIM = 'All dimensions in millimetres';
const isoView = ([x, y, z]) => [x * 0.9 + y * 0.62, x * -0.2 + y * 0.36 + z];
function frame(slug, mod, extra = () => {}, around = []) {
  const pts = [...mod.m.flatMap(({ a, b }) => [isoView(a), isoView(b)]), ...around.map(isoView)];
  const us = pts.map((p) => p[0]), vs = pts.map((p) => p[1]);
  const o = sheet('Steel frame', 'Colours show the steel section used', [Math.min(...us), Math.min(...vs), Math.max(...us), Math.max(...vs)], { l: 100, r: 100, t: 160, b: 120 });
  extra(o);
  const depth = ({ a, b }) => (a[1] + b[1]) / 2;
  o.steel([...mod.m].sort((p, q) => depth(q) - depth(p)), isoView);
  o.legend(Object.keys(SECTIONS).filter((k) => mod.m.some((q) => q.sec === k)));
  return o.save(`${slug}-frame`);
}
const ground = (o, a, b, z) => { o.seg(a, z, b, z, 4, GROUND); const n = Math.round((b - a) / 0.25); for (let i = 0; i < n; i++) o.seg(a + (i + 1) * (b - a) / n, z, a + i * (b - a) / n, z - 0.12, 1.5, GROUND); };
const pier = (o, c, top, g, w = 0.4) => { o.rect(c - w / 2, g, c + w / 2, top, '#f1f5f9', SOFT); o.seg(c - w / 2, (g + top) / 2, c + w / 2, (g + top) / 2, 1.5, SOFT); };
const front = ([x, , z]) => [x, z], side = ([, y, z]) => [y, z];
const takeoff = {}, traces = [];
const done = (slug, mod, sheets, extra, around) => { takeoff[slug] = mod.metres(); traces.push(frame(slug, mod, extra, around)); sheets.forEach((s) => traces.push(s)); };
mkdirSync(OUT, { recursive: true });

/** Horizontal-bar railing between two points, on posts. */
function railing(mod, a, b, n, { bars = 8, h = 1.1 } = {}) {
  const at = (t, z) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z];
  for (let i = 0; i <= n; i++) mod.add('shs40', at(i / n, 0), at(i / n, h));
  mod.add('shs40', at(0, h), at(1, h));
  for (let i = 1; i <= bars; i++) mod.add('shs25', at(0, (h * i) / (bars + 1)), at(1, (h * i) / (bars + 1)));
}

// ===== 1. Studio cabin: 4.1 x 6.0 m room + 1.5 m deck (from the Detach space plan) =====
{
  const slug = 'studio-cabins', L = 4.1, D = 7.5, DK = 1.5, HF = 3.1, HB = 2.4, G = -0.6, B = -0.07, OV = 0.3;
  const zt = (y) => HF + ((HB - HF) * y) / D;
  const m = model();
  m.ring('rhs100', 0, 0, L, D, B); m.add('rhs100', [L / 2, 0, B], [L / 2, D, B]); m.add('rhs100', [0, DK, B], [L, DK, B]);
  for (let y = 0.6; y < D - 0.3; y += 0.6) if (Math.abs(y - DK) > 0.2) m.add('shs50', [0, y, B], [L, y, B]);
  const ys = [DK, 2.7, 3.9, 5.1, 6.3, D];
  for (const y of ys) for (const x of [0, L]) m.add('shs50', [x, y, 0], [x, y, zt(y)]);
  for (const x of [0.6, 3.0]) m.add('shs50', [x, DK, 0], [x, DK, zt(DK)]);
  for (const x of [1.37, 2.73]) m.add('shs50', [x, D, 0], [x, D, zt(D)]);
  for (const x of [0, L / 2, L]) m.add('shs50', [x, 0, 0], [x, 0, HF]);
  for (const y of [0, DK, D]) m.add('shs50', [0, y, zt(y)], [L, y, zt(y)]);
  for (const x of [0, L / 2, L]) m.add('rhs100', [x, -OV, zt(-OV)], [x, D + OV, zt(D + OV)]);
  for (let i = 0; i < 9; i++) { const y = -OV + (i * (D + 2 * OV)) / 8; m.add('shs40', [-OV, y, zt(y) + 0.07], [L + OV, y, zt(y) + 0.07]); }
  for (const z of [0.9, 2.1]) { for (const x of [0, L]) m.add('shs40', [x, DK, z], [x, D, z]); m.add('shs40', [0, D, z], [L, D, z]); }
  m.add('shs40', [0.6, DK, 2.2], [3.0, DK, 2.2]);
  railing(m, [0, 0.05], [0, DK], 1); railing(m, [L, 0.05], [L, DK], 1); railing(m, [1.0, 0], [L, 0], 2);
  // plan, turned so the length runs across the sheet: u = depth, v = width
  const p = sheet('Floor plan', `${DIM}. Room ${mm(L)} × ${mm(D - DK)}, deck ${mm(DK)}`, [0, 0, D, L], { l: 170, r: 80, t: 170, b: 210 });
  p.rect(0, 0, DK, L, '#eef2f5'); p.rect(DK, 0, D, L, WALL, INK, 3); p.rect(DK + 0.05, 0.05, D - 0.05, L - 0.05, '#fff');
  const b0 = D - 0.05;
  p.rect(b0 - 1.51, 1.55, b0, 3.15, '#e0f2fe', INK, 5); p.text(b0 - 0.75, 2.75, 'Shower'); p.text(b0 - 0.75, 2.4, 'room');
  p.circle(b0 - 0.35, 1.95, 0.17, '#fff'); p.rect(b0 - 1.42, 1.65, b0 - 1.0, 1.95, '#fff');
  p.rect(b0 - 1.7, 0.05, b0, 0.65, TIMBER); p.text(b0 - 0.85, 0.35, 'Kitchenette');
  p.rect(b0 - 0.55, 3.15, b0, 4.05, TIMBER); p.text(b0 - 0.27, 3.6, 'Store', 22);
  p.rect(b0 - 1.96, 1.55, b0 - 1.51, 3.15, TIMBER); p.raw(...p.P(b0 - 1.73, 2.35).map((n, i) => n + (i ? 0 : 8)), 'Table', 24, 'middle', INK, 500, -90);
  p.rect(2.35, 1.95, 4.35, 4.05, '#dcefe5'); p.rect(2.5, 3.55, 3.3, 3.98, '#fff'); p.rect(3.4, 3.55, 4.2, 3.98, '#fff'); p.text(3.35, 2.8, 'Bed 2,000 × 2,100');
  p.rect(2.48, 0.05, 4.28, 0.67, '#dcefe5'); p.text(3.38, 0.36, 'Sofa');
  p.seg(DK, 0.6, DK, 3.0, 9, '#fff'); p.seg(DK - 0.03, 0.6, DK - 0.03, 1.85, 4, '#0891b2'); p.seg(DK + 0.05, 1.75, DK + 0.05, 3.0, 4, '#0891b2');
  p.text(0.75, 2.05, 'Deck'); p.text(1.05, 3.4, 'Sliding', 22, SOFT); p.text(1.05, 3.18, 'doors', 22, SOFT);
  p.seg(0, 0.02, 0, 0.98, 8, '#fff'); p.text(0.42, 0.5, 'Steps', 22, SOFT);
  p.dimH(0, DK, 0); p.dimH(DK, D, 0); p.dimH(0, D, 0, 112); p.dimV(0, L, 0);
  const f = sheet('Front elevation', DIM, [-OV, G, L + OV, HF + 0.2]);
  for (const c of [0.2, L / 2, L - 0.2]) pier(f, c, -0.12, G);
  f.rect(0, 0, L, zt(DK), '#f2d3c9'); f.rect(0.6, 0, 3.0, 2.2, GLASS, INK, 4); f.seg(1.8, 0, 1.8, 2.2, 4); f.rect(0.6, 2.2, 3.0, zt(DK) - 0.1, '#475569');
  f.steel(m.m, front, (a, b) => a[1] <= 0.06 && b[1] <= 0.06 && a[2] > -1); f.rect(-OV, HF, L + OV, HF + 0.16, '#cbd5e1');
  for (const i of [0, 1]) f.rect(0, G, 1.0, G + 0.22 * (2 - i), '#e2e8f0', SOFT);
  ground(f, -OV, L + OV, G); f.dimH(0, L, G); f.dimV(0, HF, -OV); f.dimV(0, 2.2, L + OV, 46); f.dimV(G, 0, -OV);
  const c = sheet('Section', `${DIM}. Roof falls to the back`, [-OV, G, D + OV, HF + 0.2]);
  for (const y of [0.2, 1.62, 3.04, 4.46, 5.88, 7.3]) pier(c, y, -0.12, G);
  c.poly([[DK, 0], [D, 0], [D, HB], [DK, zt(DK)]], '#f8fafc'); c.steel(m.m, side, (a, b) => a[0] === 0 && b[0] === 0);
  c.poly([[-OV, zt(-OV) + 0.12], [D + OV, zt(D + OV) + 0.12], [D + OV, zt(D + OV) + 0.18], [-OV, zt(-OV) + 0.18]], GREEN, GREEN);
  c.rect(DK, 0, D, 0.03, TIMBER); c.text(4.6, 1.5, 'Room'); c.text(0.75, 2.2, 'Deck'); c.text(4.6, -0.36, 'Concrete blocks', 24, SOFT);
  ground(c, -OV, D + OV, G); c.dimH(0, DK, G); c.dimH(DK, D, G); c.dimV(0, HF, -OV); c.dimV(0, HB, D + OV, 46);
  done(slug, m, [p.save(`${slug}-plan`), f.save(`${slug}-elevation`), c.save(`${slug}-section`)]);
}

// ===== 2. Glass-panel cabin / site office: 6.0 x 3.0 m =====
{
  const slug = 'glass-panel-cabins', L = 6, D = 3, HF = 2.9, HB = 2.4, G = -0.5, B = -0.07, OF = 0.6, OB = 0.3, OS = 0.3;
  const zt = (y) => HF + ((HB - HF) * y) / D, m = model();
  m.ring('rhs100', 0, 0, L, D, B); m.add('rhs100', [3, 0, B], [3, D, B]);
  for (let i = 1; i < 10; i++) if (i !== 5) m.add('shs50', [i * 0.6, 0, B], [i * 0.6, D, B]);
  const xs = [0, 1.2, 2.4, 3.6, 4.8, L];
  for (const x of xs) for (const y of [0, D]) m.add('shs50', [x, y, 0], [x, y, zt(y)]);
  for (const x of [0, L]) m.add('shs50', [x, D / 2, 0], [x, D / 2, zt(D / 2)]);
  for (const y of [0, D]) m.add('shs50', [0, y, zt(y)], [L, y, zt(y)]);
  for (let i = 0; i <= 4; i++) m.add('shs50', [i * 1.5, -OF, zt(-OF)], [i * 1.5, D + OB, zt(D + OB)]);
  for (let i = 0; i < 5; i++) { const y = -OF + (i * (D + OF + OB)) / 4; m.add('shs40', [-OS, y, zt(y) + 0.05], [L + OS, y, zt(y) + 0.05]); }
  m.add('shs40', [0, D, 1.2], [L, D, 1.2]); for (const x of [0, L]) m.add('shs40', [x, 0, 1.2], [x, D, 1.2]);
  m.add('shs40', [0, 0, 2.3], [L, 0, 2.3]); m.add('shs40', [0, 0, 0.2], [4.8, 0, 0.2]);
  const p = sheet('Floor plan', `${DIM}. Example site-office layout`, [0, -1.2, L, D], TOPDIM);
  p.rect(0, 0, L, D, WALL, INK, 3); p.rect(0.05, 0.05, L - 0.05, D - 0.05, '#fff'); p.seg(0.1, 0.02, 4.7, 0.02, 9, '#0891b2');
  p.rect(4.2, -1.2, L, 0, '#eef2f5'); p.text(5.1, -0.6, 'Raised deck'); p.seg(4.88, 0.02, 5.78, 0.02, 10, '#fff'); p.seg(4.88, 0, 4.88, 0.9, 3); p.text(5.35, 0.35, 'Door', 24, SOFT);
  p.rect(0.3, 0.45, 1.9, 1.15, TIMBER); p.text(1.1, 0.8, 'Desk'); p.rect(2.5, 0.45, 4.1, 1.15, TIMBER); p.text(3.3, 0.8, 'Desk'); p.rect(0.05, 2.45, 2.4, 2.95, TIMBER); p.text(1.22, 2.7, 'Shelving');
  p.rect(3.4, 1.75, 5, 2.6, TIMBER); p.text(4.2, 2.18, 'Meeting table'); p.text(2.2, 0.22, 'Glazing', 22, '#0e7490');
  p.dimH(0, L, D, -46); p.dimV(0, D, 0); p.dimH(4.2, L, -1.2); p.dimV(-1.2, 0, L, 46);
  const f = sheet('Front elevation', DIM, [-OS, G, L + OS, HF + 0.25]);
  for (const x of [0.2, 1.6, 3, 4.4, 5.8]) pier(f, x, -0.12, G);
  f.rect(0, 0, L, HF, '#cfe5d8');
  for (const i of range(4)) { f.rect(i * 1.2 + 0.04, 0.22, i * 1.2 + 1.16, 1.5, GLASS); f.rect(i * 1.2 + 0.04, 1.5, i * 1.2 + 1.16, 2.28, '#a5d8e2'); f.seg(i * 1.2 + 0.04, 1.5, i * 1.2 + 0.6, 2.28, 1.5, SOFT, '8 6'); f.seg(i * 1.2 + 1.16, 1.5, i * 1.2 + 0.6, 2.28, 1.5, SOFT, '8 6'); }
  f.rect(4.9, 0, 5.8, 2.1, '#f8fafc', INK, 3); f.circle(5.68, 1.0, 0.04, INK); f.rect(4.2, G, L, 0, '#e2e8f0'); f.rect(-OS, HF, L + OS, HF + 0.18, '#cbd5e1');
  f.text(1.8, 2.58, 'Top-hung windows open for air', 26); ground(f, -OS, L + OS, G); f.dimH(0, L, G); f.dimV(0, HF, -OS); f.dimV(0, 2.1, L + OS, 46);
  const c = sheet('Section', `${DIM}. Roof falls to the back`, [-OF - 0.1, G, D + OB + 0.1, HF + 0.3]);
  for (const y of [0.2, D - 0.2]) pier(c, y, -0.12, G);
  c.poly([[0, 0], [D, 0], [D, HB], [0, HF]], '#f8fafc'); c.steel(m.m, side, (a, b) => a[0] === 0 && b[0] === 0);
  c.poly([[-OF, zt(-OF) + 0.08], [D + OB, zt(D + OB) + 0.08], [D + OB, zt(D + OB) + 0.13], [-OF, zt(-OF) + 0.13]], GREEN, GREEN);
  c.rect(0, 0, D, 0.03, TIMBER); c.text(1.5, 1.65, 'Insulated wall'); c.text(1.5, 1.42, 'panels, 50 mm'); c.text(1.5, 0.2, '18 mm floor board', 24, SOFT);
  ground(c, -OF - 0.1, D + OB + 0.1, G); c.dimH(0, D, G); c.dimV(0, HF, -OF - 0.1); c.dimV(0, HB, D + OB + 0.1, 46);
  done(slug, m, [p.save(`${slug}-plan`), f.save(`${slug}-elevation`), c.save(`${slug}-section`)]);
}

// ===== 3. 20 ft container shop: 6.06 x 2.44 x 2.59 m =====
{
  const slug = 'container-conversions', L = 6.06, D = 2.44, Z = 2.59, G = -0.4, m = model();
  const hole = (x0, x1, z0, z1, y) => { m.add('shs50', [x0, y, z0], [x0, y, z1]); m.add('shs50', [x1, y, z0], [x1, y, z1]); m.add('shs50', [x0, y, z1], [x1, y, z1]); m.add('shs50', [x0, y, z0], [x1, y, z0]); };
  hole(0.6, 3.0, 1.0, 2.2, 0); hole(3.9, 4.8, 0, 2.1, 0); hole(2.4, 3.6, 1.1, 2.1, D);
  // awning hatch, propped open
  const ey = -1.05, ez = 2.62; m.add('shs40', [0.6, 0, 2.2], [3, 0, 2.2]); m.add('shs40', [0.6, ey, ez], [3, ey, ez]); for (const x of [0.6, 1.8, 3]) m.add('shs40', [x, 0, 2.2], [x, ey, ez]);
  for (const x of [0.7, 2.9]) m.add('shs25', [x, 0, 1.5], [x, ey + 0.05, ez - 0.03]);
  for (const x of [0.6, 1.8, 3]) { m.add('shs40', [x, 0, 0.98], [x, -0.4, 0.98]); m.add('shs25', [x, 0, 0.65], [x, -0.38, 0.96]); } m.add('shs40', [0.6, -0.4, 0.98], [3, -0.4, 0.98]);
  for (const x of [1.0, 1.7, 2.4]) m.add('shs25', [x, 0, 1.02], [x, 0, 2.18]);
  for (const x of [1.1, 5.3]) { m.add('shs25', [x, 0, 2.45], [x, -0.7, 2.95]); }
  const box = (o) => { const e = (a, b) => { const p = o.P(...isoView(a)), q = o.P(...isoView(b)); o.line(p, q, 2.5, '#94a3b8'); };
    for (const z of [0, Z]) { e([0, 0, z], [L, 0, z]); e([L, 0, z], [L, D, z]); e([L, D, z], [0, D, z]); e([0, D, z], [0, 0, z]); } for (const x of [0, L]) for (const y of [0, D]) e([x, y, 0], [x, y, Z]); };
  const p = sheet('Floor plan', `${DIM}. Example shop layout in a 20 ft container`, [0, -0.7, L, D], TOPDIM);
  p.rect(0, 0, L, D, WALL, INK, 3); p.rect(0.08, 0.08, L - 0.08, D - 0.08, '#fff'); p.seg(0.6, 0.04, 3.0, 0.04, 12, '#fff'); p.rect(0.6, -0.4, 3.0, 0.35, TIMBER); p.text(1.8, 0, 'Serving counter');
  p.seg(3.9, 0.04, 4.8, 0.04, 12, '#fff'); p.seg(3.9, 0, 3.9, 0.9, 3); p.text(4.42, 0.3, 'Door', 24, SOFT); p.seg(2.4, D - 0.04, 3.6, D - 0.04, 9, '#0891b2'); p.text(3, D - 0.25, 'Window', 24, '#0e7490');
  p.rect(0.08, 1.86, 2.1, D - 0.08, TIMBER); p.text(1.1, 2.1, 'Shelving'); p.rect(5.3, 0.4, L - 0.08, D - 0.3, TIMBER); p.raw(...p.P(5.66, 1.3), 'Shelving', 26, 'middle', INK, 500, -90);
  p.dimH(0, L, D, -46); p.dimV(0, D, 0); p.dimH(0.6, 3.0, -0.4); p.dimH(3.9, 4.8, -0.4);
  const f = sheet('Front elevation', DIM, [0, G, L, 3.0]);
  for (const x of [0.2, 3.03, 5.86]) pier(f, x, 0, G); f.rect(0, 0, L, Z, '#dbeafe', INK, 3); for (let x = 0.15; x < L; x += 0.15) f.seg(x, 0.08, x, Z - 0.08, 1, '#94a3b8');
  f.rect(0.6, 1.0, 3.0, 2.2, '#f8fafc'); f.rect(3.9, 0, 4.8, 2.1, GLASS, INK, 4); f.circle(4.68, 1.0, 0.04, INK); f.poly([[0.6, 2.2], [3, 2.2], [3, 2.62], [0.6, 2.62]], '#cbd5e1'); f.steel(m.m, front, (a, b) => a[1] <= 0 && b[1] <= 0);
  f.text(1.8, 2.4, 'Hatch lifts to make an awning', 24); ground(f, -0.1, L + 0.1, G); f.dimH(0, 0.6, G); f.dimH(0.6, 3.0, G); f.dimH(3.0, 3.9, G); f.dimH(3.9, 4.8, G); f.dimH(4.8, L, G); f.dimV(0, Z, 0); f.dimV(0, 2.1, L, 46);
  const c = sheet('Section', DIM, [-1.2, G, D + 0.1, 3.0]);
  for (const y of [0.2, D - 0.2]) pier(c, y, 0, G); c.rect(0, 0, D, Z, WALL, INK, 3); c.rect(0.08, 0.1, D - 0.08, Z - 0.1, '#fff'); c.seg(0.04, 1.02, 0.04, 2.18, 14, '#fff');
  c.steel(m.m, side, (a, b) => Math.abs(a[0] - 0.6) < 0.12 && Math.abs(b[0] - 0.6) < 0.12); c.text(1.25, 1.55, 'Lined and'); c.text(1.25, 1.35, 'insulated'); c.text(-0.75, 2.05, 'Awning', 26); c.text(-0.95, 1.0, 'Counter', 26);
  ground(c, -1.2, D + 0.1, G); c.dimH(0, D, G); c.dimV(0, Z, D + 0.1, 46); c.dimV(0, 0.98, -0.42, -40);
  done(slug, m, [p.save(`${slug}-plan`), f.save(`${slug}-elevation`), c.save(`${slug}-section`)], box, [0, L].flatMap((x) => [0, D].flatMap((y) => [[x, y, 0], [x, y, Z]])));
}

// ===== 4. Modular furniture: two 2.0 x 1.0 m frames + cube table =====
{
  const slug = 'modular-steel-furniture', L = 2, D = 1, S = 0.4, BK = 0.85, m = model();
  const unit = (x0, y0) => {
    m.ring('shs40', x0, y0, x0 + L, y0 + D, S); m.ring('shs40', x0, y0, x0 + L, y0 + D, 0.12);
    for (const x of [x0, x0 + L]) { m.add('shs40', [x, y0, 0], [x, y0, 0.6]); m.add('shs40', [x, y0 + D, 0], [x, y0 + D, BK]); m.add('shs40', [x, y0, 0.6], [x, y0 + D, 0.6]); }
    m.add('shs40', [x0, y0 + D, BK], [x0 + L, y0 + D, BK]);
    for (let i = 1; i <= 11; i++) m.add('shs25', [x0 + (i * L) / 12, y0, S], [x0 + (i * L) / 12, y0 + D, S]);
    for (let i = 1; i <= 7; i++) m.add('shs25', [x0 + (i * L) / 8, y0 + D, S], [x0 + (i * L) / 8, y0 + D, BK]);
  };
  unit(0, 0); unit(2.35, 0);
  const T = 0.6, tx = 1.875, ty = -1.0; m.ring('shs25', tx, ty, tx + T, ty + T, 0.45); m.ring('shs25', tx, ty, tx + T, ty + T, 0.05); for (const x of [tx, tx + T]) for (const y of [ty, ty + T]) m.add('shs25', [x, y, 0], [x, y, 0.45]);
  const p = sheet('Ways to arrange the set', `${DIM}. Seen from above`, [0, 0, 6.3, 2.5]);
  const u = (x, y, w, d, back) => { p.rect(x, y, x + w, y + d, '#dcefe5', INK, 3); if (back) p.rect(...back, '#475569'); };
  u(0, 0.5, 2, 1, [0, 0.42, 2, 0.5]); u(0, 1.5, 2, 1, [0, 2.5, 2, 2.58]); p.text(1, 2.0, 'Two frames'); p.text(1, 1.0, 'make one bed');
  u(2.6, 1.5, 2, 1, [2.6, 2.5, 4.6, 2.58]); p.rect(3.3, 0.55, 3.9, 1.15, '#fbd5c5'); p.text(3.6, 2.0, 'Sofa'); p.text(3.6, 0.85, 'Table', 22);
  u(4.95, 1.5, 1.35, 1, [4.95, 2.5, 6.3, 2.58]); p.text(5.62, 2.0, 'Second sofa'); p.text(5.62, 1.76, '(cropped)', 22, SOFT);
  p.dimH(0, 2, 0.42); p.dimV(0.5, 2.5, 0); p.dimH(2.6, 4.6, 0.42); 
  const f = sheet('Front view, one frame', DIM, [0, 0, 2, BK + 0.1]); f.steel(m.m, front, (a, b) => a[0] <= 2 && b[0] <= 2 && a[1] >= 0 && b[1] >= 0); f.dimH(0, 2, 0); f.dimV(0, BK, 0); f.dimV(0, S, 2, 46);
  const c = sheet('Side view', `${DIM}. With 100 mm cushion`, [0, 0, 2.2, BK + 0.1]); c.steel(m.m, side, (a, b) => a[0] === 0 && b[0] === 0); c.rect(0.03, S + 0.02, 0.97, S + 0.12, '#dcefe5'); c.dimH(0, 1, 0); c.dimV(0, BK, 0); c.dimV(0, 0.6, 1, 46);
  c.rect(1.55, 0.45, 2.15, 0.47, TIMBER); for (const x of [1.55, 2.15]) c.seg(x, 0, x, 0.45, 4, SECTIONS.shs25.color); c.seg(1.55, 0.05, 2.15, 0.05, 4, SECTIONS.shs25.color); c.dimH(1.55, 2.15, 0); c.text(1.85, 0.25, 'Cube table');
  done(slug, m, [p.save(`${slug}-plan`), f.save(`${slug}-elevation`), c.save(`${slug}-section`)]);
}

// ===== 5. Shade lounge: 6.0 x 4.0 m =====
{
  const slug = 'shade-lounges', L = 6, D = 4, HF = 2.9, HB = 2.4, O = 0.3, m = model(), zt = (y) => HF + ((HB - HF) * y) / D;
  for (const x of [0, 3, L]) for (const y of [0, D]) m.add('shs50', [x, y, 0], [x, y, zt(y)]);
  for (const y of [0, D]) m.add('rhs100', [-O, y, zt(y)], [L + O, y, zt(y)]);
  for (let i = 0; i <= 4; i++) m.add('shs50', [i * 1.5, -O, zt(-O) + 0.07], [i * 1.5, D + O, zt(D + O) + 0.07]);
  for (let i = 0; i < 6; i++) { const y = -O + (i * (D + 2 * O)) / 5; m.add('shs40', [-O, y, zt(y) + 0.12], [L + O, y, zt(y) + 0.12]); }
  for (const z of [0.15, 2.2]) { m.add('shs40', [0, D, z], [L, D, z]); for (const x of [0, L]) m.add('shs40', [x, 0, z], [x, D, z]); }
  const p = sheet('Floor plan', `${DIM}. Example café layout`, [0, 0, L, D]);
  p.rect(0, 0, L, D, '#f8fafc', SOFT, 1.5); p.rect(0, 0, 3, D, TIMBER); for (let y = 0.4; y < D; y += 0.4) p.seg(0, y, 3, y, 1, '#b9975b'); p.text(1.5, 3.7, 'Raised deck'); p.text(4.5, 3.7, 'Paved floor');
  for (const [x, y] of [[0.85, 1.0], [2.15, 2.4], [4, 1.0], [5.2, 2.4]]) { p.circle(x, y, 0.35, '#fff', INK, 3); for (const [a, b] of [[-0.6, 0], [0.6, 0], [0, 0.6], [0, -0.6]]) p.rect(x + a - 0.17, y + b - 0.17, x + a + 0.17, y + b + 0.17, '#dcefe5'); }
  p.seg(0, 0, 0, D, 5, '#475569', '4 6'); p.seg(L, 0, L, D, 5, '#475569', '4 6'); p.seg(0, D, L, D, 5, '#475569', '4 6'); for (const x of [0, 3, L]) for (const y of [0, D]) p.rect(x - 0.07, y - 0.07, x + 0.07, y + 0.07, INK);
  p.dimH(0, 3, 0); p.dimH(3, L, 0); p.dimV(0, D, 0); p.raw(...p.P(L, D / 2).map((n, i) => n + (i ? 0 : 38)), 'Shade net on three sides', 26, 'middle', INK, 500, -90);
  const f = sheet('Front elevation', `${DIM}. Open front, shade net behind`, [-O, -0.6, L + O, HF + 0.35]);
  f.rect(0, 0.15, L, 2.2, '#64748b', 'none', 0, 0.35); for (const x of [0, 3, L]) f.rect(x - 0.2, -0.55, x + 0.2, -0.05, '#e2e8f0', SOFT); f.rect(0, 0, 3, 0.12, TIMBER); f.steel(m.m, front, (a, b) => a[1] <= 0 && b[1] <= 0); f.rect(-O, HF + 0.13, L + O, HF + 0.24, GREEN, GREEN); ground(f, -O, L + O, 0); f.dimH(0, 3, -0.55); f.dimH(3, L, -0.55); f.dimV(0, HF, -O); f.text(1.5, -0.3, 'Concrete pads', 24, SOFT);
  const c = sheet('Section', `${DIM}. Roof falls to the back`, [-O, -0.6, D + O, HF + 0.35]);
  c.rect(0, 0.15, D, 2.2, '#64748b', 'none', 0, 0.25); for (const y of [0, D]) c.rect(y - 0.2, -0.55, y + 0.2, -0.05, '#e2e8f0', SOFT); c.rect(0, 0, D, 0.12, TIMBER); c.steel(m.m, side, (a, b) => a[0] === 0 && b[0] === 0);
  c.poly([[-O, zt(-O) + 0.15], [D + O, zt(D + O) + 0.15], [D + O, zt(D + O) + 0.2], [-O, zt(-O) + 0.2]], GREEN, GREEN); c.text(2, 1.2, 'Shade net'); ground(c, -O, D + O, 0); c.dimH(0, D, -0.55); c.dimV(0, HF, -O); c.dimV(0, HB, D + O, 46);
  done(slug, m, [p.save(`${slug}-plan`), f.save(`${slug}-elevation`), c.save(`${slug}-section`)]);
}

// ===== 6. Balcony canopy and railing: 6.0 x 2.0 m, three bays =====
{
  const slug = 'balcony-canopies', L = 6, D = 2, HF = 2.4, HB = 2.8, O = 0.4, OS = 0.15, m = model(), zt = (y) => HF + ((HB - HF) * y) / D, RH = 1.1;
  for (const x of [0, 2, 4, 6]) { m.add('shs50', [x, 0, 0], [x, 0, HF]); m.add('shs50', [x, -O, zt(-O) + 0.05], [x, D, HB + 0.05]); }
  m.add('shs50', [0, 0, HF], [L, 0, HF]); m.add('shs50', [0, D, HB], [L, D, HB]);
  for (let i = 0; i < 4; i++) { const y = -O + (i * (D + O)) / 3; m.add('shs40', [-OS, y, zt(y) + 0.1], [L + OS, y, zt(y) + 0.1]); }
  for (const b of range(3)) { const x0 = b * 2, at = [x0]; for (const z of [0.1, RH]) m.add('shs40', [x0, 0, z], [x0 + 2, 0, z]);
    for (const c of [2 / 3, 4 / 3]) { for (const e of [-0.0625, 0.0625]) { m.add('shs25', [x0 + c + e, 0, 0.1], [x0 + c + e, 0, RH]); at.push(x0 + c + e); } } at.push(x0 + 2);
    for (let i = 1; i <= 7; i++) for (let k = 0; k < 6; k += 2) m.add('shs25', [at[k], 0, 0.1 + i / 8], [at[k + 1], 0, 0.1 + i / 8]); }
  const p = sheet('Roof plan', `${DIM}. Sheets shown lifted off the left bay`, [-OS, -O, L + OS, D + 0.2]);
  p.rect(-OS, D, L + OS, D + 0.2, WALL, SOFT); p.rect(2, -O, L + OS, D, '#5cc9ae', '#2f9c82', 2, 0.35); for (let x = 2.2; x < L + OS; x += 0.2) p.seg(x, -O, x, D, 1, '#2f9c82');
  p.steel(m.m, ([x, y]) => [x, y], (a, b) => a[2] > 2 || b[2] > 2.0001); p.text(3, D + 0.1, 'Existing wall', 24); p.dimH(0, 2, -O); p.dimH(2, 4, -O); p.dimH(4, 6, -O); p.dimV(-O, 0, -OS); p.dimV(0, D, -OS);
  const f = sheet('Front elevation', DIM, [-OS, -0.15, L + OS, HB + 0.25]); f.rect(-OS, zt(-O) + 0.12, L + OS, HB + 0.18, '#5cc9ae', '#2f9c82', 2, 0.35); f.rect(-OS, -0.15, L + OS, 0, '#cbd5e1', SOFT);
  f.steel(m.m, front, (a, b) => a[1] <= 0 && b[1] <= 0); f.dimH(0, 2, -0.15); f.dimH(2, 4, -0.15); f.dimH(4, 6, -0.15); f.dimV(0, HF, -OS); f.dimV(0, RH, L + OS, 46); f.raw(W / 2, f.P(0, 1.65)[1], 'Gaps 100 mm clear', 28);
  const c = sheet('Section', DIM, [-O - 0.1, -0.15, D + 0.25, HB + 0.3]); c.rect(D, -0.15, D + 0.2, HB + 0.3, WALL, SOFT); c.rect(-0.1, -0.15, D, 0, '#cbd5e1', SOFT); c.steel(m.m, side, (a, b) => a[0] === 0 && b[0] === 0);
  c.poly([[-O - 0.05, zt(-O - 0.05) + 0.14], [D, HB + 0.14], [D, HB + 0.17], [-O - 0.05, zt(-O - 0.05) + 0.17]], '#2f9c82', '#2f9c82'); for (const i of range(4)) { const y = -O + (i * (D + O)) / 3 - (i === 3 ? 0.04 : 0); c.rect(y - 0.02, zt(y) + 0.09, y + 0.02, zt(y) + 0.13, '#fff', SECTIONS.shs40.color, 3); }
  c.seg(0, 0.02, 0, RH, 9, SECTIONS.shs40.color); c.text(1.0, 1.2, 'Covered balcony'); c.dimH(0, D, -0.15); c.dimV(0, HF, -O - 0.1); c.dimV(0, RH, 0, 60); 
  done(slug, m, [p.save(`${slug}-plan`), f.save(`${slug}-elevation`), c.save(`${slug}-section`)]);
}

// ===== 7. Custom steel work, example: 2.1 m A-frame step ladder =====
{
  const slug = 'custom-steel-work', Z = 2.1, WB = 0.65, WT = 0.4, SP = 1.2, m = model();
  const hw = (t) => (WB + (WT - WB) * t) / 2, at = (sx, sy, t) => [sx * hw(t), sy < 0 ? -(SP / 2) * (1 - t) : (SP / 2) * (1 - t), Z * t];
  for (const sy of [-1, 1]) for (const sx of [-1, 1]) m.add('shs40', at(sx, sy, 0), at(sx, sy, 1));
  for (let i = 1; i <= 6; i++) m.add('shs25', at(-1, -1, i / 7), at(1, -1, i / 7)); for (const t of [1 / 7, 3 / 7, 5 / 7]) m.add('shs25', at(-1, 1, t), at(1, 1, t)); m.add('shs40', at(-1, -1, 1), at(1, -1, 1));
  const f = sheet('Front view', DIM, [-0.6, 0, 0.6, Z + 0.05]); f.steel(m.m, front, (a, b) => a[1] <= 0 && b[1] <= 0); ground(f, -0.55, 0.55, 0); f.dimH(-WB / 2, WB / 2, 0); f.dimV(0, Z, -0.4); f.dimV(0.3, 0.6, 0.35, 46); f.raw(...f.P(0, Z).map((n, i) => (i ? n - 18 : n)), `${mm(WT)} wide at the top`, 26);
  const c = sheet('Side view, open', DIM, [-0.8, 0, 0.8, Z + 0.05]); c.steel(m.m, side, () => true); c.seg(-0.34, 0.9, 0.34, 0.9, 3, SOFT, '10 6'); c.text(0, 0.98, 'Safety chain', 26); ground(c, -0.75, 0.75, 0); c.dimH(-SP / 2, SP / 2, 0); c.dimV(0, Z, -0.7);
  done(slug, m, [f.save(`${slug}-elevation`), c.save(`${slug}-section`)]);
}

const frames = traces.filter(([k]) => k.endsWith('-frame.svg'));
writeFileSync(join(ROOT, 'lib/drawings.ts'), `// Generated by scripts/draw_products.mjs. Do not edit by hand.
import type { PhotoTrace } from '@/lib/photo-traces';

/** Metres of each steel section in the reference design, measured from the drawings. */
export const STEEL_METRES: Record<string, Record<string, number>> = ${JSON.stringify(takeoff, null, 2)};

/** Steel members of each frame drawing, for the draw-in animation. */
export const DRAWING_TRACES: Record<string, PhotoTrace> = {
${frames.map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n')}
};

/** Drawings are shown whole, on white, never cropped like photos. */
export const isDrawing = (src: string) => src.startsWith('/images/drawings/');
`);
console.log(JSON.stringify(takeoff), traces.length, 'drawings');

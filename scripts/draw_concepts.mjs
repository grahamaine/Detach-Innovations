// Draws the structural concept sheets in public/images/concepts and their
// animation lines in lib/concept-traces.ts.
//
// For jobs on private property we publish generic concept drawings, never site
// photos or anything traced from them. Proportions here are illustrative.
//
// Run after changing a drawing:  node scripts/draw_concepts.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const W = 1600;
const H = 900;
const INK = '#1e293b';
const SOFT = '#64748b';
const STEEL = '#2a3237';
const SHEET = '#5cc9ae';
const r = Math.round;

function page(title) {
  const body = [];
  const lines = [];
  const p = {
    /** Steel member: drawn, and added to the animation. */
    bar(a, b, w = 6, color = STEEL) {
      p.line(a, b, w, color);
      lines.push([r(a[0]), r(a[1]), r(b[0]), r(b[1])]);
    },
    line(a, b, w = 2, color = INK, dash = '') {
      body.push(`<line x1="${r(a[0])}" y1="${r(a[1])}" x2="${r(b[0])}" y2="${r(b[1])}" stroke="${color}" stroke-width="${w}"${dash && ` stroke-dasharray="${dash}"`}/>`);
    },
    poly(pts, fill, opacity = 1, stroke = 'none') {
      body.push(`<polygon points="${pts.map((q) => q.map(r).join(',')).join(' ')}" fill="${fill}" fill-opacity="${opacity}" stroke="${stroke}" stroke-width="2"/>`);
    },
    text(x, y, s, size = 30, anchor = 'start', color = INK, weight = 500) {
      body.push(`<text x="${r(x)}" y="${r(y)}" font-size="${size}" text-anchor="${anchor}" fill="${color}" font-weight="${weight}">${s}</text>`);
    },
    /** Label with a leader line ending in a dot on the member. */
    note(x, y, s, to, anchor = 'start') {
      const from = [x + (anchor === 'start' ? -12 : anchor === 'end' ? 12 : 0), anchor === 'middle' ? (to[1] > y ? y + 12 : y - 34) : y - 10];
      p.line(from, to, 2, SOFT);
      body.push(`<circle cx="${r(to[0])}" cy="${r(to[1])}" r="6" fill="${SOFT}"/>`);
      p.text(x, y, s, 30, anchor);
    },
    save(name) {
      // ground-up, like the photo traces, and capped so the drawing stays brisk
      lines.sort((a, b) => Math.max(b[1], b[3]) - Math.max(a[1], a[3]));
      const grid = [];
      for (let x = 50; x < W; x += 50) grid.push(`M${x} 0V${H}`);
      for (let y = 50; y < H; y += 50) grid.push(`M0 ${y}H${W}`);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="'Arial Narrow', 'Roboto Condensed', Arial, sans-serif">
<rect width="${W}" height="${H}" fill="#fff"/>
<path d="${grid.join('')}" stroke="#334155" stroke-opacity=".08" fill="none"/>
<text x="70" y="92" font-size="42" font-weight="700" fill="${INK}">${title}</text>
<text x="70" y="132" font-size="26" fill="${SOFT}">Structural concept, not to scale</text>
${body.join('\n')}
</svg>
`;
      writeFileSync(join(ROOT, 'public/images/concepts', `${name}.svg`), svg);
      return [`/images/concepts/${name}.svg`, { w: W, h: H, lines }];
    },
  };
  return p;
}

// One generic frame, in arbitrary units: three equal bays, sheet falling to the front.
const BAY = 3;
const BAYS = 3;
const LEN = BAY * BAYS;
const DEPTH = 3;
const OVER = 0.5;
const FRONT = 2.45;
const BACK = 3.05;
const roofZ = (y) => FRONT + ((BACK - FRONT) * y) / DEPTH;
const RAIL = 1.05;
const SLOT = 0.26;
const SLOTS = [1 / 3, 2 / 3];

/** Railing between two posts: rails, slot frames, and bars that stop at each slot. */
function railing(p, at, x0, x1, heavy, light) {
  p.bar(at(x0, RAIL), at(x1, RAIL), heavy);
  p.bar(at(x0, 0.1), at(x1, 0.1), heavy);
  const edges = [x0];
  for (const s of SLOTS) {
    const c = x0 + (x1 - x0) * s;
    const [a, b] = [c - SLOT / 2, c + SLOT / 2];
    p.bar(at(a, 0.1), at(a, RAIL), light);
    p.bar(at(b, 0.1), at(b, RAIL), light);
    edges.push(a, b);
  }
  edges.push(x1);
  for (let i = 1; i <= 5; i++) {
    const z = 0.1 + ((RAIL - 0.1) * i) / 6;
    for (let k = 0; k < edges.length; k += 2) p.bar(at(edges[k], z), at(edges[k + 1], z), light);
  }
}

function frame() {
  const p = page('Balcony canopy and railing');
  const s = 100;
  const P = (x, y, z) => [330 + (x * 0.97 + y * 0.62) * s, 622 + (x * 0.17 - y * 0.42 - z) * s];
  // deck
  p.poly([P(-0.2, -0.2, 0), P(LEN + 0.2, -0.2, 0), P(LEN + 0.2, DEPTH, 0), P(-0.2, DEPTH, 0)], '#f1f5f9', 1, '#94a3b8');
  p.poly([P(-0.2, -0.2, 0), P(LEN + 0.2, -0.2, 0), P(LEN + 0.2, -0.2, -0.22), P(-0.2, -0.2, -0.22)], '#cbd5e1', 1, '#94a3b8');
  // wall line behind
  for (const x of [0, LEN]) p.line(P(x, DEPTH, 0), P(x, DEPTH, BACK), 2, SOFT, '10 8');
  for (let i = 0; i < BAYS; i++) railing(p, (x, z) => P(x, 0, z), i * BAY, (i + 1) * BAY, 6, 3.5);
  for (let i = 0; i <= BAYS; i++) p.bar(P(i * BAY, 0, 0), P(i * BAY, 0, FRONT), 9);
  // roof steel, then the sheet over it
  p.bar(P(0, DEPTH, BACK), P(LEN, DEPTH, BACK), 7);
  for (let i = 0; i <= BAYS; i++) p.bar(P(i * BAY, -OVER, roofZ(-OVER)), P(i * BAY, DEPTH, BACK), 7);
  for (const y of [-OVER, 0, 1, 2]) p.bar(P(0, y, roofZ(y)), P(LEN, y, roofZ(y)), y === 0 ? 8 : 5);
  p.poly([P(-0.15, -OVER - 0.1, roofZ(-OVER) + 0.08), P(LEN + 0.15, -OVER - 0.1, roofZ(-OVER) + 0.08), P(LEN + 0.15, DEPTH, BACK + 0.08), P(-0.15, DEPTH, BACK + 0.08)], SHEET, 0.38, '#2f9c82');
  for (let x = 0.15; x < LEN; x += 0.3) p.line(P(x, -OVER - 0.1, roofZ(-OVER) + 0.08), P(x, DEPTH, BACK + 0.08), 1, '#2f9c82');
  return p.save('canopy-frame');
}

function elevation() {
  const p = page('Front elevation');
  const s = 128;
  const at = (x, z) => [224 + x * s, 640 - z * s];
  const [eave, ridge] = [roofZ(-OVER), BACK];
  p.poly([at(-0.15, eave), at(LEN + 0.15, eave), at(LEN + 0.15, ridge), at(-0.15, ridge)], SHEET, 0.38, '#2f9c82');
  for (let x = 0; x <= LEN; x += 0.15) p.line(at(x, eave), at(x, ridge), 1, '#2f9c82');
  p.poly([at(-0.3, 0), at(LEN + 0.3, 0), at(LEN + 0.3, -0.24), at(-0.3, -0.24)], '#cbd5e1', 1, '#94a3b8');
  p.bar(at(-0.15, eave), at(LEN + 0.15, eave), 8);
  p.bar(at(0, FRONT), at(LEN, FRONT), 6);
  for (let i = 0; i < BAYS; i++) railing(p, at, i * BAY, (i + 1) * BAY, 7, 4);
  for (let i = 0; i <= BAYS; i++) {
    p.bar(at(i * BAY, 0), at(i * BAY, eave), 11);
    p.bar(at(i * BAY - 0.13, 0.03), at(i * BAY + 0.13, 0.03), 8);
  }
  p.note(800, 205, 'Translucent roofing sheet', at(4.5, 2.8), 'middle');
  p.note(at(1.5, 0)[0], 740, 'Railing welded between posts', at(1.5, 0.1), 'middle');
  p.note(at(6, 0)[0], 740, 'Post on base plate', at(6, 0.03), 'middle');
  p.text(at(7.5, 0)[0], at(0, 1.6)[1], 'Equal bays', 30, 'middle');
  p.line(at(6.1, 1.45), at(8.9, 1.45), 2, SOFT);
  for (const x of [6.1, 8.9]) p.line(at(x, 1.38), at(x, 1.52), 2, SOFT);
  return p.save('canopy-elevation');
}

function section() {
  const p = page('Section through the canopy');
  const s = 165;
  const at = (y, z) => [560 + y * s, 700 - z * s];
  // existing wall and deck, cut
  p.poly([at(DEPTH, -0.3), at(DEPTH + 0.3, -0.3), at(DEPTH + 0.3, 3.3), at(DEPTH, 3.3)], '#e2e8f0', 1, '#94a3b8');
  for (let z = -0.25; z < 3; z += 0.22) p.line(at(DEPTH, z), at(DEPTH + 0.3, z + 0.3), 1.5, '#94a3b8');
  p.poly([at(-0.3, 0), at(DEPTH, 0), at(DEPTH, -0.3), at(-0.3, -0.3)], '#cbd5e1', 1, '#94a3b8');
  p.bar(at(0, 0), at(0, FRONT), 14);
  p.bar(at(-0.17, 0.03), at(0.17, 0.03), 10);
  p.bar(at(-OVER, roofZ(-OVER)), at(DEPTH, BACK), 12);
  for (const y of [-OVER + 0.05, 0.4, 1.25, 2.1, 2.9]) {
    const [x, z] = at(y, roofZ(y));
    p.poly([[x - 9, z - 26], [x + 9, z - 26], [x + 9, z - 7], [x - 9, z - 7]], '#fff', 1, STEEL);
  }
  p.bar([at(-OVER - 0.1, 0)[0], at(0, roofZ(-OVER - 0.1))[1] - 32], [at(DEPTH, 0)[0], at(0, BACK)[1] - 32], 7, '#2f9c82');
  p.bar(at(0, RAIL), at(0.12, RAIL), 12);
  for (let i = 0; i <= 5; i++) p.bar(at(0.05, 0.1 + ((RAIL - 0.1) * i) / 6), at(0.12, 0.1 + ((RAIL - 0.1) * i) / 6), 9);
  p.note(at(0.85, 0)[0], 165, 'Roofing sheet', [at(0.85, 0)[0], at(0, roofZ(0.85))[1] - 32], 'middle');
  p.note(400, 345, 'Purlins', [at(-OVER + 0.05, 0)[0] - 9, at(0, roofZ(-OVER + 0.05))[1] - 16], 'end');
  p.note(400, 435, 'Steel post', at(0, 1.6), 'end');
  p.note(400, 535, 'Railing', at(0.05, RAIL), 'end');
  p.note(400, 690, 'Base plate', at(-0.15, 0.03), 'end');
  p.note(790, 420, 'Rafter', at(1.3, roofZ(1.3)), 'start');
  p.note(1180, 330, 'Fixed to the wall', at(DEPTH, BACK), 'start');
  p.note(1180, 640, 'Existing wall', at(DEPTH + 0.2, 0.7), 'start');
  p.text(at(1.5, 0)[0], at(0, 0.5)[1], 'Covered balcony', 30, 'middle', SOFT);
  return p.save('canopy-section');
}

function panel() {
  const p = page('Railing panel');
  const s = 385;
  const at = (x, z) => [222 + x * s, 655 - z * s];
  p.poly([at(-0.25, 0), at(BAY + 0.25, 0), at(BAY + 0.25, -0.1), at(-0.25, -0.1)], '#cbd5e1', 1, '#94a3b8');
  railing(p, at, 0, BAY, 16, 10);
  for (const x of [0, BAY]) {
    p.bar(at(x, 0), at(x, 1.18), 24);
    p.bar(at(x - 0.12, 0.015), at(x + 0.12, 0.015), 12);
  }
  p.note(500, 200, 'Top rail', at(0.72, RAIL), 'middle');
  p.note(at(2, 0)[0], 200, 'Open slot between bars', at(2, 0.85), 'middle');
  p.note(at(1.5, 0)[0], 765, 'Horizontal bars, welded and ground smooth', at(1.5, 0.26), 'middle');
  return p.save('railing-panel');
}

mkdirSync(join(ROOT, 'public/images/concepts'), { recursive: true });
const out = [frame(), elevation(), section(), panel()];
writeFileSync(
  join(ROOT, 'lib/concept-traces.ts'),
  `// Generated by scripts/draw_concepts.mjs. Do not edit by hand.
import type { PhotoTrace } from '@/lib/photo-traces';

export const CONCEPT_TRACES: Record<string, PhotoTrace> = {
${out.map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n')}
};

/** Structural concept drawings are shown whole, on white, never cropped like photos. */
export const isDrawing = (src: string) => src.startsWith('/images/concepts/');
`,
);
console.log(out.map(([k, v]) => `${k} ${v.lines.length} lines`).join('\n'));

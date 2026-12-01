/* Roboty kołowe: kinematyka, rysunek ze strzałką ruchu i lukami na strzałki kół. */
import { h } from './util';
import type { WheelKind } from './types';

export const TOKENS = ['↑', '↓', '→', '←', '↙', '↘', '↖', '↗', '○'];
const ARROWS: Record<string, string> = { '0': '→', '45': '↗', '90': '↑', '135': '↖', '180': '←', '-135': '↙', '-90': '↓', '-45': '↘' };
const EPS = 1e-6;

function dirToken(x: number, y: number): string {
  if (Math.hypot(x, y) < EPS) return '○';
  let a = Math.round(Math.atan2(y, x) * 180 / Math.PI / 45) * 45;
  if (a === -180) a = 180;
  return ARROWS[String(a)];
}

export interface Motion {
  name: string;
  v?: [number, number];   // (w prawo, do przodu)
  w?: number;             // > 0: obrót przeciwnie do wskazówek zegara
  pivot?: 'L' | 'R'; dir?: 1 | -1;   // napęd różnicowy: obrót wokół koła
  side?: 'L' | 'R';                  // mecanum: pracuje tylko jedna strona
}

const c30 = Math.cos(Math.PI / 6), s30 = Math.sin(Math.PI / 6);
export const MOTIONS: Record<string, Motion> = {
  fwd: { name: 'jazda do przodu', v: [0, 1], w: 0 },
  back: { name: 'jazda do tyłu', v: [0, -1], w: 0 },
  right: { name: 'jazda w prawo (bokiem)', v: [1, 0], w: 0 },
  left: { name: 'jazda w lewo (bokiem)', v: [-1, 0], w: 0 },
  diagFR: { name: 'jazda po skosie do przodu w prawo', v: [1, 1], w: 0 },
  diagFL: { name: 'jazda po skosie do przodu w lewo', v: [-1, 1], w: 0 },
  diagBR: { name: 'jazda po skosie do tyłu w prawo', v: [1, -1], w: 0 },
  diagBL: { name: 'jazda po skosie do tyłu w lewo', v: [-1, -1], w: 0 },
  cw: { name: 'obrót w miejscu zgodnie z ruchem wskazówek zegara', v: [0, 0], w: -1 },
  ccw: { name: 'obrót w miejscu przeciwnie do ruchu wskazówek zegara', v: [0, 0], w: 1 },
  pivR: { name: 'skręt w prawo wokół prawego koła (do przodu)', pivot: 'R', dir: 1 },
  pivL: { name: 'skręt w lewo wokół lewego koła (do przodu)', pivot: 'L', dir: 1 },
  pivRb: { name: 'cofanie ze skrętem wokół prawego koła', pivot: 'R', dir: -1 },
  pivLb: { name: 'cofanie ze skrętem wokół lewego koła', pivot: 'L', dir: -1 },
  arcR: { name: 'łuk w prawo (pracują tylko koła lewej strony)', side: 'L' },
  arcL: { name: 'łuk w lewo (pracują tylko koła prawej strony)', side: 'R' },
  om30: { name: 'jazda pod kątem 30° (w prawo i lekko do przodu)', v: [c30, s30], w: 0 },
  om150: { name: 'jazda pod kątem 150° (w lewo i lekko do przodu)', v: [-c30, s30], w: 0 },
  om210: { name: 'jazda pod kątem 210° (w lewo i lekko do tyłu)', v: [-c30, -s30], w: 0 },
  om330: { name: 'jazda pod kątem 330° (w prawo i lekko do tyłu)', v: [c30, -s30], w: 0 }
};

export const KINDS: Record<WheelKind, { name: string; motions: string[]; wheels: string[]; refs: { doc: string; page: number }[] }> = {
  diff: { name: 'napęd różnicowy (koła zwykłe)', motions: ['fwd', 'back', 'cw', 'ccw', 'pivR', 'pivL', 'pivRb', 'pivLb'], wheels: ['L', 'R'], refs: [{ doc: 'W03', page: 21 }, { doc: 'W02', page: 41 }] },
  omni: { name: '3 koła omni', motions: ['fwd', 'back', 'right', 'left', 'cw', 'ccw', 'om30', 'om150', 'om210', 'om330'], wheels: ['T', 'BL', 'BR'], refs: [{ doc: 'W03', page: 42 }, { doc: 'W03', page: 43 }] },
  mecanum: { name: '4 koła mecanum', motions: ['fwd', 'back', 'right', 'left', 'diagFR', 'diagFL', 'diagBR', 'diagBL', 'cw', 'ccw'], wheels: ['FL', 'FR', 'RL', 'RR'], refs: [{ doc: 'W03', page: 44 }, { doc: 'L11', page: 2 }] }
};

export const WHEEL_NAMES: Record<string, string> = {
  L: 'lewe', R: 'prawe', T: 'górne', BL: 'lewe dolne', BR: 'prawe dolne',
  FL: 'lewe przednie', FR: 'prawe przednie', RL: 'lewe tylne', RR: 'prawe tylne'
};

/** Oczekiwana strzałka przy każdym kole. */
export function solve(kind: WheelKind, mk: string): Record<string, string> {
  const m = MOTIONS[mk];
  const v = m.v ?? [0, 0], w = m.w ?? 0;
  if (kind === 'diff') {
    if (m.pivot) {
      const s = m.dir === 1 ? '↑' : '↓';
      return m.pivot === 'R' ? { L: s, R: '○' } : { L: '○', R: s };
    }
    return { L: dirToken(0, v[1] - w), R: dirToken(0, v[1] + w) };
  }
  if (kind === 'omni') {
    const ang: Record<string, number> = { T: 90, BL: 210, BR: 330 };
    const out: Record<string, string> = {};
    for (const k of ['T', 'BL', 'BR']) {
      const p = ang[k] * Math.PI / 180;
      const tx = -Math.sin(p), ty = Math.cos(p);   // kierunek napędu koła (styczny)
      const s = tx * v[0] + ty * v[1] + w;
      out[k] = dirToken(s * tx, s * ty);
    }
    return out;
  }
  if (m.side) return m.side === 'L' ? { FL: '↑', RL: '↑', FR: '○', RR: '○' } : { FL: '○', RL: '○', FR: '↑', RR: '↑' };
  // wzorce z W03 s. 44 i L11 s. 2: w prawo = FL↓ FR↑ RL↑ RR↓, obrót zgodnie ze wskazówkami = lewe ↑, prawe ↓
  const f = v[1], r = v[0], c = -w;
  const sp: Record<string, number> = { FL: f - r + c, FR: f + r - c, RL: f + r + c, RR: f - r - c };
  const out: Record<string, string> = {};
  for (const k in sp) out[k] = dirToken(0, sp[k]);
  return out;
}

/* ---------- rysunek ---------- */
const W = 260, H = 240, SLOT = 34;
const CX = W / 2, CY = H / 2 + 10;
type Pt = [number, number];

function motionPath(m: Motion): Pt[] {
  if (m.pivot || m.side) {
    const right = m.pivot ? m.pivot === 'R' : m.side === 'L';
    const px = CX + (right ? 1 : -1) * 70, r = 70, dir = m.dir ?? 1;
    const a0 = right ? Math.PI : 0;
    const sweep = (right ? -1 : 1) * dir * 1.0;
    return Array.from({ length: 21 }, (_, i) => { const a = a0 + sweep * i / 20; return [px + r * Math.cos(a), CY - r * Math.sin(a)] as Pt; });
  }
  const v = m.v ?? [0, 0];
  if (m.w && !v[0] && !v[1]) {
    const r = 58, cw = m.w < 0;
    return Array.from({ length: 25 }, (_, i) => { const a = Math.PI / 2 + (cw ? -1 : 1) * Math.PI * 0.9 * i / 24; return [CX + r * Math.cos(a), CY - r * Math.sin(a)] as Pt; });
  }
  const n = Math.hypot(v[0], v[1]), L = 75;
  return [[CX, CY], [CX + L * v[0] / n, CY - L * v[1] / n]];
}

function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>): SVGElementTagNameMap[K] {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  return e;
}

function drawArrow(root: SVGSVGElement, pts: Pt[]): void {
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  root.append(svg('path', { d, fill: 'none', stroke: '#555', 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }));
  const a = pts[pts.length - 2], b = pts[pts.length - 1];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = 13;
  const p1 = [b[0] - L * Math.cos(ang - 0.45), b[1] - L * Math.sin(ang - 0.45)];
  const p2 = [b[0] - L * Math.cos(ang + 0.45), b[1] - L * Math.sin(ang + 0.45)];
  root.append(svg('path', { d: `M${b[0]} ${b[1]} L${p1[0]} ${p1[1]} L${p2[0]} ${p2[1]} Z`, fill: '#555' }));
}

interface WheelGeom { x: number; y: number; w: number; h: number; a: number; hatch?: number }
function layout(kind: WheelKind): { body: () => SVGElement; wheels: Record<string, WheelGeom>; slots: Record<string, Pt> } {
  if (kind === 'diff') return {
    body: () => svg('circle', { cx: CX, cy: CY, r: 62, fill: '#dbe7f7', stroke: '#9fb3cc' }),
    wheels: { L: { x: CX - 70, y: CY, w: 16, h: 44, a: 0 }, R: { x: CX + 70, y: CY, w: 16, h: 44, a: 0 } },
    slots: { L: [CX - 70 - 46, CY - 17], R: [CX + 70 + 12, CY - 17] }
  };
  if (kind === 'omni') {
    const r = 62, ang: Record<string, number> = { T: 90, BL: 210, BR: 330 };
    const wheels: Record<string, WheelGeom> = {}, slots: Record<string, Pt> = {};
    for (const k in ang) {
      const p = ang[k] * Math.PI / 180;
      wheels[k] = { x: CX + r * Math.cos(p), y: CY - r * Math.sin(p), w: 40, h: 14, a: -(ang[k] - 90) };
      slots[k] = [CX + (r + 40) * Math.cos(p) - SLOT / 2, CY - (r + 40) * Math.sin(p) - SLOT / 2];
    }
    return { body: () => svg('circle', { cx: CX, cy: CY, r: 60, fill: '#dbe7f7', stroke: '#9fb3cc' }), wheels, slots };
  }
  const bx = 60, by = 50;
  return {
    body: () => svg('rect', { x: CX - bx, y: CY - by * 1.5, width: 2 * bx, height: 3 * by, fill: '#dbe7f7', stroke: '#9fb3cc', rx: 6 }),
    wheels: {
      // Kreskowanie rolek jak na W03 s. 44 i L11 s. 2 (widok z góry): FL i RR „/”, FR i RL „\” (hatch 1 = „\”, −1 = „/”).
      // Przedłużone linie rolek tworzą romb wokół robota; tylko przy takim ustawieniu „w prawo” = FL ↓, FR ↑, RL ↑, RR ↓
      // (zgodnie z kinematyką L11: v_y ∝ ω1 − ω2 − ω3 + ω4). Kolokwium 2023 ma rolki narysowane odwrotnie (jak „X”).
      FL: { x: CX - bx - 10, y: CY - by, w: 20, h: 40, a: 0, hatch: -1 }, FR: { x: CX + bx + 10, y: CY - by, w: 20, h: 40, a: 0, hatch: 1 },
      RL: { x: CX - bx - 10, y: CY + by, w: 20, h: 40, a: 0, hatch: 1 }, RR: { x: CX + bx + 10, y: CY + by, w: 20, h: 40, a: 0, hatch: -1 }
    },
    slots: { FL: [CX - bx - 64, CY - by - 17], FR: [CX + bx + 30, CY - by - 17], RL: [CX - bx - 64, CY + by - 17], RR: [CX + bx + 30, CY + by - 17] }
  };
}

/**
 * Rysunek robota. Domyślnie: strzałka ruchu + puste luki przy kołach (data-answer).
 * given: pokazuje strzałki kół zamiast luk (zadanie odwrotne), wtedy bez strzałki ruchu.
 */
export function figure(kind: WheelKind, mk: string, opts: { given?: boolean; caption?: string } = {}): HTMLElement {
  const m = MOTIONS[mk];
  const L = layout(kind);
  const wrap = h('div', { class: 'wheel-fig' });
  const box = h('div', { style: `position:relative;width:${W}px;height:${H}px` });
  const s = svg('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` });
  s.append(L.body());
  for (const k in L.wheels) {
    const g0 = L.wheels[k];
    const g = svg('g', { transform: `translate(${g0.x} ${g0.y}) rotate(${g0.a})` });
    g.append(svg('rect', { x: -g0.w / 2, y: -g0.h / 2, width: g0.w, height: g0.h, rx: 3, fill: '#c9ced6', stroke: '#6b7280' }));
    if (kind === 'mecanum') {
      for (let i = 0; i < 4; i++) {
        const yy = -g0.h / 2 + (i + 0.5) * g0.h / 4, sg = g0.hatch ?? 1;
        g.append(svg('line', { x1: -g0.w / 2 + 2, y1: yy - 5 * sg, x2: g0.w / 2 - 2, y2: yy + 5 * sg, stroke: '#6b7280' }));
      }
    } else if (kind === 'omni') {
      for (let i = 0; i < 4; i++) {
        const xx = -g0.w / 2 + 4 + i * (g0.w - 8) / 3;
        g.append(svg('line', { x1: xx, y1: -g0.h / 2 + 2, x2: xx, y2: g0.h / 2 - 2, stroke: '#6b7280' }));
      }
    }
    s.append(g);
  }
  if (!opts.given) drawArrow(s, motionPath(m));
  box.append(s);
  const ans = solve(kind, mk);
  for (const k of KINDS[kind].wheels) {
    const [x, y] = L.slots[k];
    const style = `position:absolute;left:${x}px;top:${y}px;width:${SLOT}px;height:${SLOT}px;min-width:0;font-size:1.3rem;padding:0`;
    if (opts.given) box.append(h('div', { class: 'gap filled static', style: style + ';cursor:default' }, ans[k]));
    else {
      const slot = h('div', { class: 'gap', style });
      slot.dataset.answer = ans[k];
      slot.title = 'koło ' + WHEEL_NAMES[k];
      box.append(slot);
    }
  }
  wrap.append(box);
  if (opts.caption) wrap.append(h('div', { class: 'cap' }, opts.caption));
  return wrap;
}

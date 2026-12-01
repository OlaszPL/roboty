/* Walidacja: struktura wszystkich zadań + zgodność generatorów z materiałami (slajdy, kolokwia). */
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import katex from 'katex';
import { BAZA } from '../src/data/baza';
import { DOCS, GALLERY } from '../src/data/gallery';
import { CATEGORIES, DATA } from '../src/pewniaczki';
import * as Wheels from '../src/wheels';
import * as Grid from '../src/grid';
import type { Question } from '../src/types';

const ROOT = join(__dirname, '..');
const PUB = join(ROOT, 'public');
const GEN_DIR = join(ROOT, 'src/data/gen');
const GEN: Question[] = readdirSync(GEN_DIR).filter(f => f.endsWith('.json')).flatMap(f => JSON.parse(readFileSync(join(GEN_DIR, f), 'utf8')));

const docPages = Object.fromEntries(DOCS.map(d => [d.id, d.pages]));
function imgExists(ref: string): boolean {
  const p = ref.startsWith('img:') ? ref.slice(4) : ref;
  const m = p.match(/^([WL]\d+)\/p(\d+)$/);
  if (m) return existsSync(join(PUB, 'assets/slides', m[1], `p${m[2].padStart(3, '0')}.webp`));
  return existsSync(join(PUB, p));
}
const slots = (t: string) => [...t.matchAll(/\{(\d+)\}/g)].map(m => +m[1]);

/** Zwraca listę problemów z zadaniem (pusta = OK). */
function problems(q: Question): string[] {
  const e: string[] = [];
  if (!q.id) e.push('brak id');
  for (const r of q.refs ?? []) {
    if (!(r.doc in docPages)) e.push(`nieznany dokument ${r.doc}`);
    else if (r.page < 1 || r.page > docPages[r.doc]) e.push(`strona poza zakresem ${r.doc} s.${r.page}`);
  }
  if (q.image && !imgExists(q.image)) e.push(`brak obrazu ${q.image}`);
  const checkSlots = (text: string, n: number) => {
    const s = slots(text);
    const uniq = new Set(s);
    if (uniq.size !== n) e.push(`luk w tekście ${uniq.size}, odpowiedzi ${n}`);
    for (let i = 0; i < n; i++) if (!uniq.has(i)) e.push(`brak luki {${i}}`);
  };
  switch (q.type) {
    case 'single':
      if (!(q.options?.length >= 2)) e.push('za mało opcji');
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) e.push('answer poza options');
      if (new Set(q.options).size !== q.options.length) e.push('powtórzone opcje');
      q.options.filter(o => o.startsWith('img:')).forEach(o => { if (!imgExists(o)) e.push(`brak obrazu ${o}`); });
      break;
    case 'multi':
      if (!q.answer?.length) e.push('brak poprawnych');
      if (q.answer.some(a => a < 0 || a >= q.options.length)) e.push('answer poza options');
      if (new Set(q.options).size !== q.options.length) e.push('powtórzone opcje');
      break;
    case 'cloze-select':
      checkSlots(q.text, q.blanks.length);
      q.blanks.forEach((b, i) => { if (b.options && !b.options.includes(b.answer)) e.push(`luka ${i}: odpowiedź spoza listy`); });
      break;
    case 'cloze-drag': {
      checkSlots(q.text, q.answers.length);
      const bank = new Set([...q.answers.map(a => Array.isArray(a) ? a[0] : a), ...(q.distractors ?? [])]);
      if (!q.reuse) {
        // bez wielokrotnego użycia każda odpowiedź musi mieć osobny żeton
        const need: Record<string, number> = {};
        q.answers.forEach(a => { const k = Array.isArray(a) ? a[0] : a; need[k] = (need[k] ?? 0) + 1; });
        Object.entries(need).forEach(([k, n]) => { if (n > 1) e.push(`żeton „${k}” potrzebny ${n}× bez reuse`); });
      }
      if (bank.size < q.answers.length && !q.reuse) e.push('za mało żetonów');
      break;
    }
    case 'cloze-text':
      checkSlots(q.text, q.answers.length);
      break;
    case 'numeric':
      if (typeof q.answer !== 'number' || !isFinite(q.answer)) e.push('answer nie jest liczbą');
      break;
    case 'order':
      if (q.items.length < 2) e.push('za mało elementów');
      if (new Set(q.items).size !== q.items.length) e.push('powtórzone elementy');
      break;
    case 'match':
      if (!q.pairs.length) e.push('brak par');
      q.pairs.forEach(([l]) => { if (l.startsWith('img:') && !imgExists(l)) e.push(`brak obrazu ${l}`); });
      break;
    case 'self':
      if (!q.modelAnswer) e.push('brak wzorca');
      (q.refImages ?? []).forEach(r => { if (!imgExists(r)) e.push(`brak obrazu ${r}`); });
      break;
    case 'imgdrop':
      if (!imgExists(q.img)) e.push(`brak obrazu ${q.img}`);
      break;
    case 'grid': {
      const res = q.grid.mode === 'wavefront' ? Grid.wavefront(q.grid.map) : Grid.astar(q.grid.map, q.grid);
      if (!res.flat().some(v => v != null)) e.push('pusta siatka');
      break;
    }
    case 'wheels':
      q.robots.forEach(r => { if (!Wheels.KINDS[r.kind].motions.includes(r.motion) && !(r.motion in Wheels.MOTIONS)) e.push(`nieznany ruch ${r.motion}`); });
      break;
    default:
      e.push(`nieznany typ ${(q as { type: string }).type}`);
  }
  if (q.type !== 'self' && !q.explanation) e.push('brak wyjaśnienia');
  return e;
}

describe('struktura zadań', () => {
  it('baza: wszystkie zadania poprawne', () => {
    const bad = BAZA.map(q => [q.id, problems(q)] as const).filter(([, p]) => p.length);
    expect(bad).toEqual([]);
  });
  it('generowane: wszystkie zadania poprawne', () => {
    const bad = GEN.map(q => [q.id, problems(q)] as const).filter(([, p]) => p.length);
    expect(bad).toEqual([]);
    expect(GEN.length).toBeGreaterThan(200);
  });
  it('generowane: unikalne id', () => {
    const ids = GEN.map(q => q.id);
    expect(ids.length - new Set(ids).size).toBe(0);
  });
  it('pewniaczki: 30 losowań każdej kategorii bez błędów', () => {
    for (let k = 0; k < 30; k++) for (const c of CATEGORIES) {
      const bad = c.gen().map(q => [c.key, q.id, problems(q)] as const).filter(([, , p]) => p.length);
      expect(bad).toEqual([]);
    }
  });
  it('ściąga: wszystkie obrazy istnieją', () => {
    const missing = GALLERY.flatMap(s => s.items).filter(i => !imgExists(i.img)).map(i => i.img);
    expect(missing).toEqual([]);
  });
});

describe('wzory KaTeX', () => {
  const ALLOW_LONE_DOLLAR = new Set(['gen-lok-021']); // symbol „$” ze slajdu, nie wzór
  function mathProblems(q: Question): string[] {
    const e: string[] = [];
    const r = q as unknown as Record<string, unknown>;
    const texts: string[] = [q.prompt, r.text, q.explanation, r.modelAnswer, ...((r.options as string[]) ?? []), ...((r.items as string[]) ?? [])].filter((x): x is string => typeof x === 'string');
    for (const s of texts) {
      const segs = s.match(/\$\$[\s\S]*?\$\$|\$[^$]*?\$/g) ?? [];
      if (s.replace(/\$\$[\s\S]*?\$\$|\$[^$]*?\$/g, '').includes('$') && !ALLOW_LONE_DOLLAR.has(q.id)) e.push('niesparowany $');
      for (const m of segs) {
        const tex = m.startsWith('$$') ? m.slice(2, -2) : m.slice(1, -1);
        try { katex.renderToString(tex, { throwOnError: true }); } catch (err) { e.push(`${(err as Error).message.slice(0, 60)} | ${tex.slice(0, 50)}`); }
      }
    }
    // listy rozwijane nie renderują wzorów
    const plain = [...((r.blanks as { options?: string[] }[]) ?? []).flatMap(b => b.options ?? []), ...((r.pairs as string[][]) ?? []).map(p => p[1])];
    if (plain.some(v => v.includes('$'))) e.push('LaTeX w liście rozwijanej');
    return e;
  }
  it('baza, generowane i pewniaczki parsują się bez błędów', () => {
    const all = [...BAZA, ...GEN, ...Array.from({ length: 30 }, () => CATEGORIES.flatMap(c => c.gen())).flat()];
    const bad = all.map(q => [q.id, mathProblems(q)] as const).filter(([, p]) => p.length);
    expect(bad).toEqual([]);
  });
});

describe('koła: zgodność ze slajdami i kolokwiami', () => {
  // 10 wzorców mecanum przepisanych z W03 s. 44 (to samo w L11 s. 2): FL FR RL RR
  const MEC: Record<string, string> = {
    fwd: '↑↑↑↑', back: '↓↓↓↓', right: '↓↑↑↓', left: '↑↓↓↑', cw: '↑↓↑↓', ccw: '↓↑↓↑',
    diagFR: '○↑↑○', diagFL: '↑○○↑', diagBR: '↓○○↓', diagBL: '○↓↓○'
  };
  it('mecanum = W03 s. 44', () => {
    for (const [m, exp] of Object.entries(MEC)) {
      const s = Wheels.solve('mecanum', m);
      expect(s.FL + s.FR + s.RL + s.RR, m).toBe(exp);
    }
  });
  it('kolokwia: napęd różnicowy i omni', () => {
    expect(Wheels.solve('diff', 'pivR')).toEqual({ L: '↑', R: '○' });
    expect(Wheels.solve('diff', 'cw')).toEqual({ L: '↑', R: '↓' });
    expect(Wheels.solve('omni', 'fwd')).toEqual({ T: '○', BL: '↖', BR: '↗' });
    expect(Wheels.solve('omni', 'cw')).toEqual({ T: '→', BL: '↖', BR: '↙' });
  });
  it('omni: obroty i kierunki przeciwne są symetryczne', () => {
    const flip: Record<string, string> = { '↑': '↓', '↓': '↑', '→': '←', '←': '→', '↗': '↙', '↙': '↗', '↖': '↘', '↘': '↖', '○': '○' };
    const pairs = [['fwd', 'back'], ['right', 'left'], ['cw', 'ccw'], ['om30', 'om210'], ['om150', 'om330']];
    for (const [a, b] of pairs) {
      const sa = Wheels.solve('omni', a), sb = Wheels.solve('omni', b);
      for (const k of ['T', 'BL', 'BR']) expect(flip[sa[k]], `${a}/${b} ${k}`).toBe(sb[k]);
    }
  });
  it('zadania odwrotne: każdy ruch ma inny układ strzałek', () => {
    for (const kind of ['diff', 'omni', 'mecanum'] as const) {
      const sigs = Wheels.KINDS[kind].motions.map(m => JSON.stringify(Wheels.solve(kind, m)));
      expect(new Set(sigs).size, kind).toBe(sigs.length);
    }
  });
});

describe('siatki: zgodność z kolokwium i slajdem', () => {
  it('A* odtwarza odpowiedź z kolokwium 2024 (pismo odręczne)', () => {
    const q = BAZA.find(x => x.id === 'k24-02')!;
    if (q.type !== 'grid') throw new Error('typ');
    const res = Grid.astar(q.grid.map, q.grid);
    expect(res).toEqual([
      [6, 6, 6, 6, 7, 8],
      [5, 4, 4, null, null, 7],
      [4, null, 3, null, 5, 7],
      [null, null, null, null, 5, 7],
      [8, 7, null, null, null, 7],
      [9, 8, 7, 7, 7, 8]
    ]);
  });
  it('Wavefront: wynik nie zależy od tego, czy fala przechodzi przez start', () => {
    expect(Grid.waveDependsOnStart(['......', '.S.##.', '.##...', '..#...', '...##.', '....G.'])).toBe(false);
    expect(Grid.waveDependsOnStart(['#.....', '.#.S..', '...#.#', '.##..#', '......', '##.G.#'])).toBe(true);
    for (let k = 0; k < 20; k++) for (const q of CATEGORIES.find(c => c.key === 'wave')!.gen()) expect(Grid.waveDependsOnStart(q.grid!.map)).toBe(false);
  });
  it('Wavefront odtwarza W05 s. 148', () => {
    const map = ['......', '.S.##.', '.##...', '..#...', '...##.', '....G.'];
    expect(Grid.wavefront(map)).toEqual([
      [9, 10, 9, 8, 7, 6],
      [8, null, 10, null, null, 5],
      [7, null, null, 6, 5, 4],
      [6, 5, null, 5, 4, 3],
      [5, 4, 3, null, null, 2],
      [4, 3, 2, 1, null, 1]
    ]);
  });
});

describe('czujniki: zgodność z tabelą Siegwarta (W04 s. 15–16) i ustaleniami', () => {
  it('klasy czujników', () => {
    const exp: Record<string, string> = {
      'Enkoder optyczny': 'PA', 'Kompas': 'EP', 'Żyroskop': 'PP', 'Odbiornik GPS': 'EP',
      'Dalmierz ultradźwiękowy (sonar)': 'EA', 'Kamera RGB (CCD/CMOS)': 'EP', 'Dalmierz laserowy (lidar)': 'EA',
      'Odometr (enkodery kół)': 'PA', 'Zderzak (wyłącznik kontaktowy)': 'EP', 'Potencjometr': 'PP', 'Enkoder szczotkowy': 'PP'
    };
    for (const [n, c] of Object.entries(exp)) {
      const s = DATA.SENSORS.find(x => x.n === n);
      expect(s, n).toBeDefined();
      expect(s!.pc + s!.ap, n).toBe(c);
    }
  });
  it('kolejność COT z kolokwium zgodna z danymi', () => {
    const order = ['Statek towarowy', 'Wieloryb szary', 'Boeing 787', 'Człowiek', 'Motocykl', 'Helikopter', 'Honda ASIMO', 'BigDog'];
    const vals = order.map(n => DATA.COT.find(x => x[0] === n)![1]);
    expect([...vals].sort((a, b) => a - b)).toEqual(vals);
    const q = BAZA.find(x => x.id === 'k24-09')!;
    if (q.type !== 'order') throw new Error('typ');
    expect(q.items).toEqual(order);
  });
});

describe('rysunek mecanum zgodny z W03 s. 44', () => {
  it('kreskowanie rolek: FL i RR „/”, FR i RL „\\” (romb, pasuje do odpowiedzi)', async () => {
    const src = (await import('node:fs')).readFileSync(require('node:path').join(__dirname, '../src/wheels.ts'), 'utf8');
    const h = (k: string) => Number(src.match(new RegExp(`${k}: \\{ x: CX [-+] bx [-+] 10, y: CY [-+] by, w: 20, h: 40, a: 0, hatch: (-?1) \\}`))?.[1]);
    expect([h('FL'), h('FR'), h('RL'), h('RR')]).toEqual([-1, 1, 1, -1]);
  });
});

describe('odpowiedzi liczbowe', () => {
  it('wyświetlana poprawna odpowiedź jest dokładna (fmt niczego nie zaokrągla)', async () => {
    const { fmt, parseNum } = await import('../src/util');
    const nums: { id: string; answer: number }[] = [];
    const scan = (q: Question) => { if (q.type === 'numeric') nums.push({ id: q.id, answer: q.answer }); };
    BAZA.forEach(scan); GEN.forEach(scan);
    for (let k = 0; k < 30; k++) CATEGORIES.forEach(c => c.gen().forEach(scan));
    expect(nums.length).toBeGreaterThan(10);
    for (const n of nums) expect(parseNum(fmt(n.answer)), n.id).toBeCloseTo(n.answer, 9);
  });
});

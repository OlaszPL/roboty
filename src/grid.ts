/* Siatki: A* (f = g + h) i Wavefront (BFS od celu, W05 s. 145–148). */
import { h } from './util';

export interface Parsed { cells: string[][]; S: [number, number]; G: [number, number]; R: number; C: number }

export function parse(map: string[]): Parsed {
  const cells = map.map(r => r.split(''));
  let S: [number, number] = [0, 0], G: [number, number] = [0, 0];
  cells.forEach((r, i) => r.forEach((c, j) => { if (c === 'S') S = [i, j]; if (c === 'G') G = [i, j]; }));
  return { cells, S, G, R: cells.length, C: cells[0].length };
}

const N4: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const N8: [number, number][] = [...N4, [-1, -1], [-1, 1], [1, -1], [1, 1]];

/** Najkrótsza liczba ruchów od punktu `from`. Przez cel się nie przechodzi (tam kończy się przeszukiwanie). */
function bfs(p: Parsed, from: [number, number], moore: boolean, stopAt: string): number[][] {
  const dist = p.cells.map(r => r.map(() => Infinity));
  const q: [number, number][] = [from];
  dist[from[0]][from[1]] = 0;
  while (q.length) {
    const [i, j] = q.shift()!;
    for (const [di, dj] of moore ? N8 : N4) {
      const a = i + di, b = j + dj;
      if (a < 0 || b < 0 || a >= p.R || b >= p.C) continue;
      if (p.cells[a][b] === '#' || dist[a][b] !== Infinity) continue;
      dist[a][b] = dist[i][j] + 1;
      if (p.cells[a][b] !== stopAt) q.push([a, b]);
    }
  }
  return dist;
}

export type Cells = (number | null)[][];

/** A*: g = najkrótszy koszt od startu (każdy ruch = 1, także po skosie), h = metryka do celu. */
export function astar(map: string[], opts: { moore?: boolean; metric?: 'max' | 'manhattan' } = {}): Cells {
  const moore = opts.moore !== false;
  const metric = opts.metric ?? 'max';
  const p = parse(map);
  const g = bfs(p, p.S, moore, 'G');
  return p.cells.map((r, i) => r.map((c, j) => {
    if (c !== '.' || !isFinite(g[i][j])) return null;
    const di = Math.abs(i - p.G[0]), dj = Math.abs(j - p.G[1]);
    return g[i][j] + (metric === 'max' ? Math.max(di, dj) : di + dj);
  }));
}

/** Wavefront: liczba kroków (4-sąsiedztwo) od celu; start i cel bez wartości, jak na W05 s. 148. */
export function wavefront(map: string[]): Cells {
  const p = parse(map);
  const d = bfs(p, p.G, false, '');
  return p.cells.map((r, i) => r.map((c, j) => (c !== '.' || !isFinite(d[i][j])) ? null : d[i][j]));
}

/** Czy wynik zależy od tego, czy fala przechodzi przez pole startu? Na W05 s. 148 nie zależy, więc takich map nie losujemy. */
export function waveDependsOnStart(map: string[]): boolean {
  const a = wavefront(map), b = wavefront(map.map(r => r.replace('S', '#')));
  return a.some((r, i) => r.some((v, j) => map[i][j] === '.' && v !== b[i][j]));
}

/** Losowa mapa, w której każde wolne pole jest osiągalne (4- i 8-sąsiedztwem). */
export function randomMap(R: number, C: number, wallFrac = 0.28): string[] {
  for (let t = 0; t < 2000; t++) {
    const cells: string[][] = Array.from({ length: R }, () => Array.from({ length: C }, () => Math.random() < wallFrac ? '#' : '.'));
    const free: [number, number][] = [];
    cells.forEach((r, i) => r.forEach((c, j) => { if (c === '.') free.push([i, j]); }));
    if (free.length < R * C * 0.55) continue;
    const S = free[Math.floor(Math.random() * free.length)];
    const far = free.filter(f => Math.max(Math.abs(f[0] - S[0]), Math.abs(f[1] - S[1])) >= Math.min(R, C) - 2);
    if (!far.length) continue;
    const G = far[Math.floor(Math.random() * far.length)];
    cells[S[0]][S[1]] = 'S'; cells[G[0]][G[1]] = 'G';
    const map = cells.map(r => r.join(''));
    const p = parse(map);
    const d8 = bfs(p, p.S, true, ''), d4 = bfs(p, p.S, false, '');
    let ok = true;
    p.cells.forEach((r, i) => r.forEach((c, j) => { if (c !== '#' && (!isFinite(d8[i][j]) || !isFinite(d4[i][j]))) ok = false; }));
    if (ok) return map;
  }
  return ['S...', '.#..', '...G'];
}

export function render(map: string[], res: Cells, labels: { start?: string; goal?: string } = {}): { el: HTMLElement; inputs: HTMLInputElement[] } {
  const p = parse(map);
  const inputs: HTMLInputElement[] = [];
  const t = h('table', { class: 'gridq' });
  p.cells.forEach((r, i) => {
    const tr = h('tr');
    r.forEach((c, j) => {
      let td: HTMLElement;
      if (c === '#') td = h('td', { class: 'wall' });
      else if (c === 'S') td = h('td', { class: 'start' }, labels.start ?? 'start');
      else if (c === 'G') td = h('td', { class: 'goal' }, labels.goal ?? 'cel');
      else if (res[i][j] == null) td = h('td');
      else {
        const inp = h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off' });
        inp.dataset.answer = String(res[i][j]);
        inputs.push(inp);
        td = h('td', null, inp);
      }
      tr.append(td);
    });
    t.append(tr);
  });
  t.addEventListener('keydown', e => {
    const idx = inputs.indexOf(e.target as HTMLInputElement);
    if (idx < 0) return;
    const go = (k: number) => { if (inputs[k]) { e.preventDefault(); inputs[k].focus(); inputs[k].select(); } };
    if (e.key === 'ArrowRight') go(idx + 1);
    if (e.key === 'ArrowLeft') go(idx - 1);
  });
  return { el: t, inputs };
}

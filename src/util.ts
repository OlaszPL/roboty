/* Wspólne narzędzia: DOM, losowanie, normalizacja, przeciąganie, KaTeX, zapis, rysowanie. */
import renderMathInElement from 'katex/contrib/auto-render';

type Attrs = Record<string, unknown> | null;
type Kid = Node | string | number | null | undefined | false | Kid[];

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs?: Attrs, ...kids: Kid[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = String(v);
    else if (k === 'html') e.innerHTML = String(v);
    else if (k === 'text') e.textContent = String(v);
    else if (k === 'style') e.style.cssText = String(v);
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v as EventListener);
    else e.setAttribute(k, v === true ? '' : String(v));
  }
  const add = (k: Kid): void => {
    if (k == null || k === false) return;
    if (Array.isArray(k)) { k.forEach(add); return; }
    e.append(typeof k === 'object' ? k : document.createTextNode(String(k)));
  };
  kids.forEach(add);
  return e;
}

export function shuffle<T>(arr: readonly T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const pick = <T>(arr: readonly T[], n: number): T[] => shuffle(arr).slice(0, n);
export const randInt = (a: number, b: number): number => a + Math.floor(Math.random() * (b - a + 1));
export const choice = <T>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];

const PL: Record<string, string> = { 'ą': 'a', 'ć': 'c', 'ę': 'e', 'ł': 'l', 'ń': 'n', 'ó': 'o', 'ś': 's', 'ź': 'z', 'ż': 'z' };
/** Porównywanie odpowiedzi: bez wielkości liter, polskich znaków i interpunkcji. */
export function norm(s: unknown): string {
  return String(s ?? '').toLowerCase().trim()
    .replace(/[ąćęłńóśźż]/g, c => PL[c])
    .replace(/[.,;:!?„”"'()]/g, '').replace(/\s+/g, ' ');
}
export function parseNum(s: unknown): number {
  const m = String(s ?? '').replace(',', '.').replace(/\s/g, '').match(/-?\d+(\.\d+)?(e-?\d+)?/i);
  return m ? parseFloat(m[0]) : NaN;
}
export function fmt(x: number): string {
  if (!isFinite(x)) return String(x);
  // 6 cyfr znaczących: pokazuje dokładną odpowiedź (np. 0,0075), a obcina tylko szum zmiennoprzecinkowy.
  return String(Number(x.toPrecision(6))).replace('.', ',');
}

export function math(root: HTMLElement): void {
  try {
    renderMathInElement(root, {
      delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
      throwOnError: false
    });
  } catch { /* zostaje surowy tekst */ }
}

const BASE = import.meta.env.BASE_URL;
export const slideSrc = (doc: string, page: number): string => `${BASE}assets/slides/${doc}/p${String(page).padStart(3, '0')}.webp`;
/** "W05/p040" → ścieżka slajdu; "assets/…" → ścieżka w public/ */
export function imgSrc(ref: string): string {
  if (/^https?:/.test(ref)) return ref;
  if (ref.startsWith('assets/')) return BASE + ref;
  const m = ref.match(/^([WL]\d+)\/p(\d+)$/);
  return m ? slideSrc(m[1], parseInt(m[2], 10)) : ref;
}

/* Zapis lokalny: tylko wygoda, strona działa bez niego. */
export const store = {
  get<T>(k: string, d: T): T { try { const v = localStorage.getItem('parm:' + k); return v ? JSON.parse(v) as T : d; } catch { return d; } },
  set(k: string, v: unknown): void { try { localStorage.setItem('parm:' + k, JSON.stringify(v)); } catch { /* ignoruj */ } }
};

export function token(val: string, big = false): HTMLElement {
  const t = h('span', { class: 'token' + (big ? ' big' : '') }, val);
  t.dataset.val = val;
  return t;
}

/**
 * Przeciąganie żetonów (.token[data-val]) do luk (.gap) w obrębie root.
 * Przeciągnij myszą lub palcem albo kliknij żeton i lukę (w dowolnej kolejności).
 * Kliknięcie wypełnionej luki ją czyści.
 */
export function dnd(root: HTMLElement, opts: { reuse?: boolean } = {}): { lock(): void } {
  const reuse = !!opts.reuse;
  let picked: HTMLElement | null = null;
  let targetGap: HTMLElement | null = null;
  let locked = false;
  const tokens = () => [...root.querySelectorAll<HTMLElement>('.bank .token')];
  const gaps = () => [...root.querySelectorAll<HTMLElement>('.gap:not(.static)')];

  function refreshUsed(): void {
    if (reuse) return;
    const count: Record<string, number> = {};
    gaps().forEach(g => { const v = g.dataset.val; if (v) count[v] = (count[v] || 0) + 1; });
    tokens().forEach(t => {
      const v = t.dataset.val!;
      if (count[v]) { t.classList.add('used'); count[v]--; } else t.classList.remove('used');
    });
  }
  function setGap(g: HTMLElement, val: string): void {
    g.dataset.val = val;
    g.textContent = val;
    g.classList.toggle('filled', !!val);
    refreshUsed();
  }
  function clearPick(): void {
    picked?.classList.remove('picked'); picked = null;
    targetGap?.classList.remove('target'); targetGap = null;
  }
  function place(tok: HTMLElement, g: HTMLElement): void {
    if (locked) return;
    setGap(g, tok.dataset.val!);
    clearPick();
  }

  root.addEventListener('click', e => {
    if (locked) return;
    const el = e.target as HTMLElement;
    const tok = el.closest<HTMLElement>('.bank .token');
    const gap = el.closest<HTMLElement>('.gap:not(.static)');
    if (tok && !tok.classList.contains('used')) {
      if (targetGap) { place(tok, targetGap); return; }
      if (picked === tok) { clearPick(); return; }
      clearPick(); picked = tok; tok.classList.add('picked'); return;
    }
    if (gap) {
      if (picked) { place(picked, gap); return; }
      if (gap.dataset.val) { setGap(gap, ''); return; }
      if (targetGap === gap) { clearPick(); return; }
      clearPick(); targetGap = gap; gap.classList.add('target');
    }
  });

  root.addEventListener('pointerdown', e => {
    if (locked) return;
    const tok = (e.target as HTMLElement).closest<HTMLElement>('.bank .token');
    if (!tok || tok.classList.contains('used')) return;
    const sx = e.clientX, sy = e.clientY;
    let ghost: HTMLElement | null = null;
    const move = (ev: PointerEvent) => {
      if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
      if (!ghost) {
        ghost = tok.cloneNode(true) as HTMLElement; ghost.classList.add('dragging');
        ghost.style.width = tok.offsetWidth + 'px';
        document.body.append(ghost);
      }
      ghost.style.left = (ev.clientX - tok.offsetWidth / 2) + 'px';
      ghost.style.top = (ev.clientY - 16) + 'px';
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      if (!ghost) return; // zwykłe kliknięcie obsłuży 'click'
      ghost.remove();
      const under = document.elementFromPoint(ev.clientX, ev.clientY) as HTMLElement | null;
      const g = under?.closest<HTMLElement>('.gap:not(.static)');
      if (g && root.contains(g)) place(tok, g);
      const stop = (ce: Event) => { ce.stopPropagation(); ce.preventDefault(); };
      root.addEventListener('click', stop, { capture: true, once: true });
      setTimeout(() => root.removeEventListener('click', stop, { capture: true }), 50);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  });

  return { lock() { locked = true; clearPick(); } };
}

/** Prosty notatnik do rysowania (działa offline); obok link do Excalidraw. */
export function drawpad(w = 760, h0 = 380): HTMLElement {
  const canvas = h('canvas', { class: 'drawpad', width: w, height: h0 });
  const ctx = canvas.getContext('2d')!;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  type Tool = 'pen' | 'arrow' | 'line' | 'rect' | 'ellipse' | 'text' | 'eraser';
  let tool: Tool = 'pen', color = '#1d2330', drawing = false;
  let last = { x: 0, y: 0 }, start = { x: 0, y: 0 };
  let snap: ImageData | null = null;
  const history: ImageData[] = [];
  const pos = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * canvas.width / r.width, y: (e.clientY - r.top) * canvas.height / r.height }; };
  const head = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const ang = Math.atan2(b.y - a.y, b.x - a.x), L = 14;
    ctx.beginPath(); ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x - L * Math.cos(ang - 0.4), b.y - L * Math.sin(ang - 0.4));
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x - L * Math.cos(ang + 0.4), b.y - L * Math.sin(ang + 0.4)); ctx.stroke();
  };
  const clear = () => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); };
  clear();
  canvas.addEventListener('pointerdown', e => {
    history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (history.length > 40) history.shift();
    last = start = pos(e);
    if (tool === 'text') {
      const t = prompt('Tekst:');
      if (t) { ctx.fillStyle = color; ctx.font = '18px system-ui'; ctx.fillText(t, start.x, start.y); }
      return;
    }
    drawing = true; canvas.setPointerCapture(e.pointerId);
    snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
  });
  canvas.addEventListener('pointermove', e => {
    if (!drawing) return;
    const p = pos(e);
    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
    ctx.lineWidth = tool === 'eraser' ? 18 : 2.5;
    if (tool === 'pen' || tool === 'eraser') {
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke(); last = p; return;
    }
    if (snap) ctx.putImageData(snap, 0, 0);
    ctx.beginPath();
    if (tool === 'rect') ctx.strokeRect(start.x, start.y, p.x - start.x, p.y - start.y);
    else if (tool === 'ellipse') { ctx.ellipse((start.x + p.x) / 2, (start.y + p.y) / 2, Math.abs(p.x - start.x) / 2, Math.abs(p.y - start.y) / 2, 0, 0, Math.PI * 2); ctx.stroke(); }
    else { ctx.moveTo(start.x, start.y); ctx.lineTo(p.x, p.y); ctx.stroke(); if (tool === 'arrow') head(start, p); }
  });
  canvas.addEventListener('pointerup', () => { drawing = false; });

  const bar = h('div', { class: 'drawtools' });
  const tools: [Tool, string][] = [['pen', '✎ pisak'], ['arrow', '→ strzałka'], ['line', '╱ linia'], ['rect', '▭ prostokąt'], ['ellipse', '◯ elipsa'], ['text', 'T tekst'], ['eraser', '⌫ gumka']];
  for (const [k, label] of tools) {
    const b = h('button', { class: 'btn small' + (k === tool ? ' sel' : ''), type: 'button' }, label);
    b.dataset.t = k;
    b.addEventListener('click', () => { tool = k; bar.querySelectorAll<HTMLElement>('[data-t]').forEach(x => x.classList.toggle('sel', x.dataset.t === k)); });
    bar.append(b);
  }
  for (const c of ['#1d2330', '#2f6fde', '#d64545', '#1f9d55']) {
    const b = h('button', { class: 'btn small', type: 'button', style: `color:${c}` }, '●');
    b.addEventListener('click', () => { color = c; });
    bar.append(b);
  }
  const undo = h('button', { class: 'btn small', type: 'button' }, '↶ cofnij');
  undo.addEventListener('click', () => { const s = history.pop(); if (s) ctx.putImageData(s, 0, 0); });
  const wipe = h('button', { class: 'btn small', type: 'button' }, 'wyczyść');
  wipe.addEventListener('click', () => { history.push(ctx.getImageData(0, 0, canvas.width, canvas.height)); clear(); });
  bar.append(undo, wipe, h('a', { class: 'btn small', href: 'https://excalidraw.com/', target: '_blank', rel: 'noopener' }, 'Excalidraw ↗'));
  return h('div', null, bar, canvas);
}

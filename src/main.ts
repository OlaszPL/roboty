import 'katex/dist/katex.min.css';
import './style.css';
import { h, shuffle, store, imgSrc, slideSrc, math } from './util';
import { render } from './engine';
import { BAZA } from './data/baza';
import { CATEGORIES } from './pewniaczki';
import { GALLERY, DOCS } from './data/gallery';
import type { Question, Controller, Ref } from './types';
import SLIDES from './data/slides.json';

/** Opublikowane strony (tylko te, do których odsyłają zadania i ściąga). */
const AVAIL = SLIDES as Record<string, number[]>;
const pagesOf = (doc: string): number[] => AVAIL[doc] ?? [];

/* ---------- dane trybu „Generowane” ---------- */
const genModules = import.meta.glob<{ default: Question[] }>('./data/gen/*.json', { eager: true });
const GEN: Question[] = Object.values(genModules).flatMap(m => m.default).map(q =>
  (q.type === 'single' || q.type === 'multi') ? { ...q, shuffle: true } : q);
const TOPICS = [...new Set(GEN.map(q => q.topic ?? 'Inne'))].sort();

const app = document.getElementById('app')!;

/* ---------- modal ze slajdem ---------- */
const modal = document.getElementById('modal')!;
const modalImg = document.getElementById('modal-img') as HTMLImageElement;
const modalTitle = document.getElementById('modal-title')!;
let modalRef: { doc: string; page: number } | null = null;

function openSlide(doc: string, page: number): void {
  const d = DOCS.find(x => x.id === doc);
  modalRef = { doc, page };
  modalImg.src = slideSrc(doc, page);
  const list = pagesOf(doc), k = list.indexOf(page);
  modalTitle.textContent = `${doc}${d ? ' · ' + d.name : ''} · s. ${page}${k >= 0 ? `  (${k + 1} z ${list.length} wybranych)` : ''}`;
  modal.classList.remove('hidden');
}
/** Poprzedni/następny opublikowany slajd tego dokumentu. */
function stepSlide(dir: 1 | -1): void {
  if (!modalRef) return;
  const list = pagesOf(modalRef.doc);
  const next = dir > 0 ? list.find(p => p > modalRef!.page) : [...list].reverse().find(p => p < modalRef!.page);
  if (next) openSlide(modalRef.doc, next);
}
function openImage(src: string, title = ''): void {
  const m = src.match(/^([WL]\d+)\/p(\d+)$/);
  if (m) { openSlide(m[1], +m[2]); return; }
  modalRef = null; modalImg.src = imgSrc(src); modalTitle.textContent = title;
  modal.classList.remove('hidden');
}
const closeModal = () => modal.classList.add('hidden');
modal.addEventListener('click', e => {
  const act = (e.target as HTMLElement).closest<HTMLElement>('[data-act]')?.dataset.act;
  if (act === 'modal-close' || e.target === modal) closeModal();
  if (act === 'slide-prev' && modalRef) stepSlide(-1);
  if (act === 'slide-next' && modalRef) stepSlide(1);
});

function refButtons(refs: Ref[] | undefined, label = 'Slajd'): HTMLElement {
  const box = h('div', { class: 'refs' });
  (refs ?? []).forEach(r => {
    const b = h('button', { class: 'btn small', type: 'button' }, `📄 ${label} ${r.doc} s. ${r.page}`);
    b.addEventListener('click', () => openSlide(r.doc, r.page));
    box.append(b);
  });
  return box;
}

/* ---------- quiz ---------- */
interface Result { q: Question; got: number; max: number }
let keyHandler: ((e: KeyboardEvent) => void) | null = null;

function runQuiz(title: string, questions: Question[], back: string): void {
  let idx = 0, ctrl: Controller | null = null, checked = false, grade: number | null = null;
  const results: Result[] = [];
  const pts = (q: Question) => q.points ?? 1;
  const total = questions.reduce((s, q) => s + pts(q), 0);

  app.innerHTML = '';
  const head = h('div', { class: 'qhead' });
  const prog = h('div', { class: 'progress' }, h('div'));
  const card = h('div', { class: 'card' });
  const qroot = h('div');
  const fb = h('div');
  card.append(qroot, fb);
  app.append(head, prog, card);

  const bar = h('div', { class: 'bottombar' });
  const live = h('span', { class: 'score-live' });
  const endBtn = h('button', { class: 'btn', type: 'button' }, 'Zakończ');
  const main = h('button', { class: 'btn primary bigbtn', type: 'button' }, 'Sprawdź');
  bar.append(h('div', { class: 'inner' }, live, h('span', { class: 'spacer' }), endBtn, main));
  app.append(bar);

  const got = () => results.reduce((s, r) => s + r.got, 0);
  const maxSoFar = () => results.reduce((s, r) => s + r.max, 0);
  const fmtP = (x: number) => String(Math.round(x * 100) / 100).replace('.', ',');

  function updateLive(): void {
    live.textContent = `Punkty: ${fmtP(got())} / ${fmtP(maxSoFar())}   (zadanie ${idx + 1} z ${questions.length}, max ${fmtP(total)})`;
    (prog.firstChild as HTMLElement).style.width = `${100 * (idx + (checked ? 1 : 0)) / questions.length}%`;
  }

  function show(): void {
    const q = questions[idx];
    checked = false; grade = null;
    head.innerHTML = '';
    head.append(h('b', null, title), h('span', { class: 'chip' }, `${idx + 1} / ${questions.length}`));
    if (q.source) head.append(h('span', { class: 'chip' }, q.source));
    if (q.topic) head.append(h('span', { class: 'chip' }, q.topic));
    head.append(h('span', { class: 'chip' }, `${fmtP(pts(q))} pkt`));
    fb.innerHTML = '';
    ctrl = render(q, qroot);
    main.textContent = 'Sprawdź'; main.disabled = false;
    updateLive();
    window.scrollTo({ top: 0 });
  }

  function finishGrade(frac: number): void {
    const q = questions[idx];
    results.push({ q, got: pts(q) * frac, max: pts(q) });
    updateLive();
  }

  function check(): void {
    const q = questions[idx];
    const r = ctrl!.check();
    checked = true;
    fb.innerHTML = '';
    const box = h('div', { class: 'feedback' });
    if (r.frac === null) {
      // samoocena
      box.classList.add('part');
      if (q.type === 'self') {
        box.append(h('div', { class: 'score' }, 'Wzorcowa odpowiedź'), h('div', { class: 'model', html: q.modelAnswer }));
        (q.refImages ?? []).forEach(src => {
          const img = h('img', { src: imgSrc(src), alt: '', loading: 'lazy' });
          img.addEventListener('click', () => openImage(src));
          box.append(h('div', { class: 'model' }, img));
        });
      }
      const sg = h('div', { class: 'selfgrade' }, h('b', null, 'Oceń się:'));
      const opts: [number, string][] = [[0, '0 · źle'], [0.5, '½ · częściowo'], [1, '1 · dobrze']];
      opts.forEach(([v, label], i) => {
        const b = h('button', { class: 'btn', type: 'button' }, label);
        b.dataset.k = String(i);
        b.addEventListener('click', () => {
          grade = v;
          sg.querySelectorAll('.btn').forEach(x => x.classList.toggle('sel', x === b));
          main.disabled = false;
        });
        sg.append(b);
      });
      sg.append(h('span', { class: 'muted small' }, 'klawisze 0 / 1 / 2'));
      box.append(sg);
      main.disabled = true;
    } else {
      const p = pts(q) * r.frac;
      box.classList.add(r.frac === 1 ? 'ok' : r.frac === 0 ? 'bad' : 'part');
      box.append(h('div', { class: 'score' }, `${r.frac === 1 ? '✓ Dobrze' : r.frac === 0 ? '✗ Źle' : '◐ Częściowo'}: ${fmtP(p)} / ${fmtP(pts(q))} pkt`));
      finishGrade(r.frac);
    }
    if (q.explanation) box.append(h('div', { class: 'model', html: q.explanation }));
    box.append(refButtons(q.refs));
    fb.append(box);
    math(fb);
    requestAnimationFrame(() => {
      const r = box.getBoundingClientRect();
      if (r.top > window.innerHeight - 140) window.scrollBy({ top: r.top - window.innerHeight / 2, behavior: 'smooth' });
    });
    main.textContent = idx + 1 < questions.length ? 'Dalej' : 'Wyniki';
    updateLive();
  }

  function next(): void {
    if (grade !== null) finishGrade(grade);
    if (idx + 1 < questions.length) { idx++; show(); } else finish();
  }

  function primary(): void {
    if (main.disabled) return;
    if (!checked) check(); else next();
  }

  function finish(): void {
    cleanup();
    showResults(title, results, questions, back);
  }

  main.addEventListener('click', primary);
  endBtn.addEventListener('click', () => { if (checked && grade !== null) finishGrade(grade); finish(); });

  keyHandler = e => {
    if (!modal.classList.contains('hidden')) {
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowLeft' && modalRef) stepSlide(-1);
      if (e.key === 'ArrowRight' && modalRef) stepSlide(1);
      return;
    }
    const tag = (e.target as HTMLElement).tagName;
    if (e.key === 'Enter' && tag !== 'TEXTAREA' && !e.shiftKey) { e.preventDefault(); primary(); return; }
    if (tag === 'INPUT' && (e.target as HTMLInputElement).type === 'text' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!checked && /^[1-9]$/.test(e.key)) ctrl?.key?.(+e.key);
    if (checked && main.disabled === true || (checked && /^[012]$/.test(e.key))) {
      const b = fb.querySelector<HTMLElement>(`.selfgrade .btn[data-k="${e.key}"]`);
      b?.click();
    }
  };
  document.addEventListener('keydown', keyHandler);

  function cleanup(): void {
    if (keyHandler) document.removeEventListener('keydown', keyHandler);
    keyHandler = null;
    bar.remove();
  }
  currentCleanup = cleanup;
  show();
}

function showResults(title: string, results: Result[], all: Question[], back: string): void {
  const got = results.reduce((s, r) => s + r.got, 0), max = results.reduce((s, r) => s + r.max, 0);
  const pct = max ? Math.round(100 * got / max) : 0;
  const wrong = results.filter(r => r.got < r.max - 1e-9).map(r => r.q);
  const hist = store.get<{ t: string; title: string; got: number; max: number }[]>('history', []);
  hist.unshift({ t: new Date().toISOString(), title, got, max }); store.set('history', hist.slice(0, 30));
  app.innerHTML = '';
  const fmtP = (x: number) => String(Math.round(x * 100) / 100).replace('.', ',');
  const list = h('div', { class: 'results-list' }, ...results.map((r, i) => h('div', { class: 'r' },
    h('span', null, `${i + 1}.`), h('span', { html: (r.q.source ? r.q.source + ': ' : '') + excerpt(stripHtml(r.q.prompt ?? (r.q as { text?: string }).text ?? r.q.id)) }),
    h('span', { class: 'pts', style: `color:var(${r.got >= r.max - 1e-9 ? '--ok' : r.got > 0 ? '--warn' : '--bad'})` }, `${fmtP(r.got)} / ${fmtP(r.max)}`))));
  const again = h('button', { class: 'btn primary', type: 'button' }, 'Jeszcze raz');
  again.addEventListener('click', () => runQuiz(title, back === 'baza' ? all : shuffle(all), back));
  const redo = h('button', { class: 'btn', type: 'button', disabled: !wrong.length }, `Powtórz błędne (${wrong.length})`);
  redo.addEventListener('click', () => runQuiz(title + ' · błędne', wrong, back));
  app.append(h('h1', null, `Wynik: ${fmtP(got)} / ${fmtP(max)} pkt (${pct}%)`),
    h('p', { class: 'muted' }, `${title} · rozwiązane zadania: ${results.length} z ${all.length}`),
    h('div', { class: 'row' }, again, redo, h('a', { class: 'btn', href: '#/' }, 'Wróć do trybów')),
    h('h2', null, 'Zadania'), list);
  math(list);
}
const stripHtml = (s: string) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
/** Skraca do ok. `max` znaków na granicy słowa, nigdy w środku wzoru $…$, żeby KaTeX mógł go wyrenderować. */
function excerpt(s: string, max = 140): string {
  if (s.length <= max) return s;
  let inMath = false, cut = -1;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '$' && s[i - 1] !== '\\') inMath = !inMath;
    else if (s[i] === ' ' && !inMath) { if (i > max) break; cut = i; }
  }
  return cut > 0 ? s.slice(0, cut).replace(/[,;:]$/, '') + '…' : s;
}

/* ---------- ekrany ---------- */
let currentCleanup: (() => void) | null = null;

function home(): void {
  app.innerHTML = '';
  const n24 = BAZA.filter(q => q.id.startsWith('k24')).length, n23 = BAZA.filter(q => q.id.startsWith('k23')).length;
  const baza = h('div', { class: 'card mode-card' },
    h('h2', null, '1. Baza'),
    h('p', null, `Wszystkie zadania z dwóch kolokwiów po kolei (${n24} z 2024/2025 z UPeL i ${n23} z 2023 z papieru), z punktacją i wyjaśnieniem. Rysunki rysujesz w notatniku i oceniasz się sam po zobaczeniu wzorca.`),
    h('div', { class: 'row' },
      link('Oba kolokwia', () => runQuiz('Baza: oba kolokwia', BAZA, 'baza'), true),
      link('2024/2025', () => runQuiz('Baza: 2024/2025', BAZA.filter(q => q.id.startsWith('k24')), 'baza')),
      link('2023', () => runQuiz('Baza: 2023', BAZA.filter(q => q.id.startsWith('k23')), 'baza'))));
  const pew = h('div', { class: 'card mode-card' },
    h('h2', null, '2. Pewniaczki'),
    h('p', null, 'Wszystkie kombinacje powtarzalnych zadań: koła (różnicowy, omni, mecanum), klasyfikacja czujników, COT, A*, Wavefront, dalmierze, mapy, stopnie swobody. Każde uruchomienie losuje nowe warianty.'),
    h('a', { class: 'btn primary', href: '#/pewniaczki' }, 'Wybierz kategorie'));
  const gen = h('div', { class: 'card mode-card' },
    h('h2', null, '3. Generowane'),
    h('p', null, `${GEN.length} zadań na wzór kolokwiów, opartych na konkretnych slajdach wykładów i labów: inne dane, inne roboty, inne pytania.`),
    h('a', { class: 'btn primary', href: '#/generowane' }, 'Wybierz tematy'));
  app.append(h('h1', null, 'Powtórka PARM'), h('p', { class: 'muted' }, 'Enter = Sprawdź / Dalej · 1–9 = wybór odpowiedzi (a = 1, b = 2…) · 0/1/2 = samoocena · ←/→ w podglądzie slajdu.'),
    h('div', { class: 'grid-modes' }, baza, pew, gen));
  const hist = store.get<{ t: string; title: string; got: number; max: number }[]>('history', []);
  if (hist.length) app.append(h('h2', null, 'Ostatnie wyniki'), h('div', { class: 'results-list' }, ...hist.slice(0, 8).map(x =>
    h('div', { class: 'r' }, h('span', null, new Date(x.t).toLocaleString('pl-PL')), h('span', null, x.title), h('span', { class: 'pts' }, `${Math.round(100 * x.got / (x.max || 1))}%`)))));
}
function link(label: string, fn: () => void, primary = false): HTMLElement {
  const b = h('button', { class: 'btn' + (primary ? ' primary' : ''), type: 'button' }, label);
  b.addEventListener('click', fn);
  return b;
}

function countSelect(): HTMLSelectElement {
  return h('select', null, ...[['20', '20 zadań'], ['40', '40 zadań'], ['80', '80 zadań'], ['all', 'wszystkie']].map(([v, l]) => h('option', { value: v }, l)));
}
function takeN<T>(arr: T[], v: string): T[] { return v === 'all' ? arr : arr.slice(0, +v); }

function pewSetup(): void {
  app.innerHTML = '';
  const saved = store.get<string[]>('pew-cats', CATEGORIES.map(c => c.key));
  const boxes = CATEGORIES.map(c => {
    const cb = h('input', { type: 'checkbox' }); cb.checked = saved.includes(c.key); cb.dataset.k = c.key;
    const slides = h('div', { class: 'refs' });
    c.slides.forEach(r => { const b = h('button', { class: 'btn small', type: 'button' }, `📄 ${r.doc} s. ${r.page}`); b.addEventListener('click', () => openSlide(r.doc, r.page)); slides.append(b); });
    return { cb, el: h('div', { class: 'card', style: 'padding:12px' }, h('label', { class: 'chk' }, cb, h('b', null, c.name)), h('div', { class: 'muted small' }, c.desc), slides) };
  });
  const cnt = countSelect();
  const start = link('Start', () => {
    const keys = boxes.filter(b => b.cb.checked).map(b => b.cb.dataset.k!);
    store.set('pew-cats', keys);
    // przeplatanie kategorii po równo, żeby duże kategorie nie zdominowały zestawu
    const pools = CATEGORIES.filter(c => keys.includes(c.key)).map(c => shuffle(c.gen()));
    const qs: Question[] = [];
    while (pools.some(p => p.length)) for (const p of shuffle(pools)) { const q = p.pop(); if (q) qs.push(q); }
    if (qs.length) runQuiz('Pewniaczki', takeN(qs, cnt.value), 'pewniaczki');
  }, true);
  const all = link('Zaznacz wszystkie', () => boxes.forEach(b => { b.cb.checked = true; }));
  const none = link('Odznacz', () => boxes.forEach(b => { b.cb.checked = false; }));
  app.append(h('h1', null, 'Pewniaczki'), h('p', { class: 'muted' }, 'Wybierz kategorie. Przy każdej możesz podejrzeć slajdy źródłowe.'),
    h('div', { class: 'row' }, all, none, h('span', { class: 'spacer' }), cnt, start),
    h('div', { class: 'grid-modes', style: 'margin-top:12px' }, ...boxes.map(b => b.el)));
}

function genSetup(): void {
  app.innerHTML = '';
  const saved = store.get<string[]>('gen-topics', TOPICS);
  const boxes = TOPICS.map(t => {
    const cb = h('input', { type: 'checkbox' }); cb.checked = saved.includes(t); cb.dataset.t = t;
    return { cb, el: h('label', { class: 'chk' }, cb, `${t} (${GEN.filter(q => (q.topic ?? 'Inne') === t).length})`) };
  });
  const cnt = countSelect();
  const start = link('Start', () => {
    const ts = boxes.filter(b => b.cb.checked).map(b => b.cb.dataset.t!);
    store.set('gen-topics', ts);
    const qs = shuffle(GEN.filter(q => ts.includes(q.topic ?? 'Inne')));
    if (qs.length) runQuiz('Generowane', takeN(qs, cnt.value), 'generowane');
  }, true);
  app.append(h('h1', null, 'Generowane'), h('p', { class: 'muted' }, `Zadania w stylu kolokwiów oparte na slajdach (${GEN.length}). Kolejność jest losowa.`),
    h('div', { class: 'card' }, ...boxes.map(b => b.el)),
    h('div', { class: 'row', style: 'margin-top:12px' }, link('Wszystkie', () => boxes.forEach(b => { b.cb.checked = true; })), link('Żadne', () => boxes.forEach(b => { b.cb.checked = false; })), h('span', { class: 'spacer' }), cnt, start));
}

function gallery(): void {
  app.innerHTML = '';
  app.append(h('h1', null, 'Ściąga'), h('p', { class: 'muted' }, 'Rysunki, tabele i wykresy, które były na kolokwiach albo mogą się pojawić. Kliknij, aby powiększyć (←/→ przewija slajdy).'));
  GALLERY.forEach(sec => {
    app.append(h('h2', null, sec.name));
    app.append(h('div', { class: 'gal' }, ...sec.items.map(it => {
      const img = h('img', { src: imgSrc(it.img), alt: it.title, loading: 'lazy' });
      img.addEventListener('click', () => openImage(it.img, it.title));
      return h('figure', null, img, h('figcaption', null, h('b', null, it.title), it.doc ? h('span', { class: 'muted' }, ` · ${it.doc} s. ${it.page}`) : null, it.note ? h('div', { class: 'small' }, it.note) : null));
    })));
  });
}

function slides(doc?: string): void {
  app.innerHTML = '';
  const docs = DOCS.filter(d => pagesOf(d.id).length);
  const sel = h('div', { class: 'row' }, ...docs.map(d => h('a', { class: 'btn small' + (d.id === doc ? ' primary' : ''), href: `#/slajdy/${d.id}` }, `${d.id} ${d.name} (${pagesOf(d.id).length})`)));
  app.append(h('h1', null, 'Slajdy i konspekty'), h('p', { class: 'muted' }, 'Tylko strony z treścią, do których odsyłają zadania i ściąga.'), sel);
  const d = docs.find(x => x.id === doc);
  if (!d) { app.append(h('p', { class: 'muted' }, 'Wybierz dokument.')); return; }
  app.append(h('h2', null, `${d.id} · ${d.name}`), h('div', { class: 'gal' }, ...pagesOf(d.id).map(p => {
    const img = h('img', { src: slideSrc(d.id, p), alt: `s. ${p}`, loading: 'lazy' });
    img.addEventListener('click', () => openSlide(d.id, p));
    return h('figure', null, img, h('figcaption', { class: 'muted' }, `s. ${p}`));
  })));
}

/* ---------- routing ---------- */
function route(): void {
  currentCleanup?.(); currentCleanup = null;
  closeModal();
  const [, a, b] = location.hash.split('/');
  if (a === 'pewniaczki') pewSetup();
  else if (a === 'generowane') genSetup();
  else if (a === 'sciaga') gallery();
  else if (a === 'slajdy') slides(b);
  else home();
  window.scrollTo({ top: 0 });
}
window.addEventListener('hashchange', route);
// klik w link do bieżącego hasha (np. „Tryby” w trakcie quizu) też ma przełączyć ekran
document.querySelector('.topbar')!.addEventListener('click', e => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
  if (a && a.getAttribute('href') === (location.hash || '#/')) { e.preventDefault(); route(); }
});
document.addEventListener('keydown', e => {
  if (keyHandler || modal.classList.contains('hidden')) return;
  if (e.key === 'Escape') closeModal();
  if (e.key === 'ArrowLeft' && modalRef) stepSlide(-1);
  if (e.key === 'ArrowRight' && modalRef) stepSlide(1);
});
route();

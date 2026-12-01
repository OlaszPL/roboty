/* Renderowanie i sprawdzanie zadań. Każdy typ zwraca kontroler z metodą check(). */
import { h, shuffle, norm, parseNum, fmt, math, imgSrc, dnd, token, drawpad } from './util';
import * as Grid from './grid';
import * as Wheels from './wheels';
import type { Question, Controller } from './types';

function imgOrText(s: string): HTMLElement {
  if (s.startsWith('img:')) return h('img', { src: imgSrc(s.slice(4)), alt: '', loading: 'lazy' });
  return h('span', { html: s });
}

/** Zamienia {i} w tekście (HTML) na elementy zwrócone przez make(i). */
function fillSlots<T extends HTMLElement>(container: HTMLElement, text: string, make: (i: number) => T): Record<number, T> {
  container.innerHTML = text.replace(/\{(\d+)\}/g, '<span data-slot="$1"></span>');
  const map: Record<number, T> = {};
  container.querySelectorAll<HTMLElement>('span[data-slot]').forEach(s => {
    const i = +s.dataset.slot!; const el = make(i); map[i] = el; s.replaceWith(el);
  });
  return map;
}

function mark(el: HTMLElement, ok: boolean, correct?: string): void {
  el.classList.add(ok ? 'ok-mark' : 'bad-mark');
  if (!ok && correct) el.after(h('span', { class: 'corr' }, '✓ ' + correct));
}

const asList = (a: string | string[]): string[] => Array.isArray(a) ? a : [a];

function bankOf(values: string[], keepOrder = false, big = false): HTMLElement {
  const uniq = [...new Set(values)];
  return h('div', { class: 'bank' }, ...(keepOrder ? uniq : shuffle(uniq)).map(v => token(v, big)));
}

function choice(q: Extract<Question, { type: 'single' | 'multi' }>, root: HTMLElement): Controller {
  const multi = q.type === 'multi';
  const order = q.shuffle ? shuffle(q.options.map((_, i) => i)) : q.options.map((_, i) => i);
  const name = 'q' + Math.random().toString(36).slice(2);
  const box = h('div', { class: 'opts' });
  const inputs: HTMLInputElement[] = [];
  order.forEach((oi, k) => {
    const inp = h('input', { type: multi ? 'checkbox' : 'radio', name });
    inp.dataset.oi = String(oi);
    inputs.push(inp);
    box.append(h('label', { class: 'opt' }, inp, h('span', { class: 'key', title: `klawisz ${k + 1}` }, String.fromCharCode(97 + k) + '.'), imgOrText(q.options[oi])));
  });
  if (multi) root.append(h('div', { class: 'muted small' }, 'Zaznacz wszystkie poprawne odpowiedzi.'));
  root.append(box);
  return {
    key(n) { const inp = inputs[n - 1]; if (!inp || inp.disabled) return; inp.checked = multi ? !inp.checked : true; },
    check() {
      const ans = q.type === 'multi' ? q.answer : [q.answer];
      let good = 0, bad = 0;
      inputs.forEach(inp => {
        inp.disabled = true;
        const isAns = ans.includes(+inp.dataset.oi!), lab = inp.closest('.opt')!;
        if (isAns) lab.classList.add('ok');
        if (inp.checked && isAns) good++;
        if (inp.checked && !isAns) { bad++; lab.classList.add('bad'); }
      });
      return { frac: multi ? Math.max(0, (good - bad) / ans.length) : (good === 1 && bad === 0 ? 1 : 0) };
    }
  };
}

function build(q: Question, root: HTMLElement): Controller {
  switch (q.type) {
    case 'single':
    case 'multi':
      return choice(q, root);

    case 'cloze-select': {
      const div = h('div', { class: 'cloze' });
      const sels = fillSlots<HTMLSelectElement | HTMLInputElement>(div, q.text, i => {
        const b = q.blanks[i];
        if (!b.options) return h('input', { type: 'text', autocomplete: 'off', size: 16 });
        const opts = q.shuffleOptions ? shuffle(b.options) : b.options;
        return h('select', null, h('option', { value: '' }, 'Wybierz…'), ...opts.map(o => h('option', { value: o }, o)));
      });
      root.append(div);
      return {
        check() {
          let ok = 0;
          q.blanks.forEach((b, i) => {
            const s = sels[i]; s.disabled = true;
            // Z listy porównujemy dokładnie (norm usuwa nawiasy, a opcje mogą różnić się tylko nimi); wpisane luźno.
            const eq = b.options ? (a: string) => a === s.value : (a: string) => norm(a) === norm(s.value);
            const g = [b.answer, ...(b.accept ?? [])].some(eq);
            if (g) ok++; mark(s, g, b.answer);
          });
          return { frac: ok / q.blanks.length };
        }
      };
    }

    case 'cloze-drag': {
      const div = h('div', { class: 'cloze' });
      const gaps = fillSlots(div, q.text, () => h('span', { class: 'gap' }));
      const wrap = h('div', null, div, bankOf([...q.answers.map(a => asList(a)[0]), ...(q.distractors ?? [])], q.keepBankOrder));
      root.append(wrap);
      const d = dnd(wrap, { reuse: q.reuse });
      return {
        check() {
          d.lock(); let ok = 0;
          q.answers.forEach((a, i) => {
            const acc = asList(a); const g = acc.some(x => norm(x) === norm(gaps[i].dataset.val)); if (g) ok++;
            mark(gaps[i], g, acc[0]);
          });
          return { frac: ok / q.answers.length };
        }
      };
    }

    case 'cloze-text': {
      const div = h('div', { class: 'cloze' });
      const inps = fillSlots(div, q.text, () => h('input', { type: 'text', autocomplete: 'off', size: 16 }));
      root.append(div);
      return {
        check() {
          let ok = 0;
          q.answers.forEach((a, i) => {
            const acc = asList(a); const inp = inps[i]; inp.disabled = true;
            const g = acc.some(v => norm(v) === norm(inp.value)); if (g) ok++;
            mark(inp, g, acc[0]);
          });
          return { frac: ok / q.answers.length };
        }
      };
    }

    case 'numeric': {
      const inp = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', size: 12 });
      const row = h('div', { class: 'row' }, h('span', null, 'Odpowiedź:'), inp, q.unit ? h('span', { class: 'muted' }, q.unit) : null);
      root.append(row);
      setTimeout(() => inp.focus(), 0);
      return {
        check() {
          inp.disabled = true;
          const x = parseNum(inp.value);
          const tol = q.tolerance ?? Math.max(0.01, Math.abs(q.answer) * 0.01);
          const g = [q.answer, ...(q.alsoAccept ?? [])].some(a => Math.abs(x - a) <= tol + 1e-9);
          mark(inp, g);
          if (!g) row.append(h('span', { class: 'corr' }, '✓ ' + fmt(q.answer) + (q.unit ? ' ' + q.unit : '')));
          return { frac: g ? 1 : 0 };
        }
      };
    }

    case 'order': {
      let items = q.items.map((t, i) => ({ t, i }));
      do { items = shuffle(items); } while (items.length > 1 && items.every((x, k) => x.i === k));
      const list = h('div', { class: 'order-list' });
      let locked = false;
      const draw = (): void => {
        list.innerHTML = '';
        items.forEach((it, k) => {
          const up = h('button', { class: 'btn small', type: 'button', disabled: locked || k === 0 }, '▲');
          const down = h('button', { class: 'btn small', type: 'button', disabled: locked || k === items.length - 1 }, '▼');
          up.addEventListener('click', () => { [items[k - 1], items[k]] = [items[k], items[k - 1]]; draw(); });
          down.addEventListener('click', () => { [items[k + 1], items[k]] = [items[k], items[k + 1]]; draw(); });
          const row = h('div', { class: 'order-item' }, h('span', { class: 'handle' }, '⋮⋮'), h('span', { class: 'muted small' }, (k + 1) + '.'), h('span', { class: 'txt', html: it.t }), up, down);
          row.dataset.k = String(k);
          list.append(row);
        });
      };
      list.addEventListener('pointerdown', e => {
        if (locked || !(e.target as HTMLElement).closest('.handle')) return;
        let from = +((e.target as HTMLElement).closest<HTMLElement>('.order-item')!.dataset.k!);
        e.preventDefault();
        const move = (ev: PointerEvent) => {
          const over = (document.elementFromPoint(ev.clientX, ev.clientY) as HTMLElement | null)?.closest<HTMLElement>('.order-item');
          if (over && list.contains(over)) {
            const to = +over.dataset.k!;
            if (to !== from) { const [x] = items.splice(from, 1); items.splice(to, 0, x); from = to; draw(); }
          }
        };
        const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
        window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
      });
      draw();
      if (q.orderLabel) root.append(h('div', { class: 'muted small' }, 'Kolejność: ' + q.orderLabel + '. Przeciągnij za ⋮⋮ albo użyj ▲▼.'));
      root.append(list);
      return {
        check() {
          locked = true; draw();
          let ok = 0;
          [...list.children].forEach((row, k) => {
            const g = items[k].i === k; if (g) ok++;
            row.classList.add(g ? 'ok-mark' : 'bad-mark');
            if (!g) row.append(h('span', { class: 'corr' }, '✓ poz. ' + (items[k].i + 1)));
          });
          root.append(h('div', { class: 'feedback small' }, h('b', null, 'Poprawna kolejność: '), h('span', { html: q.items.join(' → ') })));
          return { frac: ok / items.length };
        }
      };
    }

    case 'match': {
      const all = [...new Set([...q.pairs.map(p => p[1]), ...(q.distractors ?? [])])];
      const rights = all.every(r => /^\d+$/.test(r)) ? all.sort((a, b) => +a - +b) : shuffle(all);
      const rows = q.shuffle === false ? q.pairs : shuffle(q.pairs);
      const tbl = h('table', { class: 'match-table' });
      const sels = rows.map(p => {
        const s = h('select', null, h('option', { value: '' }, 'Wybierz…'), ...rights.map(r => h('option', { value: r }, r)));
        tbl.append(h('tr', null, h('td', null, imgOrText(p[0])), h('td', null, s)));
        return { s, a: p[1] };
      });
      root.append(tbl);
      return {
        check() {
          let ok = 0;
          sels.forEach(({ s, a }) => { s.disabled = true; const g = s.value === a; if (g) ok++; mark(s, g, a); });
          return { frac: ok / sels.length };
        }
      };
    }

    case 'imgdrop': {
      const box = h('div', { class: 'imgdrop' }, h('img', { src: imgSrc(q.img), alt: '' }));
      const gaps = q.zones.map(z => { const g = h('span', { class: 'gap', style: `left:${z.x}%;top:${z.y}%;width:${z.w}%;height:${z.h}%` }); box.append(g); return g; });
      const wrap = h('div', null, box, bankOf([...q.zones.map(z => z.answer), ...(q.distractors ?? [])]));
      root.append(wrap);
      const d = dnd(wrap, { reuse: q.reuse });
      return {
        check() {
          d.lock(); let ok = 0;
          q.zones.forEach((z, i) => {
            const g = norm(gaps[i].dataset.val) === norm(z.answer); if (g) ok++;
            gaps[i].classList.add(g ? 'ok-mark' : 'bad-mark');
            if (!g) gaps[i].innerHTML = `<s style="opacity:.6">${gaps[i].dataset.val || '∅'}</s>&nbsp;${z.answer}`;
          });
          return { frac: ok / q.zones.length };
        }
      };
    }

    case 'grid': {
      const G = q.grid;
      const res = G.mode === 'wavefront' ? Grid.wavefront(G.map) : Grid.astar(G.map, G);
      const { el, inputs } = Grid.render(G.map, res, { start: G.startLabel, goal: G.goalLabel });
      root.append(el);
      if (G.tokens) {
        const bank = bankOf(Array.from({ length: G.tokens }, (_, i) => String(i + 1)), true);
        root.append(bank, h('div', { class: 'muted small' }, 'Wpisuj liczby z klawiatury (←/→ przełącza komórki) albo kliknij komórkę i żeton.'));
        let target: HTMLInputElement | null = null;
        el.addEventListener('focusin', e => { if ((e.target as HTMLElement).tagName === 'INPUT') target = e.target as HTMLInputElement; });
        bank.addEventListener('click', e => {
          const t = (e.target as HTMLElement).closest<HTMLElement>('.token');
          if (t && target && !target.disabled) { target.value = t.dataset.val!; const k = inputs.indexOf(target); (inputs[k + 1] ?? target).focus(); }
        });
      }
      setTimeout(() => inputs[0]?.focus(), 0);
      return {
        check() {
          let ok = 0;
          inputs.forEach(inp => {
            inp.disabled = true;
            const g = parseNum(inp.value) === +inp.dataset.answer!; if (g) ok++;
            inp.classList.add(g ? 'ok-mark' : 'bad-mark');
            if (!g) {
              inp.title = `Twoja odpowiedź: ${inp.value || 'puste'}, poprawnie: ${inp.dataset.answer}`;
              inp.after(h('div', { class: 'corr' }, '✓ ' + inp.dataset.answer!));
            }
          });
          return { frac: inputs.length ? ok / inputs.length : 1 };
        }
      };
    }

    case 'wheels': {
      const row = h('div', { class: 'wheels-row' });
      q.robots.forEach(r => row.append(Wheels.figure(r.kind, r.motion, { caption: r.caption })));
      const wrap = h('div', null, row, bankOf(Wheels.TOKENS, true, true));
      root.append(wrap);
      const d = dnd(wrap, { reuse: true });
      return {
        check() {
          d.lock(); let ok = 0, n = 0;
          row.querySelectorAll<HTMLElement>('.wheel-fig').forEach(fig => {
            const bad: string[] = [];
            fig.querySelectorAll<HTMLElement>('.gap[data-answer]').forEach(g => {
              n++; const good = g.dataset.val === g.dataset.answer; if (good) ok++;
              g.classList.add(good ? 'ok-mark' : 'bad-mark');
              if (!good) {
                const was = g.dataset.val || 'puste';
                bad.push(`${g.title.replace(/^koło /, '')}: ${was} → <b>${g.dataset.answer}</b>`);
                g.innerHTML = `<span class="was">${g.dataset.val || '–'}</span><span class="fix">${g.dataset.answer}</span>`;
                g.title = `Twoja odpowiedź: ${was}, poprawnie: ${g.dataset.answer}`;
              }
            });
            if (bad.length) fig.append(h('div', { class: 'wheel-bad', html: bad.join('<br>') }));
          });
          return { frac: ok / n };
        }
      };
    }

    case 'self': {
      if (q.draw) root.append(drawpad());
      else if (q.textarea !== false) root.append(h('textarea', { class: 'selfta', rows: 4, placeholder: 'Twoja odpowiedź (dla siebie; ocenisz ją sam po sprawdzeniu)…' }));
      return {
        needsGrade: true,
        check() { root.querySelectorAll('textarea').forEach(t => { t.disabled = true; }); return { frac: null }; }
      };
    }
  }
}

/** Renderuje zadanie w root i zwraca kontroler. */
export function render(q: Question, root: HTMLElement): Controller {
  root.innerHTML = '';
  if (q.prompt) root.append(h('div', { class: 'qprompt', html: q.prompt }));
  if (q.fig) root.append(Wheels.figure(q.fig.kind, q.fig.motion, { given: true, caption: Wheels.KINDS[q.fig.kind].name }));
  if (q.image) root.append(h('div', { style: 'margin:6px 0 12px' }, h('img', { class: 'qimg', src: imgSrc(q.image), alt: '', style: q.imageWidth ? `max-width:${q.imageWidth}` : null })));
  const body = h('div');
  root.append(body);
  const ctrl = build(q, body);
  math(root);
  return ctrl;
}

/*
 * Publikujemy tylko slajdy, do których odsyłają zadania i ściąga.
 * `pnpm slides:prune` (WRITE=1) zapisuje src/data/slides.json i usuwa z public/ pozostałe strony.
 * Zwykłe `pnpm test` sprawdza, że lista jest aktualna i kompletna.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, writeFileSync, readdirSync, existsSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { BAZA } from '../src/data/baza';
import { GALLERY } from '../src/data/gallery';
import { CATEGORIES } from '../src/pewniaczki';
import { KINDS } from '../src/wheels';
import type { Question } from '../src/types';

const ROOT = join(__dirname, '..');
const SLIDES = join(ROOT, 'public/assets/slides');
const MANIFEST = join(ROOT, 'src/data/slides.json');
const GEN_DIR = join(ROOT, 'src/data/gen');
const GEN: Question[] = readdirSync(GEN_DIR).filter(f => f.endsWith('.json')).flatMap(f => JSON.parse(readFileSync(join(GEN_DIR, f), 'utf8')));
/** Strony, których nigdy nie publikujemy (W00 s. 3: login i hasło do materiałów prowadzącego). */
const FORBIDDEN = new Set(['W00/3']);

function collect(): Record<string, number[]> {
  const set = new Set<string>();
  const addRef = (doc: string, page: number) => set.add(`${doc}/${page}`);
  const addImg = (s?: string) => { const m = s?.replace(/^img:/, '').match(/^([WL]\d+)\/p(\d+)$/); if (m) addRef(m[1], +m[2]); };
  const scan = (q: Question) => {
    q.refs?.forEach(r => addRef(r.doc, r.page));
    addImg(q.image);
    const r = q as unknown as Record<string, unknown>;
    ((r.refImages as string[]) ?? []).forEach(addImg);
    ((r.options as string[]) ?? []).forEach(addImg);
    ((r.pairs as string[][]) ?? []).forEach(p => addImg(p[0]));
  };
  BAZA.forEach(scan); GEN.forEach(scan);
  for (let k = 0; k < 20; k++) CATEGORIES.forEach(c => c.gen().forEach(scan));
  CATEGORIES.forEach(c => c.slides.forEach(r => addRef(r.doc, r.page)));
  Object.values(KINDS).forEach(k => k.refs.forEach(r => addRef(r.doc, r.page)));
  GALLERY.flatMap(s => s.items).forEach(i => addImg(i.img));
  FORBIDDEN.forEach(f => set.delete(f));
  const out: Record<string, number[]> = {};
  [...set].forEach(k => { const [d, p] = k.split('/'); (out[d] ??= []).push(+p); });
  Object.values(out).forEach(a => a.sort((x, y) => x - y));
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })));
}

describe('slajdy publikowane na stronie', () => {
  const wanted = collect();
  if (process.env.WRITE) {
    it('zapisuje listę i usuwa nieużywane strony', () => {
      writeFileSync(MANIFEST, JSON.stringify(wanted, null, 0) + '\n');
      let removed = 0;
      for (const doc of readdirSync(SLIDES)) for (const f of readdirSync(join(SLIDES, doc))) {
        const page = parseInt(f.slice(1), 10);
        if (!wanted[doc]?.includes(page)) { unlinkSync(join(SLIDES, doc, f)); removed++; }
      }
      console.log(`zachowane: ${Object.values(wanted).flat().length}, usunięte: ${removed}`);
    });
    return;
  }
  it('lista slajdów jest aktualna', () => {
    expect(JSON.parse(readFileSync(MANIFEST, 'utf8'))).toEqual(wanted);
  });
  it('każdy slajd z listy istnieje', () => {
    for (const [doc, pages] of Object.entries(wanted)) for (const p of pages)
      expect(existsSync(join(SLIDES, doc, `p${String(p).padStart(3, '0')}.webp`)), `${doc} s.${p}`).toBe(true);
  });
  it('nie publikujemy stron spoza listy ani zabronionych', () => {
    const extra: string[] = [];
    for (const doc of readdirSync(SLIDES)) for (const f of readdirSync(join(SLIDES, doc))) {
      const page = parseInt(f.slice(1), 10);
      if (!wanted[doc]?.includes(page) || FORBIDDEN.has(`${doc}/${page}`)) extra.push(`${doc}/${f}`);
    }
    expect(extra).toEqual([]);
  });
});

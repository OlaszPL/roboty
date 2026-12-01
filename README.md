# PARM: powtórka

Statyczna strona do powtórki przed kolokwium z Programowania autonomicznych robotów mobilnych (AGH).

- **Baza:** 22 zadania z kolokwiów 2024/2025 (UPeL) i 2023 (papier), z odpowiedziami ustalonymi na podstawie pisma odręcznego i slajdów.
- **Pewniaczki:** zadania generowane z danych przy każdym uruchomieniu: koła (różnicowy, omni, mecanum), klasyfikacja czujników, COT, A*, Wavefront, dalmierze, mapy, roboty, stopnie swobody, pętle sterowania.
- **Generowane:** ok. 250 zadań w stylu kolokwiów, opartych na konkretnych slajdach (`src/data/gen/*.json`), sprawdzonych przez niezależnych recenzentów.
- **Ściąga** i **Slajdy:** wszystkie strony wykładów i labów jako obrazy WebP.

Sterowanie: Enter = Sprawdź / Dalej, 1–9 = wybór odpowiedzi, 0/1/2 = samoocena, ←/→ w podglądzie slajdu.

## Uruchomienie

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm test       # walidacja zadań i generatorów
pnpm build      # statyczna strona w dist/
```

## GitHub Pages

1. Utwórz repozytorium i wypchnij ten katalog na gałąź `main`.
2. W repozytorium: **Settings → Pages → Source: GitHub Actions**.
3. Workflow `.github/workflows/deploy.yml` przy każdym pushu na `main` buduje stronę (`pnpm build`) i publikuje `dist/`.

`vite.config.ts` ma `base: './'`, więc strona działa pod dowolnym adresem `https://<user>.github.io/<repo>/`.

## Struktura

- `src/engine.ts`: renderowanie i sprawdzanie typów zadań (wybór, luki z listą/przeciąganiem/wpisywaniem, liczby, kolejność, dopasowanie, obraz z lukami, siatka A*/Wavefront, koła, rysunek z samooceną).
- `src/pewniaczki.ts`: generatory trybu Pewniaczki i dane (czujniki wg Siegwarta, COT z wykresu).
- `src/wheels.ts`, `src/grid.ts`: kinematyka kół i algorytmy na siatce.
- `src/data/baza.ts`, `src/data/gen/*.json`, `src/data/gallery.ts`: zadania i ściąga.
- `tests/validate.test.ts`: struktura wszystkich zadań, wzory KaTeX, zgodność generatorów ze slajdami (mecanum W03 s. 44, A* z kolokwium 2024, Wavefront W05 s. 148, tabela czujników).

# Format zadań (JSON)

Plik wyjściowy: tablica JSON obiektów zadań. Pola wspólne:

```json
{
  "id": "gen-nav-001",
  "topic": "Nawigacja",
  "type": "single",
  "points": 1,
  "prompt": "Treść zadania. Dozwolony prosty HTML (<b>, <i>, <br>, <code>). Wzory w KaTeX: $...$ lub $$...$$.",
  "image": "W05/p040",
  "explanation": "Dlaczego taka odpowiedź (1–4 zdania, konkretnie, z odwołaniem do slajdu).",
  "refs": [{"doc": "W05", "page": 40}]
}
```

- `topic`: dokładnie jedna z wartości: "Podstawy", "Sterowanie", "Lokomocja", "Percepcja", "Nawigacja", "Lokalizacja", "Planowanie", "Grupy robotów", "AI", "Laby".
- `image` (opcjonalne): obraz slajdu pokazany w treści zadania, w formacie "<DOC>/pNNN" (DOC to W00–W07 albo L1, L3, L4, L5, L7, L9, L11, L12, L15, L16, L17, L18). Użyj go, gdy zadanie dotyczy rysunku (np. „co przedstawia ten schemat?”). Obraz NIE może zdradzać odpowiedzi.
- `refs`: 1–3 slajdy, na których jest odpowiedź. Strona = numer strony PDF (taki jak w `_index/.../INDEX.md`).
- `points`: 1 dla prostych, 2–3 dla zadań z kilkoma lukami lub obliczeniami (luka zwykle = 0,5–1 pkt).

## Typy i pola specyficzne

| type | pola | uwagi |
|---|---|---|
| `single` | `options: [str]`, `answer: int` | jedna poprawna (indeks od 0) |
| `multi` | `options: [str]`, `answer: [int]` | kilka poprawnych; w treści napisz „Zaznacz wszystkie poprawne” |
| `cloze-select` | `text: str` z lukami `{0}`, `{1}`…, `blanks: [{options: [str], answer: str}]` | lista rozwijana w każdej luce (jak w UPeL „wybierz brakujące słowa”) |
| `cloze-drag` | `text` z lukami `{i}`, `answers: [str]`, `distractors: [str]` | przeciąganie słów do luk; dodaj 3–6 sensownych dystraktorów |
| `cloze-text` | `text` z lukami `{i}`, `answers: [[str, ...]]` | wpisywanie; podaj akceptowane warianty (bez wielkości liter; polskie znaki opcjonalne są obsługiwane automatycznie) |
| `numeric` | `answer: number`, `tolerance: number` (bezwzględna), `unit: str` | obliczenia; w `explanation` pokaż rachunek |
| `order` | `items: [str]` w POPRAWNEJ kolejności, `orderLabel: str` (np. "od najmniejszego") | układanie w kolejności |
| `match` | `pairs: [[lewa, prawa], ...]`, opcjonalnie `distractors: [str]` (dodatkowe prawe) | dopasowanie listą rozwijaną |
| `self` | `modelAnswer: str` (HTML), `draw: bool`, `refImages: ["W05/p005", ...]` | zadanie otwarte/rysunkowe; użytkownik ocenia się sam po zobaczeniu wzorca |

Dla `cloze-*` pole `text` zastępuje `prompt` jako główna treść; `prompt` zawiera wtedy krótkie polecenie (np. „Uzupełnij zdanie.”).

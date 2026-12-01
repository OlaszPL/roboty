/* Tryb „Pewniaczki”: zadania generowane z danych, każde uruchomienie losuje nowe warianty. */
import type { Question, WheelKind, Ref } from './types';
import { shuffle, pick, randInt, choice } from './util';
import * as Wheels from './wheels';
import * as Grid from './grid';

let seq = 0;
const nid = (p: string) => `pw-${p}-${++seq}`;

/* ======================= KOŁA ======================= */
const KIND_ORDER: WheelKind[] = ['diff', 'omni', 'mecanum'];

function wheelsAll(): Question[] {
  const out: Question[] = [];
  for (const kind of KIND_ORDER) {
    const K = Wheels.KINDS[kind];
    for (const mk of K.motions) {
      const m = Wheels.MOTIONS[mk];
      const ans = Wheels.solve(kind, mk);
      const desc = K.wheels.map(w => `${Wheels.WHEEL_NAMES[w]} ${ans[w]}`).join(', ');
      out.push({
        id: nid('kola'), type: 'wheels', topic: 'Lokomocja', points: 1,
        prompt: `Oznacz prędkości kół (${K.name}), by robot poruszał się zgodnie z przerywaną strzałką: <b>${m.name}</b>.`,
        robots: [{ kind, motion: mk }],
        explanation: `Poprawnie: ${desc}.` + wheelHint(kind),
        refs: K.refs
      });
      // zadanie odwrotne: strzałki kół → ruch
      const others = pick(K.motions.filter(x => x !== mk), 3);
      const opts = shuffle([mk, ...others]);
      out.push({
        id: nid('kola-odw'), type: 'single', topic: 'Lokomocja', points: 1,
        prompt: `Koła robota (${K.name}) obracają się jak na rysunku. Jak porusza się robot?`,
        fig: { kind, motion: mk },
        options: opts.map(o => Wheels.MOTIONS[o].name), answer: opts.indexOf(mk),
        explanation: `Strzałki: ${desc}, czyli ${m.name}.` + wheelHint(kind),
        refs: K.refs
      });
    }
  }
  return out;
}

function wheelHint(kind: WheelKind): string {
  if (kind === 'diff') return ' Napęd różnicowy: równe prędkości = prosto, przeciwne = obrót w miejscu, jedno koło stoi = obrót wokół tego koła.';
  if (kind === 'omni') return ' Koło omni napędza tylko wzdłuż swojej osi toczenia (stycznie do obudowy), w bok swobodnie toczą się rolki; liczy się rzut prędkości robota na kierunek koła.';
  return ' Mecanum (W03 s. 44): do przodu wszystkie ↑; w prawo: lewe przednie ↓, prawe przednie ↑, lewe tylne ↑, prawe tylne ↓; po skosie pracuje tylko jedna przekątna; obrót: lewa strona przeciwnie do prawej. Ruch w bok i po skosie zależy od ustawienia rolek: tu (jak na slajdzie) przedłużone linie rolek tworzą romb wokół robota. Gdyby rolki były odwrócone (linie zbiegają się w środku jak „X”), ruchy w bok i po skosie byłyby odwrotne.';
}

function wheelsMixed(n: number): Question[] {
  return Array.from({ length: n }, () => {
    const robots = KIND_ORDER.flatMap(kind => pick(Wheels.KINDS[kind].motions, kind === 'mecanum' ? 3 : 2).map(motion => ({ kind, motion, caption: Wheels.MOTIONS[motion].name })));
    return {
      id: nid('kola-mix'), type: 'wheels' as const, topic: 'Lokomocja', points: 1,
      prompt: 'Oznacz prędkości kół, by każdy robot poruszał się zgodnie z przerywaną strzałką (jak w zadaniu z kolokwium).',
      robots,
      explanation: 'Wzorce: napęd różnicowy (W03 s. 21), omni (W03 s. 42–43), mecanum (W03 s. 44, L11 s. 2).',
      refs: [{ doc: 'W03', page: 44 }, { doc: 'W03', page: 43 }]
    };
  });
}

/* ======================= CZUJNIKI ======================= */
interface Sensor { n: string; pc: 'P' | 'E'; ap: 'A' | 'P'; m: string; why: string; refs: Ref[] }
const T15: Ref = { doc: 'W04', page: 15 }, T16: Ref = { doc: 'W04', page: 16 };
const SENSORS: Sensor[] = [
  { n: 'Zderzak (wyłącznik kontaktowy)', pc: 'E', ap: 'P', m: 'kontakt z przeszkodą', why: 'wykrywa dotyk przeszkody z otoczenia i nic nie emituje', refs: [T15] },
  { n: 'Bariera optyczna', pc: 'E', ap: 'A', m: 'przerwanie wiązki światła przez obiekt', why: 'sama wysyła wiązkę światła i sprawdza, czy coś ją przerwało', refs: [T15] },
  { n: 'Bezdotykowy czujnik zbliżeniowy', pc: 'E', ap: 'A', m: 'obecność obiektu w pobliżu', why: 'emituje pole lub światło i mierzy reakcję otoczenia', refs: [T15] },
  { n: 'Enkoder szczotkowy', pc: 'P', ap: 'P', m: 'obrót koła lub silnika', why: 'mierzy obrót własnego koła; styki szczotek nie emitują energii do otoczenia', refs: [T15] },
  { n: 'Potencjometr', pc: 'P', ap: 'P', m: 'kąt obrotu osi (położenie)', why: 'mierzy położenie własnej osi; według tabeli pasywny', refs: [T15] },
  { n: 'Resolver (synchro)', pc: 'P', ap: 'A', m: 'kąt obrotu osi', why: 'mierzy obrót własnej osi i jest zasilany sygnałem wzbudzenia, więc aktywny', refs: [T15] },
  { n: 'Enkoder optyczny', pc: 'P', ap: 'A', m: 'obrót koła lub silnika (impulsy)', why: 'mierzy obrót własnego koła (stan robota) i ma własne źródło światła (dioda), więc jest aktywny', refs: [T15, { doc: 'W04', page: 17 }] },
  { n: 'Enkoder magnetyczny', pc: 'P', ap: 'A', m: 'obrót koła lub silnika', why: 'mierzy obrót własnego koła; według tabeli aktywny', refs: [T15] },
  { n: 'Enkoder indukcyjny', pc: 'P', ap: 'A', m: 'obrót koła lub silnika', why: 'mierzy obrót własnego koła; według tabeli aktywny', refs: [T15] },
  { n: 'Enkoder pojemnościowy', pc: 'P', ap: 'A', m: 'obrót koła lub silnika', why: 'mierzy obrót własnego koła; według tabeli aktywny', refs: [T15] },
  { n: 'Odometr (enkodery kół)', pc: 'P', ap: 'A', m: 'przebytą drogę', why: 'liczy obroty własnych kół, czyli stan samego robota (proprio); enkoder optyczny ma własne źródło światła (aktywny)', refs: [T15, { doc: 'W04', page: 17 }] },
  { n: 'Kompas', pc: 'E', ap: 'P', m: 'kierunek względem pola magnetycznego Ziemi', why: 'mierzy pole magnetyczne Ziemi, czyli parametr środowiska, i nic nie emituje', refs: [T15, { doc: 'W04', page: 19 }] },
  { n: 'Żyroskop', pc: 'P', ap: 'P', m: 'prędkość kątową (obrót robota)', why: 'mierzy obrót samego robota i nic nie emituje', refs: [T15] },
  { n: 'Odbiornik GPS', pc: 'E', ap: 'P', m: 'położenie geograficzne', why: 'tylko odbiera sygnały satelitów; przyjmujemy pasywny (W04 s. 26), choć tabela Siegwarta podaje A', refs: [T16, { doc: 'W04', page: 26 }] },
  { n: 'Aktywny znacznik optyczny lub radiowy (beacon)', pc: 'E', ap: 'A', m: 'położenie względem znaczników', why: 'system znaczników emituje sygnał, a robot mierzy go, by ustalić położenie', refs: [T16] },
  { n: 'Aktywny znacznik ultradźwiękowy', pc: 'E', ap: 'A', m: 'położenie względem znaczników', why: 'znaczniki emitują ultradźwięki', refs: [T16] },
  { n: 'Znaczniki odblaskowe', pc: 'E', ap: 'A', m: 'położenie względem znaczników', why: 'robot oświetla odblaski i mierzy odbicie, więc całość jest aktywna', refs: [T16] },
  { n: 'Czujnik odbiciowy', pc: 'E', ap: 'A', m: 'odległość lub obecność obiektu (natężenie odbicia)', why: 'emituje światło i mierzy, ile wróciło', refs: [T16] },
  { n: 'Dalmierz ultradźwiękowy (sonar)', pc: 'E', ap: 'A', m: 'odległość', why: 'wysyła impuls dźwięku i mierzy czas powrotu echa (ToF)', refs: [T16, { doc: 'W04', page: 29 }] },
  { n: 'Dalmierz laserowy (lidar)', pc: 'E', ap: 'A', m: 'odległość', why: 'wysyła wiązkę lasera i mierzy czas lub fazę odbicia', refs: [T16, { doc: 'W04', page: 29 }] },
  { n: 'Triangulacja optyczna (1D)', pc: 'E', ap: 'A', m: 'odległość', why: 'rzuca plamkę światła i mierzy jej położenie na detektorze', refs: [T16] },
  { n: 'Światło strukturalne (2D)', pc: 'E', ap: 'A', m: 'odległość (głębię) w wielu punktach', why: 'rzutuje wzór światła na scenę i mierzy jego zniekształcenie', refs: [T16] },
  { n: 'Radar dopplerowski', pc: 'E', ap: 'A', m: 'prędkość względem obiektu', why: 'emituje falę radiową i mierzy przesunięcie częstotliwości odbicia', refs: [T16] },
  { n: 'Sonar dopplerowski', pc: 'E', ap: 'A', m: 'prędkość względem obiektu', why: 'emituje dźwięk i mierzy przesunięcie częstotliwości echa', refs: [T16] },
  { n: 'Kamera RGB (CCD/CMOS)', pc: 'E', ap: 'P', m: 'obraz', why: 'rejestruje światło z otoczenia i nic nie emituje', refs: [T16] }
];
const PCW = { P: 'proprioceptywny', E: 'eksteroceptywny' } as const;
const APW = { A: 'aktywny', P: 'pasywny' } as const;
const MEASURES = [...new Set(SENSORS.map(s => s.m))];
const sensorWhy = (s: Sensor) => `${s.n}: ${PCW[s.pc]}, ${APW[s.ap]}, bo ${s.why}.`;
const CLS_HINT = 'Proprioceptywny = mierzy stan wewnętrzny robota; eksteroceptywny = parametry środowiska. Aktywny = sam emituje energię i mierzy skutek; pasywny = mierzy sygnały występujące naturalnie.';

function sensorsTable(n: number): Question[] {
  return Array.from({ length: n }, () => {
    const ss = pick(SENSORS, 7);
    return {
      id: nid('czuj-tab'), type: 'cloze-drag' as const, topic: 'Percepcja', points: 1, reuse: true, keepBankOrder: true,
      prompt: 'Dla każdego czujnika podaj jego klasę ze względu na mierzony system, a potem ze względu na źródło energii.',
      text: ss.map((s, i) => `${s.n} jest {${2 * i}} i {${2 * i + 1}}.`).join('<br>'),
      answers: ss.flatMap(s => [PCW[s.pc], APW[s.ap]]),
      distractors: ['pasywny', 'proprioceptywny', 'eksteroceptywny', 'statyczny', 'aktywny', 'interceptywny'],
      explanation: ss.map(sensorWhy).join('<br>') + '<br><br>' + CLS_HINT,
      refs: [T15, T16]
    };
  });
}

function sensorsSingle(): Question[] {
  return SENSORS.map(s => ({
    id: nid('czuj'), type: 'cloze-select' as const, topic: 'Percepcja', points: 1,
    prompt: 'Uzupełnij opis czujnika.',
    text: `<b>${s.n}</b> mierzy {0}. Jest czujnikiem {1} i {2}.`,
    blanks: [
      { options: shuffle([s.m, ...pick(MEASURES.filter(x => x !== s.m), 4)]), answer: s.m },
      { options: ['proprioceptywnym', 'eksteroceptywnym'], answer: s.pc === 'P' ? 'proprioceptywnym' : 'eksteroceptywnym' },
      { options: ['aktywnym', 'pasywnym'], answer: s.ap === 'A' ? 'aktywnym' : 'pasywnym' }
    ],
    explanation: sensorWhy(s) + ' ' + CLS_HINT,
    refs: s.refs
  }));
}

function sensorsMulti(n: number): Question[] {
  const variants: { q: string; f: (s: Sensor) => boolean }[] = [
    { q: 'aktywne', f: s => s.ap === 'A' }, { q: 'pasywne', f: s => s.ap === 'P' },
    { q: 'proprioceptywne', f: s => s.pc === 'P' }, { q: 'eksteroceptywne', f: s => s.pc === 'E' },
    { q: 'eksteroceptywne i pasywne', f: s => s.pc === 'E' && s.ap === 'P' }, { q: 'proprioceptywne i aktywne', f: s => s.pc === 'P' && s.ap === 'A' }
  ];
  const out: Question[] = [];
  for (let k = 0; k < n; k++) {
    const v = variants[k % variants.length];
    let ss: Sensor[];
    do { ss = pick(SENSORS, 6); } while (!ss.some(v.f) || ss.every(v.f));
    out.push({
      id: nid('czuj-multi'), type: 'multi', topic: 'Percepcja', points: 1,
      prompt: `Które z czujników są <b>${v.q}</b>?`,
      options: ss.map(s => s.n), answer: ss.map((s, i) => v.f(s) ? i : -1).filter(i => i >= 0),
      explanation: ss.map(sensorWhy).join('<br>'),
      refs: [T15, T16]
    });
  }
  return out;
}

function sensorDefs(): Question[] {
  const forms = [
    'Czujniki {0} mierzą stan robota, czujniki {1} mierzą stan środowiska, czujniki {2} mierzą energię występującą w środowisku, a czujniki {3} emitują energię.',
    'Czujniki {3} emitują energię do systemu i mierzą zmiany będące skutkiem tej emisji. Czujniki {2} mierzą sygnały występujące naturalnie. Czujniki {0} mierzą wewnętrzny stan robota, a {1} parametry środowiska wokół robota.'
  ];
  return forms.map(text => ({
    id: nid('czuj-def'), type: 'cloze-drag' as const, topic: 'Percepcja', points: 1,
    prompt: 'Przeciągnij słowa do luk.', text,
    answers: ['proprioceptywne', 'eksteroceptywne', 'pasywne', 'aktywne'],
    distractors: ['statyczne', 'ortogonalne', 'varioceptywne', 'interceptywne', 'dynamiczne'],
    explanation: 'Klasyfikacja ze względu na mierzony system (W04 s. 4) i na pochodzenie sygnału (W04 s. 5).',
    refs: [{ doc: 'W04', page: 4 }, { doc: 'W04', page: 5 }]
  }));
}

/* ======================= COT ======================= */
// Przybliżone odczyty z wykresu W03 s. 6 (oś logarytmiczna).
const COT: [string, number][] = [
  ['Statek towarowy', 0.013], ['Wieloryb szary', 0.042], ['Ultracommuter (pojazd elektryczny)', 0.062], ['Segway i2', 0.082],
  ['Boeing 787', 0.12], ['Sterowiec', 0.14], ['Cornell Biped', 0.17], ['Koń', 0.23], ['DC8', 0.25], ['Człowiek', 0.33],
  ['MIT cheetah', 0.52], ['Motocykl', 0.69], ['Rhex Running', 0.94], ['Pies', 1.4], ['Helikopter', 1.55],
  ['StarlETH', 1.75], ['Kaczka', 2.5], ['Honda ASIMO', 3.3], ['Szczur', 3.9], ['Early Raibert quadruped', 5.0],
  ['Cheetah cub', 6.8], ['OSU Hexapod', 11.4], ['BigDog', 15.2], ['Komar', 21]
];
function cotSet(n: number, minRatio = 1.6): [string, number][] {
  for (let t = 0; t < 500; t++) {
    const s = pick(COT, n).sort((a, b) => a[1] - b[1]);
    if (s.every((x, i) => i === 0 || x[1] / s[i - 1][1] >= minRatio)) return s;
  }
  return [['Statek towarowy', 0.013], ['Wieloryb szary', 0.042], ['Boeing 787', 0.12], ['Człowiek', 0.33], ['Motocykl', 0.69], ['Helikopter', 1.55], ['Honda ASIMO', 3.3], ['BigDog', 15.2]];
}
const cotExpl = (s: [string, number][]) => 'Przybliżone wartości z wykresu (oś Y logarytmiczna): ' + s.map(([n, v]) => `${n} ≈ ${String(v).replace('.', ',')}`).join(', ') + '. Zasada: maszyny kołowe i pływające mają najniższy COT, roboty kroczące najwyższy.';

function cotOrder(n: number): Question[] {
  return Array.from({ length: n }, () => {
    const s = cotSet(randInt(5, 8));
    return {
      id: nid('cot'), type: 'order' as const, topic: 'Lokomocja', points: 1,
      prompt: 'Ułóż w kolejności rosnącego minimalnego kosztu transportu (na górze najniższy COT).',
      items: s.map(x => x[0]), orderLabel: 'od najniższego COT',
      explanation: cotExpl(s), refs: [{ doc: 'W03', page: 6 }]
    };
  });
}
function cotPairs(n: number): Question[] {
  return Array.from({ length: n }, () => {
    const s = cotSet(3, 2.2);
    const lowest = randInt(0, 1) === 0;
    const opts = shuffle(s);
    const target = lowest ? s[0] : s[2];
    return {
      id: nid('cot-pair'), type: 'single' as const, topic: 'Lokomocja', points: 1,
      prompt: `Który z obiektów ma <b>${lowest ? 'najniższy' : 'najwyższy'}</b> minimalny koszt transportu (COT)?`,
      options: opts.map(x => x[0]), answer: opts.indexOf(target),
      explanation: cotExpl(s), refs: [{ doc: 'W03', page: 6 }]
    };
  });
}
function cotFormula(n: number): Question[] {
  return Array.from({ length: n }, () => {
    const m = randInt(2, 120), d = randInt(5, 200), cot = choice([0.2, 0.5, 1, 1.5, 2, 3, 5]);
    const E = Math.round(cot * m * d * 9.81);
    const val = E / (m * d * 9.81);
    return {
      id: nid('cot-wzor'), type: 'numeric' as const, topic: 'Lokomocja', points: 1,
      prompt: `Robot o masie ${m} kg przejechał ${d} m, zużywając ${E} J energii. Oblicz koszt transportu COT ($g = 9{,}81\\,m/s^2$).`,
      answer: Math.round(val * 1000) / 1000, tolerance: 0.02, unit: '',
      explanation: `$COT = \\dfrac{E}{m \\cdot g \\cdot d} = \\dfrac{${E}}{${m} \\cdot 9{,}81 \\cdot ${d}} \\approx ${val.toFixed(3).replace('.', '{,}')}$. COT jest bezwymiarowy.`,
      refs: [{ doc: 'W03', page: 5 }]
    };
  });
}

/* ======================= A* i WAVEFRONT ======================= */
function astarQs(n: number): Question[] {
  return Array.from({ length: n }, (_, k) => {
    const moore = k % 3 !== 2;
    const R = randInt(5, 6), C = randInt(5, 6);
    const map = Grid.randomMap(R, C);
    return {
      id: nid('astar'), type: 'grid' as const, topic: 'Planowanie', points: 1,
      prompt: moore
        ? 'Uzupełnij wartości funkcji <i>f</i> algorytmu A* (suma kosztu i heurystyki) dla każdej lokalizacji. Sąsiedztwo Moore\'a (8 kierunków, ruch po skosie kosztuje 1), heurystyka: metryka maksimum.'
        : 'Uzupełnij wartości funkcji <i>f</i> algorytmu A* dla każdej lokalizacji. Sąsiedztwo von Neumanna (tylko 4 kierunki), heurystyka: metryka Manhattan.',
      grid: { map, mode: 'astar', moore, metric: moore ? 'max' : 'manhattan' },
      explanation: moore
        ? '$f = g + h$, gdzie $g$ to najmniejsza liczba ruchów od startu (8 kierunków, także po skosie między przeszkodami), a $h = \\max(|\\Delta x|, |\\Delta y|)$ do celu. Przez pole celu się nie przechodzi.'
        : '$f = g + h$, gdzie $g$ to najmniejsza liczba ruchów od startu (4 kierunki), a $h = |\\Delta x| + |\\Delta y|$ do celu. Przez pole celu się nie przechodzi.',
      refs: [{ doc: 'W05', page: 151 }, { doc: 'W05', page: 153 }, { doc: 'W05', page: 155 }]
    };
  });
}
function waveMap(): string[] {
  for (let t = 0; t < 500; t++) {
    const map = Grid.randomMap(randInt(5, 6), 6, 0.25);
    if (!Grid.waveDependsOnStart(map)) return map;
  }
  return ['......', '.S.##.', '.##...', '..#...', '...##.', '....G.'];
}
function waveQs(n: number): Question[] {
  return Array.from({ length: n }, () => ({
    id: nid('wave'), type: 'grid' as const, topic: 'Planowanie', points: 1,
    prompt: 'Algorytm Wavefront: wpisz w każde wolne pole liczbę kroków do celu (fala rozchodzi się od celu, 4-sąsiedztwo).',
    grid: { map: waveMap(), mode: 'wavefront' as const },
    explanation: 'Wavefront to BFS od celu: sąsiedzi celu dostają 1, ich wolni sąsiedzi 2 itd. (tylko góra/dół/lewo/prawo). Trasę od startu wyznacza się, idąc zawsze do pola o mniejszej wartości.',
    refs: [{ doc: 'W05', page: 145 }, { doc: 'W05', page: 148 }]
  }));
}

/* ======================= DALMIERZE ======================= */
function rangeQs(n: number): Question[] {
  return Array.from({ length: n }, (_, k) => {
    const kind = k % 4;
    if (kind === 0 || kind === 1) {
      const t = randInt(2, 90);
      const d = 343 * t / 1000 / 2;
      return {
        id: nid('sonar'), type: 'numeric' as const, topic: 'Percepcja', points: 1,
        prompt: `Dalmierz ultradźwiękowy w budynku odebrał echo po ${t} ms. W jakiej odległości jest przeszkoda? Przyjmij prędkość dźwięku 343 m/s.`,
        answer: Math.round(d * 1000) / 1000, tolerance: 0.01, unit: 'm', alsoAccept: [0.3 * t / 2],
        explanation: `Dźwięk pokonuje drogę dwa razy: $s = \\dfrac{v \\cdot t}{2} = \\dfrac{343 \\cdot ${t / 1000}}{2} \\approx ${d.toFixed(3).replace('.', '{,}')}\\,m$. Z przybliżenia ze slajdu (0,3 m/ms) wychodzi ${String(0.3 * t / 2).replace('.', ',')} m.`,
        refs: [{ doc: 'W04', page: 29 }]
      };
    }
    if (kind === 2) {
      const d = randInt(2, 40) / 2;
      return {
        id: nid('sonar-t'), type: 'numeric' as const, topic: 'Percepcja', points: 1,
        prompt: `Przeszkoda jest ${String(d).replace('.', ',')} m przed dalmierzem ultradźwiękowym. Po ilu milisekundach wróci echo? Przyjmij 343 m/s.`,
        answer: Math.round(2 * d / 343 * 1000 * 100) / 100, tolerance: 0.1, unit: 'ms',
        explanation: `$t = \\dfrac{2s}{v} = \\dfrac{2 \\cdot ${d}}{343} \\approx ${(2 * d / 343 * 1000).toFixed(2).replace('.', '{,}')}\\,ms$.`,
        refs: [{ doc: 'W04', page: 29 }]
      };
    }
    const tn = randInt(10, 200);
    return {
      id: nid('lidar'), type: 'numeric' as const, topic: 'Percepcja', points: 1,
      prompt: `Dalmierz laserowy (ToF) zmierzył czas powrotu impulsu ${tn} ns. Jaka jest odległość do przeszkody? Przyjmij prędkość światła 0,3 m/ns.`,
      answer: Math.round(0.3 * tn / 2 * 1000) / 1000, tolerance: 0.01, unit: 'm',
      explanation: `$s = \\dfrac{v \\cdot t}{2} = \\dfrac{0{,}3 \\cdot ${tn}}{2} = ${String(0.3 * tn / 2).replace('.', '{,}')}\\,m$.`,
      refs: [{ doc: 'W04', page: 29 }]
    };
  });
}

/* ======================= MAPY ======================= */
const K = 'assets/kolosy/';
const MAPS: [string, string][] = [
  [`img:${K}map_voronoi.webp`, 'Diagram Voronoi'], [`img:${K}k23_voronoi.webp`, 'Diagram Voronoi'],
  [`img:${K}map_dekompozycja.webp`, 'Dekompozycja wertykalna'],
  [`img:${K}map_graf.webp`, 'Graf widoczności'], [`img:${K}k23_graf.webp`, 'Graf widoczności'],
  [`img:${K}k23_likelihood.webp`, 'Likelihood field'], [`img:${K}k23_occupancy.webp`, 'Occupancy grid']
];
function mapQs(n: number): Question[] {
  return Array.from({ length: n }, () => {
    let set: [string, string][];
    do { set = pick(MAPS, 4); } while (new Set(set.map(x => x[1])).size < 4);
    return {
      id: nid('mapy'), type: 'match' as const, topic: 'Nawigacja', points: 1,
      prompt: 'Podpisz rodzaje map.',
      pairs: set, distractors: ['Mapa topologiczna', 'Mapa wektorowa', 'Diagram Voronoi', 'Dekompozycja wertykalna', 'Graf widoczności', 'Likelihood field', 'Occupancy grid'],
      explanation: 'Occupancy grid: komórki zajęte albo wolne (0/1). Likelihood field: ciągłe wartości prawdopodobieństwa. Diagram Voronoi: linie w równej odległości od przeszkód. Dekompozycja wertykalna: pionowe linie przez wierzchołki dzielą przestrzeń na komórki. Graf widoczności: odcinki między widzącymi się wierzchołkami przeszkód.',
      refs: [{ doc: 'W05', page: 42 }, { doc: 'W05', page: 45 }, { doc: 'W05', page: 46 }, { doc: 'W05', page: 47 }]
    };
  });
}

/* ======================= ROBOTY ======================= */
const ROBOT_FACTS: [string, string][] = [
  ['BigDog', 'czworonożny robot Boston Dynamics'], ['Spot', 'czworonożny robot Boston Dynamics'],
  ['Wildcat', 'czworonożny „kot” Boston Dynamics'], ['Atlas', 'dwunożny humanoid Boston Dynamics'],
  ['ASIMO', 'humanoid firmy Honda'], ['RoboMaster EP', 'robot DJI z kołami mecanum (L11)'],
  ['Roomba', 'robot sprzątający firmy iRobot']
];
function robotQs(n: number): Question[] {
  const out: Question[] = [];
  for (let k = 0; k < n; k++) {
    const set = pick(ROBOT_FACTS.filter(x => x[0] !== 'Spot' && x[0] !== 'Wildcat'), 4);
    out.push({
      id: nid('roboty'), type: 'match', topic: 'Lokomocja', points: 1,
      prompt: 'Dopasuj robota do opisu.',
      pairs: set.map(([a, b]) => [a, b] as [string, string]),
      distractors: ['humanoid firmy Toyota', 'dron firmy Parrot'],
      explanation: ROBOT_FACTS.map(([a, b]) => `${a}: ${b}`).join('; ') + '.',
      refs: [{ doc: 'W03', page: 53 }, { doc: 'W03', page: 58 }]
    });
  }
  return out;
}

/* ======================= STOPNIE SWOBODY ======================= */
const DOF: [string, string][] = [
  [`img:${K}dof_szlaban.webp`, '1'], [`img:${K}dof_hexapod.webp`, '18'], [`img:${K}dof_szescian.webp`, '2'],
  [`img:${K}dof_klucz.webp`, '1'], [`img:${K}dof_jetbot.webp`, '2'], [`img:${K}dof_robomaster.webp`, '7']
];
function dofQs(n: number): Question[] {
  return Array.from({ length: n }, () => ({
    id: nid('dof'), type: 'match' as const, topic: 'Podstawy', points: 1,
    prompt: 'Ile stopni swobody (niezależnych efektorów) ma każde urządzenie?',
    pairs: pick(DOF, 4), distractors: Array.from({ length: 20 }, (_, i) => String(i)),
    explanation: 'Szlaban 1, robot sześcionożny 18 (6 nóg × 3 serwa), robot-sześcian 2 (dwa koła), klucz nastawny 1, robot dwukołowy z lidarem 2, RoboMaster EP 7 (4 koła + 2 osie ramienia + chwytak). Na W02 s. 29: sześcian k = 2, hexapod k = 18, dron k = 4.',
    refs: [{ doc: 'W02', page: 10 }, { doc: 'W02', page: 29 }]
  }));
}

/* ======================= PĘTLE STEROWANIA ======================= */
function loopQs(): Question[] {
  return [
    {
      id: nid('petla'), type: 'order', topic: 'Nawigacja', points: 1,
      prompt: 'Ułóż etapy pętli <b>deliberatywnego</b> algorytmu sterującego, zaczynając od <i>see</i>.',
      items: ['see', 'believe', 'model', 'think', 'plan', 'act'], orderLabel: 'kolejność w pętli',
      explanation: 'see → believe → model → think → plan → act, potem znów see.', refs: [{ doc: 'W05', page: 6 }]
    },
    {
      id: nid('petla'), type: 'order', topic: 'Nawigacja', points: 1,
      prompt: 'Ułóż etapy pętli <b>behawioralnego</b> algorytmu sterującego, zaczynając od <i>see</i>.',
      items: ['see', 'think', 'act'], orderLabel: 'kolejność w pętli',
      explanation: 'see → think → act, bez modelu i planowania.', refs: [{ doc: 'W05', page: 5 }]
    },
    {
      id: nid('petla'), type: 'imgdrop', topic: 'Nawigacja', points: 1,
      prompt: 'Uzupełnij schemat ogólnych algorytmów sterujących robotami mobilnymi.',
      img: `${K}petle.webp`, reuse: true,
      zones: [
        { x: 0.9, y: 2.0, w: 11.8, h: 6.9, answer: 'behawioralny' }, { x: 57.1, y: 2.0, w: 11.8, h: 6.9, answer: 'deliberatywny' },
        { x: 4.0, y: 44.4, w: 9.45, h: 6.94, answer: 'see' }, { x: 35.1, y: 44.4, w: 9.45, h: 6.94, answer: 'think' },
        { x: 18.4, y: 82.9, w: 9.45, h: 6.94, answer: 'act' }, { x: 55.2, y: 44.4, w: 9.45, h: 6.94, answer: 'see' },
        { x: 72.1, y: 12.7, w: 9.45, h: 6.94, answer: 'believe' }, { x: 72.2, y: 33.1, w: 9.45, h: 6.94, answer: 'model' },
        { x: 85.9, y: 44.4, w: 9.45, h: 6.94, answer: 'think' }, { x: 71.0, y: 61.3, w: 9.45, h: 6.94, answer: 'plan' },
        { x: 70.0, y: 82.9, w: 9.45, h: 6.94, answer: 'act' }
      ],
      explanation: 'Behawioralny: see → think → act. Deliberatywny: see → believe → model → think → plan → act.',
      refs: [{ doc: 'W05', page: 5 }, { doc: 'W05', page: 6 }]
    }
  ];
}

/* ======================= KATALOG ======================= */
export interface Category { key: string; name: string; desc: string; slides: Ref[]; gen: () => Question[] }
export const CATEGORIES: Category[] = [
  { key: 'kola', name: 'Prędkości kół', desc: 'Napęd różnicowy, omni i mecanum: każdy ruch w obie strony (strzałki → ruch i ruch → strzałki) oraz zestawy jak na kolokwium.', slides: [{ doc: 'W03', page: 44 }, { doc: 'W03', page: 43 }, { doc: 'L11', page: 2 }], gen: () => [...wheelsAll(), ...wheelsMixed(6)] },
  { key: 'czujniki', name: 'Klasyfikacja czujników', desc: 'Proprio/ekstero, aktywny/pasywny i co mierzy: każdy czujnik z tabeli Siegwarta (GPS i kamera pasywne), tabele jak na kolokwium.', slides: [T15, T16, { doc: 'W04', page: 4 }, { doc: 'W04', page: 5 }], gen: () => [...sensorsSingle(), ...sensorsTable(8), ...sensorsMulti(12), ...sensorDefs()] },
  { key: 'cot', name: 'Koszt transportu (COT)', desc: 'Kolejność według COT z wykresu, porównania i liczenie COT ze wzoru.', slides: [{ doc: 'W03', page: 6 }, { doc: 'W03', page: 5 }], gen: () => [...cotOrder(12), ...cotPairs(10), ...cotFormula(6)] },
  { key: 'astar', name: 'A* na siatce', desc: 'Losowe siatki: wartości f = g + h (Moore + maksimum oraz 4-sąsiedztwo + Manhattan).', slides: [{ doc: 'W05', page: 153 }, { doc: 'W05', page: 155 }], gen: () => astarQs(12) },
  { key: 'wave', name: 'Wavefront', desc: 'Losowe siatki: odległości od celu falą BFS.', slides: [{ doc: 'W05', page: 148 }], gen: () => waveQs(8) },
  { key: 'zasieg', name: 'Dalmierze (ToF)', desc: 'Odległość z czasu echa i odwrotnie: ultradźwięki i laser.', slides: [{ doc: 'W04', page: 29 }], gen: () => rangeQs(16) },
  { key: 'mapy', name: 'Rodzaje map', desc: 'Rozpoznawanie map z rysunków z kolokwiów.', slides: [{ doc: 'W05', page: 42 }, { doc: 'W05', page: 46 }], gen: () => mapQs(8) },
  { key: 'roboty', name: 'Roboty i firmy', desc: 'BigDog, Spot, Atlas, ASIMO, RoboMaster, Roomba.', slides: [{ doc: 'W03', page: 53 }], gen: () => robotQs(6) },
  { key: 'dof', name: 'Stopnie swobody', desc: 'Liczba niezależnych efektorów urządzeń z kolokwium.', slides: [{ doc: 'W02', page: 29 }], gen: () => dofQs(6) },
  { key: 'petle', name: 'Pętle sterowania', desc: 'see / think / act / believe / model / plan.', slides: [{ doc: 'W05', page: 5 }, { doc: 'W05', page: 6 }], gen: loopQs }
];

/** Eksport dla testów walidacyjnych. */
export const DATA = { SENSORS, COT, MAPS, DOF };

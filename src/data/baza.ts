/* Tryb „Baza”: zadania z kolokwiów 2024/2025 (UPeL) i 2023 (papier), z odpowiedziami ustalonymi na podstawie pisma odręcznego i slajdów. */
import type { Question } from '../types';

const K = 'assets/kolosy/';

export const BAZA: Question[] = [
  /* ================= Kolokwium 2024/2025 (UPeL) ================= */
  {
    id: 'k24-01', type: 'cloze-select', source: 'Kolokwium 2024/2025, zad. 1', points: 1,
    prompt: 'Wybierz brakujące słowa.',
    text: 'Roboty {0} mają po 4 nogi, roboty {1} to humanoidy, a robot {2} ma koła mecanum.',
    blanks: [
      { options: ['Spot i BigDog', 'Atlas i Asimo', 'Robomaster EP'], answer: 'Spot i BigDog' },
      { options: ['Spot i BigDog', 'Atlas i Asimo', 'Robomaster EP'], answer: 'Atlas i Asimo' },
      { options: ['Spot i BigDog', 'Atlas i Asimo', 'Robomaster EP'], answer: 'Robomaster EP' }
    ],
    explanation: 'Boston Dynamics zbudował czworonożne „psy” BigDog i Spot (oraz „kota” Wildcat) i humanoida Atlas. ASIMO to humanoid firmy Honda. DJI RoboMaster EP z laboratorium L11 jeździ na 4 kołach mecanum.',
    refs: [{ doc: 'W03', page: 53 }, { doc: 'W03', page: 58 }, { doc: 'L11', page: 1 }]
  },
  {
    id: 'k24-02', type: 'grid', source: 'Kolokwium 2024/2025, zad. 2', points: 1,
    prompt: 'Uzupełnij wartości funkcji <i>f</i> algorytmu A*, będące sumą kosztu i heurystyki dla każdej lokalizacji. Zakładamy możliwość przemieszczania się do sąsiedztwa Moore\'a. Heurystyka to wartość metryki maksimum.',
    grid: { map: ['......', '...##.', '.#.#..', 'G##S..', '..###.', '......'], mode: 'astar', moore: true, metric: 'max' },
    explanation: '$f = g + h$. $g$ to najmniejsza liczba ruchów od startu (sąsiedztwo Moore\'a: 8 kierunków, ruch po skosie też kosztuje 1, także między dwiema przeszkodami stykającymi się rogami). $h = \\max(|x_i - x_j|, |y_i - y_j|)$, czyli odległość do celu w metryce maksimum. Przykład: pole po skosie w lewo w górę od startu ma $g = 1$, $h = \\max(1, 2) = 2$, więc $f = 3$. Przez cel algorytm nie przechodzi, dlatego pola na dole po lewej liczy się trasą dookoła.',
    refs: [{ doc: 'W05', page: 151 }, { doc: 'W05', page: 153 }, { doc: 'W05', page: 155 }]
  },
  {
    id: 'k24-03', type: 'single', source: 'Kolokwium 2024/2025, zad. 3', points: 1,
    prompt: 'Który schemat przedstawia działanie algorytmu Bug?',
    options: [`img:${K}bug_a.webp`, `img:${K}bug_b.webp`, `img:${K}bug_c.webp`],
    answer: 2,
    explanation: 'Bug z wykładu: „Jedź do celu. Gdy na drodze jest przeszkoda, jedź wzdłuż niej, aż znajdziesz najbliższy punkt do celu”. Robot objeżdża więc całą przeszkodę, wraca do zapamiętanego najbliższego punktu i dopiero stamtąd jedzie do celu (schemat c). Schemat a to zapętlenie w pułapce jak w Go-and-avoid, a b to odjazd od ściany bez pełnego okrążenia.',
    refs: [{ doc: 'W05', page: 28 }, { doc: 'W05', page: 29 }, { doc: 'W05', page: 22 }]
  },
  {
    id: 'k24-04', type: 'match', source: 'Kolokwium 2024/2025, zad. 4', points: 1,
    prompt: 'Jaki typ mapy (mapy hybrydowe) przedstawia każdy rysunek?',
    pairs: [[`img:${K}map_voronoi.webp`, 'Diagramy Voronoi'], [`img:${K}map_dekompozycja.webp`, 'Dekompozycja wertykalna'], [`img:${K}map_graf.webp`, 'Graf widoczności']],
    shuffle: false,
    explanation: 'Diagram Voronoi: linie biegną w równej odległości od przeszkód, więc ścieżka trzyma się z dala od nich. Dekompozycja wertykalna: pionowe linie przez wierzchołki przeszkód dzielą przestrzeń na ponumerowane komórki. Graf widoczności: odcinki łączą wierzchołki przeszkód, które „widzą się” nawzajem, a najkrótsza ścieżka biegnie po krawędziach przeszkód.',
    refs: [{ doc: 'W05', page: 45 }, { doc: 'W05', page: 46 }, { doc: 'W05', page: 47 }]
  },
  {
    id: 'k24-05', type: 'numeric', source: 'Kolokwium 2024/2025, zad. 5', points: 1,
    prompt: 'Jeśli dalmierz ultradźwiękowy działający w budynku D17 odebrał swój sygnał po 50 ms, to w jakiej odległości w metrach znajduje się przed nim przeszkoda?',
    answer: 8.575, tolerance: 0.01, unit: 'm', alsoAccept: [7.5],
    explanation: 'Dźwięk pokonuje drogę do przeszkody i z powrotem: $2s = v \\cdot t = 343\\,\\tfrac{m}{s} \\cdot 0{,}05\\,s = 17{,}15\\,m$, więc $s = 8{,}575\\,m$. Slajd podaje przybliżenie 0,3 m/ms, które daje 7,5 m; ten wynik też jest uznawany.',
    refs: [{ doc: 'W04', page: 29 }, { doc: 'W04', page: 30 }]
  },
  {
    id: 'k24-06', type: 'imgdrop', source: 'Kolokwium 2024/2025, zad. 6', points: 1,
    prompt: 'Uzupełnij schemat ogólnych algorytmów sterujących robotami mobilnymi.',
    img: `${K}petle.webp`, reuse: true,
    zones: [
      { x: 0.9, y: 2.0, w: 11.8, h: 6.9, answer: 'behawioralny' },
      { x: 57.1, y: 2.0, w: 11.8, h: 6.9, answer: 'deliberatywny' },
      { x: 4.0, y: 44.4, w: 9.45, h: 6.94, answer: 'see' },
      { x: 35.1, y: 44.4, w: 9.45, h: 6.94, answer: 'think' },
      { x: 18.4, y: 82.9, w: 9.45, h: 6.94, answer: 'act' },
      { x: 55.2, y: 44.4, w: 9.45, h: 6.94, answer: 'see' },
      { x: 72.1, y: 12.7, w: 9.45, h: 6.94, answer: 'believe' },
      { x: 72.2, y: 33.1, w: 9.45, h: 6.94, answer: 'model' },
      { x: 85.9, y: 44.4, w: 9.45, h: 6.94, answer: 'think' },
      { x: 71.0, y: 61.3, w: 9.45, h: 6.94, answer: 'plan' },
      { x: 70.0, y: 82.9, w: 9.45, h: 6.94, answer: 'act' }
    ],
    explanation: 'Algorytm behawioralny działa w pętli see → think → act (reguły, bez modelu). Deliberatywny: see → believe (aktualizacja modelu, np. filtrem bayesowskim) → model → think → plan → act.',
    refs: [{ doc: 'W05', page: 5 }, { doc: 'W05', page: 6 }]
  },
  {
    id: 'k24-07', type: 'wheels', source: 'Kolokwium 2024/2025, zad. 7', points: 1,
    prompt: 'Oznacz prędkości kół, by robot poruszał się zgodnie z przerywaną strzałką.',
    robots: [
      { kind: 'diff', motion: 'pivR' }, { kind: 'diff', motion: 'cw' },
      { kind: 'omni', motion: 'fwd' }, { kind: 'omni', motion: 'cw' },
      { kind: 'mecanum', motion: 'fwd' }, { kind: 'mecanum', motion: 'cw' }, { kind: 'mecanum', motion: 'diagFR' }
    ],
    explanation: 'Napęd różnicowy: łuk wokół prawego koła = lewe ↑, prawe ○; obrót w miejscu w prawo = lewe ↑, prawe ↓. Omni: do przodu górne koło stoi (○), dolne ↖ i ↗; obrót w prawo = wszystkie koła stycznie w tę samą stronę (→, ↙, ↖). Mecanum (wzorce z W03 s. 44): do przodu wszystkie ↑; obrót w prawo = lewe ↑, prawe ↓; skos w prawo do przodu = pracują tylko koła na przekątnej: prawe przednie i lewe tylne ↑, pozostałe ○.',
    refs: [{ doc: 'W03', page: 44 }, { doc: 'W03', page: 43 }, { doc: 'L11', page: 2 }]
  },
  {
    id: 'k24-08', type: 'cloze-drag', source: 'Kolokwium 2024/2025, zad. 8', points: 1,
    prompt: 'Przeciągnij słowa do luk.',
    text: 'Filtr {0} to metoda lokalizacji {1} robotów mobilnych. Filtr {2} to algorytm estymacji stanu procesu, zaszumionego rozkładem {3}.',
    answers: ['cząstek', 'globalnej', 'Kalmana', 'normalnym'],
    distractors: ['lokalnej', 'przybliżonej', 'Poissona', 'HEPA', 'GPS', 'jednorodnym', 'Baseya'],
    explanation: 'Filtr cząstek (MCL) śledzi wiele hipotez położenia naraz, więc służy do lokalizacji globalnej. Filtr Kalmana zakłada rozkład normalny (gaussowski) i właśnie to założenie jest jego ograniczeniem.',
    refs: [{ doc: 'W05', page: 102 }, { doc: 'W05', page: 86 }, { doc: 'W05', page: 96 }]
  },
  {
    id: 'k24-09', type: 'order', source: 'Kolokwium 2024/2025, zad. 9', points: 1,
    prompt: 'Ułóż w kolejności rosnącego minimalnego kosztu transportu (na górze najniższy COT).',
    items: ['Statek towarowy', 'Wieloryb szary', 'Boeing 787', 'Człowiek', 'Motocykl', 'Helikopter', 'Honda ASIMO', 'BigDog'],
    orderLabel: 'od najniższego COT',
    explanation: 'Odczyt z wykresu COT (oś Y logarytmiczna): statek towarowy ≈ 0,01, wieloryb szary ≈ 0,04, Boeing 787 ≈ 0,1, człowiek (chód) ≈ 0,3, motocykl ≈ 0,7, helikopter ≈ 1,5, Honda ASIMO ≈ 3, BigDog ≈ 15. Roboty kroczące mają najwyższy COT.',
    refs: [{ doc: 'W03', page: 6 }, { doc: 'W03', page: 5 }]
  },
  {
    id: 'k24-10', type: 'cloze-drag', source: 'Kolokwium 2024/2025, zad. 10', points: 1,
    prompt: 'Przeciągnij słowa do luk.',
    text: 'Czujniki {0} mierzą stan robota, czujniki {1} mierzą stan środowiska, czujniki {2} mierzą energię występującą w środowisku, a czujniki {3} emitują energię.',
    answers: ['proprioceptywne', 'eksteroceptywne', 'pasywne', 'aktywne'],
    distractors: ['statyczne', 'ortogonalne', 'varioceptywne', 'interceptywne', 'dynamiczne'],
    explanation: 'Podział ze względu na mierzony system: proprioceptywne (stan wewnętrzny robota) i eksteroceptywne (parametry środowiska). Ze względu na pochodzenie sygnału: pasywne (sygnały występujące naturalnie) i aktywne (emitują energię i mierzą skutek tej emisji).',
    refs: [{ doc: 'W04', page: 4 }, { doc: 'W04', page: 5 }]
  },
  {
    id: 'k24-11', type: 'cloze-drag', source: 'Kolokwium 2024/2025, zad. 11', points: 1, reuse: true, keepBankOrder: true,
    prompt: 'Dla każdego rodzaju czujnika podaj jego cechy. Najpierw podaj jego klasę ze względu na mierzony system, później ze względu na źródło energii.',
    text: 'Enkoder optyczny jest {0} i {1}.<br>Kompas jest {2} i {3}.<br>Żyroskop jest {4} i {5}.<br>Odbiornik GPS jest {6} i {7}.<br>Dalmierz ultradźwiękowy jest {8} i {9}.<br>Czujnik RGB jest {10} i {11}.<br>Dalmierz laserowy jest {12} i {13}.',
    answers: ['proprioceptywny', 'aktywny', 'eksteroceptywny', 'pasywny', 'proprioceptywny', 'pasywny', 'eksteroceptywny', 'pasywny', 'eksteroceptywny', 'aktywny', 'eksteroceptywny', 'pasywny', 'eksteroceptywny', 'aktywny'],
    distractors: ['pasywny', 'proprioceptywny', 'eksteroceptywny', 'statyczny', 'aktywny', 'interceptywny'],
    explanation: 'Enkoder optyczny mierzy obrót własnego koła (stan robota, więc proprio) i ma własne źródło światła (więc aktywny). Kompas mierzy pole magnetyczne Ziemi (ekstero, pasywny). Żyroskop mierzy obrót samego robota i nic nie emituje (proprio, pasywny). GPS tylko odbiera sygnał satelitów (ekstero; przyjmujemy pasywny, jak na W04 s. 26, choć tabela Siegwarta podaje A). Kamera RGB rejestruje światło z otoczenia (ekstero, pasywna). Dalmierze ultradźwiękowy i laserowy wysyłają falę i mierzą echo (ekstero, aktywne).',
    refs: [{ doc: 'W04', page: 15 }, { doc: 'W04', page: 16 }, { doc: 'W04', page: 26 }]
  },
  {
    id: 'k24-12', type: 'match', source: 'Kolokwium 2024/2025, zad. 12', points: 1,
    prompt: 'Ile stopni swobody ma każde z przedstawionych urządzeń?',
    pairs: [[`img:${K}dof_szlaban.webp`, '1'], [`img:${K}dof_hexapod.webp`, '18'], [`img:${K}dof_szescian.webp`, '2'], [`img:${K}dof_klucz.webp`, '1'], [`img:${K}dof_jetbot.webp`, '2'], [`img:${K}dof_robomaster.webp`, '7']],
    distractors: ['0', '3', '4', '5', '6', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17'],
    shuffle: false,
    explanation: 'Liczono niezależne efektory (napędy), jak na W02 s. 29: szlaban 1 (obrót ramienia), robot sześcionożny 18 (6 nóg × 3 serwa), robot-sześcian 2 (dwa koła), klucz nastawny 1 (przesuw szczęki), robot dwukołowy z lidarem 2 (dwa napędzane koła), RoboMaster EP 7 (4 koła + 2 osie ramienia według specyfikacji + 1 chwytak).',
    refs: [{ doc: 'W02', page: 10 }, { doc: 'W02', page: 29 }, { doc: 'L11', page: 1 }]
  },

  /* ================= Kolokwium 2023 (papierowe) ================= */
  {
    id: 'k23-01', type: 'self', source: 'Kolokwium 2023, zad. 1', points: 1, draw: true,
    prompt: 'Narysuj ogólny schemat działania filtru bayesowskiego.',
    modelAnswer: 'Sterowanie → <b>Model ruchu</b> → <b>Predykcja stanu</b> (wejście $x_t$, wyjście $\\hat{x}_{t+1}$) → <b>Korekta stanu</b> ← <b>Model sensorów</b> ← Pomiar. Wyjście korekty $x_{t+1}$ wraca pętlą na wejście predykcji.',
    refImages: ['W05/p099'],
    explanation: 'Każdy filtr bayesowski (Kalman, EKF, UKF, filtr cząstek) ma te dwa kroki: predykcję z modelu ruchu i korektę z modelu sensorów.',
    refs: [{ doc: 'W05', page: 99 }, { doc: 'W05', page: 100 }]
  },
  {
    id: 'k23-02', type: 'cloze-select', source: 'Kolokwium 2023, zad. 2', points: 1,
    prompt: 'Uzupełnij.',
    text: 'Najmniejsza różnica między dwoma wartościami sygnału, która jest wykazywana przez sensor, to {0}, różnica między wartością zmierzoną a rzeczywistą to {1}, a liczba pomiarów w jednostce czasu to {2}.',
    blanks: (() => {
      const O = ['rozdzielczość', 'błąd', 'częstotliwość', 'zakres', 'zakres dynamiczny', 'dokładność', 'precyzja'];
      return ['rozdzielczość', 'błąd', 'częstotliwość'].map(answer => ({ options: O, answer }));
    })(),
    explanation: 'Definicje cech sensorów z W04: rozdzielczość (s. 7), częstotliwość w Hz albo fps (s. 8), błąd pomiaru $error = measurement - value$ (s. 9).',
    refs: [{ doc: 'W04', page: 7 }, { doc: 'W04', page: 8 }, { doc: 'W04', page: 9 }]
  },
  {
    id: 'k23-03', type: 'cloze-select', source: 'Kolokwium 2023, zad. 3', points: 1,
    prompt: 'Uzupełnij.',
    text: 'Firma produkująca popularne roboty sprzątające to {0}, robot humanoidalny budowany przez firmę Honda nazywa się {1}, a firma Boston Dynamics opracowała robota dwunożnego {2} oraz roboty czteronożne {3} i {4}.',
    blanks: (() => {
      const FIRMY = ['iRobot', 'Boston Dynamics', 'Honda', 'DJI', 'Unitree'];
      const ROBOTY = ['ASIMO', 'Atlas', 'NAO', 'Robonaut', 'BigDog', 'Spot', 'Tesla Optimus'];
      return [
        { options: FIRMY, answer: 'iRobot' },
        { options: ROBOTY, answer: 'ASIMO' },
        { options: ROBOTY, answer: 'Atlas' },
        { options: ROBOTY, answer: 'BigDog', accept: ['Spot'] },
        { options: ROBOTY, answer: 'Spot', accept: ['BigDog'] }
      ];
    })(),
    explanation: 'iRobot produkuje odkurzacze Roomba. ASIMO to humanoid Hondy. Boston Dynamics: dwunożny Atlas oraz czworonożne BigDog i Spot (kolejność dwóch ostatnich dowolna).',
    refs: [{ doc: 'W03', page: 53 }, { doc: 'W03', page: 58 }]
  },
  {
    id: 'k23-04', type: 'cloze-select', source: 'Kolokwium 2023, zad. 4', points: 1,
    prompt: 'Uzupełnij.',
    text: 'Filtr {0} jest optymalnym obserwatorem stanu procesu opisanego równaniami {1}, dla którego pomiar i zmiany stanu są obarczone błędem o rozkładzie {2}.',
    blanks: [
      { options: ['Kalmana', 'cząstek', 'medianowy', 'uśredniający'], answer: 'Kalmana' },
      { options: ['liniowymi', 'nieliniowymi', 'dowolnymi'], answer: 'liniowymi' },
      { options: ['normalnym', 'jednostajnym', 'Poissona', 'dowolnym'], answer: 'normalnym' }
    ],
    explanation: 'Filtr Kalmana zakłada liniowy model (macierze F, G, H) i szum o rozkładzie normalnym. Gdy model jest nieliniowy albo rozkład nienormalny, stosuje się inne filtry bayesowskie (EKF, UKF, filtr cząstek).',
    refs: [{ doc: 'W05', page: 86 }, { doc: 'W05', page: 91 }, { doc: 'W05', page: 98 }]
  },
  {
    id: 'k23-05', type: 'cloze-select', source: 'Kolokwium 2023, zad. 5', points: 1,
    prompt: 'Podaj równania sterujące robotem, który ma jechać wzdłuż ściany w odległości $d$ z prędkością $v$ przy odczytach z sensora $s$:',
    text: `<span class="wallcell"><b>dla regulatora proporcjonalnego:</b><br>$V_L$ = {0}<br>$V_R$ = {1}<br><img src="${K}k23_wall_p.webp" alt="Robot jedzie w prawo, ściana nad nim; s to odczyt odległości od ściany, d to zadana odległość"></span>`
      + `<span class="wallcell"><b>dla regulatora PD:</b><br>$V_L$ = {2}<br>$V_R$ = {3}<br><img src="${K}k23_wall_pd.webp" alt="Dwa kolejne położenia robota z odczytami s₁ i s₂"></span>`,
    blanks: (() => {
      const P = ['P(s − d) + v', '−P(s − d) + v', 'P(s − d) − v', '−P(s − d) − v'];
      const T = 'P(s − d) + D·(s₂ − s₁)/Δt', T2 = 'P(s − d) − D·(s₂ − s₁)/Δt', T3 = 'P(s − d) + D·(s₂ − s₁)·Δt';
      const PD = [`[${T}] + v`, `−[${T}] + v`, `[${T2}] + v`, `−[${T2}] + v`, `[${T3}] + v`, `−[${T3}] + v`];
      return [
        { options: P, answer: '−P(s − d) + v' }, { options: P, answer: 'P(s − d) + v' },
        { options: PD, answer: `−[${T}] + v` }, { options: PD, answer: `[${T}] + v` }
      ];
    })(),
    explanation: 'Ściana jest po lewej stronie robota (robot jedzie w prawo, ściana nad nim). Gdy $s > d$, robot jest za daleko, więc musi skręcić w lewo, do ściany: $V_R > V_L$. Stąd $V_R = P(s-d) + v$, $V_L = -P(s-d) + v$.<br>W PD do błędu dochodzi człon różniczkowy $D\\,\\dfrac{s_2 - s_1}{\\Delta t}$: szybkość zmiany odległości, czyli informacja o kącie względem ściany. Tłumi oscylacje i wchodzi z tym samym znakiem co człon P.<br>Tak samo na W02 s. 77–80 (regulator P i PD w podążaniu za prostą).',
    refs: [{ doc: 'W02', page: 78 }, { doc: 'W02', page: 80 }, { doc: 'W02', page: 76 }]
  },
  {
    id: 'k23-06', type: 'self', source: 'Kolokwium 2023, zad. 6', points: 1, draw: true,
    prompt: 'Narysuj pętlę behawioralnego i deliberatywnego algorytmu sterującego robotem.',
    modelAnswer: '<b>Behawioralny:</b> see → think → act → (z powrotem) see.<br><b>Deliberatywny:</b> see → believe → model → think → plan → act → see.',
    refImages: ['W05/p005', 'W05/p006', `${K}petle.webp`],
    explanation: 'Deliberatywny dodaje do pętli model świata (believe/model) i planowanie (plan).',
    refs: [{ doc: 'W05', page: 5 }, { doc: 'W05', page: 6 }]
  },
  {
    id: 'k23-07', type: 'self', source: 'Kolokwium 2023, zad. 7', points: 1,
    prompt: 'Do czego służy:<br>a) filtr cząstek,<br>b) algorytm Bug,<br>c) Velocity Obstacles,<br>d) transformata Hougha?',
    modelAnswer: '<b>a) Filtr cząstek:</b> do lokalizacji robota w przestrzeni, także globalnej (MCL): wiele hipotez położenia, ważonych prawdopodobieństwem pomiaru.<br><b>b) Algorytm Bug:</b> do nawigacji behawioralnej do celu z omijaniem przeszkód. Dzięki pamięci najbliższego punktu do celu nie utyka w pułapkach (minimach lokalnych), w których zawodzi Go-and-avoid.<br><b>c) Velocity Obstacles:</b> do planowania ruchu (wyboru prędkości) tak, aby nie znaleźć się na torze kolizyjnym z innymi ruchomymi obiektami.<br><b>d) Transformata Hougha:</b> do wykrywania linii (krawędzi, np. ścian w skanie 2D) na podstawie zbioru punktów. Każdy punkt głosuje na wszystkie proste, które mogą przez niego przechodzić, a proste z największą liczbą głosów to linie w obrazie. Wykrywa wiele linii naraz.',
    explanation: 'Źródła: filtr cząstek W05 s. 102, Bug W05 s. 28–29, VO W06 s. 13–14, Hough W04 s. 65–69.',
    refs: [{ doc: 'W05', page: 102 }, { doc: 'W05', page: 28 }, { doc: 'W06', page: 13 }, { doc: 'W04', page: 65 }]
  },
  {
    id: 'k23-08', type: 'cloze-select', source: 'Kolokwium 2023, zad. 8', points: 1,
    prompt: 'Co mierzą i czy są proprioceptywne (Pr), eksteroceptywne (E), aktywne (A), pasywne (Pa)?',
    text: 'a) sonar: {0}, {1}, {2}<br>b) żyroskop: {3}, {4}, {5}<br>c) lidar: {6}, {7}, {8}<br>d) odometr: {9}, {10}, {11}<br>e) GPS: {12}, {13}, {14}<br>f) kamera: {15}, {16}, {17}',
    blanks: (() => {
      const M = ['odległość', 'prędkość kątową (obrót robota)', 'przebytą drogę', 'położenie (lokalizację)', 'obraz', 'pole magnetyczne', 'przyspieszenie'];
      const row = (m: string, c: 'Pr' | 'E', s: 'A' | 'Pa') => [
        { options: M, answer: m }, { options: ['Pr', 'E'], answer: c }, { options: ['A', 'Pa'], answer: s }
      ];
      return [
        ...row('odległość', 'E', 'A'), ...row('prędkość kątową (obrót robota)', 'Pr', 'Pa'), ...row('odległość', 'E', 'A'),
        ...row('przebytą drogę', 'Pr', 'A'), ...row('położenie (lokalizację)', 'E', 'Pa'), ...row('obraz', 'E', 'Pa')
      ];
    })(),
    explanation: 'Sonar i lidar wysyłają falę i mierzą echo (E, A). Żyroskop mierzy obrót samego robota, czyli odchylenie od pozycji startowej (Pr, Pa). Odometr liczy obroty kół enkoderem: to stan samego robota, więc Pr, a enkoder optyczny ma własne źródło światła, więc A. GPS tylko odbiera sygnał (E, przyjmujemy Pa). Kamera rejestruje światło z otoczenia (E, Pa).',
    refs: [{ doc: 'W04', page: 15 }, { doc: 'W04', page: 16 }, { doc: 'W04', page: 17 }]
  },
  {
    id: 'k23-09', type: 'cloze-select', source: 'Kolokwium 2023, zad. 9', points: 1,
    prompt: 'Podpisz rodzaje map.',
    text: [['k23_likelihood', 0], ['k23_occupancy', 1], ['k23_voronoi', 2], ['k23_graf', 3]]
      .map(([f, i]) => `<span class="mapcell"><img src="${K}${f}.webp" alt=""><br>{${i}}</span>`).join(''),
    blanks: (() => {
      const MAPS = ['Likelihood field', 'Occupancy grid', 'Diagram Voronoi', 'Graf widoczności', 'Dekompozycja wertykalna', 'Mapa topologiczna', 'Mapa wektorowa'];
      return ['Likelihood field', 'Occupancy grid', 'Diagram Voronoi', 'Graf widoczności'].map(answer => ({ options: MAPS, answer }));
    })(),
    explanation: 'Occupancy grid: każda komórka jest zajęta albo wolna (legenda 0,0 i 1,0). Likelihood field: komórki mają ciągłe wartości prawdopodobieństwa (legenda 0,0–1,0). Diagram Voronoi: linie w równej odległości od przeszkód. Graf widoczności: odcinki między widzącymi się wierzchołkami przeszkód.',
    refs: [{ doc: 'W05', page: 42 }, { doc: 'W05', page: 45 }, { doc: 'W05', page: 46 }]
  },
  {
    id: 'k23-10', type: 'wheels', source: 'Kolokwium 2023, zad. 10', points: 1,
    prompt: 'Narysuj wektory prędkości przy kołach robota, by przemieszczał się zgodnie ze wskazanym kierunkiem (koła zwykłe, omni, mecanum).',
    robots: [
      { kind: 'diff', motion: 'pivR' }, { kind: 'diff', motion: 'cw' },
      { kind: 'omni', motion: 'fwd' }, { kind: 'omni', motion: 'cw' },
      { kind: 'mecanum', motion: 'fwd' }, { kind: 'mecanum', motion: 'cw' }, { kind: 'mecanum', motion: 'right' }
    ],
    explanation: 'Mecanum w prawo (W03 s. 44): lewe przednie ↓, prawe przednie ↑, lewe tylne ↑, prawe tylne ↓. Obrót w prawo: lewe koła ↑, prawe ↓. Pozostałe jak w zadaniu z 2024. Na kolokwium rolki narysowano odwrotnie niż na slajdzie (przy takim ustawieniu ruch w bok byłby odwrotny), dlatego tu koła są jak na W03 s. 44, a odpowiedź jak na kolokwium.',
    refs: [{ doc: 'W03', page: 44 }, { doc: 'W03', page: 43 }, { doc: 'L11', page: 2 }]
  }
];

/* „Ściąga”: rysunki, tabele i wykresy, które pojawiły się na kolokwiach albo mogą się pojawić. Wszystko to zrzuty z materiałów. */
export interface GalItem { title: string; img: string; doc?: string; page?: number; note?: string }
export interface GalSection { name: string; items: GalItem[] }

const s = (doc: string, page: number, title: string, note?: string): GalItem =>
  ({ title, img: `${doc}/p${String(page).padStart(3, '0')}`, doc, page, note });
const k = (file: string, title: string, note?: string): GalItem => ({ title, img: `assets/kolosy/${file}`, note });

export const DOCS: { id: string; name: string; pages: number }[] = [
  { id: 'W00', name: 'Organizacja', pages: 12 }, { id: 'W01', name: 'Wprowadzenie', pages: 31 },
  { id: 'W02', name: 'Podstawowe pojęcia', pages: 82 }, { id: 'W03', name: 'Lokomocja', pages: 65 },
  { id: 'W04', name: 'Percepcja', pages: 73 }, { id: 'W05', name: 'Nawigacja', pages: 156 },
  { id: 'W06', name: 'Grupy robotów', pages: 50 }, { id: 'W07', name: 'AI', pages: 26 },
  { id: 'L1', name: 'Lab 1: LEGO line follower', pages: 5 }, { id: 'L3', name: 'Lab 3: FIRA akcelerometr', pages: 3 },
  { id: 'L4', name: 'Lab 4: FIRA kamera', pages: 4 }, { id: 'L5', name: 'Lab 5: Bioloid chód', pages: 4 },
  { id: 'L7', name: 'Lab 7: ramię 6 DOF', pages: 4 }, { id: 'L9', name: 'Lab 9: AlphaBot labirynt', pages: 3 },
  { id: 'L11', name: 'Lab 11: RoboMaster mecanum', pages: 5 }, { id: 'L12', name: 'Lab 12: JetBot lidar', pages: 2 },
  { id: 'L15', name: 'Lab 15: XGO pies', pages: 2 }, { id: 'L16', name: 'Lab 16: WIper', pages: 6 },
  { id: 'L17', name: 'Lab 17: JetRacer SLAM', pages: 2 }, { id: 'L18', name: 'Lab 18: Omni + Kalman', pages: 5 }
];

export const GALLERY: GalSection[] = [
  {
    name: 'Pewne na kolokwium (były w 2023 i 2024)',
    items: [
      s('W03', 44, 'Wzorce ruchu kół mecanum', 'Do przodu wszystkie ↑; w prawo: LP↓ PP↑ LT↑ PT↓; skos: jedna przekątna; obrót: lewa vs prawa strona.'),
      s('L11', 2, 'Mecanum: kinematyka i 12 wzorców ruchu (L11)'),
      s('W03', 43, 'Koła omni: model ruchu'),
      s('W03', 21, 'Dwukołowy napęd różnicowy'),
      s('W04', 15, 'Tabela czujników (Siegwart) cz. 1', 'PC = proprio, EC = ekstero, A = aktywny, P = pasywny.'),
      s('W04', 16, 'Tabela czujników (Siegwart) cz. 2', 'Uwaga: GPS przyjmujemy jako PASYWNY (s. 26), choć tabela podaje A.'),
      s('W04', 4, 'Proprioceptywne vs eksteroceptywne'),
      s('W04', 5, 'Pasywne vs aktywne'),
      s('W03', 6, 'Wykres COT (koszt transportu)', 'Kolejność z kolokwium: statek < wieloryb < Boeing 787 < człowiek < motocykl < helikopter < ASIMO < BigDog.'),
      s('W05', 5, 'Pętla behawioralna (see–think–act)'),
      s('W05', 6, 'Pętla deliberatywna (see–believe–model–think–plan–act)'),
      k('petle.webp', 'Schemat pętli z kolokwium 2024'),
      s('W05', 99, 'Filtr bayesowski: schemat ogólny'),
      s('W05', 42, 'Occupancy grid i likelihood field'),
      s('W05', 45, 'Graf widoczności'), s('W05', 46, 'Diagram Voronoi'), s('W05', 47, 'Dekompozycja wertykalna'),
      s('W05', 28, 'Algorytm Bug'), s('W05', 29, 'Bug na przeszkodzie w kształcie C'),
      s('W05', 155, 'A*: przykład na siatce'),
      s('W02', 29, 'Stopnie swobody / efektory (k = 2, 18, 4)'),
      s('W04', 29, 'Pomiar ToF: distance = v · t / 2', 'Prędkość dźwięku 0,3 m/ms (na kolokwium 343 m/s), światła 0,3 m/ns.')
    ]
  },
  {
    name: 'Podstawy i sterowanie',
    items: [
      s('W02', 10, 'Definicja stopni swobody'), s('W02', 9, 'Motocykl: 11 parametrów'), s('W02', 7, 'Kąty RPY'),
      s('W02', 18, 'Przestrzeń konfiguracji'), s('W02', 23, 'Przestrzeń W i C dla manipulatora'), s('W02', 24, 'Kinematyka odwrotna'),
      s('W02', 41, 'Równania ruchu robota dwukołowego'), s('W02', 47, 'Sterowanie napędem różnicowym'),
      s('W02', 60, 'Sterowanie w układzie otwartym'), s('W02', 61, 'Sterowanie w układzie zamkniętym'), s('W02', 66, 'Abstrakcyjna architektura sterownika'),
      s('W02', 72, 'Regulator on-off'), s('W02', 73, 'Regulator P'), s('W02', 74, 'Regulator PID'),
      s('W02', 78, 'Regulator P: podążanie za prostą'), s('W02', 80, 'Regulator PD: podążanie za prostą')
    ]
  },
  {
    name: 'Lokomocja',
    items: [
      s('W03', 5, 'Wzór COT'), s('W03', 16, 'Analiza manewrowalności'), s('W03', 18, 'Stopnie manewrowalności (tabela)'),
      s('W03', 19, 'Holonomiczność'), s('W03', 35, 'Napęd Ackermanna'), s('W03', 36, 'Koła skrętne: model ruchu'),
      s('W03', 42, 'Koła omni'), s('W03', 45, 'Koła mecanum: model ruchu'), s('W03', 50, 'Roboty wielonożne'),
      s('W03', 52, 'Roboty czteronożne'), s('W03', 53, 'Roboty czteronożne (BigDog, Spot…)'), s('W03', 58, 'Atlas')
    ]
  },
  {
    name: 'Percepcja',
    items: [
      s('W04', 6, 'Zakres i zakres dynamiczny (dB)'), s('W04', 7, 'Rozdzielczość'), s('W04', 8, 'Częstotliwość'), s('W04', 9, 'Błąd pomiaru'),
      s('W04', 10, 'Błąd systematyczny i losowy'), s('W04', 13, 'Dokładność i precyzja'), s('W04', 17, 'Odometria'),
      s('W04', 22, 'Żyroskop'), s('W04', 26, 'GPS (pasywny)'), s('W04', 30, 'Dalmierz ultradźwiękowy: zasada'), s('W04', 31, 'Sonar: zalety i wady'),
      s('W04', 34, 'Skaner laserowy 2D'), s('W04', 37, 'Sensor ToF'), s('W04', 42, 'Kamera RGBD'),
      s('W04', 51, 'Średnia krocząca'), s('W04', 53, 'SMA vs EMA'), s('W04', 54, 'Filtr medianowy'),
      s('W04', 60, 'Linia: parametry r i α'), s('W04', 65, 'Transformata Hougha'), s('W04', 66, 'Hough: głosowanie'), s('W04', 67, 'Hough: przestrzeń akumulatora')
    ]
  },
  {
    name: 'Nawigacja, lokalizacja, planowanie',
    items: [
      s('W05', 17, 'Warstwowa architektura sterownika'), s('W05', 22, 'Go-and-avoid'), s('W05', 30, 'Bug: zgłoszenie nieosiągalności'),
      s('W05', 41, 'Mapa wektorowa'), s('W05', 43, 'Mapa z punktami charakterystycznymi'), s('W05', 44, 'Adaptacyjny raster'),
      s('W05', 48, 'Mapa topologiczna'), s('W05', 86, 'Filtr Kalmana 1D: równania'), s('W05', 88, 'Filtr Kalmana: schemat'),
      s('W05', 91, 'Wielowymiarowy filtr Kalmana'), s('W05', 96, 'Ograniczenia filtru Kalmana'), s('W05', 100, 'Inne filtry bayesowskie'),
      s('W05', 101, 'Lokalizacja globalna: wiele hipotez'), s('W05', 102, 'Filtr cząstek: kroki'), s('W05', 105, 'MCL: cząstki na mapie'),
      s('W05', 122, 'SLAM'), s('W05', 148, 'Wavefront: wynik'), s('W05', 149, 'Dijkstra'), s('W05', 153, 'Heurystyka A*')
    ]
  },
  {
    name: 'Grupy robotów i AI',
    items: [
      s('W06', 13, 'Velocity Obstacle'), s('W06', 14, 'VO: stożek kolizji'), s('W06', 15, 'Reciprocal Velocity Obstacle'),
      s('W06', 22, 'Metoda Modelowania Respektu'), s('W06', 42, 'Przydział zadań: aukcje'),
      s('W07', 8, 'PID vs sterownik rozmyty'), s('W07', 14, 'Reinforcement Learning')
    ]
  }
];

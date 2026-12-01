# Wzorzec zadań z kolokwiów PARM (2024 i 2023)

## Kolokwium 2024/2025 (UPeL, quiz online)
1. Luki z listą rozwijaną: „Roboty [Spot i BigDog] mają po 4 nogi, roboty [Atlas i Asimo] to humanoidy, a robot [Robomaster EP] ma koła mecanum.”
2. A*: siatka 6×6 z przeszkodami, start i cel; wpisz wartości f = g + h w każdej wolnej komórce. Sąsiedztwo Moore'a (ruch po ukosie dozwolony, także między dwiema przeszkodami stykającymi się rogami), heurystyka: metryka maksimum (Czebyszewa).
3. Który schemat przedstawia działanie algorytmu Bug (3 rysunki trajektorii; poprawny: robot okrąża całą przeszkodę i odjeżdża z punktu najbliższego celu).
4. Dopasuj typ mapy do rysunku: diagram Voronoi, dekompozycja wertykalna, graf widoczności (mapy hybrydowe).
5. Obliczenie: dalmierz ultradźwiękowy w budynku odebrał echo po 50 ms; odległość = 343·0,05/2 = 8,575 m.
6. Przeciągnij etykiety na schemat pętli algorytmów sterujących: behawioralny (see → think → act) i deliberatywny (see → believe → model → think → plan → act).
7. Oznacz prędkości kół (strzałki ↑↓→←↖↗↙↘○), by robot jechał zgodnie ze strzałką: napęd różnicowy, 3 koła omni, 4 koła mecanum.
8. Przeciągnij słowa do luk: „Filtr [cząstek] to metoda lokalizacji [globalnej] robotów mobilnych. Filtr [Kalmana] to algorytm estymacji stanu procesu, zaszumionego rozkładem [normalnym].” (dystraktory: lokalnej, przybliżonej, Poissona, HEPA, GPS, jednorodnym, Baseya).
9. Ułóż w kolejności rosnącego minimalnego kosztu transportu (COT): statek towarowy, wieloryb szary, Boeing 787, człowiek, motocykl, helikopter, Honda ASIMO, BigDog.
10. Luki: czujniki proprioceptywne mierzą stan robota, eksteroceptywne stan środowiska, pasywne mierzą energię występującą w środowisku, aktywne emitują energię (dystraktory: statyczne, ortogonalne, varioceptywne, interceptywne, dynamiczne).
11. Dla każdego czujnika podaj klasę (proprio/ekstero) i źródło energii (aktywny/pasywny): enkoder optyczny, kompas, żyroskop, odbiornik GPS, dalmierz ultradźwiękowy, kamera RGB, dalmierz laserowy.
12. Ile stopni swobody (liczba niezależnych efektorów) ma: szlaban (1), robot sześcionożny (18), robot-sześcian dwukołowy (2), klucz nastawny (1), robot dwukołowy z lidarem (2), RoboMaster EP (7).

## Kolokwium 2023 (papierowe)
1. Narysuj ogólny schemat filtru bayesowskiego (sterowanie → model ruchu → predykcja stanu → korekta stanu ← model sensorów ← pomiar; pętla).
2. Luki: najmniejsza różnica sygnału wykazywana przez sensor = rozdzielczość; różnica między wartością zmierzoną a rzeczywistą = błąd; liczba pomiarów w jednostce czasu = częstotliwość.
3. Luki: iRobot (roboty sprzątające), ASIMO (Honda), Atlas (dwunożny Boston Dynamics), BigDog i Spot (czworonożne).
4. Luki: Filtr Kalmana jest optymalnym obserwatorem stanu procesu opisanego równaniami liniowymi, z błędem o rozkładzie normalnym.
5. Równania sterowania robotem jadącym wzdłuż ściany w odległości d z prędkością v, odczyt sensora s: regulator P i PD (V_L, V_R).
6. Narysuj pętle algorytmu behawioralnego i deliberatywnego.
7. Do czego służy: filtr cząstek, algorytm Bug, Velocity Obstacles, transformata Hougha.
8. Co mierzą i czy są Pr/E, A/Pa: sonar, żyroskop, lidar, odometr, GPS, kamera.
9. Podpisz rodzaje map (rysunki): likelihood field, occupancy grid, diagram Voronoi, graf widoczności.
10. Narysuj wektory prędkości kół (koła zwykłe, omni, mecanum).

## Styl
Krótkie, konkretne pytania o fakty ze slajdów: definicje, nazwy, klasyfikacje, rozpoznawanie rysunków, proste obliczenia, uzupełnianie schematów, „do czego służy X”.

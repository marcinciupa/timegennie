# TimeGennie: research

Stan na 29.11.2026. Synteza czterech raportów z folderu `research/` (razem ~27,5 tys. słów, każde twierdzenie ze
źródłem). Tu są wnioski i decyzje do podjęcia; szczegóły, liczby i linki są w raportach:

| Raport | Co w nim jest |
|---|---|
| [`research/01-before-photography.md`](research/01-before-photography.md) | 35 przystanków od malowideł w jaskiniach (51 200 p.n.e.) do 1839: technika, pigmenty (hex), jak przedstawiano ludzi, starzenie, ustawienia, prompt, ryzyka kulturowe |
| [`research/02-analog-photography.md`](research/02-analog-photography.md) | 34 procesy fotograficzne 1826 do ~2000: rejestrator, wygląd, starzenie, nakładki z epoki, prompt, co w kodzie a co w AI, presety na każdą dekadę |
| [`research/03-digital.md`](research/03-digital.md) | 26 przystanków 1990 do 2026: pierwsze cyfrówki, kamerki, telefony, filtry, trendy nostalgii 2024 do 2026 z liczbami |
| [`research/04-market-age-ux-names.md`](research/04-market-age-ux-names.md) | konkurencja, zmiana wieku, szacowanie wieku, bezpieczeństwo i prawo, wzorce osi czasu, nazwy |

Z researchu powstały: profile epok w [`apps/app/src/lib/eras/`](../apps/app/src/lib/eras/) i
pierwszy design system w [`design-system/`](../design-system/README.md).

---

## 1. Produkt w jednym akapicie

Użytkownik wrzuca zdjęcie do slotu na środku ekranu. Pod nim oś czasu na całą szerokość: od pierwszych malowideł,
przez freski, ikony, olej, dagerotyp, tintype, Kodachrome, Polaroid, cyfrówkę z 2006 i telefon z 2016, do „teraz”
(a kiedyś dalej, w przyszłość). Przesuwając oś, użytkownik od razu widzi przybliżony wygląd epoki (za darmo, w kodzie);
pod osią dostaje kilka presetów epoki, które może konfigurować albo złożyć własny z trzech klocków: **rejestrator**
(urządzenie i nośnik), **filtry** (wygląd), **nakładki** (ramki, passe-partout, stemple, kurz). Obok zdjęcia suwak
wieku: szacujemy wiek osoby, użytkownik może go poprawić i przenieść się w wieku. Dopiero „Wywołaj” kosztuje kredyty.

## 2. Rynek: luka jest realna

**Najbliższy konkurent:** Time Travel (Photomyne, maj 2026): suwak lat **1850 do 2026**, przełączniki „co ma się
zmienić” (włosy, ubranie, tło, wygląd filmu), kredyty, model OpenAI. Ma ~130 ocen. Potwierdza nasz główny gest
(suwak czasu) i zostawia otwarte wszystko, co nas wyróżnia.

**Pozostali:** FaceApp (starzenie, spada), Snapchat Time Machine (suwak wieku na żywo, 2019: najbliższy wzorzec
naszego suwaka wieku), TikTok „Aged” (9 mln filmów), Remini i Epik (AI yearbook 2023, #1 w App Store), Lensa,
MyHeritage AI Time Machine (wyłączony 01.2026), Google Art Selfie 2 (darmowy, edukacyjny), Dazz Cam (~500 tys. $
miesięcznie za samo wybieranie „aparatu”), Huji, Gudak, NOMO, Prequel. Szczegóły i liczby: raport 04 §1.

**Czego nikt nie ma (nasze przewagi):**
1. **Jedna ciągła oś od jaskini do dziś** (i dalej). Inni mają chipy dekad albo tylko lata fotografii.
2. **Wiek razem z epoką**: „ja w wieku 70 lat jako fotografia z 1920” albo „ja jako 8-latek na polaroidzie z 1989”.
3. **Prawdziwa technologia epoki**: lustro i odwrócenie dagerotypu, czułość na niebieskie przed 1906 (blade oczy,
   ciemne usta), ziarno autochromu, wyblakły magenta lat 60., pomarańczowa data, JPEG z 2000. Inni malują twarz
   z 2025 w kostiumie.
4. **Rejestratory jako warstwa do miksowania** (Dazz udowodnił, że ludzie płacą za wybór urządzenia).
5. **Historia nie tylko europejska**: miniatura perska, portret dworski z Indii, jedwab, drzeworyt japoński, Egipt.

**Formaty, które niosą się wiralowo** (do presetów, bez kopiowania): siatka „przez epoki” (Epik), „ja z moim
młodszym/starszym ja” (trend Nano Banana 2025), jeden silny styl na własnym zdjęciu (efekt Ghibli i retro saree).

## 3. Oś czasu

**Skala:** nie liniowa i nie czysty logarytm. **Skala zakotwiczona w epokach**: każde pasmo epoki dostaje swój
kawałek szerokości, w środku pasma czas płynie liniowo. Tak robi macOS Time Machine (blisko gęsto, daleko rzadko)
i ChronoZoom (porzucił ciągły zoom na rzecz paneli, bo ludzie się gubili). Proponowane pasma i ich szerokość są
w `design-system/tokens/eras.ts`, razem z funkcjami `yearToX` i `xToYear`:

| Pasmo | Lata | Szerokość osi | Kolor pasma (z epoki) |
|---|---|---|---|
| Prehistoria | 51 200 p.n.e. do 3200 p.n.e. | 8% | czerwona ochra `#9E3B22` |
| Egipt i Bliski Wschód | 3200 do 700 p.n.e. | 6% | błękit egipski `#1F5C99` |
| Antyk | 700 p.n.e. do 400 | 7% | terakota `#C46A3A` |
| Średniowiecze | 400 do 1400 | 8% | złoto płatkowe `#C8A04A` |
| Renesans | 1400 do 1600 | 7% | ultramaryna `#24418F` |
| Barok i oświecenie | 1600 do 1785 | 7% | czerwonobrązowy grunt `#4A2A1C` |
| Przed aparatem | 1785 do 1839 | 4% | grafit `#5B5B58` |
| Wczesna fotografia | 1839 do 1900 | 9% | sepia `#8A6A45` |
| Film | 1900 do 1995 | 18% | pomarańcz filmu kolorowego `#D9822B` |
| Cyfra | 1995 do 2026 | 11% | cyjan wczesnych LCD `#2B8FB3` |
| *Teraz* | 2026 | punkt na 86% | czerwień playheada |
| *Przyszłość* | później | 14% | (do zaprojektowania) |

**Zachowanie:**
- Stały playhead na środku, oś przesuwa się pod nim z bezwładnością (wzorzec edytorów wideo).
- Po puszczeniu oś **przyciąga się do najbliższej epoki** (`snap` w profilu), na granicy pasma mocniejszy „ząbek”.
  Na telefonie haptyka: `selectionAsync` na epoce, `impactAsync(Medium)` na granicy pasma, `Success` na „Teraz”.
- Aplikacja otwiera się na **„Teraz”**: zdjęcie takie, jakie jest, za darmo. Wartość widać przed wydaniem kredytu.
- **Przewijanie jest darmowe**: podgląd epoki w kodzie (LUT, ziarno, ramka, stempel) na zdjęciu użytkownika albo
  wygenerowany przykład presetu. Kredyty idą tylko na „Wywołaj”, cena na przycisku.
- Dostępność: `role="slider"`, `aria-valuetext="1925, Hand-colored portrait"`, strzałki po epokach, PageUp/PageDown
  po pasmach, Home na „Teraz”.

## 4. Profile epok (przeszłość)

W [`apps/app/src/lib/eras/`](../apps/app/src/lib/eras/) jest **92 epok i 139 presetów**, każdy ze źródłem, paletą, promptem, ustawieniami i jednym presetem
„hero”. `npx tsx apps/app/src/lib/eras/check.ts` sprawdza odwołania, daty, pasma, zasady copy rodziny i zakaz nazw marek.

| Plik | Zakres | Epok |
|---|---|---|
| `eras/painting.ts` | jaskinia do 1839 (ochra, dłonie, skalne schronienie, Egipt, wazy, fresk, portret enkaustyczny, mozaika, złote tło, manuskrypt, haft, witraż, jedwab, miniatury, tempera, olej północny, sfumato, sztych, barok, portret holenderski, medalion, sylwetka, pastel, camera obscura, drzeworyt, physionotrace, camera lucida, neoklasycyzm, romantyzm, litografia) | 35 |
| `eras/analog.ts` | 1826 do ~2000 (płyta heliograficzna, dagerotyp, odbitka solna, ambrotyp, tintype, carte de visite, karta gabinetowa, stereo, okrągła migawka, platyna, piktorializm, cyjanotypia, Brownie, pocztówka, autochrom, ręczne kolorowanie, fotobudka, flesz prasowy, glamour studyjny, slajd, wyblakła odbitka, peel-apart, Instamatic, Polaroid, 110, lata 70., zdjęcie szkolne, data na zdjęciu, jednorazówka, Lomo, APS, purikura, kamera wideo) | 33 |
| `eras/digital.ts` | 1988 do 2026 (glamour z centrum handlowego, skan, domowa edycja, pierwsza cyfrówka, megapiksel, kamerka, pierwszy telefon, cyfrówka Y2K, selfie w lustrze, MySpace angle, efekty kamerki, kwadratowe filtry, HDR, pastel blog, front camera, AR lens, presety filmowe, tryb portretowy, filtr beauty, 0.5x, dwie kamery, pionowe wideo, symulacja filmu, teraz) | 24 |
| `eras/blocks.ts` | wspólne klocki: 64 filtry, 64 nakładki, 4 ustawienia globalne | |

**Ustawienia wspólne dla każdej epoki:** Stan (świeże / postarzone / zniszczone), Pokaż (sam obraz / cały obiekt:
waza, medalion, karta / na ścianie muzeum), Ubranie i włosy (moje / z epoki / tylko włosy), Mina (moja / jak
wtedy, np. bez uśmiechu przy dagerotypie). Do tego ustawienia rejestratora (np. aksamit etui, tło studia, film).

**Jak pokazane w panelu** (zasada rodziny): epoki i rejestratory: rysowana ikona (pomysł glifu jest w każdym
profilu); filtry: próbka kolorów albo ikona; nakładki: ikona albo wygenerowany przykład; presety: **wygenerowany
przykład** (jeden na start, `DEMOS=1`, reszta po przeglądzie).

**Najmocniejsze haczyki marketingowe** (`HOOKS` w `eras/index.ts`):
- przed fotografią: **sylwetka** („selfie XVIII wieku”, najlepsza ikona całej aplikacji), **portret enkaustyczny**
  („twoja twarz 2000 lat temu”), **jaskinia** („pierwszy portret w historii”), Egipt, drzeworyt, witraż, waza;
- analog: **Polaroid z podpisem**, **flesz z pomarańczową datą** („wpisz swoje urodziny”), **jednorazówka**,
  tintype i dagerotyp w etui, pasek z fotobudki (stulecie fotobudki 2025/26), zdjęcie szkolne z laserami;
- cyfra: **cyfrówka Y2K z fleszem** (sprzedaż PowerShotów ~7x 2022 do 2025, NPR 07.2026), **„2026 to nowe 2016”**
  (psie uszy i pink grain: wyszukiwania soczewki Dog +352%, Snap 01.2026), kwadratowe filtry, symulacja filmu.

**Najlepszy krótki reel:** jaskinia, Egipt, waza, enkaustyka, złote tło, witraż, profil temperowy, kryza holenderska,
sylwetka, drzeworyt, litografia, dagerotyp, tintype, karta gabinetowa, autochrom, glamour, slajd, Polaroid, data,
cyfrówka Y2K, psie uszy, teraz.

**Celowo pominięte:** fotografia pośmiertna i „ukryta matka” (makabryczne jako preset), trendy AI 2023 do 2025 jako
osobne przystanki (styl animacji jednego studia), wszelkie przekształcanie twarzy w filtrze beauty, motywy żywych
tradycji rdzennych (sztuka Aborygenów, San).

## 5. Pipeline i koszt

Jedna edycja AI na obraz, najwyżej. Reszta w kodzie, za darmo, na żywo:

1. **Sprawdzenie zdjęcia (w przeglądarce, ~50 ms, za darmo):** dokładnie jedna twarz, twarz ≥15% wysokości i ≥256 px,
   obrót głowy ±30° / pochylenie ±20°, oczy otwarte, ostrość i ekspozycja. Główny przycisk nieaktywny, dopóki
   1 do 3 nie przejdą. To unika płatnych porażek, na które skarżą się recenzje Epik i Remini.
2. **Edycja AI (płatna):** `IDENTITY_GUARD` + prompt epoki + prompt rejestratora + wybrane ustawienia + wiek +
   `NO_TEXT`. Pomijana, gdy wszystkie wybrane klocki są „code”: **27 z 92 epok kosztuje zero** (kwadratowe filtry,
   jednorazówka bez flesza, wyblakłe odbitki, cyjanotypia, skan…).
3. **Kod, w tej kolejności:** resampling, grade (LUT), optyka (blur, fringe, winieta), szum i ziarno, kompresja,
   zniszczenia, nakładki. **Degradacja zawsze na końcu**: model „czyści” wszystko, co zepsute przed nim.
4. **Tekst zawsze w kodzie**: daty, podpisy, nazwy studiów. Model rysuje zły tekst, więc każdy prompt kończy się
   „no text, no logos”.

**Uwaga na profil:** 8 przystanków wymaga ścisłego profilu (Egipt, reliefy, czarnofigurowa waza, tempera, miniatura
dworska, sylwetka, physionotrace). Przy zdjęciu en face UI mówi „Works best with a side photo” (`PROFILE_ONLY`).
**Podobieństwo** zależy od medium: wysokie (enkaustyka, olej północny, portret holenderski, medalion, camera lucida),
średnie (fresk, mozaika, ikona, drzeworyt), niskie (jaskinia, Egipt, wazy, haft, witraż, sylwetka). Pokazać to na
karcie, żeby oczekiwania się zgadzały.

## 6. Wiek

**Jak:** ogólny model edycji (Nano Banana 2.1 z deAPI, już w slocie `edit` szkieletu) daje radę przy umiarkowanych
skokach, bez trenowania na użytkowniku. GAN-y (SAM, LATS) i FADING są słabsze poza twarzą i na krańcach wieku.

**Prompt, który trzyma tożsamość** (raport 04 §2b): tożsamość, lista rzeczy do zachowania (kształt oczu, nos, usta,
uszy, kości twarzy, odcień skóry, znamiona), dozwolone zmiany (tylko oznaki wieku: zmarszczki, siwizna, proporcje
twarzy dziecka), zakazy (bez upiększania, bez wygładzania skóry). Nazwać **fizyczne oznaki** wieku, nie tylko liczbę.

**Decyzje projektowe:**
- Suwak wieku w **krokach co 5 lat** (model nie rozróżnia pojedynczych lat), od ~5 do ~95.
- **Dwa etapy:** najpierw fotorealistyczne „ja w wieku N” (cache na każdy krok), potem epoka na tej bazie. Przy
  przewijaniu osi w stałym wieku działa tylko etap drugi: taniej i spójniej. Skoki >30 lat w dwóch krokach.
- **Blokada „Wiek z czasem”** (wyłączona domyślnie): przesuwanie osi w przyszłość dodaje lata (2066 = +40), w
  przeszłość odejmuje, w granicach życia osoby. To jest to połączenie wieku i epoki, którego nikt nie ma.

**Szacowanie wieku:** w przeglądarce, nic nie wychodzi z urządzenia. MediaPipe Face Landmarker do sprawdzenia
zdjęcia + sieć wieku z biblioteki Human (vladmandic) albo face-api. Błąd ~4,5 do 6 lat, gorzej przy dzieciach
i seniorach (ciągnie do 30 do 40), więc tylko jako start suwaka. Opcjonalnie: model wizyjny (Gemini 3 Flash ma
MAE 4,32) w tym samym wywołaniu co pierwsza płatna edycja, bez osobnego uploadu. Pokazanie: „About 30. Tap to
change.” w głosie maskotki („I’d guess about 30. Am I close?”). Bez ułamków, bez „wyglądasz starzej”.

## 7. Bezpieczeństwo i prawo (do decyzji Marcina i prawnika)

- **Nieletni:** gdy wiek szacowany albo docelowy <18: tylko presety z zamkniętym szablonem (głowa i ramiona, ubrany,
  kontekst portretu szkolnego lub rodzinnego), żadnego wolnego tekstu. Dolna granica odmładzania ~5 lat. Moderacja
  każdego wyniku (blokować, nie rozmywać). Lensa wpadła na seksualizowanych wynikach; IWF opisało odmładzanie aktorek.
- **Zgoda:** przy pierwszym uploadzie „To ja albo mam zgodę tej osoby”, zgłaszanie w aplikacji (Google Play wymaga).
  Nigdy reklamy typu „wrzuć kogokolwiek”.
- **Apple 5.1.2(i)** (11.2025): wyraźna zgoda przed wysłaniem danych osobowych do zewnętrznego AI. Ekran zgody przy
  pierwszym „Wywołaj”. Apple 1.2 (10.2026) obejmuje intymne obrazy AI bez zgody.
- **AI Act art. 50** (od 02.08.2026): oznaczenie maszynowe (C2PA / IPTC „AI-generated”) na każdym eksporcie,
  mały znak „AI” na udostępnianych obrazach, oznaczenie naszych demo i reklam.
- **RODO:** edycja zdjęcia to nie identyfikacja biometryczna, ale szacowanie wieku jest szarą strefą. Bezpiecznie:
  wykrywanie i wiek w przeglądarce, brak embeddingów i szablonów twarzy, DPIA, umowa powierzenia z deAPI, krótka
  retencja, nigdy trening na zdjęciach. Zdjęcia użytkowników nigdy nie opuszczają serwera (zasada rodziny).
- **Kultura:** nigdy nie przemalowujemy skóry na konwencję epoki (egipska czerwień i żółć, biel kobiet na wazach),
  czarnofigurowa waza zawsze jako waza (czarna twarz na pustym tle czyta się jak blackface), bez aureoli, świętych,
  krzyży i napisów na ikonach i witrażach, enkaustyka jako „pierwsze realistyczne portrety”, nie „twoja mumia”,
  kość słoniowa tylko jako wygląd. Wariant epoki zgodny z kulturą użytkownika to realny wyróżnik.
- **Marki:** zero nazw marek, aparatów, aplikacji, artystów i dzieł w UI, promptach, demo i SEO (`check.ts` to
  pilnuje). Ramka „instant” własnych proporcji, bez tęczowego paska. Prawdziwe nazwy są tylko w tym pliku i raportach.

## 8. Ekran główny (powyżej zgięcia)

**Desktop 1366 × 768:** nagłówek 56 / podpis epoki i linia maskotki / zdjęcie ~340 × 420 w passe-partout z suwakiem
wieku obok (44 px) i chipem „About 30” / przycisk „Wywołaj” z ceną / rząd presetów (6 do 8 kafli z przykładami, ~96) /
oś czasu na całą szerokość (~88, z rokiem nad playheadem). „Mix your own” w lewym panelu (szkło), historia w prawym.

**Telefon 390 × 844:** pasek 44 / podpis epoki 40 / zdjęcie 300 × 375 z suwakiem wieku przy prawej krawędzi /
presety 84 (przewijane poziomo) / oś 88 / przycisk 52. Razem ~760, mieści się. „Mix your own” jako bottom sheet.
**Przesunięcie palcem po zdjęciu też przesuwa oś** o jedną epokę: duży cel dla kciuka.

## 9. Design system (pierwsza propozycja)

„**Archiwum w dzień, ciemnia w nocy.**” Epoki niosą cały kolor, więc interfejs jest cichą ścianą muzeum: papier
archiwalny `#F3EFE6`, atrament `#1B1A17`, jeden akcent, **czerwień playheada** `#CC3B21` (w nocy czerwień lampy
ciemniowej `#FF5F45`), drugi kolor: błękit cyjanotypii. Instrument Serif w tytułach, Hanken Grotesk w tekście,
JetBrains Mono w odczytach (rok nad playheadem kręci się jak licznik). Przyciski: pigułki z obrysem; chipy: zakładki
kartoteki; ikony Phosphor Light; cienie papieru, nie poświaty; wynik „wywołuje się” jak odbitka w kuwecie. Jedyny
jasny domyślnie w rodzinie. Porównanie z rodzeństwem i otwarte pytania: [`design-system/README.md`](../design-system/README.md).

## 10. Nazwa

**Wybrana: TimeGennie** (Marcin, 29.11.2026). Poniżej to, co było rozważane.

Unikać „Time Machine” (Apple, MyHeritage „AI Time Machine™”, kilka aplikacji w sklepach), „Wayback” (Internet
Archive), „Rewind” (Rewind AI), „Agelapse” (zajęta), „Chronolens” (istnieje prototyp).

Shortlista z raportu 04 §5 (każda wymaga sprawdzenia USPTO/EUIPO, domeny i sklepów):

| Nazwa | Dlaczego |
|---|---|
| **TimeGennie** | najprostsza nazwa w rodzinie: dżin, który spełnia życzenie podróży w czasie |
| **Yesteryou** | „ty wczoraj i jutro”: wiek i czas w jednym słowie, mocne SEO i emocja |
| **Erascope** | luneta do epok, pasuje do „rejestratorów” |
| EraGennie, Gennerations, YesterGennie | warianty rodzinne |
| Epochly, Eraly, Thenlens, Eon & Me | krótkie, bez „Gennie” |

## 11. Prawdziwe nazwy za przystankami

Tylko tutaj (zasada brand-free). Przystanek w `eras/` → co to było naprawdę:

- **Przed fotografią:** cave-ochre: Leang Karampuang (Sulawesi), Chauvet, Lascaux · ochre-handprint: dłonie z
  Sulawesi i El Castillo · gold-ground-panel: ikona bizantyjska · embroidery-frieze: tkanina z Bayeux ·
  mummy-portrait: portrety fajumskie · sfumato-oil: Leonardo · northern-oil: van Eyck · engraving: Dürer ·
  baroque-oil: Caravaggio · dutch-portrait: Rembrandt, Hals · woodblock-print: ukiyo-e, ōkubi-e (Utamaro) ·
  traced-profile: physionotrace (Chrétien) · prism-drawing: camera lucida (Wollaston).
- **Analog:** first-light-plate: heliografia Niépce’a · mirror-plate: dagerotyp · salt-print: kalotypia Talbota ·
  glass-positive: ambrotyp · iron-plate: tintype · visiting-card: carte de visite (Disdéri) · round-snapshot: Kodak
  No. 1 · box-snapshot: Brownie · photo-postcard: Kodak 3A · color-dots: autochrom Lumière · booth-strip: Photomaton
  · press-flash: Speed Graphic, Weegee · studio-glamour: Hurrell, oświetlenie Paramount · color-slide: Kodachrome,
  Ektachrome · faded-color-print: Kodacolor · peel-apart: Polaroid Land, Polacolor · flashcube-square: Instamatic 126
  · instant-square: Polaroid SX-70 i 600 · pocket-grain: Pocket Instamatic 110 · flash-date: Konica C35 AF, date
  back · disposable: Fujifilm QuickSnap, Kodak FunSaver · toy-camera: LOMO LC-A · panorama-film: APS ·
  sticker-booth: purikura (Print Club) · camcorder: VHS-C, Hi8.
- **Cyfra:** mall-glamour: Glamour Shots · home-edit: WordArt, Kai’s Power Tools · first-digicam: Casio QV-10,
  QuickTake 100 · webcam-chat: QuickCam, MSN/ICQ · flip-phone: Sharp J-SH04, Sanyo SCP-5300 · y2k-digicam:
  PowerShot, IXUS, Cyber-shot · mirror-selfie: RAZR, Sidekick · profile-angle: MySpace · booth-effects: Photo Booth ·
  square-filter: Hipstamatic, wczesny Instagram · hdr-craze: Photomatix · face-lens: Snapchat Lenses · film-presets:
  VSCO · portrait-mode: iPhone 7 Plus · beauty-filter: FaceTune, Bold Glamour · ultrawide: iPhone 11 · dual-camera:
  BeReal · vertical-video: TikTok · film-sim: Fujifilm X100V/VI, Ricoh GR.

## 12. Co dalej

1. **Decyzje Marcina:** nazwa, maskotka, design system (jasny domyślnie? czerwień?), progi bezpieczeństwa dla
   nieletnich, kolejność pasm.
2. **Aplikacja ze szkieletu:** zrobiona 29.11.2026 jako TimeGennie (`new-app.mjs`, waluta robocza Moments,
   maskotka do wyboru). Tokeny są w `design-system/tokens`, profile w `apps/app/src/lib/eras/`, ten research w `docs/`.
3. **Demo:** jeden wygenerowany przykład na hero preset (`DEMOS=1`), najpierw haczyki z §4, w budżecie.
4. **Prototyp osi czasu** z darmowym podglądem w kodzie (LUT-y i nakładki z `blocks.ts`), test 1366 × 768 i
   390 × 844.
5. **Przyszłość:** osobny research (cyfrowo „za czysto”, potem holograficzne, przestrzenne, nakładki AR, w końcu
   w pełni wygenerowane: odwrotność ziarna narastającego w lewo).
6. Po pierwszej wersji: pięć agentów przeglądu z `reviews/briefs/` i `lessons.mjs --check`.

## 13. Przyszłość i przyszłość, która nie nadeszła (29.11.2026)

Trzy kolejne raporty: [`research/05-future-near.md`](research/05-future-near.md) (2027 do 2300 oraz „przyszłość,
która nie nadeszła”), [`research/06-future-far.md`](research/06-future-far.md) (2300 do 1 000 000),
[`research/07-future-deep.md`](research/07-future-deep.md) (od miliona lat do 10^10^56 i z powrotem). Razem ~21 tys.
słów, każda data sprawdzona w źródle albo oznaczona jako „około”.

**W danych** (`apps/app/src/lib/eras/future.ts`, `never-came.ts`): 64 przystanki przyszłości i 25 przyszłości, która
nie nadeszła. Razem z przeszłością 181 epok i 375 presetów; `check.ts` przechodzi.

**Oś** (`design-system/tokens/eras.ts`): przeszłość zajmuje 0 do 56% toru, „teraz” 57%, przyszłość 58 do 100%.
Bliska przyszłość (do 3000) liniowo w latach, dalej logarytmicznie (każda potęga dziesięciu tyle samo miejsca), za
10^100 lat podwójnie logarytmicznie. Licznik pokazuje „2077”, „about 26,000”, „802,701”, „10^14 years”,
„10^10^56 years”. Ostatni przystanek, „First light again”, wraca do malowidła z jaskini: koniec czasu jest pierwszym
obrazem.

**Pasma przyszłości:** Almost tomorrow (2026 do 2120), The colonial century (do 2300), Star-faring centuries (do 3000),
The long millennia (do 10^4 lat), Deep imperial time (do 10^6), The deep Earth (do 10^10), The last stars (do 10^15),
The long dark (do 10^100), Past the end.

**Przyszłość, która nie nadeszła:** druga ścieżka nad przeszłością, włączana przyciskiem „As it was / As it was
imagined”. Przystanki stoją w roku, który wyobrażono (1960 do 2026), z dopiskiem, kiedy to wyobrażono („imagined in
1989”).

**Pary w tym samym roku** (`pair`, do przełączania jednym dotknięciem): 2077 neon albo atomowe przedmieście, 2050
zielone dachy albo pomarańczowa mgła, 40 000 gotycko albo psychodelicznie (1968).

**Zasada własności intelektualnej** (Marcin, 29.11.2026, w `../CLAUDE.md`): gdy wygląd za mocno opiera się na cudzym
znaku, zostaje sam klimat (paleta, światło, epoka, technika, nastrój), a znika rozpoznawalny element (krój munduru,
pasek, kolor oczu, rekwizyt, kostium). Prompty nie wymieniają tego, czego zabraniają.

**Najmocniejsze haczyki:** „2077 dwa razy”, „Przyszłość, którą ci obiecano” (deskorolka bez kółek 2015, pocztówka
z 1900 o roku 2000), „2026: rok, w którym nadeszła przyszłość z 1927”, „Twoja twarz za 10^100 lat”, „Od pierwszego
malowidła do ostatniej gwiazdy i z powrotem”, „Tysiąc ciebie” (klony co 200 000 lat).

### Prawdziwe tytuły za przystankami przyszłości (tylko tutaj)

- **Almost tomorrow:** grey-exodus: Children of Men · gilded-augment: Deus Ex: Human Revolution · harbor-cyborg: Ghost
  in the Shell · frost-train: Snowpiercer · pastel-pacifist: Demolition Man · porcelain-android: Detroit: Become Human,
  I, Robot · visor-stacks: Ready Player One, Sleep Dealer · green-commons: The Ministry for the Future, solarpunk ·
  amber-haze: Blade Runner 2049 · gesture-glass: Minority Report · afro-future: Black Panther (kostiumy Ruth E. Carter),
  Pumzi · frozen-engineer: The Wandering Earth · push-button-sky: The Jetsons · mars-drifter: Cowboy Bebop ·
  street-chrome: Cyberpunk 2077 · atomic-vault: Fallout · orbit-scrapper: Space Sweepers · hue-scan: Psycho-Pass.
- **The colonial century i dalej:** used-future: Alien · ring-elite: Elysium (i Avatar, ten sam rok) · star-officer:
  Mass Effect · wasteland-2287: Fallout 4 · frontier-spacer: Starfield, The Expanse · bunker-habitat: Death's End (Liu
  Cixin) · bridge-portrait: Star Trek TNG · melted-city: Revelation Space, Chasm City · scrapyard-cyborg: Battle Angel
  Alita · thousand-worlds: Valerian, Hyperion · cruise-ark: WALL-E, Mass Effect: Andromeda · mythic-megacity: Kalki 2898
  AD · retro-3000: Futurama · sunlight-pilot: Knights of Sidonia · admiral-portrait: Legend of the Galactic Heroes ·
  monastic-dawn: A Canticle for Leibowitz · far-shore: Planet of the Apes (1968) · overgrown-android: Nier: Automata ·
  capital-world: Foundation · desert-nobility: Dune · gothic-empire: Warhammer 40,000 · groovy-40000: Barbarella ·
  broadcast-station: Doctor Who („The Long Game”, „Bad Wolf”) · gentle-garden: The Time Machine (Wells).
- **Głęboki czas:** old-sun-citadel: The Book of the New Sun · thousand-selves: House of Suns · night-redoubt: The
  Night Land · pocket-universe: Death's End · red-sun-shore: The Time Machine, rozdz. 11 · last-city: The City and the
  Stars · neptune-choir: Last and First Men · firebird-rebirth: Feniks (Tezuka) · last-continent: The Dying Earth,
  Zothique · farewell-orbit: Doctor Who „The End of the World” · red-star-twilight: Ring (Baxter) · last-light: Doctor
  Who „Utopia” · hundred-divine-years: kalpy (kosmologia hinduska) · mind-of-stars: Star Maker, Diaspora ·
  dinner-at-the-end: The Restaurant at the End of the Universe · starless-dark: The Last Question (Asimov) ·
  first-light-again: The Last Question, Outer Wilds, Futurama, Ideon. Pozostałe (skamielina superkontynentu, zamarznięta
  planeta, rozpad protonów, dysk akrecyjny, ostatni błysk) to sama nauka.
- **Przyszłość, która nie nadeszła:** gaslight-1960: Verne, Paryż w XX wieku · motorway-1960: Futurama GM (1939) ·
  rocket-1970: Milcząca gwiazda (Lem) · skyways-1980: Just Imagine · telescreen-1984: Rok 1984 (Orwell) ·
  plastic-home-1986: Monsanto House of the Future · walled-island-1997: Ucieczka z Nowego Jorku · moonbase-1999: Kosmos
  1999 · bay-mech-1999: Patlabor · memory-tapes-1999: Dziwne dni · belle-2000: karty „En l'an 2000” (Côté, Villemard) ·
  gilded-utopia-2000: Looking Backward (Bellamy) · red-star-2000: Tekhnika Molodezhi · capsule-expo-2000: Expo '70
  Osaka · white-orbit-2001: 2001: Odyseja kosmiczna · tube-city-2003: Astro Boy (Tezuka) · contact-2010: 2010: Odyseja
  druga · hover-2015: Powrót do przyszłości II · gameshow-2017: Uciekinier · arena-2018: Rollerball · acid-rain-2019:
  Blade Runner · biker-capital-2019: Akira · data-courier-2021: Johnny Mnemonic · green-ration-2022: Zielona pożywka ·
  deco-machine-2026: Metropolis.

**Co dalej z przyszłością:** demo po jednym na haczyk (`DEMOS=1`), zaczynając od domeny publicznej (Wells, Hodgson,
Stapledon, karty z 1900); przegląd przez Marcina przystanków oznaczonych „High risk” w `care`; ścieżka „Plausible”
(`PLAUSIBLE` w `future.ts`: okulary AR 2030, zapis wolumetryczny 2045, portret z pamięci 2070) jako przełącznik.

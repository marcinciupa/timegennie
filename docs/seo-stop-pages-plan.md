# Plan publikacji stron przystanków (SEO), grudzień 2026 – listopad 2027

Marcin, 04.12.2026: „żebyśmy nie dostali shadowbana od Google potrzebujemy planu publikacji landingów z przystankami,
powiązanych z wydarzeniami na tyle, na ile ma to sens; przy dłuższej przerwie atrakcyjna tematyka”.

Harmonogram w danych: `docs/seo-stop-pages-schedule.json` (101 stron, w tym 13 hubów, plus 7 odświeżeń). Tabela niżej
jest z niego wygenerowana. Dziś opublikowanych jest 7 stron (`apps/web/src/stopPages.ts`), a przystanków jest 257.

## Co mówi Google (sprawdzone 04.12.2026)

- **„Shadowbana” za tempo nie ma.** Google nie podaje żadnej liczby stron ani tempa publikacji, które uruchamia karę.
  John Mueller mówił kilka razy, że wypuszczenie nawet tysięcy stron naraz nie jest problemem SEO i że częstotliwość
  publikacji nie czyni niczego spamem. Strony po prostu nie zaczną się od razu dobrze pozycjonować.
- **Prawdziwe ryzyko to „scaled content abuse”** (polityka spamu od marca 2024): wiele stron robionych głównie po to,
  żeby łapać ruch z wyszukiwarki, a nie dla ludzi, niezależnie od tego, czy pisze je człowiek, AI czy oba. Od czerwca
  2025 Google daje za to ręczne kary stronom masowo publikującym treść generowaną przez AI. Przykłady z dokumentacji:
  wiele stron z generatywnej AI bez wartości dodanej, strony różniące się tylko podmienionym słowem.
- **Nowa witryna: lepiej mniej stron.** Mueller radzi nowym serwisom zaczynać od mniejszej liczby stron, bo przy zbyt
  wielu Google trudniej znaleźć unikalną wartość każdej. Dawna rada Matta Cuttsa (publikować stopniowo) wynikała z
  tego samego: setki tysięcy nowych stron naraz rzadko są wszystkie unikalne i dobre.
- **People-first.** Test Google: czy ta strona byłaby przydatna dla kogoś, kto trafił na nią bez wyszukiwarki? Pomaga
  jasne „jak to powstało” (przy AI: przejrzystość, po co jej użyto).

Niezweryfikowane: wtórne źródła piszą o zmianach w dokumentacji Google z 01.10.2026 (autorstwo, zmyślone osoby) i o
aktualizacji spamu z września 2026. Przed startem zajrzeć do żywych stron Search Central.

Źródła:
[March 2024 core update and spam policies](https://developers.google.com/search/blog/2024/03/core-update-spam-policies),
[Google's guidance on generative AI content](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content),
[Creating helpful, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content),
[Google Search and AI content (2023)](https://developers.google.com/search/blog/2023/02/google-search-and-ai-content),
[Publishing 100,000 pages at once is not an SEO issue](https://www.seroundtable.com/google-mass-publishing-seo-24110.html),
[No SEO reason to delay release of thousands of pages](https://www.seroundtable.com/google-delay-release-of-thousands-of-pages-35200.html),
[Publishing frequency does not make something spam](https://www.seroundtable.com/google-publishing-frequency-spam-34744.html),
[Start with fewer pages for new sites](https://www.seroundtable.com/google-fewer-pages-for-new-sites-29147.html),
[Adding too many pages too quickly may flag a site for review](https://searchengineland.com/google-adding-too-many-pages-too-quickly-may-flag-a-site-to-be-reviewed-manually-156058).

## Co z tego wynika dla nas

1. **Nie każdy przystanek dostaje stronę.** 250 stron z jednego szablonu to dokładnie obraz „scaled content abuse”.
   Plan obejmuje 122 przystanki (7 istniejących, 88 własnych stron, reszta w hubach). Stronę dostaje przystanek, którego
   ludzie szukają (fraza w nagłówku), albo taki z dobrym dniem w kalendarzu. Pozostałe 135 zostaje tylko na osi.
2. **Każda strona jest pisana osobno**, jak dzisiejsze 7: własna historia „jak to robiono” i „jak wyglądali ludzie”
   (z `docs/RESEARCH.md`), 3 przykłady z różnymi osobami i z dzisiejszym promptem, wskazówki, FAQ. Żadnych stron, które
   różnią się tylko nazwą ery. To jest koszt: przykłady to płatne dema, więc tempo wynika też z budżetu.
3. **Tempo: 2 strony w tygodniu (wtorek i czwartek)**, przez cały rok. Powód to nie kara za tempo, tylko: jakość
   każdej strony, mierzalność (widać w Search Console, co się indeksuje i co łapie ruch) i zasada „nowa witryna, mniej
   stron”. Gdy przez 6 tygodni ponad 80% nowych stron jest zaindeksowanych i nie ma ręcznych działań, można przejść na
   3 tygodniowo, dobierając z rezerwy. Jeśli indeksacja spada, wstrzymać nowe i poprawiać istniejące.
4. **Strona pod wydarzenie wychodzi 3–5 tygodni przed szczytem**, nie w dniu. Google potrzebuje czasu na
   zaindeksowanie i ocenę strony. Wyjątki są tylko na start (grudzień 2026 jest już blisko).
5. **Huby** zbierają kilka przystanków jednym tematem z prawdziwym zapytaniem („the future in 2027”, „history of the
   selfie”, „200 years of the photograph”). Hub linkuje do stron przystanków, a nie je dubluje. Hub to nowy rodzaj
   strony: potrzebuje własnego szablonu obok `StopPage`.
6. **Bez nazw**, ostrzej niż w rodzinie: w adresach, tytułach i tekstach nie ma tytułów, postaci, marek aparatów ani
   nazwisk. Rocznice filmów i gier są tylko powodem daty („21 Oct, the film's day”), a tytuł zostaje w
   `docs/titles.json`. Harmonogram przeszedł przez tę listę (zero trafień). Wyjątek z decyzji Marcina: nazwy procesów
   od nazwisk wynalazców („daguerreotype”, „carte de visite”) wolno używać w SEO.
7. **Technika (do zrobienia, zanim ruszy rytm):** pole `publish` w `STOP_POSTS`. Strona, blog i sitemap pokazują
   wpis dopiero od tego dnia, a przed nim strona zwraca 404. Dzięki temu można pisać strony seriami i wypuszczać je
   według planu bez wdrożenia w dniu publikacji (rewalidacja raz dziennie). Do tego: link z bloga i „Nearby in time”
   z sąsiadów, `updated` przy każdej zmianie, prośba o indeksację w Search Console dla stron pod wydarzenia.
8. **Odświeżenia** istniejących stron przed ich sezonem (nowe przykłady, sekcja, data `updated`) liczą się tak samo
   jak nowe strony i nie zabierają slotów.

## Jak wybrałem tematy

- **Wydarzenie z `events/calendar.json`** (60 stron). Na przykład Boże Narodzenie: wiktoriański portret, bo kampania to
  „Every Christmas since 1890”, a w 1960 poranek przy flashcube. Walentynki: miniatura w medalionie, sylwetka,
  pasek z fotobudki, Regencja. Halloween: gotycki portret, kosmiczny horror, czarno-białe średniowiecze,
  podwodne miasto art deco.
  Od 04.12.2026 są w nim też daty dopisane z tego planu: Dzień Fotografii (w 2027 przypada 200 lat od pierwszego
  zdjęcia), zaćmienie Słońca 2 sierpnia 2027, Nowruz, Chuseok, Selfie Day i Winter 2027.
- **Własna data spoza kalendarza** (22 strony). Rocznice techniki (7 stycznia 1839) i dni, w których dzieje się akcja
  dzieł (21 października, 23 października, 8 września), oraz Dzień Sztuki 15 kwietnia i Dzień Muzeów 18 maja.
- **Przerwy** wypełniają tematy evergreen o dużym popycie: tintype, ukiyo-e, 90s glamour shot, aparat
  jednorazowy, holenderski złoty wiek, portret Tudorów, witraż.

## Czego nie ma w planie i dlaczego

- **Przystanki bez przykładów** (`tempera-profile`, `ring-elite`, `gothic-empire`).
- **`maya-mural`**: żywa tradycja (RESEARCH §7). Strona pod wyszukiwanie to zbyt duże ryzyko.
- **Żywe tradycje i święta religijne bez kontekstu.** Przy Día de Muertos, Eid i Pride nie przypinamy przystanku na
  siłę, bo byłoby to odbierane jako żerowanie na święcie.
- **Bliźniacze przystanki**, które kanibalizowałyby sąsiada. Na przykład `egyptian-relief` obok `egyptian-wall`,
  `floor-mosaic` obok `gold-mosaic`, a większość cyfrowych lat 2016–2024 (`face-lens`, `beauty-filter`,
  `portrait-mode`) mieści się w hubie selfie.
- **Większość dalekiej przyszłości z książek.** Mało kto tego szuka. Te przystanki zostają na osi i mogą trafić do hubów
  w przyszłym roku.

Rezerwa na przyspieszenie: `court-miniature`, `romantic-oil`, `lithograph`, `platinum-print`, `faded-color-print`,
`camera-obscura`, `megapixel-digicam`, `vertical-video`, `harbor-cyborg`, `frozen-engineer`, `afro-future`,
`gesture-glass`, `neon-grid`, `candy-sky-traffic`, `overgrown-android`.

## Decyzje Marcina (04.12.2026)

- **„Daguerreotype” i „carte de visite” wolno używać w SEO**: w tytule, adresie i tekście strony. To nazwy procesów,
  których ludzie szukają. W aplikacji przystanki dalej nazywają się „Mirror plate” i „Visiting card”, a `lib/eras/`
  zostaje bez nich.
- **Kalendarz rodziny** (`events/calendar.json`) dostał sześć dat z tego planu: Nowruz, Selfie Day, zaćmienie
  02.08.2027, Dzień Fotografii (200 lat), Chuseok i Winter 2027. Plan wskazuje je po identyfikatorach.
- **Tempo: 2 strony tygodniowo** (około 300 dem w roku). Przyspieszenie do 3 tygodniowo z rezerwy dopiero po 6
  tygodniach dobrej indeksacji (punkt 3 wyżej).

## Harmonogram

Dwie strony w tygodniu, we wtorek i czwartek (wyjątek: strona przystanku pustynnej planety 05.12, przesunięta z 15.12, żeby Google zdążył ją zaindeksować przed premierą). Pogrubiony **hub** zbiera kilka przystanków. Tydzień świąt i Nowy Rok mają po jednej stronie.

### Grudzień 2026

| Dzień | Przystanek | Adres `/through-time/…` | Fraza | Powiązanie |
|---|---|---|---|---|
| 5 gru | `desert-nobility` | `desert-planet-portrait` | desert planet portrait | Desert planet film premiere: moved up from 15.12 to be indexed before the premiere; the Game VI pattern |
| 8 gru | `cabinet-card` | `victorian-portrait` | victorian portrait from a photo | Christmas: the campaign "Every Christmas since 1890" |
| 10 gru | `frontier` | `wild-west-portrait` | wild west portrait | Game awards show: a game-inspired stop on the awards day |
| 15 gru | `flashcube-square` | `1960s-christmas-photo` | 1960s christmas photo | Christmas: Christmas morning with a flashcube |
| 22 gru | `camcorder` | `90s-camcorder-look` | 90s camcorder video look | New Year's Eve: New Year's Eve party tapes |
| 29 gru | **hub:** `grey-exodus` + `gilded-augment` + `deco-machine-2026` | `what-2027-was-supposed-to-look-like` | the future in 2027 | New Year's Eve: hub: the futures set in 2027 turn real |

### Styczeń 2027

| Dzień | Przystanek | Adres `/through-time/…` | Fraza | Powiązanie |
|---|---|---|---|---|
| 5 sty | `jazz-lawn` | `1920s-portrait` | 1920s portrait | Awards season: roaring twenties, awards season begins |
| 7 sty | `mirror-plate` | `daguerreotype-portrait` | daguerreotype photo | 7 Jan 1839: the first process announced |
| 12 sty | `ash-fjord` | `viking-portrait` | viking portrait | Winter: winter, firelit north |
| 14 sty | `iron-plate` | `tintype-portrait` | tintype photo | evergreen, high demand |
| 19 sty | `lantern-court` | `red-lantern-portrait` | red lantern portrait | Lunar New Year: red lanterns before the new year |
| 21 sty | `press-flash` | `1940s-noir-press-photo` | 1940s noir photo | Awards season: noir in awards season |
| 26 sty | `hand-colored` | `hand-colored-vintage-photo` | hand colored old photo | evergreen |
| 28 sty | `portrait-miniature` | `locket-portrait` | locket miniature portrait | Valentine's Day: the love token you wore |

### Luty 2027

| Dzień | Przystanek | Adres `/through-time/…` | Fraza | Powiązanie |
|---|---|---|---|---|
| 2 lut | `silhouette` | `silhouette-portrait` | silhouette portrait | Valentine's Day: Georgian keepsakes |
| 4 lut | `booth-strip` | `1950s-photo-booth-strip` | vintage photo booth strip | Valentine's Day: couples in the booth |
| 9 lut | `woodblock-print` | `ukiyo-e-portrait` | ukiyo-e portrait | evergreen, high demand |
| 11 lut | `candy-regency` | `regency-portrait` | regency era portrait | Valentine's Day: ballroom romance season |
| 16 lut | `dutch-portrait` | `dutch-golden-age-portrait` | dutch golden age portrait | evergreen |
| 18 lut | `mall-glamour` | `90s-glamour-shot` | 90s glamour shot | evergreen, high demand |
| 23 lut | `disposable` | `disposable-camera-photo` | disposable camera photo | evergreen, high demand |
| 25 lut | `color-dots` | `first-color-photo` | first color photograph | evergreen |

### Marzec 2027

| Dzień | Przystanek | Adres `/through-time/…` | Fraza | Powiązanie |
|---|---|---|---|---|
| 2 mar | `persian-miniature` | `persian-miniature-portrait` | persian miniature portrait | Nowruz (Persian New Year): Persian New Year |
| 4 mar | `haveli` | `1900s-indian-portrait` | vintage indian portrait | Holi: festive season |
| 9 mar | `painterly-print` | `soft-focus-vintage-portrait` | soft focus vintage portrait | Easter: spring |
| 11 mar | `flash-date` | `80s-flash-photo` | 80s flash photo with date stamp | Prom and graduation: prom season lead |
| 16 mar | `pastel-portrait` | `18th-century-pastel-portrait` | pastel portrait | Easter: spring pastels |
| 18 mar | `maiden-voyage` | `1912-ocean-liner-portrait` | 1912 ocean liner portrait | 15 Apr, 115 years since the 1912 voyage |
| 23 mar | `sticker-booth` | `sticker-photo-booth` | sticker photo booth | Prom and graduation: friends' booth photos |
| 25 mar | **hub:** `groovy-40000` + `retro-3000` + `trash-mountain-city` | `silliest-futures` | funny future portrait | April Fools' Day: hub: the silliest futures fiction imagined |
| 30 mar | `toy-camera` | `toy-camera-photo` | toy camera photo | evergreen |

### Kwiecień 2027

| Dzień | Przystanek | Adres `/through-time/…` | Fraza | Powiązanie |
|---|---|---|---|---|
| 1 kwi | `sfumato-oil` | `renaissance-portrait` | renaissance portrait of yourself | World Art Day, 15 Apr |
| 6 kwi | `green-commons` | `solarpunk-portrait` | solarpunk portrait | Earth Day, 22 Apr |
| 8 kwi | `embroidery-frieze` | `medieval-tapestry-portrait` | medieval tapestry portrait | a famous embroidered frieze on loan abroad (2026-27) |
| 13 kwi | **hub:** `mall-glamour` + `disposable` + `flash-date` + `y2k-digicam` + `school-portrait` | `prom-photo-through-the-decades` | prom photo 80s 90s 2000s | Prom and graduation: hub |
| 15 kwi | `seventies-print` | `1970s-family-photo` | 1970s family photo | Mother's Day (US): Mother's Day lead |
| 20 kwi | **hub:** `photo-postcard` + `box-snapshot` + `color-slide` + `seventies-print` | `your-mom-in-every-decade` | mom photo through the decades | Mother's Day (US): hub |
| 22 kwi | `candle-tudor` | `tudor-portrait` | tudor portrait | evergreen |
| 27 kwi | **hub:** `cabinet-card` + `studio-glamour` + `peel-apart` + `seventies-print` | `wedding-portrait-through-time` | vintage wedding portrait | Wedding season: hub |
| 29 kwi | `stained-glass` | `stained-glass-portrait` | stained glass portrait | evergreen |

### Maj 2027

| Dzień | Przystanek | Adres `/through-time/…` | Fraza | Powiązanie |
|---|---|---|---|---|
| 4 maj | `neoclassical-oil` | `neoclassical-portrait` | neoclassical portrait | Museum Day, 18 May |
| 6 maj | `roman-fresco` | `roman-fresco-portrait` | roman portrait | Museum Day, 18 May |
| 11 maj | `mummy-portrait` | `first-lifelike-portraits` | ancient encaustic portrait | Museum Day; "the first lifelike portraits" (RESEARCH section 7) |
| 13 maj | `gold-mosaic` | `byzantine-mosaic-portrait` | mosaic portrait | Museum Day |
| 18 maj | `manuscript` | `medieval-manuscript-portrait` | medieval portrait | evergreen |
| 20 maj | `telescreen-1984` | `dystopian-1984-portrait` | 1984 dystopia portrait | 8 Jun, the 1949 novel's anniversary |
| 25 maj | `neon-bay` | `80s-neon-portrait` | 80s neon portrait | Summer and road trips: summer lead |
| 27 maj | **hub:** `press-flash` + `box-snapshot` + `pocket-grain` + `camcorder` | `your-dad-in-every-decade` | dad photo through the decades | Father's Day (US): hub |

### Czerwiec 2027

| Dzień | Przystanek | Adres `/through-time/…` | Fraza | Powiązanie |
|---|---|---|---|---|
| 1 cze | `pocket-grain` | `1970s-pocket-camera-photo` | 70s pocket camera photo | Father's Day (US): Father's Day |
| 3 cze | **hub:** `webcam-chat` + `flip-phone` + `mirror-selfie` + `front-camera` + `ultrawide` + `profile-angle` | `selfie-through-time` | history of the selfie | National Selfie Day: hub |
| 8 cze | `color-slide` | `1950s-color-slide` | 1950s color slide photo | Summer and road trips: summer holiday slides |
| 10 cze | `salt-swashbuckle` | `pirate-portrait` | pirate portrait | Summer and road trips: summer |
| 15 cze | `motorway-1960` | `1960s-retro-futurism` | retro futurism portrait | Summer and road trips: road trips of tomorrow |
| 17 cze | `acid-rain-2019` | `neo-noir-megacity-portrait` | neo noir cyberpunk portrait | 25 Jun, 45 years since the 1982 film |
| 22 cze | **hub:** `black-figure` + `red-figure` + `aegean-sun` | `ancient-greek-portrait` | ancient greek portrait | Summer and road trips: hub |
| 24 cze | `scorched-highway` | `post-apocalyptic-portrait` | post apocalyptic portrait | Summer and road trips: desert summer |
| 29 cze | `flashlight` | `80s-small-town-summer` | 80s summer photo | Summer and road trips: summer |

### Lipiec 2027

| Dzień | Przystanek | Adres `/through-time/…` | Fraza | Powiązanie |
|---|---|---|---|---|
| 1 lip | **hub:** `rocket-1970` + `moonbase-1999` + `white-orbit-2001` | `space-age-portrait` | space age portrait | hub; Moon landing, 20 Jul |
| 6 lip | `baroque-oil` | `chiaroscuro-portrait` | chiaroscuro portrait | 15 Jul, a Dutch master's birthday |
| 8 lip | `red-mars-colony` | `mars-colonist-portrait` | mars colony portrait | space month |
| 13 lip | **hub:** `last-light` + `last-glow` + `red-sun-shore` + `first-light-again` | `end-of-the-sun` | what the end of the sun looks like | Total solar eclipse: hub |
| 15 lip | `green-gold-cafe` | `montmartre-portrait` | paris portrait | Summer and road trips: summer travel |
| 20 lip | `glow-jungle` | `glowing-jungle-portrait` | bioluminescent portrait | Summer and road trips: summer nights |
| 22 lip | `square-filter` | `2010s-square-filter-photo` | 2011 filter photo | evergreen |
| 27 lip | `first-light-plate` | `first-photograph` | the first photograph | World Photography Day (200 years of the photograph): 200 years since it was made |
| 29 lip | `salt-print` | `1840s-salt-print` | salt print portrait | World Photography Day (200 years of the photograph): the photograph's first decade |

### Sierpień 2027

| Dzień | Przystanek | Adres `/through-time/…` | Fraza | Powiązanie |
|---|---|---|---|---|
| 3 sie | `glass-positive` | `ambrotype-portrait` | ambrotype photo | World Photography Day (200 years of the photograph): portraits on glass |
| 5 sie | `stereo-card` | `stereoview-portrait` | stereoview photo | World Photography Day (200 years of the photograph): photos in 3D, 1870s |
| 10 sie | `round-snapshot` | `1880s-first-snapshot` | first snapshot camera photo | World Photography Day (200 years of the photograph): the first snapshot |
| 12 sie | **hub:** `first-light-plate` + `mirror-plate` + `cabinet-card` + `color-dots` + `instant-square` + `now` | `200-years-of-the-photograph` | history of photography | World Photography Day (200 years of the photograph): hub; 200 years since the first photograph |
| 17 sie | `pastel-blog` | `2014-pastel-photo-edit` | 2014 photo edit | Back to school: nostalgia for school years |
| 19 sie | `first-digicam` | `first-digital-camera-photo` | first digital camera photo | World Photography Day (200 years of the photograph): on the day |
| 24 sie | `frost-joseon` | `joseon-portrait` | joseon portrait | Chuseok (Korean harvest festival): harvest festival |
| 26 sie | `madison-smoke` | `1960s-office-style-portrait` | 1960s office style portrait | Fashion month: fashion month |
| 31 sie | **hub:** `belle-2000` + `gilded-utopia-2000` + `red-star-2000` + `capsule-expo-2000` | `how-1900-imagined-2000` | how people imagined the year 2000 | hub, evergreen |

### Wrzesień 2027

| Dzień | Przystanek | Adres `/through-time/…` | Fraza | Powiązanie |
|---|---|---|---|---|
| 2 wrz | `gel-light-frontier` | `1960s-tv-space-crew` | 60s sci-fi portrait | 8 Sep, the 1966 series' day |
| 7 wrz | `cave-ochre` | `cave-painting-portrait` | cave painting portrait | 12 Sep 1940, a painted cave found |
| 9 wrz | `push-button-sky` | `1960s-cartoon-future` | 60s cartoon future | 23 Sep, 65 years since the 1962 series |
| 14 wrz | `gene-perfect-modern` | `retro-modern-future-portrait` | retro modern future fashion | Fashion month: fashion month |
| 16 wrz | `engraving` | `woodcut-portrait` | woodcut portrait | evergreen |
| 21 wrz | `northern-oil` | `flemish-portrait` | flemish portrait | evergreen |
| 23 wrz | `used-future` | `70s-space-freighter-crew` | 70s sci-fi horror portrait | Halloween: Halloween lead |
| 28 wrz | `crimson-gothic` | `gothic-vampire-portrait` | gothic vampire portrait | Halloween: Halloween |
| 30 wrz | `plague-mono` | `medieval-black-and-white` | dark medieval portrait | Halloween: Halloween |

### Październik 2027

| Dzień | Przystanek | Adres `/through-time/…` | Fraza | Powiązanie |
|---|---|---|---|---|
| 5 paź | `mars-drifter` | `space-bounty-hunter-portrait` | space bounty hunter portrait | World Space Week, 4-10 Oct |
| 7 paź | `chola-lamps` | `lamp-lit-south-indian-portrait` | south indian portrait | Diwali: festival of lights |
| 12 paź | `hover-2015` | `the-2015-we-were-promised` | 2015 future portrait | 21 Oct, the film's day |
| 14 paź | `atomic-vault` | `1950s-atomic-retro-future` | atomic age portrait | 23 Oct, the game's day |
| 19 paź | `drowned-deco` | `art-deco-underwater-city` | art deco portrait | Halloween: Halloween |
| 21 paź | `egyptian-wall` | `ancient-egyptian-portrait` | ancient egyptian portrait | 4 Nov 1922, a famous tomb found (105 years) |
| 26 paź | `star-officer` | `space-officer-portrait` | space officer portrait | 7 Nov, the game's fan day |
| 28 paź | `skyways-1980` | `art-deco-flying-car-city` | flying car city portrait | Car show season (autumn): car show season |

### Listopad 2027

| Dzień | Przystanek | Adres `/through-time/…` | Fraza | Powiązanie |
|---|---|---|---|---|
| 2 lis | `box-snapshot` | `1930s-box-camera-snapshot` | 1930s family snapshot | Thanksgiving: family albums |
| 4 lis | `visiting-card` | `carte-de-visite-portrait` | carte de visite | Christmas: Victorian Christmas lead |
| 9 lis | `film-presets` | `film-preset-look` | film look photo | evergreen |
| 11 lis | **hub:** `cabinet-card` + `flashcube-square` + `instant-square` + `disposable` + `front-camera` | `christmas-through-time` | christmas photo through the decades | Christmas: hub |
| 16 lis | `peel-apart` | `1960s-peel-apart-instant` | 60s instant photo | evergreen |
| 18 lis | `hdr-craze` | `2012-hdr-photo` | hdr photo look | evergreen |
| 23 lis | `pink-hotel` | `1930s-grand-hotel-portrait` | 1930s hotel portrait | Winter: a grand hotel in the snow |
| 25 lis | `frost-train` | `eternal-winter-portrait` | winter future portrait | Winter: winter |
| 30 lis | `silk-scroll` | `chinese-silk-painting-portrait` | chinese painting portrait | evergreen |

### Odświeżenia istniejących stron

| Dzień | Strona | Powód |
|---|---|---|
| 8 lut 2027 | `studio-glamour` | Old Hollywood before the awards night |
| 12 kwi 2027 | `y2k-digicam` | prom and party season |
| 3 maj 2027 | `now` | see your mom younger, older |
| 9 sie 2027 | `school-portrait` | picture day |
| 4 paź 2027 | `street-chrome` | costume season |
| 29 lis 2027 | `instant-square` | Christmas morning |
| 2 gru 2027 | `mind-of-stars` | year's end, the far future |

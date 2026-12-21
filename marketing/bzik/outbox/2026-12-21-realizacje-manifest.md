# Bzik → AIDT — manifest pierwszej partii Realizacje (website media), 21.12.2026
Zadanie: realizacje website media (20.12.2026, P0). Manifest обезличенный / zanonimizowany: bez danych klientów, adresów i lokalnych ścieżek. Nic nie publikowano, plików nie wysyłano, strony nie edytowano. Opisy prac po polsku, statusy robocze po polsku.
## Zasady i blokery ogólne
- Prawa do publikacji każdego kadru: **N/A** (w bibliotece nie zapisano zgód per plik). Żaden zestaw nie jest gotowy na stronę bez potwierdzenia właściciela na arkuszu kontaktowym: prawa, tożsamość obiektu, kolejność przed/po, zgoda osób na kadrach.
- Zestawy `processed/` to kadry story/reel 1080×1920 z nadrukowanym tekstem marketingowym i telefonem. **Makieta story nie jest dowodem ani materiałem na stronę**: do Realizacje potrzebne czyste zdjęcia (oryginały lub czyste kadry), a ten manifest wskazuje tylko, które prace/obiekty wybrać. Zimowe makiety winter-ads/winter-pack pominięto.
- Obróbka docelowa: zdjęcia WebP ~1200 px (dłuższy bok), bez EXIF/GPS (w sprawdzonych JPG EXIF brak: 0 tagów — po konwersji zweryfikować ponownie); wideo MP4 H.264 + poster WebP, sprawdzić dźwięk (obecne MP4 mają AAC z lektorem marketingowym — na stronę wyciszyć lub zastąpić, nie zostawiać lektora story), twarze/tablice/numer domu/stary brand, duble SHA-256.
- Przekazanie plików: pliki są tylko w Muse/bibliotece właściciela. Pakiet obrobionych plików przekazać właścicielowi (eksport/paczka do pobrania przez właściciela), a zespół pobiera z jego хранилища (storage właściciela); **oryginałów ani archiwów nie publikować w publicznym GitHub** — do outbox trafia tylko ten manifest z SHA-256.
- Na stronie zweryfikowano 21.12.2026: 14 opublikowanych realizacji (8 kostka, 4 elewacja, 1 rynny pod siatką, 1 okna na wysokości) podlinkowanych ze stron usług. Zestawy oznaczone REZERWA prawdopodobnie dublują te obiekty — nie publikować ich jako nowych bez porównania.

## Zestawy (12: 8 kandydatów + 4 rezerwy)

### REAL-01 · `dach-czyszczenie` — KANDYDAT — pierwsza partia
- Usługa: Mycie i czyszczenie dachów — https://brucleanservice.pl/uslugi/mycie-dachow.html
- Opis (PL, tylko obserwowane): Czyszczenie czerwonego pokrycia dachowego domu; na jednym ujęciu pracownik na dachu myje powierzchnię lancą, na drugim widać dom z lukarną przed i po czyszczeniu.
- Jeden obiekt: NIEPOTWIERDZONA: ujęcie z pracownikiem i para przed/po mogą dotyczyć tego samego domu, ale kadr/ujęcia nie dowodzą tego jednoznacznie — potwierdzić u właściciela.
- Kolejność: story-1: w trakcie; story-2: panel przed/po (lewy/prawy). Kolejność według podpisów na kadrach, nie nazw plików.
- Kontrola wizualna 21.12.2026: Pracownik widoczny z daleka, twarz nierozpoznawalna na podglądzie; brak tablic i numeru domu; brak starego brandu. Kadry story mają nadrukowane teksty marketingowe — na stronę potrzebne czyste kadry/oryginały, nie makieta story.
- Prawa: N/A — do potwierdzenia przez właściciela.
- Pliki (processed, 1080×1920):
  - `dach-czyszczenie/story-1.jpg` — 279945 B — SHA-256 `e206c4c2cd083a5df6bcada727db1b8c9769eb640d81f3b150f61979ee9cb95e`
  - `dach-czyszczenie/story-2.jpg` — 321685 B — SHA-256 `9ee8ee92b9e36bb5684d27842718ddf7ae9e0bb7fe7048aacb1a874bf9ed756a`
  - `dach-czyszczenie/story-dach-czyszczenie.mp4` — 509117 B, 9.2 s, H.264+AAC — SHA-256 `e43ddc4c370ba6d15d53abe881913abcb1a1a06de6004ef5399480ff6bed4b88`

### REAL-02 · `kosz-dachowy` — KANDYDAT — pierwsza partia
- Usługa: Czyszczenie rynien / odwodnienie dachu — https://brucleanservice.pl/uslugi/czyszczenie-rynien.html
- Opis (PL, tylko obserwowane): Kosz dachowy między połaciami: przed czyszczeniem liście i rosnąca roślina, po czyszczeniu odsłonięta, czysta powierzchnia kosza.
- Jeden obiekt: Prawdopodobnie jeden obiekt (ta sama szara dachówka i układ kosza), formalnie NIEPOTWIERDZONA.
- Kolejność: story-1: przed; story-2: po czyszczeniu (podpisy na kadrach).
- Kontrola wizualna 21.12.2026: Brak osób, tablic, adresu i starego brandu. W tle parking/zieleń bez czytelnych oznaczeń. Tekst marketingowy na dole kadru do usunięcia przez czysty kadr.
- Prawa: N/A — do potwierdzenia przez właściciela.
- Pliki (processed, 1080×1920):
  - `kosz-dachowy/story-1.jpg` — 580620 B — SHA-256 `6b4af3c04c3989f9a1b71e5850c65d76a0cb9f34d38b6c731bfd24d99a87cc75`
  - `kosz-dachowy/story-2.jpg` — 444913 B — SHA-256 `fa72d6c60da0e3c33afa13640484bdc4fc9af8e39d60cbc15539799f469e4587`
  - `kosz-dachowy/story-kosz-dachowy.mp4` — 946061 B, 10.3 s, H.264+AAC — SHA-256 `32d0708f5b346ee972b5e6ff20a9150e76dd48c72bef5a0c8c196788a9af8310`

### REAL-03 · `kosz-liscie` — KANDYDAT — pierwsza partia
- Usługa: Czyszczenie rynien / dachu — https://brucleanservice.pl/uslugi/czyszczenie-rynien.html
- Opis (PL, tylko obserwowane): Ciemne pokrycie dachowe z liśćmi przy krawędzi/koszu przed czyszczeniem oraz ten sam fragment po usunięciu liści.
- Jeden obiekt: Prawdopodobnie jeden obiekt (ten sam podjazd, krzewy i układ dachu), formalnie NIEPOTWIERDZONA.
- Kolejność: story-1: przed; story-2: po czyszczeniu.
- Kontrola wizualna 21.12.2026: Brak osób i starego brandu; fragment białego auta bez czytelnej tablicy na podglądzie — sprawdzić w pełnej rozdzielczości i ewentualnie wykadrować. Tekst na kadrze do zastąpienia czystym zdjęciem.
- Prawa: N/A — do potwierdzenia przez właściciela.
- Pliki (processed, 1080×1920):
  - `kosz-liscie/story-1.jpg` — 636079 B — SHA-256 `e8515e42a8320ffd168bda99a42afeb69922678ddf455bdc3daa24a99818f97c`
  - `kosz-liscie/story-2.jpg` — 546081 B — SHA-256 `ef6681a32e10ef030ee0657a7cf38226c6a14f4462c48e3b33cfc44db249c353`
  - `kosz-liscie/story-kosz-liscie.mp4` — 1106849 B, 10.2 s, H.264+AAC — SHA-256 `8b389cb50e6c2bb93e4c39a7f6853eae647b54acbd347ceeae5f741fb1bd55cc`

### REAL-04 · `rynna-mech` — KANDYDAT — pierwsza partia, z obróbką prywatności
- Usługa: Czyszczenie i naprawa rynien — https://brucleanservice.pl/uslugi/czyszczenie-rynien.html
- Opis (PL, tylko obserwowane): Rynna przy ciemnej dachówce: przed czyszczeniem mech, ziemia i roślinność w korycie, po czyszczeniu puste koryto rynny.
- Jeden obiekt: Prawdopodobnie jeden odcinek rynny (ten sam układ dachu i ulicy), formalnie NIEPOTWIERDZONA.
- Kolejność: story-1: przed; story-2: po czyszczeniu.
- Kontrola wizualna 21.12.2026: W tle ulica i samochody — tablice na podglądzie nieczytelne, ale przed publikacją sprawdzić pełną rozdzielczość, wykadrować/rozmyć. Brak twarzy i starego brandu.
- Prawa: N/A — do potwierdzenia przez właściciela.
- Pliki (processed, 1080×1920):
  - `rynna-mech/story-1.jpg` — 350104 B — SHA-256 `6e888ebb7fa05cd6aeba27832c29e6119954e3b7e748301a1c8b437c816e4fd6`
  - `rynna-mech/story-2.jpg` — 351821 B — SHA-256 `26853d750c507f2723b104a69554e049d08bd0910d2b8d91274ad9f3712ef0b4`
  - `rynna-mech/story-rynna-mech.mp4` — 643702 B, 9.1 s, H.264+AAC — SHA-256 `cf819acc40b17979f7654d6901a1520f7f7e860480655e215cae8f5a8e2106ad`

### REAL-05 · `rynna-rosliny` — KANDYDAT — pierwsza partia
- Usługa: Czyszczenie i naprawa rynien — https://brucleanservice.pl/uslugi/czyszczenie-rynien.html
- Opis (PL, tylko obserwowane): Wpust/odwodnienie dachowe z roślinami i liśćmi przed czyszczeniem oraz odsłonięty wpust i rury po usunięciu zanieczyszczeń.
- Jeden obiekt: Prawdopodobnie jeden wpust (ten sam układ rur i obróbek), formalnie NIEPOTWIERDZONA.
- Kolejność: story-1: przed; story-2: po czyszczeniu.
- Kontrola wizualna 21.12.2026: Brak osób, tablic, adresu i starego brandu. Najczystszy kadr techniczny w partii.
- Prawa: N/A — do potwierdzenia przez właściciela.
- Pliki (processed, 1080×1920):
  - `rynna-rosliny/story-1.jpg` — 227712 B — SHA-256 `b8d0a642a7cda5bddc85d1f0aed6745e70fbf2e216f1fa425d5ee96abc0ddbf6`
  - `rynna-rosliny/story-2.jpg` — 234834 B — SHA-256 `757444df5f1d7cc191cee841264d2d69407a70440ae085490eef39ce80567385`
  - `rynna-rosliny/story-rynna-rosliny.mp4` — 455498 B, 9.8 s, H.264+AAC — SHA-256 `6a3064b7894f682a2b8f7cf0e47ec22d6d667c128a7f02ec96f223c91ca822c1`

### REAL-06 · `kostka-podjazd` — KANDYDAT WARUNKOWY — sprawdzić dubel z opublikowanymi podjazdami
- Usługa: Mycie kostki brukowej — https://brucleanservice.pl/uslugi/mycie-kostki-brukowej.html
- Opis (PL, tylko obserwowane): Podjazd z jasnej kostki: mech i brud w fugach, w trakcie mycia widoczna granica czyszczonej części, po myciu jednolicie jasna nawierzchnia.
- Jeden obiekt: Prawdopodobnie jeden podjazd (ten sam układ, obrzeże i zieleń), formalnie NIEPOTWIERDZONA.
- Kolejność: story-1: przed; story-2: w trakcie; story-3: po myciu.
- Kontrola wizualna 21.12.2026: Brak osób, tablic, numeru domu i starego brandu. UWAGA dubel: na stronie są już m.in. podjazd z dekoracyjnym kołem i podjazd przy domu — ten zestaw nie pokazuje koła, ale tożsamość obiektu musi potwierdzić właściciel na kontaktowym arkuszu.
- Prawa: N/A — do potwierdzenia przez właściciela.
- Pliki (processed, 1080×1920):
  - `kostka-podjazd/story-1.jpg` — 530271 B — SHA-256 `6dd84e6f43b2f6f08e43ffe8abc37c2f65c1ab50af8537141a374f1d2a584622`
  - `kostka-podjazd/story-2.jpg` — 626727 B — SHA-256 `b0a063085485be7b28fe411356f280a49065dd60ff4124f70c83d38cc28cbcd5`
  - `kostka-podjazd/story-3.jpg` — 608578 B — SHA-256 `c0339cfe1f30167038e505b518de4f537592ed9fd672eba3541d64ee0bdd6ea2`
  - `kostka-podjazd/story-kostka-podjazd.mp4` — 1634989 B, 9.1 s, H.264+AAC — SHA-256 `1de18207eedeec0b49db11257550056243cb221c0c118e06577dec89ebed9c3f`

### REAL-07 · `kolce-ptaki` — KANDYDAT — pierwsza partia, z potwierdzeniem obiektu
- Usługa: Prace wysokościowe / zabezpieczenia przed ptakami — https://brucleanservice.pl/uslugi/prace-wysokosciowe.html
- Opis (PL, tylko obserwowane): Parapet z odchodami gołębi przed pracami, zamontowane kolce przeciw ptakom na parapecie oraz pracownik na linach przy elewacji.
- Jeden obiekt: NIEPOTWIERDZONA: kadry parapetu i kadr pracownika na linach mogą pochodzić z różnych budynków — nie łączyć w jedną realizację bez potwierdzenia; bezpieczniej użyć tylko kadrów parapetu.
- Kolejność: story-1: przed; story-2: po czyszczeniu/montaż kolców; story-3: efekt; story-4: w trakcie (na linach).
- Kontrola wizualna 21.12.2026: Pracownik z daleka, twarz nierozpoznawalna; brak tablic/adresu/starego brandu. Dwa pliki wideo są identyczne (dubel SHA-256) — do pakietu tylko jeden.
- Prawa: N/A — do potwierdzenia przez właściciela.
- Pliki (processed, 1080×1920):
  - `kolce-ptaki/story-1.jpg` — 478454 B — SHA-256 `082190733938716a3da85cc92301ae38a6d84f93025747f4617c1507ee6d25b5`
  - `kolce-ptaki/story-2.jpg` — 321715 B — SHA-256 `597a216f5b9b8dd60928d1f8b2d814a034cc73adc83c8c59335514aea3d660fd`
  - `kolce-ptaki/story-3.jpg` — 506863 B — SHA-256 `d4c20f222aecccdd852879eb50e53bc2aa690c3926805150db1e4dc83d647046`
  - `kolce-ptaki/story-4.jpg` — 229496 B — SHA-256 `ac63782bd67e3f20c40105f737c5f678fea8978362c7a1ec1036899ff3376304`
  - `kolce-ptaki/story-kolce-ptaki-v2.mp4` — 1373509 B, 10.2 s, H.264+AAC — SHA-256 `2f480f8da961d2824839605a98f6bf1a22d8fdf8d362ad57848af6746f39c2e1`
  - `kolce-ptaki/story-kolce-ptaki.mp4` — 1373509 B, 10.2 s, H.264+AAC — SHA-256 `2f480f8da961d2824839605a98f6bf1a22d8fdf8d362ad57848af6746f39c2e1`

### REAL-08 · `plotki` — KANDYDAT — pierwsza partia
- Usługa: Montaż płotków śniegowych — https://brucleanservice.pl/uslugi/montaz-plotkow-sniegowych.html
- Opis (PL, tylko obserwowane): Ciemne pokrycie dachowe z zamontowanymi hakami/płotkami śniegowymi, pokazane z kilku ujęć połaci.
- Jeden obiekt: Prawdopodobnie jedna połać (to samo ciemne pokrycie), formalnie NIEPOTWIERDZONA; na kadrach widać głównie haki śniegowe, nie ciągły płotek kratowy — opis na stronie ma to odzwierciedlać.
- Kolejność: Brak pary przed/po: story-1..3 to ujęcia po montażu / w trakcie kontroli, kolejności nie zgadywać.
- Kontrola wizualna 21.12.2026: Brak osób, tablic, adresu i starego brandu. Na stronie usługa ma już zdjęcia przykładowe płotków/haków — nie dublować tego samego obiektu; potwierdzić.
- Prawa: N/A — do potwierdzenia przez właściciela.
- Pliki (processed, 1080×1920):
  - `plotki/story-1.jpg` — 403764 B — SHA-256 `d9fe058eeb9355b0eb0706dcd01a305947831da3d57319cb29746f3cf0d80726`
  - `plotki/story-2.jpg` — 467875 B — SHA-256 `5b1d8c5d6b2159b3bf18bb742fcf4f0f9edc5565d894ae2ffb86a2e850615236`
  - `plotki/story-3.jpg` — 457947 B — SHA-256 `1835a093baa965419d4568fe03ff14e11b0a3197d6b4e96190cf45512a2a23f2`
  - `plotki/story-plotki.mp4` — 1265849 B, 11.7 s, H.264+AAC — SHA-256 `fa005388eaa986e2b9f58ba54f1c61cdf248609ff5325f1e41742972abff6580`

### REAL-09 · `elewacja-przed-po` — REZERWA — możliwy dubel opublikowanej elewacji
- Usługa: Mycie elewacji — https://brucleanservice.pl/uslugi/mycie-elewacji.html
- Opis (PL, tylko obserwowane): Szara elewacja z zielonym nalotem i zaciekami przed myciem oraz czysta, jednolita ściana przy różowej balustradzie balkonu po myciu.
- Jeden obiekt: Prawdopodobnie jedna ściana (ta sama różowa balustrada), formalnie NIEPOTWIERDZONA.
- Kolejność: story-1: przed (zielony nalot); story-2: po / cała ściana; story-3 i cover-v2: po (ten sam motyw, cover to wariant okładki, nie osobna praca).
- Kontrola wizualna 21.12.2026: Brak osób/tablic/adresu/starego brandu. UWAGA: na stronie 4 realizacje elewacji, w tym budynek wielorodzinny między balkonami — przed użyciem porównać obiekt; nie publikować jako nowej, jeśli to ten sam.
- Prawa: N/A — do potwierdzenia przez właściciela.
- Pliki (processed, 1080×1920):
  - `elewacja-przed-po/cover-v2.jpg` — 149045 B — SHA-256 `76f28ab94cd71ad14a22bdcce4c86ea15d3ab848e37dd46e2af01f66a93300a7`
  - `elewacja-przed-po/reel-elewacja-v2.mp4` — 1429208 B, 12.8 s, H.264+AAC — SHA-256 `8afdf88caaddd4a1e9ad705a5b42058cbbf2464636a0ae6aa1065e459259f99a`
  - `elewacja-przed-po/story-1.jpg` — 498489 B — SHA-256 `bece7a3a24e44a641fea4d01713ea12a6f8ba7b9a5e13eaaffbfeb94fcdceab9`
  - `elewacja-przed-po/story-2.jpg` — 291598 B — SHA-256 `4628fa173c78b744cc181834b153fd0bcf7c848ccab7ea2e5a830c22fc66b694`
  - `elewacja-przed-po/story-3.jpg` — 547635 B — SHA-256 `cc71c2076427357d84dffc62426d135ca7a63af5dd1eba91c50963bb8ec09196`
  - `elewacja-przed-po/story-elewacja.mp4` — 1347331 B, 11.8 s, H.264+AAC — SHA-256 `0676ac4b681b53ce9b8a3f503607968100cf85b4d5e5c36611f1155586e50f35`

### REAL-10 · `kostka-wejscie-firma` — REZERWA — prawdopodobny dubel opublikowanej ścieżki przy budynku
- Usługa: Mycie kostki brukowej — https://brucleanservice.pl/uslugi/mycie-kostki-brukowej.html
- Opis (PL, tylko obserwowane): Wejście do budynku firmowego z drobnej kostki: mech w fugach przed myciem i czysta nawierzchnia przy przeszklonych drzwiach po myciu.
- Jeden obiekt: Prawdopodobnie jeden obiekt (ta sama wycieraczka, drzwi i układ kostki), formalnie NIEPOTWIERDZONA.
- Kolejność: story-1: przed; story-2: po myciu.
- Kontrola wizualna 21.12.2026: Brak osób/tablic/starego brandu; szyld firmy nieczytelny/nieobecny na podglądzie. UWAGA: opublikowana realizacja ścieżki przy budynku (kostka granitowa, firma) może być tym samym obiektem — nie dublować.
- Prawa: N/A — do potwierdzenia przez właściciela.
- Pliki (processed, 1080×1920):
  - `kostka-wejscie-firma/story-1.jpg` — 697371 B — SHA-256 `c5e4346d2f105d0e4e4a2fd24f184c3040d0980b4db757530f398c9f2a2728eb`
  - `kostka-wejscie-firma/story-2.jpg` — 563595 B — SHA-256 `de3b5aa7733c13a13417faf8f5de927503c40c2ca0b6c415b68a096206ec285f`
  - `kostka-wejscie-firma/story-kostka-wejscie-firma.mp4` — 1129203 B, 8.9 s, H.264+AAC — SHA-256 `8d224a66f998e186de157ee426d66a63ff8b92140033addd0f95b2ef2628bb74`

### REAL-11 · `kostka-chodnik` — REZERWA — prawdopodobne duble + numer domu
- Usługa: Mycie kostki brukowej — https://brucleanservice.pl/uslugi/mycie-kostki-brukowej.html
- Opis (PL, tylko obserwowane): Chodnik i podjazd z kostki z chwastami w fugach przed myciem oraz czysty chodnik do domu i czysty wjazd po myciu.
- Jeden obiekt: Prawdopodobnie jedna posesja, formalnie NIEPOTWIERDZONA; zestaw może już być opublikowany jako dwie osobne realizacje (ścieżka w ogrodzie + wjazd przy bramie).
- Kolejność: story-1: przed (chodnik); story-2: przed (podjazd); story-3: po (chodnik); story-4: efekt (wjazd).
- Kontrola wizualna 21.12.2026: BLOKER prywatności: na story-3 widoczny numer domu, na story-2 samochody (tablice sprawdzić). Przed jakimkolwiek użyciem wykadrować/rozmyć numer i tablice. Brak twarzy/starego brandu.
- Prawa: N/A — do potwierdzenia przez właściciela.
- Pliki (processed, 1080×1920):
  - `kostka-chodnik/story-1.jpg` — 782015 B — SHA-256 `cea84154b3a8ab31bbc1cd912dbeb7b947166339f8b4bd98f176b01b715f6df6`
  - `kostka-chodnik/story-2.jpg` — 562235 B — SHA-256 `7ebf0039ea3478326f3f4dca6809e55363205aaa43f51dbf5f82cab238f76c94`
  - `kostka-chodnik/story-3.jpg` — 329499 B — SHA-256 `a859f5708337a195d1ec1fb8a5aa5cd09cdc70ba4d6858473efb0c263c5ca657`
  - `kostka-chodnik/story-4.jpg` — 520632 B — SHA-256 `b7d4669daabac06c3c90d05bdc1baa2944abd280f0054d74af4e883d6dfd3fd6`
  - `kostka-chodnik/story-kostka-chodnik.mp4` — 2008007 B, 9.5 s, H.264+AAC — SHA-256 `0c8f5a0774f1dc2f23d54c44e4626f3e4db7b56ee7d74ee7ff9db847baf10867`

### REAL-12 · `okna-lina` — REZERWA — stary brand + możliwy dubel
- Usługa: Mycie okien / prace wysokościowe — https://brucleanservice.pl/uslugi/mycie-okien.html
- Opis (PL, tylko obserwowane): Pracownik na linach myje duże przeszklenia i okna nowoczesnego budynku.
- Jeden obiekt: NIEPOTWIERDZONA; kadry mogą być z jednego budynku, ale opublikowana realizacja mycia okien na wysokości może pokazywać ten sam obiekt.
- Kolejność: Brak przed/po: wszystkie kadry w trakcie prac.
- Kontrola wizualna 21.12.2026: BLOKER: na kadrach widoczny znak wodny starego brandu LuxeClean.pl — na stronę tylko czyste oryginały bez znaku, nie usuwać znaku z cudzego materiału bez praw. Twarz pracownika częściowo widoczna z boku — potwierdzić zgodę. Brak tablic/adresu.
- Prawa: N/A — do potwierdzenia przez właściciela.
- Pliki (processed, 1080×1920):
  - `okna-lina/story-1.jpg` — 217911 B — SHA-256 `980d277198d7677b305b6b7ddb8aaf75dc97207102681cb7aa262a2124c68d69`
  - `okna-lina/story-2.jpg` — 210137 B — SHA-256 `51961e63ea6765698e8d27ed79c74dcdd6e8787437cf6cdb3795adb3f957f3c0`
  - `okna-lina/story-3.jpg` — 211946 B — SHA-256 `f8ff608562ea50b28706195e75c39e52a8cb0fe4ca5b3840da6f7a370245f750`
  - `okna-lina/story-4.jpg` — 211229 B — SHA-256 `f128c5686a75695f02a88ebce516576e1b7600629c6a0756597155c73c682e55`
  - `okna-lina/story-okna-lina.mp4` — 677345 B, 9.6 s, H.264+AAC — SHA-256 `673c42e32c9fe58855a37467aeb93121f4b7bdffb1e0aaf33ba59e001e81a759`

## Pominięte / do rozdzielenia
- `dach-blacha`: kadry pokazują dachówkę, nie blachę, i prawdopodobnie dwa różne dachy (ciemna dachówka z kominem / czerwona dachówka z rynną). Nie łączyć w jedną realizację; po potwierdzeniu właściciela można zrobić dwie osobne pozycje w trakcie prac, bez pary przed/po. Usługa docelowa: https://brucleanservice.pl/uslugi/mycie-dachow.html
  - `dach-blacha/story-1.jpg` — 367660 B — SHA-256 `7edf167138148cfaae9e96b7aaa6aa2f7c9dc6f39d33d7e448f1e2df12d21cca`
  - `dach-blacha/story-2.jpg` — 371731 B — SHA-256 `095aa9e5fad0647373535d6970017c75d18bba46b81e7ed72e2c909e84109d79`
  - `dach-blacha/story-dach-blacha.mp4` — 631742 B — SHA-256 `2bc5790d42456aa229c22c1678ba03f8c0b1070497c75e884a2c6f4dbecae2a4`

## Następny krok
Arkusz kontaktowy 12 zestawów do właściciela: potwierdzić prawa, obiekty, kolejność i duble z 14 opublikowanymi realizacjami. Dopiero potem czyste kadry → WebP/MP4+poster → pakiet przez хранилище/storage właściciela do zespołu strony.

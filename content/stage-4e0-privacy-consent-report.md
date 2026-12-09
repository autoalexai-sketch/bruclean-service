# Stage 4E.0 — raport prywatności i zgód (P0)

## Stan bazowy i zmiana

Baseline produkcyjny `16a56b281556345bf4910df99f6bc08901e50171`. Porównanie zwykłych anonimowych odpowiedzi HTTPS potwierdziło zgodność 57/57 publicznych plików HTML z tym commitem. Inwentaryzacja wszystkich stron wykazała 40 loaderów i po 40 obejść Meta i GTM w `noscript`. Intercept na stronie głównej odnotował po jednej próbie pobrania GTM i Meta bez interakcji oraz po odmowie. Bez JavaScript odnotowano po jednej próbie pobrania ramki GTM i obrazu Meta. Próby zostały zablokowane na granicy testu.

Pasywne pobranie publicznych zasobów wskazało identyfikator Ads w kontenerze GTM i obecność kodu obsługi danych użytkownika w publicznych skryptach Google Tag i Ads. Sam kod biblioteki nie potwierdza włączonych opcji, rzeczywistej transmisji danych ani zdarzenia konwersji. Bez dostępu do paneli nie można potwierdzić reguł i odbiorców kontenera ani aktywnego stanu historycznej konfiguracji danych użytkownika. Próba pobrania samodzielnego publicznego skryptu dla historycznego identyfikatora GA4 zwróciła 404.

Kandydat ma jeden moduł lokalny, dwa niezależne przełączniki, wersjonowane preferencje i stały dostęp w stopce. Usunięto 40 loaderów i 80 obejść. Wszystkie pięć niezweryfikowanych integracji pozostaje wyłączonych, także po akceptacji. Aktualizacja informacji o prywatności dotyczy działania witryny i znanych dostawców. Pełnej weryfikacji prawnej i dostawców zaplecza wymaga właściciel.

## Integralność

Zachowano 57 adresów w niezmienionych `sitemap.xml` i `llms.txt`. Ręczne porównanie DOM ze wskazanym commitem potwierdziło zachowanie linków, danych JSON-LD, obrazów poza celowo usuniętym pikselem, formularzy i skryptów czatu na 57/57 stronach. Funkcja obsługi formularza i adresy Workerów pozostały identyczne. Wiążące CSS, katalogi obrazów i wideo, pliki Google i `robots.txt` są bez zmian. SHA-256 `analytics.txt` pozostaje `287c0cf583b9a13764befa634b4062db2c74a43ad615224952d14066a1f8f0c2`.

## Weryfikacja

Lokalne `npm ci` i `npm run check` wykonano w czystej kopii kandydata. CI uruchamia testy HTML, spójności Entity, twierdzeń handlowych, SEO, wygenerowanych realizacji i CSS, weryfikacyjny build GitHub Pages oraz macierz Chrome na artefakcie builda. Wyniki, logi oraz zrzuty banera i ustawień są dostępne w sprawdzeniach PR i artefakcie `consent-browser-evidence`. Żaden krok workflow PR nie publikuje witryny.

Testy formularza i czatu posługują się danymi syntetycznymi. Nie wysyłają zgłoszeń do rzeczywistych Workerów i nie sprawdzają działania ich zaplecza. Google Fonts pozostał zasobem wyglądu i jest osobno liczony jako zewnętrzna zależność. Test nie pozyskuje danych telemetrycznych odwiedzających. Zachowanie cookies zewnętrznych, niedostępnych dla skryptów lub poza zasięgiem ścieżki opisano w dokumentacji architektury.

Szczegóły: [inwentaryzacja](privacy-tracking-inventory.json), [architektura i rollback](consent-architecture.md), [macierz testowa](consent-test-matrix.md).

## Zarejestrowane wyniki przeglądarkowe

W [udanym przebiegu dla kodu hotfixu](https://github.com/autoalexai-sketch/bruclean-service/actions/runs/48331558371) wykonano 114 wizyt bez decyzji i z odmową, 114 wizyt bez JavaScript oraz 20 przejść po reprezentatywnych trasach z zapisaną zgodą. Chromium odnotował 0 prób i 0 odpowiedzi związanych z opcjonalnym trackingiem. Przechwycono 4 zapytania formularza i 2 czatu. Test używał wyłącznie atrap i danych syntetycznych. [Zrzuty mobile i desktop oraz JSON sieciowy](https://github.com/autoalexai-sketch/bruclean-service/actions/runs/48331558371/artifacts/16299276857)

Skan axe-core 4.11.1 ograniczony do dodanego banera, przycisku w stopce i okna ustawień wykazał 0 naruszeń przy 390 i 1440 px. Szerszy skan strony głównej nadal wskazał m.in. znane problemy kontrastu, hierarchii nagłówków i struktury głównej treści.

## Pomiary laboratoryjne

Początkowy wariant banera w układzie strony powodował przesunięcie treści. Po zmianie na panel o stałym położeniu Lighthouse 13.3.0 zmierzył następujące wartości. Pierwsze pomiary mobile wykonano podczas dodatkowych testów przeglądarkowych i przed drobną korektą nakładania się podpowiedzi czatu. Środowisko testowe blokowało ruch zewnętrzny. LCP i TBT w milisekundach, oceny w skali 0–100.

| Trasa i profil | Performance | Accessibility | LCP | CLS | TBT |
| --- | ---: | ---: | ---: | ---: | ---: |
| Strona główna, mobile | 74 → 94 | 91 → 90 | 2798 → 2713 | 0 → 0,001 | 792 → 95 |
| Mycie dachów, mobile | 90 → 66 | 89 → 89 | 3379 → 3385 | 0 → 0 | 95 → 1311 |
| Strona główna, desktop | 100 → 100 | 93 → 90 | 646 → 646 | 0,001 → 0,001 | 0 → 0 |
| Mycie dachów, desktop | 100 → 81 | 94 → 89 | 743 → 1056 | 0 → 0 | 0 → 297 |

Lokalny transfer JavaScript wzrósł z 0 do 8020 B w pomiarze, a lokalny transfer CSS wzrósł o 2296–2459 B. W bieżących plikach moduł ma 7826 B, a arkusz 2272 B przed kompresją. Porównanie pomiarów laboratoryjnych nie ustala wpływu na rzeczywiste Core Web Vitals. Rozbieżność TBT na stronie usługi i kolejne próbki odnotowano także w [PR #67](https://github.com/autoalexai-sketch/bruclean-service/pull/67).

Powtórne serie na stronie usługi dały medianę Performance 66 → 66 na mobile oraz 100 → 100 na desktopie. Mediany TBT wynosiły odpowiednio 1267 → 1311 ms i 0 → 63 ms. Dodatkowy test dostępności wskazał, że przycisk w stopce był zbyt blisko istniejącego linku „Dla biznesu”. Zwiększono odstęp przy przycisku ustawień bez zmiany linku.

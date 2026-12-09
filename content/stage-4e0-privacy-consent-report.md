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

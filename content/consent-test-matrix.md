# Stage 4E.0 — macierz weryfikacji przeglądarkowej

`npm run check:consent` używa Chromium i sprawdza witrynę przez lokalny serwer HTTP. W CI `CONSENT_SITE_ROOT` wskazuje artefakt z weryfikacyjnej kompilacji GitHub Pages. Zewnętrzne żądania są blokowane, a wywołania Workerów z danymi syntetycznymi są przechwytywane i otrzymują lokalne odpowiedzi. Każda próba trackingu stanowi regresję. Test raportuje oddzielnie próby, odpowiedzi, blokowane żądania Google Fonts oraz atrapy Workerów.

| Scenariusze | Zakres i asercje |
| --- | --- |
| 01, 04 | 57/57, 390 i 1440 px. Sesja bez danych, stan odmowny, stopka, nowe preferencje po odrzuceniu, brak przepełnienia w poziomie. |
| 02, 03 | Ponad 3,5 s bez decyzji, ruch myszy, przewijanie, klawiatura i kliknięcie. Zamknięcie bez zapisu, próba aktywacji przez parametry URL. |
| 05–07 | Analityka, marketing i pełna zgoda. Sprawdzenie czterech lokalnych parametrów i wyłączonych integracji. |
| 08–10 | Sesja po odświeżeniu po odmowie lub akceptacji. Nawigacja po 10 typach stron i ponowne użycie ustawień. |
| 11–12, 18 | Wycofanie jednej i wszystkich kategorii, druga karta, zachowanie danych niezbędnych i usunięcie testowego `_ga`. |
| 13–16 | Zły JSON, dane starsze niż 180 dni, stara zgoda i przeglądarka z zablokowanym magazynem. |
| 17 | 57/57, oba rozmiary, wyłączony JavaScript, treść dostępna, brak obejść i ramek. |
| 19–20 | Formularz. Dane syntetyczne. Atrapa 200 i 500. Komunikat, reset przy powodzeniu i zachowanie danych po błędzie. |
| 21 | Czat. Dane syntetyczne i odpowiedź atrapy. |
| 22 | Klawiatura. Tryb ustawień, fokus, Spacja, Escape i powrót fokusu. |

Artefakt CI `consent-browser-evidence` zawiera liczniki, zrzuty banera i ustawień dla obu szerokości. Szczegóły metody pomiarów wydajności i wyniki znajdują się w raporcie Stage 4E.0. Testy Workerów mają charakter integracyjny po stronie przeglądarki z atrapami i nie sprawdzają działania rzeczywistych usług ani analityki zaplecza.

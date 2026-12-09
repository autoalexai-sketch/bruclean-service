# Stage 4E.0 — architektura zgody

Wersja odniesienia: `16a56b281556345bf4910df99f6bc08901e50171`. Na 40 z 57 stron stary skrypt ładował GTM i Meta Pixel po pierwszym zdarzeniu interakcji lub po 3500 ms. Na tych samych stronach znacznik obrazu Meta i ramka GTM w `noscript` omijały wybór. Baner na stronie głównej zapisywał jeden ciąg w pamięci lokalnej i nie sterował ładowaniem tagów.

Kandydat usuwa te ścieżki. Każdy kanoniczny HTML ładuje jeden lokalny moduł `/js/consent.js` i arkusz `/css/consent.css`. Baner nie blokuje przeglądania. Ustawienia są dostępne w stopce. Opcjonalne kategorie pozostają niezaznaczone przed wyborem. Zamknięcie banera lub okna ustawień nie zapisuje zgody. Moduł nie opiera zgody na adresie, czasie ani interakcji ze stroną.

## Preferencje i wycofanie

`localStorage.bruclean_consent_v1` zawiera wersję `1`, wartości logiczne `analytics` i `marketing` oraz `updatedAt` w ISO 8601 UTC. Ważność wynosi 180 dni jako decyzja projektowa. Brak danych, zły format, nieznana wersja, data przyszła lub wygaśnięcie oznaczają brak decyzji. Przy niedostępnym magazynie wybór pozostaje w pamięci bieżącego dokumentu. Poprzedni klucz `bruclean_cookie_consent` jest usuwany bez migracji. Zdarzenie `storage` synchronizuje zmiany między kartami, jeśli przeglądarka je udostępnia.

Przy inicjalizacji i zmianie ustawień moduł usuwa wyłącznie rozpoznane cookies opcjonalne dostępne dla strony, m.in. `_ga`, `_ga_*`, `_gid`, `_gat*`, `_gac_*`, `_gcl_*`, `_fbp` i `_fbc`, dla katalogu głównego i dostępnych ścieżek bieżącego adresu. JavaScript nie usuwa cookies innych domen, wpisów HttpOnly ani cookies o nieosiągalnej ścieżce. Użytkownik może usunąć je w przeglądarce. Stan formularza i czatu pozostaje dostępny po zmianie preferencji. Nie trzeba przeładowywać strony, bo nie ma aktywnych tagów. Brak zdalnego rejestru zgód.

## Konfiguracja przyszłych integracji

| Integracja | Identyfikator | Stan |
| --- | --- | --- |
| GTM | GTM-THM8WPJ3 | Wyłączony |
| GA4 | G-BNDQVY39R1 | Wyłączona |
| Google Tag | GT-PZ6DR22W | Wyłączony |
| Google Ads | AW-18248577496 | Wyłączone |
| Meta Pixel | 1792681042143896 | Wyłączony |

Rejestr integracji w module jest zamrożony. Nie istnieje ścieżka ładowania, także po akceptacji. Lokalny odczyt `brucleanConsent.getConsentMode()` zwraca cztery parametry bez `gtag`, `dataLayer` i żądań sieciowych. Domyślne wartości to `denied`. Zgoda analityczna ustawia lokalne `analytics_storage` na `granted`. Pozostałe wartości, w tym `ad_storage`, wymagają odrębnej weryfikacji zakresu i pozostają `denied`. To przygotowanie do Basic Consent Mode v2.

Przy przyszłej migracji właściciel potwierdza dostęp do osobnego, audytowalnego zasobu i kontenera, ich przeznaczenie, dostawców, okresy przechowywania, transfery i zakres zgód. Weryfikacja obejmuje reguły wszystkich tagów, brak domyślnych i zduplikowanych tagów, aktualizacje zgody, mechanizm wycofania, sanitację URL i testy przechwytywania żądań. Potwierdzenie istnienia identyfikatora nie zezwala na jego aktywację. Konfiguracja nie może używać automatycznego wykrywania danych użytkownika ani Enhanced Conversions. Zmiana celów lub dostawców wymaga oceny ważności już zebranych zgód i ponownej zgody, gdy jest potrzebna. Dane kontaktowe, treść formularzy, czatu, dokumenty, identyfikujące parametry URL i dane odpowiedzi Workerów nie mogą trafiać do analityki.

- [Google Consent Mode](https://developers.google.com/tag-platform/security/concepts/consent-mode)
- [Implementacja zgody](https://developers.google.com/tag-platform/security/guides/consent)
- [Weryfikacja zgody](https://developers.google.com/tag-platform/security/guides/consent-debugging)
- [API zgody GTM](https://developers.google.com/tag-platform/tag-manager/templates/consent-apis)

## Prywatność i ograniczenia

GitHub Pages hostuje witrynę. Cloudflare Workers obsługuje istniejące ścieżki `/lead` i `/chat` po wysłaniu zapytania. Google Fonts pozostaje istniejącym źródłem krojów pisma. Linki do telefonu, poczty, map i profili pozostają linkami nawigacyjnymi. Właściciel powinien potwierdzić dalszych dostawców i przepływy danych poza frontendem, warunki przekazywania danych, retencję czatu i zapytań oraz trafność dotychczasowych zapisów polityki dotyczących podstaw, retencji, dostępu i praw użytkowników. Audyt frontendu i atrapy Workerów nie potwierdzają konfiguracji zaplecza.

## Awaryjne odtworzenie i rollback

Przed scaleniem można zamknąć PR, zachowując produkcję zgodną z baseline. Po ewentualnej osobno zatwierdzonej publikacji zwykły revert przywróciłby poprzednie trackery. Jeśli interfejs wymaga wycofania, przygotować osobny PR na aktualnym `main`, zachowując usunięcie loaderów i obejść `noscript`. W trybie awaryjnym można wyłączyć moduł preferencji i pozostawić wszystkie tagi odłączone oraz formularz i czat dostępne. Wymaga to ponownego audytu 57 stron oraz osobnej zgody na publikację. Odtworzenie starej komunikacji o aktywnej analityce wymaga aktualizacji polityki zgodnie z zachowaniem wdrażanej wersji.

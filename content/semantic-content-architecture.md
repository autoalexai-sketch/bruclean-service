# Stage 4D — Semantic Content Architecture

Baza produkcyjna: `e7645f1b3e5e6a842bff2a0c664ad396d6868671`. Rejestr `semantic-content-map.json` zawiera 57 ścieżek canonical. Dla każdej zapisuje klastry, dominującą intencję, pytanie użytkownika i istniejące odnośniki do następnego kroku. Pole evidence łączy usługę z udokumentowanymi realizacjami. CI weryfikuje zestaw stron, połączenia i powiązania z rejestrem realizacji. Dokumenty są wyłączone z GitHub Pages.

## Trzy klastry i podział intencji

| Klaster | Główne wejście i pytanie | Gdzie przejść dalej |
|---|---|---|
| Cleaning / Mycie i czyszczenie | Sekcja usług na głównej. Z jaką powierzchnią lub zabrudzeniem mamy do czynienia? | Usługa według powierzchni. Poradnik wyjaśnia metodę albo wycenę; realizacja pokazuje przykład. |
| Rope Access / Prace wysokościowe | Prace wysokościowe. Jak opisać dostęp do obiektu? | Strona dostępu wyjaśnia dobór liny, podnośnika lub rusztowania; mycie okien opisuje zakres zlecenia. Zdjęcie dokumentuje pracę w toku. |
| Property Maintenance / Utrzymanie nieruchomości | Oferta B2B i prace techniczne. Jaki element wymaga oceny lub prac? | Rynny, dach i elewacja mają odrębne ścieżki. Nierozpoznany przeciek kieruje do diagnostyki, zlokalizowana usterka do oceny miejscowej naprawy. |

Strony usług pomagają zlecić usługę. Lokalne strony pomagają opisać zamówienie w Skawinie lub Wieliczce; odsyłają do ogólnego zakresu i tematycznego poradnika. Powtarzane zdjęcia są przykładami rodzaju pracy, bez dopisania lokalizacji zlecenia. Blog odpowiada na pytania informacyjne, cenowe i porównawcze; znana fraza w slugu nie zmienia funkcji poradnika. Strony realizacji służą jako udokumentowane przykłady, bez przypisywania nowych cech lub klientów. Tytuły, canonical i publiczny wykaz adresów pozostały bez zmian. Rzeczywista kanibalizacja wymaga porównania danych zapytań i stron w Search Console.

## Ścieżki B2B

- Główna i Dla biznesu: wybór rodzaju prac i typu obiektu, powiązana usługa lub poradnik, przykład, przygotowanie zapytania.
- Wspólnota: część wspólna, wejścia i dojścia mieszkańców, kontakt po stronie administracji, przykład mycia elewacji bloku.
- Zarządca: lista obiektów, priorytet, dostęp i potrzeba oddzielnych wycen lub zdjęć do odbioru.
- Obiekt komercyjny lub przemysłowy: strefa, dostępność, wymagania BHP i właściwa usługa. Przykład zdjęciowy nie służy do ustalania rodzaju klienta ani warunków pracy.
- Wspólne zakończenie: istniejący formularz kontaktowy. Bez zmian w polach, skryptach i serwerze.

## Gotowość do cytowania

- Główna wskazuje właściwą usługę według powierzchni, dostępności albo rodzaju usterki. Krótkie zdania przy usługach odróżniają mycie dachu od diagnostyki, wyjaśniają kolejne kroki przy przecieku i rozdzielają mycie od miejscowej naprawy elewacji.
- Wszystkie 12 realizacji zachowuje powiązanie ze źródłową usługą: sześć nawierzchni, cztery elewacje, jedna rynna i jedno mycie okien w trakcie prac. Realizacja nie jest dowodem naprawy, miasta zlecenia, metody niedającej się odczytać z dokumentacji lub tożsamości zamawiającego.
- Przy B2B podano dane potrzebne do wyceny, bez gwarancji terminu reakcji, wyniku, stałego trybu pracy lub braku przestoju. Rejestr 12 potwierdzonych możliwości pozostaje źródłem granic oferty.
- Zachowano graf Stage 4C i odwołania do encji. Brak nowych stron, wersji agentów, dyrektyw dla robotów lub dodatkowych twierdzeń Schema.org. Weryfikacja cytowań w odpowiedziach AI należy do odrębnego pomiaru.

## Kryteria przyjęcia

Mapa obejmuje 57 adresów canonical bez luk, a jej odnośniki istnieją na wskazanych stronach. CI weryfikuje zgodność dowodów z rejestrem i sprawdza istniejące reguły Commercial Claims oraz Entity Consistency. Wzorcowy przebieg: wybór oferty → właściwa usługa → przykład, jeśli istnieje → formularz. Nie wysyłać prawdziwych zgłoszeń w testach.

Odrzucenie draftu nie wymaga zmiany produkcji. Po osobnej publikacji ewentualny rollback wykonać osobnym revert PR dla komitu squash.

# Stage 4C — Audyt encji i danych strukturalnych

Baza produkcyjna: `b3fc84f9a3b25bacc6fbcdedb8c1fa6125f0656f`. Data weryfikacji: 2026-12-07. Punkty wyjścia: `company-entity-review.md`, `commercial-claims-registry.md` i zestaw zapytań `geo-benchmark-queries.md`. Wyniki testów widoczności AI wymagają osobnego pomiaru. Rejestr i ten dokument są wyłączone z GitHub Pages; repozytorium pozostaje publiczne.

## Źródła i zgodność

| Dane | Wynik |
|---|---|
| Nazwa i identyfikatory | [API KRS, odpis aktualny](https://api-krs.ms.gov.pl/api/krs/OdpisAktualny/0001243791?rejestr=P&format=json) odpowiedziało 200. Odpis ze stanem 03.12.2026 wskazuje KRS 0001243791, NIP 5273220571, pełną nazwę BRUCLEAN SERVICE SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ oraz identyfikator REGON zapisany jako 54484988900000. Jego pierwsze dziewięć cyfr odpowiada opublikowanemu REGON 544849889. Zachowano skróconą formę prawną i opublikowane identyfikatory. Serwis GUS BIR zwrócił 503; nie uzyskano niezależnego wyniku GUS. Nie zapisano surowego odpisu. |
| Siedziba | KRS potwierdza Al. Jana Pawła II 27, 00-867 Warszawa. Dane w stopce głównej i Organization uzupełniono o jawne rozróżnienie na O firmie oraz w llms.txt. Warszawa pozostaje siedzibą. |
| Baza mobilna | ul. Marii Jaremy 9, 31-318 Kraków zgodnie z witryną. Brak niezależnego dowodu przyjmowania klientów pod adresem. Kraków przypisano encji operacyjnej. |
| Terytorium | Kraków, Wieliczka, Skawina, Bochnia, Myślenice, Wadowice, Tarnów, Chrzanów i Olkusz; Małopolska i deklarowany promień do 100 km od Krakowa. Lista ma charakter informacyjny. Region, promień i miejsce wykonania konkretnej realizacji to odrębne informacje. Zachowano sześć lokalizacji i anonimowe realizacje. |
| Telefon i e-mail | Na 57 stronach sprawdzono odnośniki; po 23 strony z jawnym linkiem tel i mailto. Jedyna para: +48 797 584 863 i kontakt@brucleanservice.pl. Katalogi i artykuły mogą kierować do wspólnego kontaktu bez powielania danych. |
| Witryna i logo | https://brucleanservice.pl/ jako adres canonical witryny. Zachowano logo og i warianty nagłówka. |
| Godziny | Pon.–sob. 07:00–20:00, godziny kontaktu telefonicznego wskazane w zadaniu i na stronie głównej. W JSON-LD przeniesione do ContactPoint.hoursAvailable, z tym samym numerem. Zakres godzin nie ustanawia przyjęć w bazie, gotowości ekipy ani czasu odpowiedzi. |
| 12 możliwości | Zakres wskazany przez właściciela 2026-12-07 i udokumentowany w rejestrze twierdzeń. Bez rozszerzania o własność sprzętu, sumę OC, ustawowe kontrole ani SLA. |

## Graf Schema.org

- **#organization — Organization:** firma jako podmiot prawny, publiczne identyfikatory i adres rejestrowy. Jest publisher witryny, wpisów i realizacji. Autor firmowy wskazuje tę samą encję. Usunięto z węzła dodatkowe osoby opisane jednocześnie jako founder i członek zarządu, ponieważ te role nie są równoważne ani potrzebne do identyfikacji firmy.
- **#business — HomeAndConstructionBusiness:** działalność terenowa, baza, kontakt i obszar. Typ jest odmianą LocalBusiness, więc osobna encja LocalBusiness byłaby zbędna. Relacja parentOrganization wskazuje #organization.
- **#website — WebSite:** witryna wydawana przez #organization; katalog bloga wskazuje ją jako isPartOf.
- **Service:** na 24 stronach ujednolicono 37 węzłów, wliczając pozycje OfferCatalog na głównej. Wszystkie wskazują #business jako wykonawcę. Usługi techniczne nadal mają swoje identyfikatory #service. mainEntity na stronach B2B i technicznych wskazuje właściwą usługę.
- **WebPage i AboutPage:** O firmie obejmuje obie encje przez about. Jak pracujemy opisuje model pracy #business. Article dla realizacji i BlogPosting dla poradników zachowują własne canonical. BreadcrumbList, FAQPage, CollectionPage i ItemList służą istniejącej strukturze treści i nie są wymagane na wszystkich szablonach. Sama poprawność Schema.org nie potwierdza uprawnienia do wyników rozszerzonych.
- Na stronie realizacji brak nowych twierdzeń o położeniu, kliencie lub metodzie. Nie dodano ocen, recenzji, nagród ani cen. Dotychczasowe orientacyjne ceny wykraczają poza tę zmianę i zachowują status z rejestru twierdzeń.

## SameAs

| Profil | Wynik z 2026-12-07 |
|---|---|
| Facebook | 200 po przekierowaniu na publiczny profil BruClean Service, tytuł zawiera Kraków. Publiczne dopasowanie marki. |
| Instagram | 200; tytuł zawiera BruClean Service i brucleanservice.pl. Publiczne dopasowanie marki. |
| YouTube | Próba odczytu zwróciła 403 z warstwy sieciowej. Własność i aktualne dane nieweryfikowalne z dostępnej ścieżki. |
| Google Maps | Próba odczytu zwróciła 429. Aktualnych danych profilu nie udało się potwierdzić. |
| ChatGPT Business Hub | Odrębny kanał wskazany w zadaniu. Brak dodanego sameAs i brak adresu administracyjnego w publicznym grafie. |

Zachowano istniejące odnośniki bez dodawania profili. Publiczne dopasowanie nazwy nie stanowi dowodu dostępu właściciela do panelu. Porównanie telefonu, adresu i godzin we wszystkich profilach nie było możliwe z dostępnych odpowiedzi.

## Kryteria akceptacji i pytania

- Porównać KRS, skan rejestru i publiczne profile wyłącznie w dozwolonej formie. Potwierdzić, czy baza przyjmuje klientów, jak działa limit wyjazdu i czy lista miejscowości jest reprezentatywna dla wszystkich usług.
- Potwierdzić właściciela profilu YouTube i Maps oraz spójność telefonu, godzin i adresu w profilach. Nie zmieniać procesów ani promienia na podstawie samych nazw miejscowości.
- 57 canonical i linków llms pozostaje w CI. Wszystkie 24 strony z usługami mają kanoniczny provider, blog i realizacje używają właściwego publisher. Testy kontaktu i Commercial Claims Check pozostają aktywne. Publikacja zachowuje działające aktywa, integracje i wyłączenie katalogu content.

# Stage 4B — Przegląd encji firmy

Materiał redakcyjny wyłączony z GitHub Pages. Odczyt stanu publicznego w bazie `9bcd893ada04306a4dfc0a50a2125e89154ac1cc`. Dane pochodzą ze źródeł witryny. Aktualność rejestru publicznego i zewnętrznych profili wymaga odrębnej weryfikacji.

| Pole | Aktualny stan i źródło | Propozycja do uzgodnienia |
|---|---|---|
| Brand | BruClean Service — `index.html`, Organization.name i HomeAndConstructionBusiness.name | Jedna nazwa marki, także w profilach |
| Legal name | BruClean Service Sp. z o.o. — `index.html` Organization.legalName, stopka i `o-firmie.html` | Pełna nazwa dla podmiotu rejestrowego |
| KRS | 0001243791 — Organization.identifier | Porównać z aktualnym odpisem |
| NIP | 5273220571 — Organization.taxID, identifier i strona O firmie; vatID: PL5273220571 | Rozdzielać NIP i zapis VAT UE |
| REGON | 544849889 — Organization.identifier i O firmie | Porównać z aktualnym odpisem |
| Registered address | Al. Jana Pawła II 27, 00-867 Warszawa — Organization.address. Stopka głównej używa „Aleja Jana Pawła II 27” | „Siedziba rejestrowa: al. Jana Pawła II 27, 00-867 Warszawa” po weryfikacji |
| Operational base | ul. Marii Jaremy 9, 31-318 Kraków — HomeAndConstructionBusiness.address, O firmie i stopki | „Baza operacyjna” z osobną informacją o ewentualnej obsłudze pod adresem |
| Area served | Kraków, Skawina, Wieliczka, Bochnia, Myślenice, Wadowice, Tarnów, Chrzanów, Olkusz, województwo małopolskie i GeoCircle 100 000 m od współrzędnych bazy w `index.html`. O firmie opisuje promień do 100 km; `llms.txt` listę i region | Wyjaśnić relację listy, regionu i promienia oraz wyjątki terenowe. Warszawa jest adresem rejestrowym |
| Telephone | +48 797 584 863 — tekst i llms; +48797584863 — schema i link `tel:` | Format czytelny dla ludzi, E.164 w danych |
| Email | kontakt@brucleanservice.pl — Organization.email, kontakt i llms | Jeden adres dla publicznych zapytań |
| Website | https://brucleanservice.pl/ — Organization.url i WebSite.url | Canonical HTTPS |
| Opening hours | Pon.–sob. 07:00–20:00 — HomeAndConstructionBusiness.openingHoursSpecification | Potwierdzić, czy to godziny kontaktu, obsługi w bazie czy działania ekip. Oddzielić od deklaracji reakcji |
| Logo | https://brucleanservice.pl/images/logo-bruclean-og.png — Organization.logo i obrazy OG | Trwały URL; logo w nagłówku może mieć inny wariant pliku |
| SameAs | Facebook `https://www.facebook.com/profile.php?id=61591964332345`, Instagram `https://www.instagram.com/brucleanservice.pl`, YouTube `https://www.youtube.com/@BruClean-Service`, Maps `https://maps.google.com/?cid=10653401279017712004` — Organization.sameAs | Potwierdzić własność profili, informacje kontaktowe i przypisanie do podmiotu lub lokalnego profilu |
| Organization ID | `https://brucleanservice.pl/#organization` | Zachować |
| Business ID | `https://brucleanservice.pl/#business` — HomeAndConstructionBusiness z parentOrganization | Zachować i opisać obsługę mobilną z Krakowa |
| Website ID | `https://brucleanservice.pl/#website` | Zachować |
| Service.provider | W nowych usługach technicznych `@id` #organization. Starsze usługi i lokalizacje zawierają osadzony HomeAndConstructionBusiness bez `@id`, np. mycie dachów i jego strona dla Skawiny | W Stage 4C uzgodnić regułę, np. #business jako wykonawca usług mobilnych, a #organization jako podmiot nadrzędny. Zweryfikować 24 strony z Service oraz powiązania publisher i sameAs |

## Niespójności do rozstrzygnięcia

- Adresy Warszawa i Kraków opisują odmienne funkcje. Strona O firmie pokazuje bazę, podczas gdy pełne dane siedziby są w stopce głównej i w Organization. Opis O firmie w llms wymienia bazę i dane rejestrowe. Przygotować jawne etykiety, aby skrót mógł zachować oba znaczenia.
- Lista miejscowości, granica administracyjna województwa i promień geograficzny nie definiują tego samego obszaru. Ustalić rzeczywiste zasady dojazdu przed zmianą danych.
- Godziny w schema nie definiują charakteru obsługi. Nie dowodzą dostępności ekipy ani czasu odpowiedzi.
- Dwa modele provider utrudniają połączenie starszych usług z główną encją. Obecne odwołania zachowano w 4B.
- Wariant formatowania telefonu jest zgodny znaczeniowo. Powtarzanie krótszej nazwy marki w ofertach i pełnej nazwy prawnej w rejestrze wymaga jawnego związku, nie mechanicznego zastępowania.
- Potwierdzić profile i adresy w źródłach zewnętrznych przed publikacją zmian Stage 4C. Nie wprowadzać dokumentów rejestrowych, polis lub certyfikatów do publicznego repozytorium.

Proponowany model po potwierdzeniu: „BruClean Service to marka BruClean Service Sp. z o.o. Siedziba rejestrowa spółki znajduje się w Warszawie, a baza operacyjna w Krakowie. Możliwość dojazdu ustalamy według lokalizacji i zakresu zgłoszenia.”

# BruClean Service — strona internetowa

Statyczna strona firmy BruClean Service z Krakowa. Serwis jest dostępny pod
adresem [brucleanservice.pl](https://brucleanservice.pl).

## Struktura

| Ścieżka | Zawartość |
| --- | --- |
| `index.html`, `o-firmie.html`, `jak-pracujemy.html` | Strona główna, informacje o firmie i opis procesu |
| `uslugi/` | 14 stron usług |
| `blog/` | 16 artykułów i indeks bloga |
| `lokalizacje/` | 6 stron lokalizacyjnych |
| `realizacje/` | 12 realizacji i katalog |
| `dla-biznesu/` | 4 strony oferty dla firm, wspólnot i zarządców |
| `css/`, `images/`, `videos/` | Style, zdjęcia oraz materiały wideo |
| `google*.html` | 2 pliki weryfikacji Google |

Łącznie repozytorium zawiera 57 strony HTML z treścią i 2 pliki weryfikacyjne.
`sitemap.xml` wymienia publiczne adresy stron, `robots.txt` zawiera dyrektywy
dla robotów i odnośnik do mapy witryny, a `llms.txt` opisuje serwis i jego treść.

## Hosting i integracje

GitHub Pages publikuje pliki statyczne z katalogu głównego gałęzi `main`.
`CNAME` określa domenę `brucleanservice.pl`. Kod przeglądarkowy wysyła zapytania
z formularza i wiadomości z czatu do endpointów `/lead` i `/chat` w Cloudflare
Workers. Kod wdrożeniowy Workera jest zarządzany poza tym repozytorium.

## Style i kontrola zmian

Strona główna ładuje lokalny `css/home.css` (Tailwind CSS 3.4.17), a pozostałe
strony ładowane przez użytkowników korzystają z lokalnego `css/tailwind.min.css`
(Tailwind CSS 3.4.19). Ikony korzystają z `css/fontawesome-subset.css`. Style
specyficzne dla stron są również zapisane w ich HTML.

Zainstaluj Node.js zgodnie z `.nvmrc` i uruchom:

```sh
npm ci
npm run check
npm run build:css
```

`npm run build:css` zapisuje pliki do porównania w `.build/css/`. Wersje obu
kompilatorów są przypięte w manifestach npm. `tailwind.config.cjs` zawiera
kolory marki i klasy przełączane przez JavaScript, a skrypt budowania przekazuje
odrębne źródła HTML dla każdej kompilacji.

`npm run check` sprawdza składnię HTML i skryptów osadzonych, zasoby oraz
odnośniki lokalne, atrybuty `alt`, JSON-LD, adresy canonical, mapę witryny
i powtarzalność kompilacji CSS. GitHub Actions uruchamia te kontrole przy PR,
z uprawnieniami tylko do odczytu zawartości.

Pliki w `css/` to działające style serwisu. Nowa konfiguracja odtwarza proces
generowania kandydatów na podstawie obecnych źródeł. Przed podłączeniem wyników
z `.build/css/` wymagane jest osobne porównanie selektorów i testy wizualne
oraz funkcjonalne.

## Realizacje

Rejestr i treści 12 realizacji są w `content/realizacje.json`. Uruchom
`npm run serve:realizacje` i otwórz `http://127.0.0.1:8766/realizacje/`,
aby obejrzeć katalog, strony i przygotowane odnośniki. Statyczny podgląd
można wygenerować przez `npm run preview:realizacje`.

`npm run build:realizacje` przygotowuje pakiet do osobnej publikacji w
`.build/realizacje-release/`. Każdy publikowany przypadek wymaga zaakceptowanego streszczenia, zgody
na użycie zdjęć, przeglądu prywatności i obu statusów publikacyjnych.
Przypisanie materiałów do wskazanego klienta lub zlecenia wymaga osobnego
potwierdzenia. Rozdział przygotowany do wydania zawiera 12 stron realizacji
i katalog; mapa witryny obejmuje 57 adresy. GitHub Pages wyklucza
`content/` i `tooling/`.


## Dla biznesu

Rozdział obejmuje ofertę dla wspólnot, zarządców i administratorów oraz
obiektów komercyjnych i przemysłowych. Wszystkie strony kierują do
istniejącego formularza wyceny. Materiał do wdrożenia po publikacji agenta
jest w `content/business-agent-v1.2.md`.

Rozszerzenie usług technicznych obejmuje osobne strony diagnostyki
nieszczelności dachu, naprawy i uszczelniania dachów oraz drobnych napraw
elewacji. Wszystkie odsyłają do istniejącego formularza wyceny.

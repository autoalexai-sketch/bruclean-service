<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  {{head}}
  <link rel="stylesheet" href="/css/tailwind.min.css?v=20261219">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Exo:wght@600;700;800&amp;family=Rubik:wght@400;500;700&amp;display=swap">
  <style>body{font-family:Rubik,sans-serif}h1,h2,h3{font-family:Exo,sans-serif}main a:not(.inline-flex){text-decoration:underline}</style>
    <link rel="stylesheet" href="/css/consent.css?v=20261225">
    <script defer src="/js/consent.js"></script>
    <script defer src="/js/stats.js"></script>
    <link rel="icon" href="/images/favicon.png" type="image/png" sizes="64x64">
</head>
<body class="bg-brand-lightBg text-brand-dark">
  <header class="bg-white border-b border-gray-200">
    <div class="max-w-7xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
      <a href="/" aria-label="BruClean Service — strona główna">
        <img src="/images/logo-header.webp" width="160" height="60" alt="BruClean Service">
      </a>
      <nav aria-label="Menu główne" class="flex flex-wrap gap-4 text-sm font-medium">
        <a href="/#oferta" class="hover:text-brand-orange">Oferta</a>
        <a href="/realizacje/" class="hover:text-brand-orange">Realizacje</a>
        <a href="/blog/">Blog</a>
        <a href="/dla-biznesu/">Dla biznesu</a>
        <a href="/#kontakt" class="hover:text-brand-orange">Kontakt</a>
      </nav>
    </div>
  </header>
  <main class="max-w-7xl mx-auto px-4 py-16 space-y-8">
    <nav aria-label="Ścieżka nawigacji" class="text-sm">{{breadcrumbs}}</nav>
    {{body}}
  </main>
  <footer class="bg-brand-dark text-white">
    <div class="max-w-7xl mx-auto px-4 py-10 flex flex-wrap gap-4">
      <a href="/">BruClean Service</a>
      <a href="/realizacje/">Realizacje</a>
      <a href="/dla-biznesu/">Dla biznesu</a>
      <a href="/#kontakt">Kontakt</a>
    </div>
      <button type="button" data-cookie-settings hidden>Ustawienia cookies</button>
  </footer>
</body>
</html>

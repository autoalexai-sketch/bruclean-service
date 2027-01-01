/* Experimental WebMCP: public, read-only tools on the homepage. */
(() => {
  "use strict";
  const origin = "https://brucleanservice.pl";
  // BEGIN GENERATED SERVICE PATHS (content/services.json)
  const paths = Object.freeze({
    "kostka": "/uslugi/mycie-kostki-brukowej.html",
    "elewacje": "/uslugi/mycie-elewacji.html",
    "dachy": "/uslugi/mycie-dachow.html",
    "okna": "/uslugi/mycie-okien.html",
    "rynny": "/uslugi/czyszczenie-rynien.html",
    "nieszczelnosci": "/uslugi/lokalizacja-nieszczelnosci-dachow.html",
    "naprawa-dachu": "/uslugi/naprawa-uszczelnianie-dachow.html",
    "naprawa-elewacji": "/uslugi/naprawa-elewacji.html",
    "renowacja": "/#oferta",
    "wysokosciowe": "/uslugi/prace-wysokosciowe.html",
    "malowanie": "/uslugi/malowanie-impregnacja.html",
    "piaskowanie": "/#oferta",
    "przemyslowe": "/uslugi/czyszczenie-przemyslowe.html",
    "sprzatanie": "/uslugi/sprzatanie-pomieszczen.html",
    "tapicerka": "/uslugi/pranie-tapicerki.html",
    "obsluga": "/dla-biznesu/",
    "ptaki": "/uslugi/zabezpieczenie-przed-ptakami.html",
    "plotki": "/uslugi/montaz-plotkow-sniegowych.html",
    "odsniezanie": "/uslugi/odsniezanie-dachow.html",
    "inne": "/#oferta"
  });
  // END GENERATED SERVICE PATHS
  const assessment = "Zakres, cena, dojazd i termin wymagają indywidualnego uzgodnienia. Nie jest to rezerwacja ani potwierdzenie dostępności.";
  const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const objectArgs = (args, keys) => args !== null && typeof args === "object" &&
    !Array.isArray(args) && Object.keys(args).every(key => keys.includes(key));
  const noArgs = { type: "object", properties: {}, additionalProperties: false };
  const error = message => ({ error: message });

  // Validate the actual shape we consume; incomplete public metadata must not expose any tools.
  const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
  const nonBlank = value => typeof value === "string" && value.trim().length > 0;
  const validPhone = value => nonBlank(value) && /^\+[1-9]\d{6,14}$/.test(value);
  const validEmail = value => nonBlank(value) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const validTime = value => typeof value === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
  const validDays = new Set(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]);

  function validBusinessMetadata(business) {
    if (!isRecord(business) || !nonBlank(business.name) || !nonBlank(business.description) ||
        !validPhone(business.telephone) || !validEmail(business.email) ||
        !Array.isArray(business.areaServed) || !business.areaServed.length ||
        !business.areaServed.every(area => isRecord(area) && nonBlank(area.name))) return false;
    const hours = business.contactPoint?.hoursAvailable;
    // The published telephone schedule uses one same-day interval for the listed weekdays.
    // Reject unsupported schedules rather than implying inaccurate availability.
    return isRecord(hours) && Array.isArray(hours.dayOfWeek) && hours.dayOfWeek.length > 0 &&
      hours.dayOfWeek.every(day => validDays.has(day)) &&
      new Set(hours.dayOfWeek).size === hours.dayOfWeek.length &&
      validTime(hours.opens) && validTime(hours.closes) && hours.opens < hours.closes;
  }

  async function register() {
    // Current API is on Document; older preview browsers used Navigator.
    const context = document.modelContext || navigator.modelContext;
    if (!context || typeof context.registerTool !== "function") return;

    // Read only approved public markup. Never read form values, storage or chat.
    const graph = [...document.querySelectorAll('script[type="application/ld+json"]')]
      .flatMap(script => {
        try { const data = JSON.parse(script.textContent); return Array.isArray(data["@graph"]) ? data["@graph"] : []; }
        catch { return []; }
      });
    const business = graph.find(node => node && node["@id"] === origin + "/#business");
    const options = [...document.querySelectorAll("#service-type option[data-usluga]")];
    const services = options.map(option => {
      const id = option.dataset.usluga;
      if (!own(paths, id)) return null;
      return {
        service_id: id,
        name: option.textContent.trim(),
        information_url: origin + paths[id],
        quote_url: origin + "/?usluga=" + encodeURIComponent(id) + "#kontakt"
      };
    });
    const hours = business?.contactPoint?.hoursAvailable;
    // Fail closed on catalog drift or missing public contact metadata.
    if (!validBusinessMetadata(business) || services.some(s => !s || !s.name) ||
        services.length !== Object.keys(paths).length ||
        new Set(services.map(s => s.service_id)).size !== services.length) return;
    const ids = services.map(s => s.service_id);
    const copy = value => JSON.parse(JSON.stringify(value));
    const area = {
      base: "Kraków",
      named_areas: business.areaServed.map(item => item.name),
      description: business.description,
      availability: assessment,
      source_url: origin + "/"
    };
    const contact = {
      company: business.name,
      telephone: business.telephone,
      email: business.email,
      telephone_hours: { days: hours.dayOfWeek, opens: hours.opens, closes: hours.closes, time_zone: "Europe/Warsaw" },
      note: "Godziny kontaktu telefonicznego nie oznaczają dostępności ekip. Bezpłatna wycena po indywidualnym uzgodnieniu.",
      quote_url: origin + "/#kontakt",
      source_url: origin + "/"
    };
    const tools = [
      {
        name: "bruclean_list_services",
        description: "List public BruClean Service offerings (Polish names), service IDs and source/quote links. Read-only; no bookings or submissions.",
        inputSchema: noArgs,
        execute: async (args = {}) => objectArgs(args, []) ? {
          services: copy(services), availability: assessment, source_url: origin + "/"
        } : error("No parameters accepted.")
      },
      {
        name: "bruclean_get_service",
        description: "Get one public service and a link that preselects it in BruClean's existing quote form. Use a service_id from bruclean_list_services. Does not open or submit forms, quote a price or confirm availability.",
        inputSchema: { type: "object", properties: { service_id: { type: "string", enum: ids } }, required: ["service_id"], additionalProperties: false },
        execute: async args => {
          if (!objectArgs(args, ["service_id"]) || !own(args, "service_id") ||
              typeof args.service_id !== "string") return error("Provide only a valid service_id.");
          const service = services.find(item => item.service_id === args.service_id);
          return service ? { ...service, availability: assessment } : error("Unknown service_id; call bruclean_list_services.");
        }
      },
      {
        name: "bruclean_get_service_area",
        description: "Return BruClean Service's published operating area. Not a travel estimate or availability guarantee.",
        inputSchema: noArgs,
        execute: async (args = {}) => objectArgs(args, []) ? copy(area) : error("No parameters accepted.")
      },
      {
        name: "bruclean_get_contact",
        description: "Return public business phone, email, phone contact hours and quote link. Does not contact the business or send a lead.",
        inputSchema: noArgs,
        execute: async (args = {}) => objectArgs(args, []) ? copy(contact) : error("No parameters accepted.")
      }
    ];
    // Each registration is isolated; missing/unsupported APIs leave the site unchanged.
    const ready = Promise.allSettled(tools.map(async tool => {
      await context.registerTool({ ...tool, annotations: { readOnlyHint: true } });
    }));
    context.waitForToolsUntil?.(ready);
    await ready;
  }
  // No network requests, user interaction or external state changes.
  void register().catch(() => {});
})();

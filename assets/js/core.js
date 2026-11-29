/* =========================================================================
   FUJ-E — Noyau du site
   - Header / footer communs (injectés sur toutes les pages)
   - Bilingue FR / EN (textes statiques : content/i18n/en.json ; contenus : champs {fr, en})
   - Chargement des contenus JSON (content/*.json, modifiables via /admin)
   - Animations : apparition au défilement, parallaxe, halos, compteurs, topographie, circuits
   ========================================================================= */
(function () {
  "use strict";

  const LANG_KEY = "fuje-lang";
  const state = {
    lang: localStorage.getItem(LANG_KEY) === "en" ? "en" : "fr",
    en: window.FUJE_EN || {}, // traduction anglaise : assets/js/i18n-en.js
    cache: {},
    listeners: [],
  };
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------------
     Icônes SVG (réutilisables)
     --------------------------------------------------------------------- */
  const ICONS = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg>',
    mountain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="m2 20 7-12 4 6 3-4 6 10H2Z"/><path d="m8 10 1.5 1.5L11 10"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>',
    recycle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 19H4.8a1.8 1.8 0 0 1-1.6-2.7L6 11.5"/><path d="M11 19h8.2a1.8 1.8 0 0 0 1.6-2.7l-1.2-2"/><path d="m14 16-3 3 3 3"/><path d="M8.3 7.8 10.4 4a1.8 1.8 0 0 1 3.2 0l3.9 6.8"/><path d="m13.4 10.2 4.1 1.1 1.1-4.1"/><path d="m4.2 10.4 4.1-1.1-1.1-4.1"/></svg>',
    battery: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2"/><path d="m11 8.5-2.5 4h3l-1 3"/></svg>',
    chip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/></svg>',
    chassis: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h18M3 16h18M6 8v8M18 8v8M6 8l6 8 6-8"/><circle cx="4" cy="5" r="1.5"/><circle cx="20" cy="5" r="1.5"/><circle cx="4" cy="19" r="1.5"/><circle cx="20" cy="19" r="1.5"/></svg>',
    wind: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h16a3 3 0 1 1-3 3"/><path d="M3 16h7"/></svg>',
    thermo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M10 13.5V4a2 2 0 1 1 4 0v9.5a4 4 0 1 1-4 0Z"/><path d="M12 9v7"/><path d="M18 5h3M18 9h3"/></svg>',
    sim: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/><path d="m5 13 4-4 3 3 4-5 3 3"/></svg>',
    megaphone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 11v2a2 2 0 0 0 2 2h2l5 4V5L7 9H5a2 2 0 0 0-2 2Z"/><path d="M16 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
    flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4"/><path d="M5 4h13l-2.5 4L18 12H5"/><path d="M9 4v8M13 4v8" opacity=".5"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2a5 5 0 0 1 5.5 4.8"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/><path d="M12 14v4M8 21h8M9 18h6"/></svg>',
    lightbulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 22s7-6.4 7-12a7 7 0 1 0-14 0c0 5.6 7 12 7 12Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg>',
    handshake: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m11 17 2 2a1.4 1.4 0 0 0 2-2"/><path d="m14 14 2.5 2.5a1.4 1.4 0 0 0 2-2L15 11l-1.4.9a2 2 0 0 1-2.4-.3l-.2-.2a1.6 1.6 0 0 1 .1-2.3L14 6.5"/><path d="M21 13 18 4l-4 2.5"/><path d="M3 13 6 4l5 2"/><path d="m7 15 2 2a1.4 1.4 0 0 0 2-2l-2.5-2.5"/></svg>',
    euro: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M18 6.5A7 7 0 1 0 18 17.5"/><path d="M4 10h10M4 14h10"/></svg>',
    tool: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.5-.5-.5-2.5 2.6-2.6Z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4V21H3V9.5Zm6.5 0h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.3 0-2.9-1.8-2.9s-2.1 1.4-2.1 2.8V21h-4V9.5Z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 2h-3.4v13.4a3 3 0 1 1-3-3c.3 0 .6 0 .9.1V9a6.4 6.4 0 1 0 5.5 6.4V8.7a7.9 7.9 0 0 0 4.6 1.5V6.8a4.6 4.6 0 0 1-4.6-4.6Z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.2c-.3 0-1.3-.2-2.5-.2-2.5 0-4.2 1.5-4.2 4.3v2.2H7.5V12h2.8v10H14V12h2.8l.4-3.5H14Z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 8.2a3 3 0 0 0-2.1-2.1C18 5.6 12 5.6 12 5.6s-6 0-7.9.5A3 3 0 0 0 2 8.2 31 31 0 0 0 1.6 12 31 31 0 0 0 2 15.8a3 3 0 0 0 2.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 0 0 2.1-2.1c.4-1.2.4-3.8.4-3.8s0-2.6-.4-3.8ZM10 15V9l5.2 3L10 15Z"/></svg>',
    helloasso: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M9 15.5a4 4 0 0 0 6 0"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>',
  };

  const FLAGS = {
    fr: '<svg viewBox="0 0 3 2" preserveAspectRatio="none" aria-hidden="true"><rect width="1" height="2" fill="#0055A4"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#EF4135"/></svg>',
    en: '<svg viewBox="0 0 60 30" preserveAspectRatio="none" aria-hidden="true"><clipPath id="ukc"><path d="M0 0v30h60V0z"/></clipPath><clipPath id="ukt"><path d="M30 15h30v15zv15H0zH0V0zV0h30z"/></clipPath><g clip-path="url(#ukc)"><path d="M0 0v30h60V0z" fill="#012169"/><path d="m0 0 60 30m0-30L0 30" stroke="#fff" stroke-width="6"/><path d="m0 0 60 30m0-30L0 30" clip-path="url(#ukt)" stroke="#C8102E" stroke-width="4"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#C8102E" stroke-width="6"/></g></svg>',
  };

  /* ---------------------------------------------------------------------
     Helpers
     --------------------------------------------------------------------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (str) => String(str ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /** Retourne la valeur traduite d'un champ de contenu {fr, en} (ou une chaîne simple). */
  function tr(field) {
    if (field == null) return "";
    if (typeof field === "string" || typeof field === "number") return String(field);
    return field[state.lang] || field.fr || field.en || "";
  }
  /** Libellé d'interface : FR par défaut, EN depuis content/i18n/en.json. */
  function L(key, fr) {
    if (state.lang === "en" && state.en[key] != null) return state.en[key];
    return fr;
  }
  function formatDate(iso, opts = { month: "long", year: "numeric" }) {
    if (!iso) return "";
    const d = new Date(iso);
    if (isNaN(d)) return iso;
    return d.toLocaleDateString(state.lang === "en" ? "en-GB" : "fr-FR", opts);
  }

  /* ---------------------------------------------------------------------
     Coordonnées de l'association (à modifier ici)
     --------------------------------------------------------------------- */
  const SITE = {
    email: "fuje@estaca.eu",
    socials: [
      // Remplacez « # » par l'adresse de chaque réseau
      { name: "Instagram", icon: "instagram", url: "https://www.instagram.com/fuje_estaca" },
      { name: "TikTok", icon: "tiktok", url: "https://www.tiktok.com/@fuje_estaca" },
      { name: "LinkedIn", icon: "linkedin", url: "https://www.linkedin.com/company/fuj-e/?viewAsMember=true" },
      { name: "Facebook", icon: "facebook", url: "https://www.facebook.com/people/FUJ-E/61573528456765/" },
      { name: "HelloAsso", icon: "helloasso", url: "https://www.helloasso.com/associations/initiation-a-la-technique-et-au-developpement/collectes/fuj-e" },
      { name: "Tous nos liens", icon: "link", url: "https://avely.me/fuje" },
    ],
  };
  /* ---------------------------------------------------------------------
     Header & footer communs
     --------------------------------------------------------------------- */
  const NAV = [
    { id: "home", href: "index.html", fr: "Accueil", key: "nav.home" },
    { id: "association", href: "association.html", fr: "L'association", key: "nav.association" },
    { id: "projet", href: "projet.html", fr: "Notre projet", key: "nav.project" },
    { id: "equipe", href: "equipe.html", fr: "Notre équipe", key: "nav.team" },
    { id: "newsletters", href: "newsletters.html", fr: "Newsletters", key: "nav.newsletters" },
  ];

  const RIDGE_PATH = "M0 70 L80 40 L120 52 L190 10 L250 46 L300 30 L360 58 L430 22 L470 38 L540 4 L610 48 L660 34 L720 60 L790 26 L850 44 L910 14 L980 50 L1040 36 L1100 56 L1170 20 L1230 42 L1300 30 L1360 54 L1440 24 L1440 80 L0 80 Z";

  function buildHeader() {
    const page = document.body.dataset.page || "";
    const host = document.getElementById("site-header");
    if (!host) return;
    const solid = document.body.dataset.header === "solid" ? " is-solid" : "";
    host.outerHTML = `
<a class="skip-link" href="#main" data-i18n="a11y.skip">Aller au contenu</a>
<header class="site-header${solid}" id="site-header">
  <div class="container hdr-inner">
    <a class="brand" href="index.html" aria-label="FUJ-E — Accueil">
      <img src="assets/img/brand/logo-fuje-blanc.png" alt="FUJ-E" width="160" height="40">
    </a>
    <nav class="main-nav" id="main-nav" aria-label="Navigation principale">
      <ul>
        ${NAV.map((n) => `<li><a href="${n.href}" data-i18n="${n.key}"${n.id === page ? ' aria-current="page"' : ""}>${n.fr}</a></li>`).join("")}
      </ul>
      <div class="nav-mobile-extra">
        <a class="btn btn-volt" href="contact.html?sujet=rejoindre"><span data-i18n="cta.joinUs">Nous rejoindre</span>${ICONS.arrow}</a>
        <svg class="ridge" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true"><path d="${RIDGE_PATH}" fill="none" stroke="#407AE8" stroke-width="2"/></svg>
      </div>
    </nav>
    <div class="hdr-actions">
      <div class="lang-switch" role="group" aria-label="Langue / Language">
        <button type="button" data-lang="fr" aria-pressed="${state.lang === "fr"}" title="Français" aria-label="Français">${FLAGS.fr}</button>
        <button type="button" data-lang="en" aria-pressed="${state.lang === "en"}" title="English" aria-label="English">${FLAGS.en}</button>
      </div>
      <a class="btn btn-volt btn-sm btn-join" href="contact.html?sujet=rejoindre" data-i18n="cta.joinUs">Nous rejoindre</a>
      <button class="burger" type="button" aria-expanded="false" aria-controls="main-nav" aria-label="Menu"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>`;

    const header = $(".site-header");
    const burger = $(".burger", header);
    const nav = $("#main-nav");
    const closeNav = () => {
      burger.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
      document.body.classList.remove("nav-open");
    };
    burger.addEventListener("click", () => {
      const open = burger.getAttribute("aria-expanded") !== "true";
      burger.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("nav-open", open);
    });
    $$("a", nav).forEach((a) => a.addEventListener("click", closeNav));
    document.addEventListener("keydown", (e) => e.key === "Escape" && closeNav());
    window.addEventListener("resize", () => window.innerWidth > 1180 && closeNav());

    $$(".lang-switch button", header).forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));

    // En-tête évolutif au défilement
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function buildFooter() {
    const host = document.getElementById("site-footer");
    if (!host) return;
    const email = SITE.email;
    host.outerHTML = `
<footer class="site-footer" id="site-footer">
  <div class="container ft-main">
    <div class="ft-brand">
      <a href="index.html" aria-label="FUJ-E — Accueil"><img class="logo" src="assets/img/brand/logo-fuje-blanc.png" alt="FUJ-E" width="184" height="46"></a>
      <p data-i18n="footer.tagline">L'équipe étudiante qui fait entrer l'électrique dans le Championnat de France de la Montagne. 100 % électrique, 100 % étudiant.</p>
      <div class="estaca"><img src="assets/img/brand/logo-estaca-blanc.png" alt="ESTACA" width="90" height="30"><span data-i18n="footer.estaca">Association de l'ESTACA – Campus de Laval</span></div>
    </div>
    <div>
      <h3 data-i18n="footer.nav">Navigation</h3>
      <ul class="ft-links">
        ${NAV.slice(0, 4).map((n) => `<li><a href="${n.href}" data-i18n="${n.key}">${n.fr}</a></li>`).join("")}
        <li><a href="partenaires.html" data-i18n="nav.partners">Partenaires</a></li>
      </ul>
    </div>
    <div>
      <h3 data-i18n="footer.journal">Le Journal</h3>
      <ul class="ft-links">
        <li><a href="newsletters.html" data-i18n="footer.allNewsletters">Toutes les newsletters</a></li>
        <li><a href="newsletters.html#archives" data-i18n="footer.archives">Archives</a></li>
        <li><a href="contact.html" data-i18n="footer.contactForm">Formulaire de contact</a></li>
        <li><a href="partenaires.html#devenir-partenaire" data-i18n="cta.becomePartner">Devenir partenaire</a></li>
      </ul>
      <h3 class="mt-2" data-i18n="footer.follow">Nous suivre</h3>
      <div class="socials" data-socials></div>
    </div>
    <div class="ft-contact">
      <h3 data-i18n="footer.contact">Contact</h3>
      <a class="mail" href="mailto:${esc(email)}">${esc(email)}</a>
      <p data-i18n="footer.joinText">Étudiant·e de l'ESTACA ? L'aventure recrute chaque année dans tous les pôles.</p>
      <a class="btn btn-volt btn-sm" href="contact.html?sujet=rejoindre"><span data-i18n="cta.joinTeam">Rejoindre l'équipe</span>${ICONS.arrow}</a>
    </div>
  </div>
  <div class="container ft-bottom">
    <span>© <span data-year></span> FUJ-E – <span data-i18n="footer.rights">Tous droits réservés.</span></span>
    <nav aria-label="Liens légaux">
      <a href="mentions-legales.html" data-i18n="footer.legal">Mentions légales</a>
      <a href="confidentialite.html" data-i18n="footer.privacy">Politique de confidentialité</a>
    </nav>
  </div>
</footer>`;
    $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
    renderSocials();
    applyI18n();
  }

  /** Rend les icônes de réseaux sociaux dans tous les conteneurs [data-socials]. */
  function renderSocials() {
    const list = SITE.socials;
    $$("[data-socials]").forEach((box) => {
      box.innerHTML = list
        .map((s) => {
          const ph = !s.url || s.url === "#";
          return `<a href="${esc(ph ? "#" : s.url)}" ${ph ? 'class="is-placeholder" title="Lien à compléter dans content/site.json"' : 'target="_blank" rel="noopener"'} aria-label="${esc(s.name)}">${ICONS[s.icon] || ICONS.link}</a>`;
        })
        .join("");
    });
  }

  /* ---------------------------------------------------------------------
     Langue
     --------------------------------------------------------------------- */
  function applyI18n(root = document) {
    $$("[data-i18n]", root).forEach((el) => {
      if (el.dataset.fr === undefined) el.dataset.fr = el.innerHTML;
      const key = el.dataset.i18n;
      el.innerHTML = state.lang === "en" && state.en[key] != null ? state.en[key] : el.dataset.fr;
    });
    $$("[data-i18n-attr]", root).forEach((el) => {
      el.dataset.i18nAttr.split(";").forEach((pair) => {
        const [attr, key] = pair.split(":").map((s) => s.trim());
        const store = "fr" + attr.replace(/[^a-z]/gi, "");
        if (el.dataset[store] === undefined) el.dataset[store] = el.getAttribute(attr) || "";
        el.setAttribute(attr, state.lang === "en" && state.en[key] != null ? state.en[key] : el.dataset[store]);
      });
    });
  }

  async function setLang(lang) {
    state.lang = lang === "en" ? "en" : "fr";
    localStorage.setItem(LANG_KEY, state.lang);
    document.documentElement.lang = state.lang;
    $$(".lang-switch button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === state.lang)));
    const t = document.body.dataset.titleKey;
    if (t) {
      if (!document.body.dataset.frTitle) document.body.dataset.frTitle = document.title;
      document.title = state.lang === "en" && state.en[t] ? state.en[t] : document.body.dataset.frTitle;
    }
    applyI18n();
    state.listeners.forEach((fn) => { try { fn(state.lang); } catch (e) { console.error(e); } });
  }
  /** Enregistre une fonction de rendu, rappelée à chaque changement de langue. */
  function onLang(fn) { state.listeners.push(fn); fn(state.lang); }

  /* ---------------------------------------------------------------------
     Animations
     --------------------------------------------------------------------- */
  let revealObserver;
  function initReveal(root = document) {
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => entries.forEach((en) => {
          if (en.isIntersecting) { en.target.classList.add("is-in"); revealObserver.unobserve(en.target); }
        }),
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
      );
    }
    $$("[data-reveal]:not(.is-in)", root).forEach((el) => {
      if (el.dataset.delay) el.style.setProperty("--d", el.dataset.delay + "s");
      if (reduceMotion) el.classList.add("is-in"); else revealObserver.observe(el);
    });
    $$("[data-stagger]", root).forEach((parent) => {
      const step = parseFloat(parent.dataset.stagger) || 0.08;
      Array.from(parent.children).forEach((c, i) => { if (c.hasAttribute("data-reveal")) c.style.setProperty("--d", (i * step).toFixed(2) + "s"); });
    });
  }

  function initParallax() {
    const els = $$("[data-parallax]");
    if (!els.length || reduceMotion || window.matchMedia("(pointer: coarse)").matches) return; // pas de parallaxe sur mobile
    let ticking = false;
    const update = () => {
      const vh = window.innerHeight;
      els.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        const speed = parseFloat(el.dataset.parallax) || 0.2;
        const offset = (r.top + r.height / 2 - vh / 2) * -speed;
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
      ticking = false;
    };
    window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
    update();
  }

  function initGlowCards(root = document) {
    $$(".glow-card", root).forEach((c) => {
      if (c.dataset.glow) return;
      c.dataset.glow = "1";
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty("--mx", e.clientX - r.left + "px");
        c.style.setProperty("--my", e.clientY - r.top + "px");
      });
    });
    // Inclinaison 3D légère (cartes membres)
    if (reduceMotion) return;
    $$("[data-tilt]", root).forEach((wrap) => {
      if (wrap.dataset.tiltInit) return;
      wrap.dataset.tiltInit = "1";
      const card = wrap.firstElementChild;
      wrap.addEventListener("pointermove", (e) => {
        const r = wrap.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-6px)`;
      });
      wrap.addEventListener("pointerleave", () => (card.style.transform = ""));
    });
  }

  function initCounters(root = document) {
    const els = $$("[data-count]", root);
    if (!els.length) return;
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      const el = en.target;
      const target = parseFloat(el.dataset.count);
      const dec = (el.dataset.count.split(".")[1] || "").length;
      const sep = el.dataset.sep === "" ? "" : " ";
      const fmt = (v) => v.toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, sep).replace(".", state.lang === "fr" ? "," : ".");
      if (reduceMotion) { el.textContent = fmt(target); return; }
      const t0 = performance.now(), dur = 1800;
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 4);
        el.textContent = fmt(target * eased);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }), { threshold: 0.5 });
    els.forEach((el) => io.observe(el));
  }

  /* Lignes topographiques (courbes de niveau générées, rappelant les tracés de circuits) */
  function makeNoise(seed) {
    let s = seed * 9301 + 49297;
    const rand = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const size = 64, grid = [];
    for (let i = 0; i < size * size; i++) grid.push(rand());
    const lerp = (a, b, t) => a + (b - a) * t;
    const smooth = (t) => t * t * (3 - 2 * t);
    const at = (x, y) => grid[((y % size) + size) % size * size + (((x % size) + size) % size)];
    const noise = (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), xf = smooth(x - xi), yf = smooth(y - yi);
      return lerp(lerp(at(xi, yi), at(xi + 1, yi), xf), lerp(at(xi, yi + 1), at(xi + 1, yi + 1), xf), yf);
    };
    return (x, y) => noise(x, y) * 0.6 + noise(x * 2.1 + 17, y * 2.1 + 9) * 0.28 + noise(x * 4.3 + 5, y * 4.3 + 31) * 0.12;
  }
  function drawTopo(canvas) {
    const parent = canvas.parentElement;
    const w = parent.offsetWidth, h = parent.offsetHeight;
    if (!w || !h) return;
    if (canvas._w === w && Math.abs((canvas._h || 0) - h) < 150) return; // déjà dessiné à cette taille
    canvas._w = w; canvas._h = h;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = w * dpr; canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    const noise = makeNoise(parseInt(canvas.dataset.seed || "7", 10));
    const cell = 14, cols = Math.ceil(w / cell) + 1, rows = Math.ceil(h / cell) + 1, scale = 0.0042 * (parseFloat(canvas.dataset.scale) || 1);
    const v = new Float32Array(cols * rows);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) v[j * cols + i] = noise(i * cell * scale, j * cell * scale);
    const levels = parseInt(canvas.dataset.levels || "14", 10);
    const color = canvas.dataset.color || "64,122,232";
    for (let l = 1; l < levels; l++) {
      const th = 0.12 + (l / levels) * 0.76;
      const major = l % 4 === 0;
      ctx.strokeStyle = `rgba(${color},${major ? 0.22 : 0.09})`;
      ctx.lineWidth = major ? 1.2 : 0.8;
      ctx.beginPath();
      for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
        const a = v[j * cols + i], b = v[j * cols + i + 1], c = v[(j + 1) * cols + i + 1], d = v[(j + 1) * cols + i];
        const idx = (a > th ? 8 : 0) | (b > th ? 4 : 0) | (c > th ? 2 : 0) | (d > th ? 1 : 0);
        if (idx === 0 || idx === 15) continue;
        const x = i * cell, y = j * cell;
        const t = (p, q) => (th - p) / (q - p);
        const top = [x + cell * t(a, b), y], right = [x + cell, y + cell * t(b, c)], bottom = [x + cell * t(d, c), y + cell], left = [x, y + cell * t(a, d)];
        const seg = (p, q) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };
        switch (idx) {
          case 1: case 14: seg(left, bottom); break;
          case 2: case 13: seg(bottom, right); break;
          case 3: case 12: seg(left, right); break;
          case 4: case 11: seg(top, right); break;
          case 5: seg(left, top); seg(bottom, right); break;
          case 6: case 9: seg(top, bottom); break;
          case 7: case 8: seg(left, top); break;
          case 10: seg(left, bottom); seg(top, right); break;
        }
      }
      ctx.stroke();
    }
  }
  function initTopo() {
    const canvases = $$("canvas[data-topo]");
    if (!canvases.length) return;
    // Dessin paresseux : chaque canevas n'est calculé qu'à l'approche de l'écran
    const seen = new Set();
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { seen.add(e.target); drawTopo(e.target); }
    }), { rootMargin: "300px 0px" });
    canvases.forEach((c) => io.observe(c));
    let t, lastW = window.innerWidth;
    window.addEventListener("resize", () => {
      if (window.innerWidth === lastW) return; // ignore les variations de hauteur (barre d'adresse mobile)
      lastW = window.innerWidth;
      clearTimeout(t); t = setTimeout(() => seen.forEach(drawTopo), 300);
    });
  }

  /* Pistes de circuit électronique animées */
  function initCircuits() {
    $$("[data-circuit]").forEach((host, k) => {
      const w = 600, h = 400;
      let seed = (k + 3) * 977;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      let paths = "", nodes = "", pulses = "";
      for (let n = 0; n < 9; n++) {
        let x = Math.round(rnd() * w), y = Math.round(rnd() * h);
        let d = `M${x} ${y}`;
        for (let s = 0; s < 4; s++) {
          const dir = Math.floor(rnd() * 4);
          const len = 40 + rnd() * 120;
          if (dir === 0) x += len; else if (dir === 1) y += len; else if (dir === 2) { x += len * 0.7; y += len * 0.7; } else { x += len * 0.7; y -= len * 0.7; }
          d += ` L${Math.round(x)} ${Math.round(y)}`;
        }
        paths += `<path d="${d}"/>`;
        if (n % 2 === 0) pulses += `<path class="pulse" d="${d}" style="animation-delay:${(rnd() * 5).toFixed(2)}s"/>`;
        nodes += `<circle cx="${Math.round(x)}" cy="${Math.round(y)}" r="3.5"/>`;
      }
      host.innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${paths}${reduceMotion ? "" : pulses}${nodes}</svg>`;
    });
  }

  /* ---------------------------------------------------------------------
     Modale & visionneuse
     --------------------------------------------------------------------- */
  function openModal(html) {
    let m = $("#modal");
    if (!m) {
      m = document.createElement("div");
      m.id = "modal"; m.className = "modal";
      m.innerHTML = '<div class="modal-backdrop" data-close></div><div class="modal-dialog" role="dialog" aria-modal="true" tabindex="-1"><button class="modal-close" data-close aria-label="Fermer">✕</button><div class="modal-body"></div></div>';
      document.body.appendChild(m);
      m.addEventListener("click", (e) => e.target.closest("[data-close]") && closeModal());
      document.addEventListener("keydown", (e) => e.key === "Escape" && closeModal());
    }
    m._last = document.activeElement;
    $(".modal-body", m).innerHTML = html;
    m.classList.add("is-open");
    document.body.style.overflow = "hidden";
    $(".modal-dialog", m).focus();
  }
  function closeModal() {
    const m = $("#modal");
    if (!m || !m.classList.contains("is-open")) return;
    m.classList.remove("is-open");
    document.body.style.overflow = "";
    m._last && m._last.focus && m._last.focus();
  }

  function lightbox(items, index = 0) {
    let lb = $("#lightbox");
    if (!lb) {
      lb = document.createElement("div");
      lb.id = "lightbox"; lb.className = "lightbox"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true");
      lb.innerHTML = '<figure><img alt=""><figcaption class="lb-cap"></figcaption></figure><button class="lb-close" aria-label="Fermer">✕</button><button class="lb-prev" aria-label="Précédent">‹</button><button class="lb-next" aria-label="Suivant">›</button>';
      document.body.appendChild(lb);
      lb.addEventListener("click", (e) => {
        if (e.target === lb || e.target.closest(".lb-close")) lb.close();
        if (e.target.closest(".lb-prev")) lb.go(-1);
        if (e.target.closest(".lb-next")) lb.go(1);
      });
      document.addEventListener("keydown", (e) => {
        if (!lb.classList.contains("is-open")) return;
        if (e.key === "Escape") lb.close(); if (e.key === "ArrowLeft") lb.go(-1); if (e.key === "ArrowRight") lb.go(1);
      });
      lb.close = () => { lb.classList.remove("is-open"); document.body.style.overflow = ""; };
      lb.go = (d) => { lb.i = (lb.i + d + lb.items.length) % lb.items.length; lb.show(); };
      lb.show = () => { const it = lb.items[lb.i]; $("img", lb).src = it.src; $("img", lb).alt = it.caption || ""; $(".lb-cap", lb).textContent = it.caption || ""; };
    }
    lb.items = items; lb.i = index; lb.show();
    lb.classList.add("is-open"); document.body.style.overflow = "hidden";
    $(".lb-close", lb).focus();
  }

  /* ---------------------------------------------------------------------
     Mini-convertisseur Markdown (contenus des newsletters & actualités)
     --------------------------------------------------------------------- */
  function md(src) {
    if (!src) return "";
    const inline = (s) => esc(s)
      .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1" loading="lazy">')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => `<a href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
    const lines = src.replace(/\r/g, "").split("\n");
    let html = "", list = null, para = [];
    const flushP = () => { if (para.length) { html += `<p>${inline(para.join(" "))}</p>`; para = []; } };
    const flushL = () => { if (list) { html += `<${list.t}>${list.items.map((i) => `<li>${inline(i)}</li>`).join("")}</${list.t}>`; list = null; } };
    for (const raw of lines) {
      const line = raw.trimEnd();
      let m;
      if (!line.trim()) { flushP(); flushL(); continue; }
      if ((m = line.match(/^(#{1,4})\s+(.*)$/))) { flushP(); flushL(); const lvl = Math.min(4, m[1].length + 1); html += `<h${lvl}>${inline(m[2])}</h${lvl}>`; continue; }
      if ((m = line.match(/^>\s?(.*)$/))) { flushP(); flushL(); html += `<blockquote>${inline(m[1])}</blockquote>`; continue; }
      if ((m = line.match(/^\s*[-*•]\s+(.*)$/))) { flushP(); if (!list || list.t !== "ul") { flushL(); list = { t: "ul", items: [] }; } list.items.push(m[1]); continue; }
      if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) { flushP(); if (!list || list.t !== "ol") { flushL(); list = { t: "ol", items: [] }; } list.items.push(m[1]); continue; }
      if ((m = line.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/))) { flushP(); flushL(); html += `<figure><img src="${m[2]}" alt="${esc(m[1])}" loading="lazy">${m[1] ? `<figcaption>${esc(m[1])}</figcaption>` : ""}</figure>`; continue; }
      flushL(); para.push(line.trim());
    }
    flushP(); flushL();
    return html;
  }

  /* ---------------------------------------------------------------------
     Démarrage
     --------------------------------------------------------------------- */
  async function boot() {
    document.documentElement.lang = state.lang;
    buildHeader();
    buildFooter();
    // Remplace les icônes déclarées par <i data-icon="bolt"></i>
    $$("[data-icon]").forEach((el) => (el.innerHTML = ICONS[el.dataset.icon] || ""));
    $$("[data-ridge]").forEach((el) => {
      el.innerHTML = `<svg class="ridge-bottom" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true"><path d="${RIDGE_PATH}"/><path class="edge" d="${RIDGE_PATH.replace(/ L1440 80 L0 80 Z$/, "")}"/></svg>`;
    });
    await setLang(state.lang);
    initReveal();
    initParallax();
    initGlowCards();
    initCounters();
    initTopo();
    initCircuits();
    keepBrandTogether(document.body);
    new MutationObserver((muts) => muts.forEach((m) => m.addedNodes.forEach((nd) => keepBrandTogether(nd.nodeType === 3 ? nd.parentNode : nd))))
      .observe(document.body, { childList: true, subtree: true });
    state.ready = true;
    document.dispatchEvent(new CustomEvent("fuje:ready"));
  }

  /** Empêche le retour à la ligne au milieu de « FUJ-E » (insère un « word joiner » invisible après le tiret). */
  function keepBrandTogether(root) {
    if (!root || !root.nodeType) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = w.nextNode())) {
      if (node.nodeValue.indexOf("FUJ-E") !== -1) node.nodeValue = node.nodeValue.replace(/FUJ-E/g, "FUJ-\u2060E");
    }
  }

  window.FUJE = {
    state, ICONS, $, $$, esc, tr, L, formatDate, onLang, setLang, applyI18n,
    initReveal, initGlowCards, initCounters, openModal, closeModal, lightbox, md,
    SITE, renderSocials, RIDGE_PATH, reduceMotion,
  };

  // Les scripts « defer » s'exécutent avant DOMContentLoaded : on attend que tous soient chargés
  if (document.readyState === "complete") boot();
  else document.addEventListener("DOMContentLoaded", boot);
})();

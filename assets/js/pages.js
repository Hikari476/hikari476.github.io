/* =========================================================================
   FUJ-E — Interactions des pages (le contenu est écrit directement dans les
   fichiers HTML : rien n'est chargé depuis d'autres fichiers).
   ========================================================================= */
(function () {
"use strict";
function initPages() {
  const F = window.FUJE;
  const { $, $$, esc, tr, L, onLang } = F;
  const params = new URLSearchParams(location.search);

  /* ---------------------------------------------------------------------
     Équipe : filtre par pôle
     --------------------------------------------------------------------- */
  const teamFilters = $("[data-team-filters]");
  if (teamFilters) {
    teamFilters.addEventListener("click", (e) => {
      const b = e.target.closest("[data-p]");
      if (!b) return;
      const p = b.dataset.p;
      $$("[data-p]", teamFilters).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      $$("[data-team] .member").forEach((m) => { m.hidden = p !== "all" && m.dataset.pole !== p; });
    });
  }

  /* ---------------------------------------------------------------------
     Carrousel des partenaires : flèches + glisser à la souris
     --------------------------------------------------------------------- */
  $$("[data-partners-marquee]").forEach((box) => {
    const track = $(".carousel-track", box), prev = $(".c-prev", box), next = $(".c-next", box);
    if (!track) return;
    const update = () => { prev.disabled = track.scrollLeft < 5; next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 5; };
    const step = () => Math.max(220, track.clientWidth * 0.8);
    prev.addEventListener("click", () => track.scrollBy({ left: -step() }));
    next.addEventListener("click", () => track.scrollBy({ left: step() }));
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    let down = false, startX = 0, startL = 0, moved = false;
    track.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; moved = false; startX = e.clientX; startL = track.scrollLeft; });
    window.addEventListener("pointermove", (e) => { if (!down) return; const dx = e.clientX - startX; if (Math.abs(dx) > 5) { moved = true; track.classList.add("is-dragging"); } track.scrollLeft = startL - dx; });
    window.addEventListener("pointerup", () => { if (!down) return; down = false; track.classList.remove("is-dragging"); });
    track.addEventListener("click", (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
    update();
  });

  /* Galerie des newsletters : agrandissement des photos */
  $$("[data-gallery]").forEach((gal) => {
    const btns = $$("[data-g]", gal);
    btns.forEach((b, i) => b.addEventListener("click", () => F.lightbox(btns.map((x) => ({ src: x.dataset.g, caption: $("img", x).alt })), i)));
  });

  /* ---------------------------------------------------------------------
     Formulaire de contact : ouvre la messagerie du visiteur avec le message
     pré-rempli (aucune donnée n'est envoyée ni conservée par le site).
     --------------------------------------------------------------------- */
  const form = $("#contact-form");
  if (form) {
    const subject = params.get("sujet");
    if (subject && [...form.subject.options].some((o) => o.value === subject)) form.subject.value = subject;
    const status = $(".form-status", form);
    const setErr = (name, msg) => { const e = form.querySelector(`[data-err="${name}"]`); if (e) e.textContent = msg || ""; };
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      status.className = "form-status";
      let ok = true;
      ["name", "message"].forEach((n) => setErr(n, ""));
      if (!form.name.value.trim()) { setErr("name", L("form.errName", "Merci d'indiquer votre nom.")); ok = false; }
      if (form.message.value.trim().length < 10) { setErr("message", L("form.errMessage", "Votre message est un peu court.")); ok = false; }
      if (!ok) return;
      const subj = form.subject.options[form.subject.selectedIndex].text;
      const body = `${form.message.value}\n\n— ${form.name.value}${form.org.value ? " (" + form.org.value + ")" : ""}`;
      location.href = `mailto:${F.SITE.email}?subject=${encodeURIComponent("[Site FUJ-E] " + subj)}&body=${encodeURIComponent(body)}`;
      status.className = "form-status ok";
      status.textContent = L("form.mailto", "Votre logiciel de messagerie va s'ouvrir avec votre message pré-rempli.");
    });
  }
  /* ---------------------------------------------------------------------
     Plan technique interactif (page projet)
     --------------------------------------------------------------------- */
  const bp = $("[data-blueprint]");
  if (bp) {
    const SPOTS = [
      { id: "motor", x: 50, y: 22, tag: { fr: "Propulsion", en: "Powertrain" }, title: { fr: "Moteur électrique", en: "Electric motor" },
        text: { fr: "Un moteur synchrone à aimants permanents issu d'une Tesla Model 3, fourni par notre partenaire GPA : haut rendement, couple disponible dès les bas régimes.", en: "A permanent-magnet synchronous motor from a Tesla Model 3, supplied by our partner GPA: high efficiency, torque available from low revs." },
        facts: [[{ fr: "Puissance", en: "Power" }, "220 kW / 300 ch"], [{ fr: "Origine", en: "Origin" }, { fr: "Réemploi (Tesla Model 3)", en: "Reused (Tesla Model 3)" }], [{ fr: "Contrôleur", en: "Controller" }, "T-2C (EV Controls)"]] },
      { id: "battery", x: 68, y: 50, tag: { fr: "Énergie", en: "Energy" }, title: { fr: "Batteries de seconde vie", en: "Second-life batteries" },
        text: { fr: "Des modules batteries de Volkswagen Passat GTE et Tiguan, réemployés dans des caissons étanches et isolés conçus par l'équipe. Le BMS Vero Electric en assure la surveillance en temps réel.", en: "Battery modules from Volkswagen Passat GTE and Tiguan, reused in sealed, insulated boxes designed by the team. The Vero Electric BMS monitors them in real time." },
        facts: [[{ fr: "Capacité", en: "Capacity" }, "20 kWh"], [{ fr: "Gestion", en: "Management" }, "BMS Vero Electric"], [{ fr: "Recharge", en: "Charging" }, { fr: "Chargeur Brusa", en: "Brusa charger" }]] },
      { id: "lv", x: 34, y: 50, tag: { fr: "Électronique", en: "Electronics" }, title: { fr: "Basse tension & contrôle", en: "Low voltage & control" },
        text: { fr: "Le calculateur véhicule MoTeC orchestre l'ensemble via bus CAN. L'IMD Bender surveille l'isolement et alerte pilote et commissaires par LEDs, conformément au règlement FIA.", en: "The MoTeC vehicle control unit orchestrates everything via CAN bus. The Bender IMD monitors insulation and alerts the driver and marshals with LEDs, in line with FIA rules." },
        facts: [[{ fr: "VCU", en: "VCU" }, "MoTeC M150EV"], [{ fr: "Réseau", en: "Network" }, "CAN"], [{ fr: "Sécurité", en: "Safety" }, "IMD Bender"]] },
      { id: "thermal", x: 50, y: 36, tag: { fr: "Thermique", en: "Thermal" }, title: { fr: "Gestion thermique", en: "Thermal management" },
        text: { fr: "Plaques froides pour les batteries, pompes, compresseur Sanden, échangeurs et condenseur : le pôle Thermique conçoit tout le circuit de refroidissement.", en: "Cold plates for the batteries, pumps, Sanden compressor, heat exchangers and condenser: the Thermal division designs the entire cooling circuit." },
        facts: [[{ fr: "Batteries", en: "Batteries" }, { fr: "Plaques froides", en: "Cold plates" }], [{ fr: "Compresseur", en: "Compressor" }, "Sanden"], [{ fr: "Sécurité", en: "Safety" }, { fr: "Protection incendie FIA", en: "FIA fire protection" }]] },
      { id: "chassis", x: 24, y: 70, tag: { fr: "Structure", en: "Structure" }, title: { fr: "Châssis tubulaire", en: "Tubular chassis" },
        text: { fr: "Un châssis tubulaire homologué FFSA, entièrement démonté, sablé et repeint, puis numérisé en 3D pour concevoir les supports du moteur et des batteries.", en: "An FFSA-homologated tubular chassis, fully stripped, sandblasted and repainted, then 3D-scanned to design the motor and battery mounts." },
        facts: [[{ fr: "Homologation", en: "Homologation" }, "FFSA"], [{ fr: "Masse visée", en: "Target weight" }, "900 kg"], [{ fr: "Conception", en: "Design" }, "3DEXPERIENCE / CATIA"]] },
      { id: "aero", x: 50, y: 6, tag: { fr: "Aérodynamique", en: "Aerodynamics" }, title: { fr: "Carrosserie & aileron", en: "Bodywork & wing" },
        text: { fr: "Carrosserie de Peugeot 207 Spider restaurée et aileron arrière à deux éléments optimisé en CFD sous Ansys : environ 520 N d'appui à 100 km/h selon nos simulations.", en: "Restored Peugeot 207 Spider bodywork and a two-element rear wing optimised with Ansys CFD: about 520 N of downforce at 100 km/h according to our simulations." },
        facts: [[{ fr: "Base", en: "Base" }, "Peugeot 207 Spider"], [{ fr: "Appui simulé", en: "Simulated downforce" }, { fr: "≈ 520 N à 100 km/h", en: "≈ 520 N at 100 km/h" }], [{ fr: "Outil", en: "Tool" }, "Ansys Fluent"]] },
    ];
    const stage = $(".bp-car", bp), panel = $(".bp-content-host", bp), tabs = $(".bp-tabs", bp);
    let active = SPOTS[0].id;
    const draw = () => {
      $$(".hotspot", stage).forEach((h) => h.remove());
      SPOTS.forEach((s, i) => {
        const b = document.createElement("button");
        b.className = "hotspot" + (s.id === active ? " is-active" : "");
        b.style.left = s.x + "%"; b.style.top = s.y + "%";
        b.setAttribute("aria-label", tr(s.title));
        b.innerHTML = `<span>${i + 1}</span>`;
        b.addEventListener("click", () => { active = s.id; draw(); });
        stage.appendChild(b);
      });
      tabs.innerHTML = SPOTS.map((s, i) => `<button role="tab" aria-selected="${s.id === active}" data-s="${s.id}">${i + 1}. ${esc(tr(s.tag))}</button>`).join("");
      const s = SPOTS.find((x) => x.id === active);
      panel.innerHTML = `<div class="bp-content"><span class="bp-tag">${esc(tr(s.tag))}</span><h3>${esc(tr(s.title))}</h3><p>${esc(tr(s.text))}</p>
        <ul class="bp-facts">${s.facts.map(([k, v]) => `<li><span>${esc(tr(k))}</span><span>${esc(tr(v))}</span></li>`).join("")}</ul></div>`;
    };
    tabs.addEventListener("click", (e) => { const b = e.target.closest("[data-s]"); if (b) { active = b.dataset.s; draw(); } });
    onLang(draw);
  }

  /* Comparateur avant / après */
  $$(".compare").forEach((c) => {
    const r = $("input[type=range]", c);
    // « Avant » disparaît quand on va tout à gauche, « Après » tout à droite
    const set = () => {
      const v = +r.value;
      c.style.setProperty("--pos", v + "%");
      c.style.setProperty("--lo", Math.min(1, v / 12).toFixed(2));
      c.style.setProperty("--ro", Math.min(1, (100 - v) / 12).toFixed(2));
    };
    r.addEventListener("input", set); set();
  });

}
if (window.FUJE && window.FUJE.state.ready) initPages();
else document.addEventListener("fuje:ready", initPages);
})();

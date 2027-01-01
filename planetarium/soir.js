/* soir.js — « Que voir ce soir? » et téléphone pointé vers le ciel (MP* Malherbe).
   Chargé en dernier: utilise S, SC, C, A, proj, selectionner, vol... du script principal et PLUS. */
"use strict";
const SOIREE = (function () {
  const el = C.el, fr = C.fr, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  // =================================================================== que voir ce soir
  const OPT = { periode: "soir" };
  const sec = C.section("Que voir ce soir?"); C.pan.insertBefore(sec, sMus);
  const titre = el("div", { class: "note" }, sec), rP = C.radios(sec, [["soir", "En soirée"], ["nuit", "Toute la nuit"]], OPT, "periode", () => lister());
  const liste = el("div", {}, sec);
  // objets du ciel profond choisis: instrument conseillé et commentaire
  const CHOIX = { M31: ["œil nu ou jumelles", "la galaxie la plus lointaine visible à l'œil nu"], M42: ["œil nu ou jumelles", "pouponnière d'étoiles, sous le Baudrier d'Orion"], M45: ["œil nu", "amas jeune: compter les étoiles visibles"], M44: ["jumelles", "amas ouvert, au centre du Cancer"],
    M13: ["jumelles ou télescope", "plusieurs centaines de milliers d'étoiles"], M35: ["jumelles", "amas ouvert, aux pieds des Gémeaux"], M22: ["jumelles ou télescope", "amas globulaire brillant"], M8: ["jumelles", "nébuleuse, bas vers le sud"], M11: ["jumelles ou télescope", "amas ouvert très dense"],
    M57: ["télescope", "anneau de gaz éjecté par une étoile en fin de vie"], M27: ["jumelles ou télescope", "nébuleuse planétaire"], M51: ["télescope", "deux galaxies en interaction"], M81: ["jumelles ou télescope", "avec sa voisine M82"], M33: ["jumelles, ciel très noir", "galaxie pâle et étendue"],
    M1: ["télescope", "reste de la supernova de 1054"], M3: ["jumelles ou télescope", "environ un demi-million d'étoiles"], M104: ["télescope", "galaxie vue presque par la tranche"] };
  const ETOILES_SOIR = ["Sirius", "Véga", "Arcturus", "Capella", "Rigel", "Procyon", "Bételgeuse", "Altaïr", "Aldébaran", "Antarès", "Spica", "Pollux", "Deneb", "Régulus", "Fomalhaut"];
  const heure = d => d.getHours() || d.getMinutes() ? d.getHours() + "\u00a0h\u00a0" + pad(d.getMinutes()) : "minuit";
  const versH = d => "vers " + heure(d);
  const ou = d => d[2] > 0.966 ? "presque au zénith" : dirTexte(d) + ", à " + Math.round(Math.asin(d[2]) * R2D) + "° de hauteur";

  /** Instants de la nuit, toutes les 10 minutes, avec le repère et la hauteur du Soleil. */
  function instants() {
    const j = new Date(S.date); if (j.getHours() < 8) j.setDate(j.getDate() - 1); j.setHours(15, 0, 0, 0);
    const T = [], minuit = new Date(j); minuit.setHours(24, 0, 0, 0); let nuit = null;
    for (let k = 0; k < 114; k++) {
      const d = new Date(j.getTime() + k * 600e3), J = A.jd(d), R = A.repere(J), h = Math.asin(A.norm(A.mulMV(R.M, A.soleil(J).eq))[2]) * R2D;
      if (h > -3) { if (T.length) break; continue; }
      if (h < -14 && !nuit) nuit = d;
      // en été la nuit noire commence tard: la soirée dure au moins une heure et demie après son début
      if (OPT.periode === "soir" && d > minuit && (nuit ? d - nuit > 5400e3 : d - minuit > 5400e3)) break;
      T.push({ d, J, R, h, H: v => A.norm(A.mulMV(R.M, v)) });
    }
    return { j, T };
  }
  /** Meilleur instant: astre au plus haut, Soleil assez bas. fn(t): direction horizontale. */
  function meilleur(T, fn, hSol, hMin) { let b = null, deb = null, fin = null; for (const t of T) { if (t.h > hSol) continue; const v = fn(t); if (Math.asin(v[2]) * R2D < hMin) continue; deb = deb || t; fin = t; if (!b || v[2] > b.v[2] + 1e-4) b = { t, v }; } return b && Object.assign(b, { deb, fin }); }

  function lister() {
    liste.innerHTML = "<span class='note'>Calcul…</span>";
    setTimeout(() => {
      const { j, T } = instants(), dem = new Date(j); dem.setDate(dem.getDate() + 1); liste.innerHTML = "";
      titre.innerHTML = "Nuit du " + (j.getDate() === 1 ? "1er" : j.getDate()) + (j.getMonth() !== dem.getMonth() ? " " + MOIS[j.getMonth()] : "") + " au " + (dem.getDate() === 1 ? "1er" : dem.getDate()) + " " + MOIS[dem.getMonth()] + " " + dem.getFullYear() + ", " + auLieu() + ". Cliquer sur une ligne pour s'y rendre.";
      if (!T.length) { el("div", { class: "note", text: "Le Soleil ne descend pas assez sous l'horizon: pas de nuit à cette date et à cette latitude." }, liste); return; }
      const groupe = t => { el("div", { html: "<b style='color:#ffe27a;font-size:13px'>" + t + "</b>", style: "margin-top:8px" }, liste); return el("ul", { class: "evts" }, liste); };
      const ligne = (ul, html, t, sel, fov) => { const li = el("li", { html, tabindex: "0", role: "button" }, ul), f = () => voir(t, sel, fov); li.addEventListener("click", f); li.addEventListener("keydown", e => { if (e.key === "Enter") f(); }); };
      const creneau = b => b.t.h > -6 && b.deb === b.fin ? versH(b.t.d) : "de " + heure(b.deb.d) + " à " + heure(b.fin.d) + ", au mieux " + versH(b.t.d);

      // ---- Lune et planètes
      const ulP = groupe("Lune et planètes"), corps = [];
      const fnL = t => A.luneHorizontale(t.J, t.R).dir, lune = meilleur(T, fnL, 0, 4), Jm = T[Math.floor(T.length / 2)].J;
      const lg = A.lune(Jm), so = A.soleil(Jm), frac = (1 - Math.cos(A.anglEntre(lg.eq, so.eq) * D2R)) / 2;
      if (lune) { corps.push({ nom: "la Lune", fn: fnL, sel: { genre: "lune" } }); ligne(ulP, "<b>Lune</b>, éclairée à " + Math.round(frac * 100) + " %: " + creneau(lune) + ", " + ou(lune.v), lune.t, { genre: "lune" }, 60); }
      const pasVues = [];
      for (const [k, nom] of PLANETES) {
        const i = A.infoPlanete(k, Jm), eq = i.eq, pale = i.mag > 5, b = meilleur(T, t => t.H(eq), pale ? -12 : i.mag < -2 ? -4 : -7, pale ? 15 : 5);
        if (!b) { if (!pale) pasVues.push(nom); continue; }
        const outil = k === "uranus" ? "jumelles" : k === "neptune" ? "télescope" : "œil nu", plus2 = k === "jupiter" ? "; satellites visibles aux jumelles" : k === "saturne" ? "; anneaux dans un petit télescope" : k === "venus" && i.phase < 0.6 ? "; en croissant ou en quartier au télescope" : "";
        if (!pale) corps.push({ nom, fn: t => t.H(eq), sel: { genre: "planete", pl: { k } } });
        ligne(ulP, "<b>" + nom + "</b> (magnitude " + fr(i.mag, 1) + ", " + outil + plus2 + "): " + creneau(b) + ", " + ou(b.v), b.t, { genre: "planete", pl: { k } }, 50);
      }
      if (pasVues.length) el("li", { text: "Non visible" + (pasVues.length > 1 ? "s" : "") + (OPT.periode === "soir" ? " en soirée: " : " cette nuit: ") + pasVues.join(", ") + ".", style: "cursor:default;color:#9fb4cc" }, ulP);

      // ---- rapprochements à moins de 6°
      const rap = [], BR = ["Aldébaran", "Régulus", "Spica", "Antarès", "Pollux"].map(n => ({ nom: n, e: ETOILES.find(e => e.nom && e.nom[0] === n) })).filter(x => x.e).map(x => ({ nom: x.nom, fn: t => t.H(x.e.v), etoile: true, sel: { genre: "etoile", e: x.e } }));
      BR.push({ nom: "les Pléiades", fn: t => t.H(A.radec(56.75, 24.117)), etoile: true });
      const TOUS = corps.concat(BR);
      for (let a = 0; a < corps.length; a++) for (let b = a + 1; b < TOUS.length; b++) { const X = corps[a], Y = TOUS[b], q = meilleur(T, t => { const u = X.fn(t), v = Y.fn(t); return u[2] < v[2] ? u : v; }, -6, 5); if (!q) continue; const s = A.anglEntre(X.fn(q.t), Y.fn(q.t)); if (s < 6) rap.push({ s, X, Y, t: q.t }); }
      if (rap.length) { const ul = groupe("Rapprochements"); rap.sort((a, b) => a.s - b.s).slice(0, 4).forEach(r => { const n = r.X.nom; ligne(ul, "<b>" + n[0].toUpperCase() + n.slice(1) + " et " + r.Y.nom + "</b>, à " + fr(r.s, 1) + "° l'un" + (n === "la Lune" && /Pléiades/.test(r.Y.nom) ? "e" : "") + " de l'autre vers " + heure(r.t.d), r.t, r.X.sel, 25); }); }

      // ---- étoiles filantes
      const ess = []; for (const e of PLUS.ESSAIMS) { const t = T[T.length - 1], m = PLUS.maximum(e, t.J - 15); const dj = Math.abs(m - Jm) * 0.9856, z = e.zhr * Math.pow(10, -e.B * dj); if (z < 4) continue; const b = meilleur(T, q => q.H(e.v), -12, 10); if (b) ess.push([e, Math.round(z * b.v[2]), b]); }
      if (ess.length) { const ul = groupe("Étoiles filantes"); ess.forEach(([e, n, b]) => ligne(ul, "<b>" + e.nom + "</b>: jusqu'à " + Math.max(1, n) + " par heure sous un ciel parfait, vers " + heure(b.t.d) + "; radiant " + dirTexte(b.v), b.t, null, 110)); }

      // ---- étoiles et constellations
      const et = ETOILES_SOIR.map(n => { const e = ETOILES.find(x => x.nom && x.nom[0] === n), b = e && meilleur(T, t => t.H(e.v), -7, 15); return b && { n, e, b }; }).filter(Boolean).sort((a, b) => a.e.mag - b.e.mag).slice(0, 6);
      if (et.length) { const ul = groupe("Étoiles brillantes"); et.forEach(({ n, e, b }) => ligne(ul, "<b>" + n + "</b> (" + CONS[e.nom[2]].fr + "), " + (e.bv > 1.1 ? "orangée" : e.bv > 0.55 ? "jaune" : e.bv > 0.15 ? "blanche" : "blanc bleuté") + ": vers " + heure(b.t.d) + ", " + ou(b.v), b.t, { genre: "etoile", e }, 70)); }

      // ---- ciel profond
      const cp = []; for (const id in CHOIX) { const o = MESSIER.find(m => m.id === id), b = o && meilleur(T, t => t.H(o.v), -14, 20); if (b) cp.push({ o, b, c: CHOIX[id], n: o.mag - 2.5 * b.v[2] - (/œil nu/.test(CHOIX[id][0]) ? 3 : 0) }); }
      if (cp.length) {
        const ul = groupe("Nébuleuses, amas et galaxies"); cp.sort((a, b) => a.n - b.n).slice(0, 7).forEach(({ o, b, c }) => ligne(ul, "<b>" + o.fr[0] + "</b> (" + o.id + ", " + c[0] + "): vers " + heure(b.t.d) + ", " + ou(b.v) + "; " + c[1], b.t, { genre: "mes", o }, 40));
        const dq = cp[0].b.t; if (frac > 0.4 && fnL(dq)[2] > 0) el("div", { class: "note", text: "La Lune, éclairée à " + Math.round(frac * 100) + " %, gêne l'observation de ces objets pâles." }, liste);
      }
      el("div", { class: "note", text: "Prévision astronomique seulement: les nuages ne sont pas pris en compte." }, liste);
    }, 20);
  }
  function voir(t, sel, fov) {
    if (S.pointe) quitterPointage(); if (SH.actif) finSeance(); if (VIS) finVisite(); PLUS.quitterPrec();
    PLUS.aller("sol"); cadrer({ date: new Date(t.d), vitesse: 1, atmos: true, sol: true, suivre: false }); calculer();
    if (sel) { selectionner(sel); const v = dirSel(); vol({ az: azDe(v), alt: Math.max(hDe(v), fov / 2 - 14), fov }, 2); } else vol({ alt: 50, fov }, 2);
    if (C.etroit()) C.zone.scrollIntoView({ block: "nearest" });
  }
  const bL = C.boutons(sec);
  C.bouton(bL, "Ce soir", () => { S.date = new Date(); calculer(); lister(); });
  C.bouton(bL, "Nuit de la date affichée", lister);

  // =================================================================== téléphone pointé vers le ciel
  const secT = C.section("Téléphone pointé vers le ciel"); C.pan.insertBefore(secT, sMus);
  const bT2 = C.boutons(secT); C.bouton(bT2, "📱 Pointer le ciel", demarrerPointage); const bRouge = C.bouton(bT2, "Affichage rouge (nuit)", basculerRouge);
  const msg = C.note(secT, "Sur un téléphone ou une tablette: le ciel affiché suit l'orientation de l'appareil. Tenir d'abord l'appareil à plat deux secondes pour la boussole, puis le lever vers un astre. L'affichage rouge préserve la vision nocturne.");
  const style = el("style", { text: `
    #zone.pointe { position: fixed !important; inset: 0 !important; width: auto !important; height: auto !important; z-index: 60 !important; border-radius: 0; margin: 0; }
    #barrePointe { position: absolute; left: 0; right: 0; bottom: max(10px, env(safe-area-inset-bottom)); display: none; flex-wrap: wrap; gap: 8px; justify-content: center; z-index: 9; padding: 0 8px; }
    .pointe #barrePointe { display: flex; } .pointe .filigrane { bottom: calc(118px + env(safe-area-inset-bottom)) !important; }
    #barrePointe button { background: rgba(20,28,44,0.88); color: #e8eef6; border: 1px solid #3b5170; border-radius: 9px; padding: 10px 13px; font: inherit; font-size: 14px; }
    #avisPointe { position: absolute; left: 50%; top: 84px; transform: translateX(-50%); width: min(420px, 90%); z-index: 9; display: none; background: rgba(8,12,22,0.9); border: 1px solid rgba(255,226,122,0.45); border-radius: 10px; padding: 9px 13px; color: #e8eef6; font-size: 14px; line-height: 1.45; text-align: center; pointer-events: none; }
    .voileRouge { display: none; position: fixed; inset: 0; background: #ff1400; mix-blend-mode: multiply; pointer-events: none; z-index: 2147483000; }
    html.rouge .voileRouge { display: block; } html.rouge canvas { filter: grayscale(0.85); }` }, document.head);
  const voile = el("div", { class: "voileRouge" }, document.body), voileZ = el("div", { class: "voileRouge" }, C.zone);
  function basculerRouge() { const r = document.documentElement.classList.toggle("rouge"); bRouge.classList.toggle("actif", r); voileZ.style.display = ""; }
  const barre = el("div", { id: "barrePointe" }, C.zone), avis = el("div", { id: "avisPointe" }, C.zone);
  for (const [n, f] of [["✕ Quitter", () => quitterPointage()], ["Rouge", basculerRouge], ["−", () => zoomer(1.4)], ["+", () => zoomer(1 / 1.4)], ["Caler sur l'astre choisi", caler]]) el("button", { text: n, type: "button", onclick: f }, barre);
  let tAvis = 0; function dire(t, s) { avis.textContent = t; avis.style.display = t ? "block" : "none"; clearTimeout(tAvis); if (t && s) tAvis = setTimeout(() => dire(""), s * 1000); }

  const O = { ori: null, absolu: false, dec: null, man: 0, t0: 0, avant: null, verrou: null, n: 0 };
  /** Axes de l'appareil (x droite, y haut, z vers l'utilisateur) dans le repère est, nord, zénith: R = Rz(α)·Rx(β)·Ry(γ) (norme W3C). */
  function axes(al, be, ga) {
    const ca = Math.cos(al * D2R), sa = Math.sin(al * D2R), cb = Math.cos(be * D2R), sb = Math.sin(be * D2R), cg = Math.cos(ga * D2R), sg = Math.sin(ga * D2R);
    return { x: [ca * cg - sa * sb * sg, sa * cg + ca * sb * sg, -cb * sg], y: [-sa * cb, ca * cb, sb], z: [ca * sg + sa * sb * cg, sa * sg - ca * sb * cg, cb * cg] };
  }
  function surOrientation(e) {
    if (e.alpha == null || e.beta == null) return;
    const abs = e.type === "deviceorientationabsolute" || e.absolute === true; if (O.absolu && !abs) return;
    if (abs && !O.absolu) { O.absolu = true; O.dec = 0; }
    O.n++; O.ori = [e.alpha, e.beta, e.gamma];
    // iPhone: α part d'une origine quelconque; la boussole donne le cap du haut de l'appareil, fiable quand il est assez à plat
    if (!O.absolu && typeof e.webkitCompassHeading === "number" && e.webkitCompassHeading >= 0 && !(e.webkitCompassAccuracy < 0)) {
      const y = axes(...O.ori).y; if (y[2] < 0.75 && y[2] > -0.5 && Math.abs(e.gamma) < 45) { const cap = Math.atan2(y[0], y[1]) * R2D, c = ((cap - e.webkitCompassHeading) % 360 + 540) % 360 - 180; if (O.dec == null) { O.dec = c; dire("Boussole prête: lever le téléphone vers le ciel.", 4); } else O.dec += (((c - O.dec) % 360 + 540) % 360 - 180) * 0.08; }
    }
  }
  const tourner = (v, a) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return [c * v[0] - s * v[1], s * v[0] + c * v[1], v[2]]; };   // autour de la verticale, sens direct
  /** Orientation de l'écran (visée, droite, haut) pour l'angle th de rotation de l'affichage. */
  function ecran(ori, th, dec) {
    const a = axes(...ori), c = Math.cos(th * D2R), s = Math.sin(th * D2R), cb = (p, q) => [0, 1, 2].map(i => p * a.x[i] + q * a.y[i]);
    return { f: tourner(a.z.map(x => -x), dec), r: tourner(cb(c, -s), dec), u: tourner(cb(s, c), dec) };
  }
  function orienter(dt) {
    if (!O.ori) return; const th = (screen.orientation && screen.orientation.angle) || (typeof window.orientation === "number" ? window.orientation : 0), E = ecran(O.ori, th, (O.dec || 0) + O.man), P = S.pointe, k = 1 - Math.exp(-dt / 0.09 * Math.max(0.35, Math.min(1, S.fov / 40)));
    const mel = (a, b) => A.norm([0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k)); const pret = P.pret && V3.dot(P.f, E.f) > 0;
    const f = pret ? mel(P.f, E.f) : E.f, u0 = pret ? mel(P.u, E.u) : E.u, r = A.norm(V3.cross(f, u0)), u = V3.cross(r, f);
    S.pointe = { f, r, u, pret: true }; S.az = azDe(f); S.alt = clamp(Math.asin(clamp(f[2], -1, 1)) * R2D, -89, 89.9);
  }
  async function demarrerPointage() {
    if (S.pointe) return;
    try { if (typeof DeviceOrientationEvent !== "undefined" && DeviceOrientationEvent.requestPermission && (await DeviceOrientationEvent.requestPermission()) !== "granted") { msg.textContent = "Accès aux capteurs refusé. Recharger la page et accepter, ou l'autoriser dans les réglages du navigateur."; return; } } catch (e) { msg.textContent = "Accès aux capteurs refusé par le navigateur."; return; }
    if (SH.actif) finSeance(); if (VIS) finVisite(); PLUS.retourCaen(); PLUS.aller("sol");
    Object.assign(O, { ori: null, absolu: false, dec: null, man: 0, n: 0, avant: { atmos: S.atmos, fov: S.fov, alt: S.alt, az: S.az, vitesse: S.vitesse, trainees: S.trainees } });
    window.addEventListener("deviceorientationabsolute", surOrientation); window.addEventListener("deviceorientation", surOrientation);
    cadrer({ date: new Date(), vitesse: 1, suivre: false, trainees: false }); calculer(); S.fov = 60;
    const jour = SC.hSol > -8; if (jour) cadrer({ atmos: false });
    S.pointe = { f: dirAzAlt(S.az, S.alt), r: [1, 0, 0], u: [0, 0, 1], pret: false }; { const c = S.pointe; c.r = A.norm(V3.cross(c.f, [0, 0, 1])); c.u = V3.cross(c.r, c.f); }
    C.zone.classList.add("pointe"); C.ajuster();
    dire("Tenir le téléphone à plat deux secondes, puis le lever vers le ciel." + (jour ? " Il fait jour: le ciel est montré sans atmosphère." : ""), 6);
    try { if (navigator.wakeLock) O.verrou = await navigator.wakeLock.request("screen"); } catch (e) { /* facultatif */ }
    setTimeout(() => { if (!S.pointe) return; if (!O.n) { quitterPointage(); msg.textContent = "Aucun capteur d'orientation sur cet appareil: ouvrir cette page sur un téléphone ou une tablette."; } else if (!O.absolu && O.dec == null) dire("Boussole indisponible: choisir un astre connu (la Lune, par exemple), faire glisser le ciel du doigt jusqu'à l'aligner, ou le viser puis toucher « Caler ».", 9); }, 4000);
  }
  function quitterPointage() {
    if (!S.pointe) return; window.removeEventListener("deviceorientationabsolute", surOrientation); window.removeEventListener("deviceorientation", surOrientation);
    S.pointe = null; S.alt = Math.max(S.alt, 5); cadrer({ atmos: O.avant.atmos, trainees: O.avant.trainees }); S.fov = O.avant.fov; dire(""); C.zone.classList.remove("pointe"); C.ajuster(); setTimeout(C.ajuster, 60);
    if (O.verrou) { O.verrou.release().catch(() => {}); O.verrou = null; }
  }
  // corrections de la boussole: glisser le ciel du doigt, ou viser un astre choisi et caler
  let man0 = 0; function debutGlisse() { man0 = O.man; }
  function decaler(dAz) { O.man = man0 - dAz / Math.max(0.2, Math.cos(S.alt * D2R)); if (S.pointe) S.pointe.pret = false; }
  function caler() {
    const d = dirSel(); if (!d) { dire("Toucher d'abord un astre (la Lune, par exemple), le viser au centre de l'écran, puis toucher « Caler ».", 6); return; }
    O.man += ((azDe(S.pointe.f) - azDe(d)) % 360 + 540) % 360 - 180; S.pointe.pret = false; dire("Azimut calé sur " + nomSel() + ".", 3);
  }
  /** Flèche au bord de l'écran vers l'astre choisi, et repère au centre. */
  function fleche() {
    const x0 = C.W / 2, y0 = C.H / 2; ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x0, y0, 9, 0, 7); ctx.stroke();
    const d = dirSel(); if (!d) return; const p = proj(d, true); if (p && p[0] > 20 && p[0] < C.W - 20 && p[1] > 20 && p[1] < C.H - 70) return;
    let a = V3.dot(d, CAM.r), b = V3.dot(d, CAM.u); const n = Math.hypot(a, b) || 1; a /= n; b /= n; const R = Math.min(C.W, C.H) * 0.36, x = x0 + a * R, y = y0 - b * R, t = Math.atan2(-b, a);
    ctx.save(); ctx.translate(x, y); ctx.rotate(t); ctx.fillStyle = "#ffe27a"; ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-8, 10); ctx.lineTo(-3, 0); ctx.lineTo(-8, -10); ctx.closePath(); ctx.fill(); ctx.restore();
    texte(nomSel() + " à " + Math.round(A.anglEntre(d, CAM.f)) + "°", x0 + a * (R - 30), y0 - b * (R - 30), "#ffe27a", "center", 13, true);
  }
  lister();
  return { lister, voir, orienter, fleche, debutGlisse, decaler, caler, ecran, axes, surOrientation, demarrerPointage, quitterPointage, basculerRouge, O };
})();

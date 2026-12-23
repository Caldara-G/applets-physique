/* plus.js — compléments du planétarium (MP* Malherbe): satellites de Jupiter et loi de Kepler, système solaire vu de dessus,
   diagramme de Hertzsprung-Russell, latitude, analemme, précession, étoiles filantes, silhouette de Caen.
   Chargé après le script principal, dont il utilise les variables (S, SC, C, A, proj...). */
"use strict";
const PLUS = (function () {
  const el = C.el, fr = C.fr, TAU = 2 * Math.PI;
  const arrondi = x => { if (!isFinite(x)) return "?"; if (x >= 1000) { const p = Math.pow(10, Math.floor(Math.log10(x)) - 1); return (Math.round(x / p) * p).toLocaleString("fr-FR"); } return x >= 10 ? fr(x, 0) : x >= 1 ? fr(x, 1) : x >= 0.1 ? fr(x, 2) : x >= 0.001 ? fr(x, 4) : fr(x, 5); };
  const mod = (x, m) => ((x % m) + m) % m;
  const surPlace = (sec, avant) => { C.pan.insertBefore(sec, avant); return sec; };

  // =================================================================== satellites galiléens (Meeus, Astronomical Algorithms, ch. 44, méthode simplifiée)
  const SAT = [{ nom: "Io", c: "#ffe26b", a: 421.8, T: 1.7691 }, { nom: "Europe", c: "#cfe6ff", a: 671.1, T: 3.5512 }, { nom: "Ganymède", c: "#ffb27a", a: 1070.4, T: 7.1546 }, { nom: "Callisto", c: "#9ff0c0", a: 1882.7, T: 16.689 }];
  const RJ = 71.492;    // rayon équatorial de Jupiter, milliers de km
  /** Positions apparentes en rayons de Jupiter: x vers l'ouest, y vers le nord (repère lié à l'équateur de Jupiter), z vers l'observateur. */
  function satellites(J) {
    const d = J - 2451545 + 69 / 86400, s = x => Math.sin(x * D2R), c = x => Math.cos(x * D2R);
    const V = 172.74 + 0.00111588 * d, M = 357.529 + 0.9856003 * d, N = 20.020 + 0.0830853 * d + 0.329 * s(V), Jj = 66.115 + 0.9025179 * d - 0.329 * s(V);
    const Aa = 1.915 * s(M) + 0.020 * s(2 * M), B = 5.555 * s(N) + 0.168 * s(2 * N), K = Jj + Aa - B, R = 1.00014 - 0.01671 * c(M) - 0.00014 * c(2 * M), r = 5.20872 - 0.25208 * c(N) - 0.00611 * c(2 * N);
    const D = Math.sqrt(r * r + R * R - 2 * r * R * c(K)), psi = Math.asin(R / D * s(K)) * R2D, lam = 34.35 + 0.083091 * d + 0.329 * s(V) + B, DS = 3.12 * s(lam + 42.8);
    const DE = DS - 2.22 * s(psi) * c(lam + 22) - 1.30 * (r - D) / D * s(lam - 100.5), t = d - D / 173;
    let u1 = 163.8069 + 203.4058646 * t + psi - B, u2 = 358.4140 + 101.2916335 * t + psi - B, u3 = 5.7176 + 50.2345180 * t + psi - B, u4 = 224.8092 + 21.4879800 * t + psi - B;
    const G = 331.18 + 50.310482 * t, H = 87.45 + 21.569231 * t, d12 = 2 * (u1 - u2), d23 = 2 * (u2 - u3);
    u1 += 0.473 * s(d12); u2 += 1.065 * s(d23); u3 += 0.165 * s(G); u4 += 0.843 * s(H);
    return [[u1, 5.9057 - 0.0244 * c(d12)], [u2, 9.3966 - 0.0882 * c(d23)], [u3, 14.9883 - 0.0216 * c(G)], [u4, 26.3627 - 0.1939 * c(H)]].map(([u, q]) => ({ x: q * s(u), y: -q * c(u) * s(DE), z: q * c(u), D }));
  }
  /** Dans le ciel, au télescope: points de part et d'autre de Jupiter, le long de son équateur. */
  function satellitesCiel(p, r, d) {
    const ax = axesLocaux(d); if (!ax) return;
    const pole = SC.H(A.radec(268.057, 64.495)), px = V3.dot(pole, ax[0]), py = V3.dot(pole, ax[1]), n = Math.hypot(px, py), ux = px / n, uy = py / n, k = r * 71492 / 69911;
    // ouest céleste sur l'écran: d × pôle (l'est est pôle × d)
    const w = V3.cross(d, pole), wx0 = V3.dot(w, ax[0]), wy0 = V3.dot(w, ax[1]), sg = (uy * wx0 - ux * wy0) > 0 ? 1 : -1, wx = sg * uy, wy = -sg * ux;
    satellites(SC.J).forEach((q, i) => {
      if (q.z < 0 && Math.hypot(q.x, q.y * 1.07) < 1) return;
      const X = p[0] + k * (q.x * wx + q.y * ux), Y = p[1] - k * (q.x * wy + q.y * uy), rr = Math.max(1.4, Math.min(5, r * 0.05 + 1.2));
      ctx.save(); ctx.globalCompositeOperation = "lighter"; C.halo(X, Y, rr * 4, SAT[i].c, 0.35); ctx.restore(); ctx.fillStyle = SAT[i].c; ctx.beginPath(); ctx.arc(X, Y, rr, 0, 7); ctx.fill();
      if (r > 5) texte(SAT[i].nom, X, Y + rr + 11, SAT[i].c, "center", 11);
    });
  }

  // =================================================================== vue « satellites de Jupiter »
  const JP = { sat: 0, a: 600, T: 3, fen: 8, t0: null, mes: [[], [], [], []], courbe: false, retenu: [null, null, null, null] };
  const distJup = () => A.infoPlanete("jupiter", SC.J).d;    // UA
  const xMkm = (J, i) => satellites(J)[i].x * RJ / 1000;      // millions de km (positif vers l'ouest)
  function ajuster(mes, T) {
    // moindres carrés x = P sin(ωt) + Q cos(ωt) à période imposée
    let ss = 0, cc = 0, sc = 0, xs = 0, xc = 0; const w = TAU / T;
    for (const m of mes) { const s = Math.sin(w * m.J), c = Math.cos(w * m.J); ss += s * s; cc += c * c; sc += s * c; xs += m.x * s; xc += m.x * c; }
    const D = ss * cc - sc * sc; if (Math.abs(D) < 1e-9) return null; const P = (xs * cc - xc * sc) / D, Q = (xc * ss - xs * sc) / D; let e = 0;
    for (const m of mes) e += (m.x - P * Math.sin(w * m.J) - Q * Math.cos(w * m.J)) ** 2;
    return { a: Math.hypot(P, Q), phi: Math.atan2(Q, P), rms: Math.sqrt(e / mes.length) };
  }
  function phaseImposee(mes, a, T) { const f = mes.length > 1 ? ajuster(mes, T) : null; let phi = f ? f.phi : 0; if (mes.length === 1) phi = Math.asin(Math.max(-1, Math.min(1, mes[0].x / a))) - TAU / T * mes[0].J;
    let e = 0; for (const m of mes) e += (m.x - a * Math.sin(TAU / T * m.J + phi)) ** 2; return { phi, rms: Math.sqrt(e / Math.max(1, mes.length)) }; }
  function dessinerJup() {
    ctx.fillStyle = "#03050c"; ctx.fillRect(0, 0, C.W, C.H);
    if (JP.t0 == null) JP.t0 = SC.J - 0.5;
    const W = C.W, H = C.H, h1 = Math.round(H * 0.4), mob = W < 620, k = W / 2 / 29.5, cx = W / 2, cy = h1 * 0.56, q = satellites(SC.J), d = distJup();
    // vue au télescope (équateur de Jupiter horizontal, ouest à droite)
    texte("E", 14, cy, "#ffd36b", "center", 13, true); texte("O", W - 14, cy, "#ffd36b", "center", 13, true);
    const pl = SC.pls.find(p => p.k === "jupiter") || (() => { const i = A.infoPlanete("jupiter", SC.J); return { k: "jupiter", info: i, d: SC.H(i.eq) }; })();
    const ez = pl.d.map(x => -x), pole = SC.H(A.radec(268.057, 64.495)), kz = V3.dot(pole, ez), ey = A.norm([0, 1, 2].map(i => pole[i] - kz * ez[i])), ex = V3.cross(ey, ez);
    const rj = Math.max(6, k);
    const sat = av => q.forEach((s, i) => { if ((s.z > 0) !== av) return; const X = cx + s.x * k, Y = cy - s.y * k, r = i === JP.sat ? 5 : 3.6;
      ctx.save(); ctx.globalCompositeOperation = "lighter"; C.halo(X, Y, r * 4, SAT[i].c, 0.4); ctx.restore(); ctx.fillStyle = SAT[i].c; ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.fill(); });
    sat(false);
    if (!dessinerPlanete(Object.assign({}, pl, { k: "jupiter" }), [cx, cy], rj, pl.d, [ex, ey, ez])) { ctx.fillStyle = "#e8cfa6"; ctx.beginPath(); ctx.arc(cx, cy, rj, 0, 7); ctx.fill(); }
    sat(true);
    const niv = []; q.map((s, i) => [cx + s.x * k, i, s]).sort((a, b) => a[0] - b[0]).forEach(([X, i, s]) => { let n = 0; while (niv[n] != null && X - niv[n] < 74) n++; niv[n] = X; const cache = s.z < 0 && Math.hypot(s.x, s.y) < 1;
      texte(SAT[i].nom + (cache ? " (caché)" : ""), X, cy + rj + 16 + n * 15, SAT[i].c, "center", i === JP.sat ? 13 : 11.5, i === JP.sat); });
    // cote de la mesure en cours
    { const s = q[JP.sat], X = cx + s.x * k, y = cy - rj - 14; ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cx, y - 5); ctx.lineTo(cx, y + 5); ctx.moveTo(X, y - 5); ctx.lineTo(X, y + 5); ctx.moveTo(cx, y); ctx.lineTo(X, y); ctx.stroke();
      const th = Math.abs(s.x) * RJ * 1000 / (d * A.UA) * R2D * 60; texte("θ = " + fr(th, 2) + "′, soit |x| = θ·D = " + fr(Math.abs(s.x) * RJ / 1000, 2) + " millions de km", Math.max(160, Math.min(W - 160, (cx + X) / 2)), y - 13, "#fff", "center", 12); }
    // graphe x(t)
    const gx = mob ? 44 : 64, gy = h1 + 22, gw = W - gx - 18, gh = H - gy - (mob ? 44 : 40), amp = 2.05, X = J => gx + (J - JP.t0) / JP.fen * gw, Y = x => gy + gh / 2 - x / amp * gh / 2;
    ctx.fillStyle = "rgba(255,255,255,0.03)"; ctx.fillRect(gx, gy, gw, gh); ctx.lineWidth = 1;
    for (let x = -2; x <= 2; x++) { ctx.strokeStyle = x ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.4)"; ctx.beginPath(); ctx.moveTo(gx, Y(x)); ctx.lineTo(gx + gw, Y(x)); ctx.stroke(); texte(fr(x, 0), gx - 8, Y(x), "#b9c6dc", "right", 11); }
    const pj = JP.fen <= 9 ? 1 : JP.fen <= 20 ? 2 : 5; for (let j = 0; j <= JP.fen + 1e-6; j += pj) { ctx.strokeStyle = "rgba(255,255,255,0.1)"; ctx.beginPath(); ctx.moveTo(X(JP.t0 + j), gy); ctx.lineTo(X(JP.t0 + j), gy + gh); ctx.stroke(); texte(fr(j, 0), X(JP.t0 + j), gy + gh + 11, "#b9c6dc", "center", 11); }
    texte("x (millions de km, vers l'ouest)", gx + 4, gy - 10, "#d8e2ee", "left", 11.5); texte("t (jours)", gx + gw / 2, gy + gh + 26, "#d8e2ee", "center", 11.5);
    ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip();
    if (JP.courbe) SAT.forEach((s, i) => { ctx.strokeStyle = s.c; ctx.globalAlpha = i === JP.sat ? 0.9 : 0.35; ctx.lineWidth = i === JP.sat ? 1.8 : 1.1; ctx.beginPath(); for (let n = 0; n <= 300; n++) { const J = JP.t0 + JP.fen * n / 300; n ? ctx.lineTo(X(J), Y(xMkm(J, i))) : ctx.moveTo(X(J), Y(xMkm(J, i))); } ctx.stroke(); });
    ctx.globalAlpha = 1;
    const mes = JP.mes[JP.sat];
    if (mes.length) { const f = phaseImposee(mes.map(m => ({ J: m.J - JP.t0, x: m.x })), JP.a / 1000, JP.T); JP.rms = f.rms; ctx.strokeStyle = "#ff5fd2"; ctx.lineWidth = 2; ctx.setLineDash([7, 5]); ctx.beginPath(); for (let n = 0; n <= 400; n++) { const t = JP.fen * n / 400, x = JP.a / 1000 * Math.sin(TAU / JP.T * t + f.phi); n ? ctx.lineTo(X(JP.t0 + t), Y(x)) : ctx.moveTo(X(JP.t0 + t), Y(x)); } ctx.stroke(); ctx.setLineDash([]); }
    JP.mes.forEach((L, i) => { ctx.globalAlpha = i === JP.sat ? 1 : 0.3; ctx.fillStyle = SAT[i].c; for (const m of L) { ctx.beginPath(); ctx.arc(X(m.J), Y(m.x), i === JP.sat ? 4.2 : 3, 0, 7); ctx.fill(); } }); ctx.globalAlpha = 1;
    if (SC.J >= JP.t0 && SC.J <= JP.t0 + JP.fen) { ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(SC.J), gy); ctx.lineTo(X(SC.J), gy + gh); ctx.stroke(); }
    ctx.restore();
    // encart log-log: troisième loi de Kepler
    const R = JP.retenu.map((r, i) => r && Object.assign({ i }, r)).filter(Boolean);
    if (R.length > 1) { const w = Math.min(230, W * 0.4), h = Math.min(170, gh * 0.62), ox = W - w - 24, oy = gy + 6; ctx.fillStyle = "rgba(8,12,26,0.92)"; ctx.fillRect(ox, oy, w, h); ctx.strokeStyle = "rgba(255,226,122,0.5)"; ctx.strokeRect(ox, oy, w, h);
      const lx = a => ox + 34 + (Math.log10(a) - 2.45) / 1.05 * (w - 48), ly = T => oy + h - 26 - (Math.log10(T) - 0.0) / 1.45 * (h - 50);
      texte("log T en fonction de log a", ox + w / 2, oy + 12, "#ffe27a", "center", 11.5, true);
      // droite de pente 3/2 passant par le barycentre des points
      const ma = R.reduce((s, r) => s + Math.log10(r.a), 0) / R.length, mt = R.reduce((s, r) => s + Math.log10(r.T), 0) / R.length, va = R.reduce((s, r) => s + (Math.log10(r.a) - ma) ** 2, 0), p = R.reduce((s, r) => s + (Math.log10(r.a) - ma) * (Math.log10(r.T) - mt), 0) / va;
      ctx.save(); ctx.beginPath(); ctx.rect(ox, oy, w, h); ctx.clip(); ctx.strokeStyle = "rgba(255,95,210,0.9)"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(lx(300), ly(Math.pow(10, mt + p * (Math.log10(300) - ma)))); ctx.lineTo(lx(3000), ly(Math.pow(10, mt + p * (Math.log10(3000) - ma)))); ctx.stroke(); ctx.restore();
      R.forEach(r => { ctx.fillStyle = SAT[r.i].c; ctx.beginPath(); ctx.arc(lx(r.a), ly(r.T), 4.5, 0, 7); ctx.fill(); }); texte("pente mesurée: " + fr(p, 2), ox + w / 2, oy + h - 11, "#ff9be4", "center", 11.5, true); }
  }
  const alea = () => { let u = 0; for (let k = 0; k < 6; k++) u += Math.random(); return (u - 3) / 0.7071; };
  function relever(J) { const i = JP.sat, D = A.infoPlanete("jupiter", J).d * A.UA, s = satellites(J)[i]; if (s.z < 0 && Math.hypot(s.x, s.y) < 1) return false; JP.mes[i].push({ J, x: xMkm(J, i) + alea() * D * D2R / 3600 * 1.0 / 1e6 }); return true; }
  // panneau
  const sJ = surPlace(C.section("Satellites de Jupiter: mesurer, puis Kepler"), sE);
  C.note(sJ, "Comme Galilée en 1610: relever la position x de chaque satellite au fil des nuits, ajuster une sinusoïde (orbite circulaire vue par la tranche), puis tester T²/a³ = cte et en déduire la masse de Jupiter.");
  const bJ0 = C.boutons(sJ); SAT.forEach((s, i) => { s.b = C.bouton(bJ0, s.nom, () => choisirSat(i)); });
  const bJ1 = C.boutons(sJ);
  C.bouton(bJ1, "＋ Relever maintenant", () => { aller("jup"); if (SC.J < JP.t0 || SC.J > JP.t0 + JP.fen) JP.t0 = SC.J - 0.05; majJup(relever(SC.J) ? "" : "Satellite caché derrière Jupiter: attendre un peu."); });
  C.bouton(bJ1, "Avancer de 3 h", () => { aller("jup"); dec(3 * 3600e3); });
  C.bouton(bJ1, "Relevé automatique (24 mesures)", () => { aller("jup"); JP.mes[JP.sat] = []; for (let k = 0; k < 24; k++) relever(JP.t0 + JP.fen * (k + 0.5) / 24); majJup(); });
  C.bouton(bJ1, "Effacer", () => { JP.mes[JP.sat] = []; JP.retenu[JP.sat] = null; majJup(); });
  const selF = C.select(sJ, [["8", "Durée du graphe: 8 jours"], ["17", "Durée du graphe: 17 jours"], ["34", "Durée du graphe: 34 jours"]], { f: "8" }, "f", () => { JP.fen = +selF.value; JP.t0 = SC.J - 0.05; });
  const cA = C.curseur(sJ, "Amplitude a (milliers de km)", JP, "a", 300, 2100, 5, v => Math.round(v).toLocaleString("fr-FR"), () => majJup());
  const cT = C.curseur(sJ, "Période T (jours)", JP, "T", 1, 20, 0.01, v => fr(v, 2), () => majJup());
  C.caseC(sJ, "Montrer les courbes calculées", JP, "courbe");
  const bJ2 = C.boutons(sJ);
  C.bouton(bJ2, "Ajuster par moindres carrés", () => { const m = JP.mes[JP.sat].map(z => ({ J: z.J - JP.t0, x: z.x })); if (m.length < 5) { majJup("Il faut au moins 5 mesures."); return; }
    const tr = m.map(z => z.J).sort((a, b) => a - b), ec = tr.slice(1).map((t, k) => t - tr[k]).sort((a, b) => a - b)[Math.floor((tr.length - 1) / 2)];
    // critère de Shannon: on ne cherche pas de période inférieure à deux intervalles de mesure (repliement)
    let best = null; for (let T = Math.max(1, 2.05 * ec); T <= 20; T *= 1.002) { const f = ajuster(m, T); if (f && f.a < 2.3 && (!best || f.rms < best.rms)) best = Object.assign({ T }, f); } for (let k = -20; k <= 20; k++) { const T = best.T * (1 + k * 1e-4), f = ajuster(m, T); if (f && f.rms < best.rms) best = Object.assign({ T }, f); }
    cA.fixer(best.a * 1000); cT.fixer(best.T); majJup(); });
  C.bouton(bJ2, "✓ Retenir a et T", () => { JP.retenu[JP.sat] = { a: JP.a, T: JP.T }; majJup(); });
  const tabJ = el("div", { class: "fiche" }, sJ);
  function choisirSat(i) { JP.sat = i; aller("jup"); const f = i < 2 ? "8" : i === 2 ? "17" : "34"; if (JP.fen < +f || !JP.mes.some(m => m.length)) { selF.value = f; JP.fen = +f; } if (JP.retenu[i]) { cA.fixer(JP.retenu[i].a); cT.fixer(JP.retenu[i].T); } majJup(); }
  function majJup(msg) {
    SAT.forEach((s, i) => s.b.classList.toggle("actif", i === JP.sat)); const mes = JP.mes[JP.sat];
    let h = "<div class='type'>" + (msg || SAT[JP.sat].nom + ": " + mes.length + " mesure" + (mes.length > 1 ? "s" : "") + (mes.length ? ", écart quadratique moyen à la sinusoïde: " + fr(phaseImposee(mes.map(m => ({ J: m.J - JP.t0, x: m.x })), JP.a / 1000, JP.T).rms * 1000, 0) + " milliers de km" : "")) + "</div>";
    const R = JP.retenu.map((r, i) => r && [i, r]).filter(Boolean);
    if (R.length) { h += "<table><tr><td></td><td>a (10³ km)</td><td>T (j)</td><td>T²/a³ (10⁻¹⁶ s²·m⁻³)</td><td>M (10²⁷ kg)</td></tr>"; let sm = 0;
      for (const [i, r] of R) { const a = r.a * 1e6, T = r.T * 86400, k = T * T / (a * a * a), M = 4 * Math.PI * Math.PI / (6.6743e-11 * k); sm += M; h += "<tr><td style='color:" + SAT[i].c + "'>" + SAT[i].nom + "</td><td>" + Math.round(r.a) + "</td><td>" + fr(r.T, 2) + "</td><td>" + fr(k * 1e16, 3) + "</td><td>" + fr(M / 1e27, 2) + "</td></tr>"; }
      h += "</table><div class='wiki'>T²/a³ = 4π²/(GM): masse moyenne de Jupiter <b>" + fr(sm / R.length / 1e27, 2) + "·10²⁷ kg</b>" + (R.length > 1 ? " (valeur admise: 1,90·10²⁷ kg)." : ". Recommencer avec un autre satellite pour tester la loi.") + "</div>"; }
    tabJ.innerHTML = h;
  }

  // =================================================================== vue de dessus du système solaire
  const DS = { ech: 2, cible: "mars", rot: 0, px: 0, trace: true };
  const ZOD = ["Ari", "Tau", "Gem", "Cnc", "Leo", "Vir", "Lib", "Sco", "Sgr", "Cap", "Aqr", "Psc"].filter(k => CONS[k]);
  const lonEcl = v => { const e = A.eqVersEcl(v); return Math.atan2(e[1], e[0]); };
  const lonGeo = (k, J) => lonEcl(A.infoPlanete(k, J).eq);
  const ecartAng = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  function etatPlanete(k, J) {
    const v = ecartAng(lonGeo(k, J + 0.5), lonGeo(k, J - 0.5)) * R2D, i = A.infoPlanete(k, J), s = A.soleil(J).eq, el = A.anglEntre(i.eq, s), est = ecartAng(lonEcl(i.eq), lonEcl(s)) > 0, inf = k === "mercure" || k === "venus";
    let c = ""; if (inf) { if (el < 6) c = i.phase > 0.5 ? "conjonction supérieure" : "conjonction inférieure"; else c = est ? "étoile du soir" : "étoile du matin"; } else c = el > 172 ? "opposition" : el < 8 ? "conjonction" : est ? "visible le soir" : "visible le matin";
    return { v, el, i, c };
  }
  function dessinerDessus() {
    ctx.fillStyle = "#03050c"; ctx.fillRect(0, 0, C.W, C.H);
    const J = SC.J, cx = C.W / 2, cy = C.H / 2 + (C.W < 620 ? 10 : 0), RZ = Math.min(C.W, C.H) / 2 - 26, k = (RZ - 26) / DS.ech, P = (l, r) => [cx + r * Math.cos(l), cy - r * Math.sin(l)];
    // anneau du zodiaque
    ctx.strokeStyle = "rgba(140,170,255,0.35)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, RZ, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, RZ - 24, 0, 7); ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = "lighter"; for (const e of ETOILES) { if (e.mag > 4.2) break; const z = A.eqVersEcl(e.v); if (Math.abs(z[2]) > 0.16) continue; const p = P(Math.atan2(z[1], z[0]), RZ - 12 + z[2] / 0.16 * 11), r = (4.8 - e.mag) * 0.9; ctx.drawImage(SPRITES[e.cl], p[0] - r, p[1] - r, 2 * r, 2 * r); } ctx.restore();
    for (const z of ZOD) { const p = P(lonEcl(CONS[z].v), RZ + 12); ctx.save(); texte(CONS[z].fr, Math.max(34, Math.min(C.W - 34, p[0])), p[1], "rgba(160,190,255,0.9)", "center", 10.5); ctx.restore(); }
    // Soleil
    ctx.save(); ctx.globalCompositeOperation = "lighter"; C.halo(cx, cy, 46, "#fff0b0", 0.55); ctx.restore(); ctx.fillStyle = "#fff6d0"; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, 7); ctx.fill();
    const terre = A.helio("terre", J), pT = [cx + k * terre[0], cy - k * terre[1]], L = [["terre", "Terre", "#6fb7ff"]].concat(PLANETES), PER = { mercure: 88, venus: 224.7, terre: 365.26, mars: 687, jupiter: 4332.6, saturne: 10759, uranus: 30687, neptune: 60190 };
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, RZ - 25, 0, 7); ctx.clip();
    for (const [n, , coul] of L) { ctx.strokeStyle = C.rgba(coul, n === DS.cible || n === "terre" ? 0.75 : 0.35); ctx.lineWidth = n === DS.cible || n === "terre" ? 1.6 : 1; ctx.beginPath(); for (let q = 0; q <= 120; q++) { const h = A.helio(n, J + PER[n] * q / 120); q ? ctx.lineTo(cx + k * h[0], cy - k * h[1]) : ctx.moveTo(cx + k * h[0], cy - k * h[1]); } ctx.stroke(); }
    ctx.restore();
    // ligne de visée Terre → planète choisie, prolongée jusqu'au zodiaque
    const inter = l => { const ux = Math.cos(l), uy = Math.sin(l), X = k * terre[0], Y = k * terre[1], b = X * ux + Y * uy, q = -b + Math.sqrt(Math.max(0, b * b - X * X - Y * Y + (RZ - 12) ** 2)); return [pT[0] + q * ux, pT[1] - q * uy]; };
    const coulC = PLANETES.find(p => p[0] === DS.cible)[2];
    if (DS.trace) { ctx.strokeStyle = C.rgba(coulC, 0.5); ctx.lineWidth = 3; const n = 80, larg = DS.cible === "mercure" ? 60 : 200; ctx.beginPath(); for (let q = 0; q <= n; q++) { const Jq = J - larg + larg * q / n, l = lonGeo(DS.cible, Jq), p = P(l, RZ - 30 - 14 * (n - q) / n); q ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); }
    { const l = lonGeo(DS.cible, J), f = inter(l); ctx.strokeStyle = C.rgba(coulC, 0.9); ctx.lineWidth = 1.5; ctx.setLineDash([7, 5]); ctx.beginPath(); ctx.moveTo(pT[0], pT[1]); ctx.lineTo(f[0], f[1]); ctx.stroke(); ctx.setLineDash([]); ctx.save(); ctx.globalCompositeOperation = "lighter"; C.halo(f[0], f[1], 13, coulC, 0.9); ctx.restore(); }
    { const l = lonEcl(A.soleil(J).eq), f = inter(l); ctx.strokeStyle = "rgba(255,226,122,0.35)"; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(pT[0], pT[1]); ctx.lineTo(f[0], f[1]); ctx.stroke(); ctx.setLineDash([]); }
    DS.pts = [];
    for (const [n, nom, coul] of L) { const h = A.helio(n, J), r = Math.hypot(h[0], h[1]); if (r > DS.ech * 1.03) continue; const X = cx + k * h[0], Y = cy - k * h[1], R = n === "terre" ? 8 : n === "jupiter" ? 9 : n === "saturne" ? 8 : n === "mercure" ? 4.5 : 6.5;
      // moitié éclairée tournée vers le Soleil
      const a = Math.atan2(cy - Y, cx - X); ctx.save(); ctx.globalCompositeOperation = "lighter"; C.halo(X, Y, R * 2.6, coul, 0.35); ctx.restore(); ctx.fillStyle = "#10141f"; ctx.beginPath(); ctx.arc(X, Y, R, 0, 7); ctx.fill(); ctx.fillStyle = coul; ctx.beginPath(); ctx.arc(X, Y, R, a - Math.PI / 2, a + Math.PI / 2); ctx.fill(); ctx.strokeStyle = C.rgba(coul, 0.8); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(X, Y, R, 0, 7); ctx.stroke();
      if (n === "saturne") { ctx.beginPath(); ctx.ellipse(X, Y, R * 1.9, R * 0.6, -0.4, 0, 7); ctx.stroke(); }
      texte(nom, X + R + 5, Y - R - 2, coul, "left", n === DS.cible || n === "terre" ? 13 : 11.5, n === DS.cible); if (n !== "terre") DS.pts.push([X, Y, n]); }
    // médaillon: aspect de la planète choisie vue de la Terre
    const E = etatPlanete(DS.cible, J), rm = C.W < 620 ? 28 : 46, mx = C.W - rm * 2 - 14, my = rm * 2 + 2, taille = 2 * Math.atan(A.RAYONS[DS.cible] / (E.i.d * A.UA)) * R2D * 3600;
    const dir = SC.H(E.i.eq), ez = dir.map(x => -x), nord = SC.H([0, 0, 1]), kz = V3.dot(nord, ez), ey = A.norm([0, 1, 2].map(i => nord[i] - kz * ez[i])), ex = V3.cross(ey, ez), rr = Math.max(5, rm * 0.95 * Math.min(1, taille / { mercure: 12, venus: 64, mars: 25, jupiter: 50, saturne: 44, uranus: 4, neptune: 2.5 }[DS.cible]) * (DS.cible === "saturne" ? 0.7 : 1));
    ctx.fillStyle = "rgba(4,8,18,0.9)"; ctx.strokeStyle = "rgba(255,255,255,0.3)"; ctx.beginPath(); ctx.arc(mx, my, rm + 12, 0, 7); ctx.fill(); ctx.stroke();
    dessinerPlanete({ k: DS.cible, info: E.i }, [mx, my], rr, dir, [ex, ey, ez]); texte("au télescope: " + fr(taille, 1) + "″", mx, my + rm + 25, "#cfd9e8", "center", 11);
  }
  function hudDessus() { const E = etatPlanete(DS.cible, SC.J), nom = PLANETES.find(p => p[0] === DS.cible)[1]; return "<br><b style='color:#ffe27a'>" + nom + "</b>: " + E.c + "<br>élongation " + fr(E.el, 0) + "°, éclairée à " + Math.round(E.i.phase * 100) + " %<br>" + "distance à la Terre " + fr(E.i.d, 2) + " UA<br>" + (E.v < 0 ? "<b style='color:#ff8fd8'>mouvement rétrograde</b>" : "mouvement direct") + " (" + fr(E.v, 2) + "°/jour)"; }
  const sD = surPlace(C.section("Système solaire vu de dessus"), sE);
  C.note(sD, "Les planètes à la date affichée, vues du nord de l'écliptique. La ligne de visée part de la Terre et se projette sur le zodiaque: suivre la planète choisie au moment où la Terre la dépasse. Rayons des astres non à l'échelle.");
  const selD = C.select(sD, PLANETES.map(([k, n]) => [k, "Planète suivie: " + n]), DS, "cible", () => { aller("dessus"); if (["jupiter", "saturne", "uranus", "neptune"].includes(DS.cible) && DS.ech < 5) DS.ech = 11; if (DS.cible === "uranus" || DS.cible === "neptune") DS.ech = 36; if (["mercure", "venus", "mars"].includes(DS.cible)) DS.ech = 2; });
  const bD = C.boutons(sD); C.bouton(bD, "Jusqu'à Mars", () => { DS.ech = 2; aller("dessus"); }); C.bouton(bD, "Jusqu'à Saturne", () => { DS.ech = 11.5; aller("dessus"); }); C.bouton(bD, "Jusqu'à Neptune", () => { DS.ech = 36; aller("dessus"); });
  const bD2 = C.boutons(sD);
  C.bouton(bD2, "▶ Rétrogradation de Mars (2026-2027)", () => { DS.cible = selD.value = "mars"; DS.ech = 2; aller("dessus"); S.date = new Date(2026, 9, 15, 0); fixerVitesse(864000); });
  C.bouton(bD2, "▶ Phases de Vénus", () => { DS.cible = selD.value = "venus"; DS.ech = 2; aller("dessus"); fixerVitesse(864000); });
  function fixerVitesse(v) { S.vitesse = v; selV.value = v; }

  // =================================================================== diagramme de Hertzsprung-Russell
  const HR = { oeil: true, proches: true, rayons: true, cib: null };
  const distance = e => (e.nom && DIST_ET[e.nom[0]]) || e.al || 0;
  const tempBV = bv => 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62));
  const bolo = T => { const x = Math.log10(Math.max(2700, T)) - 4; return -8.499 * x ** 4 + 13.421 * x ** 3 - 8.131 * x * x - 3.901 * x - 0.438; };   // correction bolométrique (Reed, 1998)
  function luminosite(M, T) { const L = Math.pow(10, -0.4 * (M + bolo(T) - 4.74)); return { L, R: Math.sqrt(L) * (5772 / T) ** 2 }; }
  let ptsHR = null;
  function preparerHR() {
    ptsHR = ETOILES.map(e => { const d = distance(e); return d ? { e, bv: e.bv, M: e.mag - 5 * Math.log10(d / 32.6156), d, rgb: e.rgb, cl: e.cl } : null; }).filter(Boolean);
    for (const [n, d, m, ci, sp] of PROCHES) { const c = couleurBV(Math.min(2.2, ci)); ptsHR.push({ proche: { n, sp, m }, bv: ci, M: m - 5 * Math.log10(d / 32.6156), d, rgb: c.rgb, cl: Math.max(0, Math.min(7, Math.round((ci + 0.3) / 2.1 * 7))) }); }
  }
  function cadreHR() { const g = C.W < 620 ? 38 : 58; return { x: bv => g + (bv + 0.4) / 2.55 * (C.W - g - 22), y: M => 64 + (M + 9.5) / 27 * (C.H - 64 - 44), g }; }
  function dessinerHR() {
    if (!ptsHR) preparerHR(); const Q = cadreHR(), bas = C.H - 44;
    ctx.fillStyle = "#03050c"; ctx.fillRect(0, 0, C.W, C.H);
    // bande des températures
    for (let i = 0; i < 120; i++) { const bv = -0.4 + 2.55 * i / 120, c = couleurBV(Math.max(-0.35, bv)).rgb; ctx.fillStyle = "rgb(" + c + ")"; ctx.fillRect(Q.x(bv), bas + 2, (C.W - Q.g - 22) / 120 + 1, 5); }
    ctx.lineWidth = 1; for (let M = -8; M <= 16; M += 4) { ctx.strokeStyle = "rgba(255,255,255,0.09)"; ctx.beginPath(); ctx.moveTo(Q.g, Q.y(M)); ctx.lineTo(C.W - 22, Q.y(M)); ctx.stroke(); texte(fr(M, 0), Q.g - 8, Q.y(M), "#b9c6dc", "right", 11); }
    for (const T of [20000, 10000, 7500, 6000, 5000, 4000, 3000]) { let a = -0.4, b = 2.3; for (let q = 0; q < 40; q++) { const m = (a + b) / 2; if (tempBV(m) > T) a = m; else b = m; } if (a < -0.38 || a > 2.1) continue; ctx.strokeStyle = "rgba(255,255,255,0.09)"; ctx.beginPath(); ctx.moveTo(Q.x(a), 64); ctx.lineTo(Q.x(a), bas); ctx.stroke(); texte(T.toLocaleString("fr-FR") + (C.W < 620 ? "" : " K"), Q.x(a), bas + 18, "#ffd9a0", "center", 11); }
    texte("température de surface (échelle décroissante) · indice de couleur B−V", (Q.g + C.W) / 2, bas + 34, "#d8e2ee", "center", 11.5);
    ctx.save(); ctx.translate(12, (64 + bas) / 2); ctx.rotate(-Math.PI / 2); texte("magnitude absolue (étoiles lumineuses en haut)", 0, 0, "#d8e2ee", "center", 11.5); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(Q.g, 56, C.W - Q.g - 22, bas - 56); ctx.clip();
    if (HR.rayons) for (const R of [0.01, 0.1, 1, 10, 100, 1000]) { ctx.strokeStyle = "rgba(120,220,255,0.28)"; ctx.setLineDash([4, 5]); ctx.beginPath(); let der = null; for (let q = 0; q <= 60; q++) { const bv = -0.35 + 2.4 * q / 60, T = tempBV(bv), M = 4.74 - 5 * Math.log10(R) - 10 * Math.log10(T / 5772) - bolo(T); q ? ctx.lineTo(Q.x(bv), Q.y(M)) : ctx.moveTo(Q.x(bv), Q.y(M)); if (q === (R >= 100 ? 22 : 9)) der = [Q.x(bv), Q.y(M)]; } ctx.stroke(); ctx.setLineDash([]); texte(R === 1 ? "1 rayon solaire" : fr(R, R < 0.1 ? 2 : R < 1 ? 1 : 0) + " R☉", der[0], der[1] - 8, "rgba(150,225,255,0.85)", "left", 10.5); }
    ctx.globalCompositeOperation = "lighter";
    for (const p of ptsHR) { if (p.e ? !HR.oeil : !HR.proches) continue; const r = p.e ? 4.2 : 3.4; ctx.globalAlpha = p.e ? 0.75 : 0.9; ctx.drawImage(SPRITES[p.cl], Q.x(p.bv) - r, Q.y(p.M) - r, 2 * r, 2 * r); }
    ctx.restore(); ctx.globalAlpha = 1;
    const mob = C.W < 620; for (const [t, bv, M, c] of [["SUPERGÉANTES", 0.75, -7.6, "#ffb8d8"], ["GÉANTES", 1.32, -1.9, "#ffc48a"], ["SÉQUENCE PRINCIPALE", 0.95, 8.6, "#b8d8ff"], ["NAINES BLANCHES", 0.02, 14.6, "#e8f0ff"], ["NAINES ROUGES", 1.48, 15.6, "#ff9a7a"]]) texte(t, Q.x(bv), Q.y(M), c, "center", mob ? 10 : 13, true);
    const marque = (bv, M, nom, c, g) => { const x = Q.x(bv), y = Q.y(M); ctx.strokeStyle = c; ctx.lineWidth = g ? 2.2 : 1.2; ctx.beginPath(); ctx.arc(x, y, g ? 9 : 5, 0, 7); ctx.stroke(); texte(nom, x + (g ? 13 : 8), y, c, "left", g ? 13.5 : 11, g); };
    marque(0.656, 4.83, "Soleil", "#ffe27a");
    for (const n of mob ? ["Sirius", "Bételgeuse", "Rigel"] : ["Sirius", "Véga", "Bételgeuse", "Rigel", "Aldébaran", "Arcturus", "Antarès", "Deneb", "Polaire", "Altaïr"]) { const p = ptsHR.find(q => q.e && q.e.nom && q.e.nom[0] === n); if (p && !(S.sel && S.sel.e === p.e)) marque(p.bv, p.M, n, "rgba(255,255,255,0.8)"); }
    if (S.sel && S.sel.genre === "etoile") { const p = ptsHR.find(q => q.e === S.sel.e); if (p) marque(p.bv, p.M, (p.e.nom && p.e.nom[0]) || "HIP " + p.e.id, "#ff5fd2", true); }
    if (HR.cib) marque(HR.cib.bv, HR.cib.M, nomHR(HR.cib) + " (" + (HR.cib.e ? HR.cib.e.sp : HR.cib.proche.sp) + ", " + fmtDist(HR.cib.d) + ")", "#7ff9ff", true);
  }
  const nomHR = p => p.e ? ((p.e.nom && (p.e.nom[0] || p.e.nom[1] + " " + (CONS[p.e.nom[2]] ? CONS[p.e.nom[2]].gen : ""))) || "HIP " + p.e.id) : p.proche.n;
  function viserHR(x, y) { if (!ptsHR) return null; const Q = cadreHR(); let b = null, db = 14; for (const p of ptsHR) { if (p.e ? !HR.oeil : !HR.proches) continue; const d = Math.hypot(Q.x(p.bv) - x, Q.y(p.M) - y) - (p.e && p.e.nom && p.e.nom[0] ? 3 : 0); if (d < db) { db = d; b = p; } } return b; }
  const sH = surPlace(C.section("Diagramme de Hertzsprung-Russell"), sE);
  C.note(sH, "Magnitude absolue (éclat à 32,6 al) en fonction de la couleur. Cliquer sur un point pour sélectionner l'étoile, puis « Voir dans le ciel ». L'œil nu ne voit presque que des étoiles très lumineuses; les étoiles proches, elles, sont surtout des naines rouges invisibles à l'œil nu.");
  C.caseC(sH, "Étoiles visibles à l'œil nu (" + ETOILES.filter(e => distance(e)).length.toLocaleString("fr-FR") + ")", HR, "oeil", () => aller("hr")); C.caseC(sH, "Étoiles faibles à moins de 50 al (" + PROCHES.length + ")", HR, "proches", () => aller("hr")); C.caseC(sH, "Lignes d'égal rayon (Stefan)", HR, "rayons", () => aller("hr"));
  C.bouton(C.boutons(sH), "Voir dans le ciel", () => { if (S.sel) centrer(); });

  // =================================================================== latitude, analemme, précession
  const sL = surPlace(C.section("Latitude, analemme et précession"), sE), LL = { lat: LIEU.lat, an: 0 };
  const cL = C.curseur(sL, "Latitude (méridien de Caen)", LL, "lat", -90, 90, 0.1, v => fr(Math.abs(v), 1) + "° " + (v >= 0 ? "N" : "S"), () => fixerLat(LL.lat));
  const bL = C.boutons(sL); for (const [n, l] of [["Caen", CAEN], ["Pôle Nord", 90], ["Cercle polaire", 66.6], ["Tropique", 23.44], ["Équateur", 0], ["Hémisphère sud", -35], ["Pôle Sud", -90]]) C.bouton(bL, n, () => fixerLat(l));
  C.note(sL, "Seule la latitude change: l'heure affichée reste l'heure légale française. À essayer: le soleil de minuit au cercle polaire le 21 juin, le Soleil au zénith au tropique, le ciel de l'équateur où tous les astres se lèvent.");
  function fixerLat(l) { LIEU.lat = Math.abs(l - CAEN) < 0.06 ? CAEN : l; A.fixerLatitude(LIEU.lat); cL.fixer(LIEU.lat); cleTr = ""; ana.cle = ""; if (S.sel) { calculer(); afficherFiche(); } boxE.innerHTML = "<span class='note'>La latitude a changé: cliquer sur « Recalculer ».</span>"; }
  const ana = { cle: "", pts: [] };
  const caseAn = C.caseC(sL, "Analemme (Soleil toute l'année à cette heure)", S, "analemme", () => { if (!S.analemme) return; aller("sol"); quitterPrec(); if (S.vitesse && S.vitesse !== 1) fixerVitesse(0); calculer(); if (SC.hSol < 5) { const d = new Date(S.date); d.setHours(d.getTimezoneOffset() < -90 ? 14 : 13, 0, 0, 0); S.date = d; calculer(); } S.az = azDe(SC.sol); S.alt = Math.min(60, Math.max(20, Math.abs(90 - Math.abs(LIEU.lat)))); S.fov = 100; });
  function analemme() {
    const J0 = SC.J, an = S.date.getFullYear(), h = (J0 % 1).toFixed(3), cle = [an, h, LIEU.lat].join();
    if (cle !== ana.cle) { ana.cle = cle; ana.pts = []; const Jd = Math.floor(A.jd(new Date(an, 0, 1))) + (J0 % 1); for (let k = 0; k <= 73; k++) { const J = Jd + k * 5, R = A.repere(J); ana.pts.push({ J, d: A.norm(A.mulMV(R.M, A.soleil(J).eq)) }); }
      ana.mois = []; for (let m = 0; m < 12; m++) { const J = Math.floor(A.jd(new Date(an, m, 1, 12))) + (J0 % 1), R = A.repere(J); ana.mois.push({ t: MOIS[m].slice(0, m === 5 || m === 6 ? 4 : 3), d: A.norm(A.mulMV(R.M, A.soleil(J).eq)) }); } }
    trace(ana.pts.map(p => proj(p.d, true)), "rgba(255,200,60,0.95)", 2.4);
    for (const m of ana.mois) { const p = proj(m.d, true); if (!p) continue; ctx.fillStyle = "#fff2b0"; ctx.beginPath(); ctx.arc(p[0], p[1], 3.5, 0, 7); ctx.fill(); if (S.fov < 130) texte("1er " + m.t, p[0] + 8, p[1], "#ffe9a0", "left", 11); }
    // encart: équation du temps
    const w = Math.min(250, C.W * 0.42), h2 = 120, ox = C.W - w - 14, oy = 14, X = k => ox + 28 + k / 365 * (w - 38), Y = e => oy + 64 - e * 2.4, Jd = Math.floor(A.jd(new Date(an, 0, 1))) + 0.5;
    ctx.fillStyle = "rgba(5,8,18,0.82)"; ctx.fillRect(ox, oy, w, h2); ctx.strokeStyle = "rgba(255,226,122,0.5)"; ctx.lineWidth = 1; ctx.strokeRect(ox, oy, w, h2);
    for (const e of [-15, 0, 15]) { ctx.strokeStyle = e ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.4)"; ctx.beginPath(); ctx.moveTo(X(0), Y(e)); ctx.lineTo(X(365), Y(e)); ctx.stroke(); texte(e > 0 ? "+15" : fr(e, 0), ox + 24, Y(e), "#b9c6dc", "right", 10); }
    ctx.strokeStyle = "#ffcf4a"; ctx.lineWidth = 1.8; ctx.beginPath(); for (let k = 0; k <= 365; k += 5) k ? ctx.lineTo(X(k), Y(A.equationTemps(Jd + k))) : ctx.moveTo(X(k), Y(A.equationTemps(Jd + k))); ctx.stroke();
    const kj = J0 - Jd, e0 = A.equationTemps(J0); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(X(Math.max(0, Math.min(365, kj))), Y(e0), 4, 0, 7); ctx.fill(); texte("Équation du temps: " + (e0 >= 0 ? "+" : "−") + fr(Math.abs(e0), 1) + " min", ox + w / 2, oy + h2 - 9, "#ffe27a", "center", 11.5, true);
  }
  C.note(sL, "Le « 8 » a deux causes: l'inclinaison de l'axe (hauteur, et un terme de période six mois) et l'excentricité de l'orbite (terme annuel).");
  const cP = C.curseur(sL, "Précession: année", LL, "an", -13000, 15000, 50, v => S.prec == null ? "(inactive)" : anTxt(2000 + v), () => entrerPrec());
  const bP = C.boutons(sL); const bPj = C.bouton(bP, "▶ Précession sur 26 000 ans", () => { if (S.prec == null) { LL.an = -10000; entrerPrec(); prec.joue = true; } else prec.joue = !prec.joue; majP(); }); C.bouton(bP, "Quitter la précession", () => quitterPrec());
  for (const [n, a] of [["Thuban (−2800)", -4800], ["Polaire (2100)", 100], ["Alderamin (7500)", 5500], ["Véga (13700)", 11700]]) C.bouton(bP, n, () => { LL.an = a; prec.joue = false; entrerPrec(); majP(); });
  C.note(sL, "L'axe de la Terre décrit un cône en environ 25 800 ans. Modèle simple: rotation uniforme de 50,3″ par an, obliquité constante, mouvements propres des étoiles négligés. Le Soleil, la Lune et les planètes sont masqués, car leurs éléments orbitaux ne valent que de 1800 à 2050.");
  const prec = { joue: false, avant: null };
  const anTxt = a => { const x = Math.round(a / 10) * 10; return x <= 0 ? "−" + Math.abs(x).toLocaleString("fr-FR") : "+" + x.toLocaleString("fr-FR"); };
  function majP() { bPj.textContent = S.prec != null && prec.joue ? "❚❚ Pause" : "▶ Précession sur 26 000 ans"; }
  function entrerPrec() {
    if (S.prec == null) { prec.avant = { atmos: S.atmos, sol: S.sol, vitesse: S.vitesse, az: S.az, alt: S.alt, fov: S.fov, ecl: S.ecl, analemme: S.analemme }; aller("sol"); cadrer({ atmos: false, vitesse: 0, suivre: false, analemme: false }); caseAn.checked = false; S.sel = null; afficherFiche(); VOL = null; S.az = LIEU.lat >= 0 ? 0 : 180; S.alt = Math.max(30, Math.min(80, Math.abs(LIEU.lat))); S.fov = 90; }
    S.prec = LL.an; A.precessionLongue(S.prec); cP.fixer(LL.an); cleTr = "";
  }
  function quitterPrec() { if (S.prec == null) return; S.prec = null; prec.joue = false; A.precessionLongue(null); cP.fixer(0); if (prec.avant) { const v = prec.avant; cadrer({ atmos: v.atmos, sol: v.sol, vitesse: v.vitesse, ecl: v.ecl }); Object.assign(S, { az: v.az, alt: v.alt, fov: v.fov }); } majP(); }
  function dessinerPrec(dt) {
    if (prec.joue) { LL.an += dt * 900; if (LL.an > 15000) LL.an = -11000; S.prec = LL.an; A.precessionLongue(S.prec); cP.fixer(Math.round(LL.an / 50) * 50); }
    // cercle décrit par le pôle parmi les étoiles (pôle de date exprimé en J2000)
    const pole = an => { const t = 50.29 / 3600 * an * D2R, e = 23.43928 * D2R, l = Math.PI / 2 - t; return A.norm(A.eclVersEq([Math.sin(e) * Math.cos(l), Math.sin(e) * Math.sin(l), Math.cos(e)])); };
    const pts = []; for (let a = 0; a <= 25770; a += 215) pts.push(proj(SC.H(pole(a)))); trace(pts, "rgba(255,120,220,0.8)", 1.8, [8, 5]);
    for (let a = -10000; a <= 14000; a += 2000) { const p = proj(SC.H(pole(a - 2000))); if (p) { ctx.fillStyle = "#ff9be4"; ctx.beginPath(); ctx.arc(p[0], p[1], 3, 0, 7); ctx.fill(); if (S.fov < 130) texte(anTxt(a), p[0] + 7, p[1] + 8, "#ffb8ec", "left", 11); } }
    const ec = proj(SC.H(POLE_ECL)); if (ec) { ctx.strokeStyle = "#ffd36b"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(ec[0] - 6, ec[1]); ctx.lineTo(ec[0] + 6, ec[1]); ctx.moveTo(ec[0], ec[1] - 6); ctx.lineTo(ec[0], ec[1] + 6); ctx.stroke(); texte("pôle de l'écliptique (fixe)", ec[0] + 9, ec[1], "#ffd36b", "left", 11); }
  }
  function etoilePolaire() { let b = null, db = 99; for (const e of ETOILES) { if (e.mag > 3.7) break; const s = A.anglEntre(e.v, SC.poleDate); if (s < db) { db = s; b = e; } } return [b, db]; }
  function hudPrec() { const [e, s] = etoilePolaire(), n = e.nom && e.nom[0] ? e.nom[0] : e.nom ? e.nom[1] + " " + (CONS[e.nom[2]] ? CONS[e.nom[2]].gen : "") : "HIP " + e.id; return "<b style='font-size:18px;color:#ff9be4'>Année " + anTxt(2000 + S.prec) + "</b><br>" + nomLieu() + " · précession de l'axe de la Terre<br>Étoile brillante la plus proche du pôle: <b style='color:#ffe27a'>" + n + "</b><br>à " + fr(s, 1) + "° du pôle (magnitude " + fr(e.mag, 1) + ")"; }

  // =================================================================== étoiles filantes
  // nom, radiant (α, δ), longitude du Soleil au maximum (J2000), taux horaire zénithal, décroissance B (10^(−B·|Δλ|)), corps parent
  const ESSAIMS = [["Quadrantides", 230, 49, 283.15, 110, 1.8, "astéroïde 2003 EH1"], ["Lyrides", 271, 34, 32.32, 18, 0.22, "comète Thatcher"], ["Êta-aquarides", 338, -1, 45.5, 50, 0.08, "comète de Halley"], ["Perséides", 48, 58, 140.0, 100, 0.2, "comète Swift-Tuttle"], ["Orionides", 95, 16, 208, 20, 0.12, "comète de Halley"], ["Léonides", 152, 22, 235.27, 12, 0.39, "comète Tempel-Tuttle"], ["Géminides", 112, 33, 262.2, 150, 0.3, "astéroïde Phaéthon"], ["Ursides", 217, 76, 270.7, 10, 0.6, "comète Tuttle"]].map(([nom, ra, dec, lam, zhr, B, corps]) => ({ nom, v: A.radec(ra, dec), lam, zhr, B, corps }));
  const lamSol = J => A.longitudeSoleil(J) - 1.396971 * (J - 2451545) / 36525;
  function maximum(e, J) { let t = J + mod(e.lam - lamSol(J), 360) / 0.9856; for (let k = 0; k < 15; k++) t += (mod(e.lam - lamSol(t) + 180, 360) - 180) / 0.9856; return t; }
  const FIL = []; let taux = [];
  function calculerTaux() {
    taux = []; if (!S.filantes || S.prec != null) return; const l = lamSol(SC.J), ml = S.lieu === "campagne" ? 6.3 : S.lieu === "banlieue" ? 5 : 3.8;
    for (const e of ESSAIMS) { const dl = Math.abs(mod(l - e.lam + 180, 360) - 180), z = e.zhr * Math.pow(10, -e.B * dl); if (z < 1.5) continue; const d = SC.H(e.v), h = d[2]; taux.push({ e, d, z, n: h > 0 ? z * h * Math.pow(2.3, ml - 6.5) : 0 }); }
  }
  function filantes(dt) {
    calculerTaux(); const nuit = !S.atmos || SC.hSol < -9;
    for (const t of taux) { const p = proj(t.d, true); if (p && nuit && t.d[2] > -0.02) { ctx.strokeStyle = "rgba(160,255,220,0.8)"; ctx.lineWidth = 1.2; for (let q = 0; q < 8; q++) { const a = q * Math.PI / 4; ctx.beginPath(); ctx.moveTo(p[0] + 6 * Math.cos(a), p[1] + 6 * Math.sin(a)); ctx.lineTo(p[0] + 13 * Math.cos(a), p[1] + 13 * Math.sin(a)); ctx.stroke(); } texte("radiant des " + t.e.nom, p[0] + 16, p[1] - 12, "#a8ffe0", "left", 11.5); } }
    if (nuit) for (const t of taux) if (Math.random() < t.n * S.multEF / 3600 * dt && FIL.length < 40) {
      // départ à une distance angulaire quelconque du radiant, trajectoire le long d'un grand cercle issu du radiant
      const a = Math.random() * TAU, th = (12 + 60 * Math.random()) * D2R; let u = A.norm(V3.cross(t.d, [0.3, 0.7, 0.2])); const w = V3.cross(t.d, u), c = Math.cos(a), s = Math.sin(a), dir = [0, 1, 2].map(i => c * u[i] + s * w[i]);
      const m = 4.5 + Math.log(Math.max(1e-3, Math.random())) / Math.log(2.3) * 1.1; FIL.push({ r: t.d, dir, th, L: (4 + 14 * Math.sin(th) * Math.random()) * D2R, t: 0, T: 0.35 + 0.4 * Math.random(), m, v: Math.random() < 0.3 }); }
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
    for (let i = FIL.length - 1; i >= 0; i--) { const f = FIL[i]; f.t += dt; if (f.t > f.T + 0.5) { FIL.splice(i, 1); continue; }
      const pt = x => { const t = f.th + f.L * x, c = Math.cos(t), s = Math.sin(t); return [0, 1, 2].map(k => c * f.r[k] + s * f.dir[k]); }, tete = Math.min(1, f.t / f.T), fin = f.t > f.T ? 1 - (f.t - f.T) / 0.5 : 1, al = fin * Math.min(1, Math.max(0.25, (5.2 - f.m) / 4)), ep = Math.max(1, (4.6 - f.m) * 0.7);
      for (let q = 0; q < 12; q++) { const x0 = Math.max(0, tete - 0.7) + (tete - Math.max(0, tete - 0.7)) * q / 12, x1 = Math.max(0, tete - 0.7) + (tete - Math.max(0, tete - 0.7)) * (q + 1) / 12, d0 = pt(x0), d1 = pt(x1); if (S.sol && d1[2] < 0) continue; const a = proj(d0), b = proj(d1); if (!a || !b) continue; ctx.strokeStyle = (f.v ? "rgba(170,255,210," : "rgba(255,250,235,") + (al * (q + 1) / 12).toFixed(3) + ")"; ctx.lineWidth = ep * (0.4 + 0.6 * (q + 1) / 12); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
      if (f.t < f.T) { const p = proj(pt(tete)); if (p && !(S.sol && pt(tete)[2] < 0)) C.halo(p[0], p[1], ep * 5, "#ffffff", al * 0.9); } }
    ctx.restore();
  }
  const sFi = surPlace(C.section("Étoiles filantes"), sE);
  C.caseC(sFi, "Montrer les essaims actifs", S, "filantes");
  C.curseur(sFi, "Accélération de l'averse", S, "multEF", 1, 200, 1, v => "×" + v);
  const ulF = el("ul", { class: "evts" }, sFi);
  function listeEssaims() {
    ulF.innerHTML = ""; const J = A.jd(S.date); ESSAIMS.map(e => [maximum(e, J - 1), e]).sort((a, b) => a[0] - b[0]).forEach(([t, e]) => {
      // meilleure heure: radiant au plus haut, nuit noire, la nuit la plus proche du maximum
      let b = null; const n0 = jdVersDate(t); n0.setHours(12, 0, 0, 0); if (jdVersDate(t).getHours() < 12) n0.setDate(n0.getDate() - 1);
      for (let k = 0; k < 96; k++) { const j = A.jd(n0) + k / 96, R = A.repere(j), hs = Math.asin(A.norm(A.mulMV(R.M, A.soleil(j).eq))[2]) * R2D, h = A.mulMV(R.M, e.v)[2]; if (hs < -12 && (!b || h > b.h)) b = { j, h }; }
      if (!b) b = { j: t, h: 0 }; const R = A.repere(b.j), l = A.luneHorizontale(b.j, R), el2 = A.anglEntre(A.mulMV(R.M, l.geo.eq), A.mulMV(R.M, A.soleil(b.j).eq)), fl = (1 - Math.cos(el2 * D2R)) / 2, gene = l.dir[2] > 0 ? (fl > 0.6 ? "Lune gênante" : fl > 0.2 ? "Lune un peu gênante" : "ciel sans Lune gênante") : "Lune couchée", d = jdVersDate(b.j);
      const li = el("li", { html: "<b>" + e.nom + "</b>, " + d.getDate() + " " + MOIS[d.getMonth()] + " " + d.getFullYear() + " vers " + d.getHours() + " h: jusqu'à " + Math.max(1, Math.round(e.zhr * Math.max(0, b.h) / 5) * 5) + " par heure sous un ciel parfait, " + gene + " (" + e.corps + ")" }, ulF);
      li.addEventListener("click", () => { quitterPrec(); aller("sol"); cadrer({ date: d, vitesse: 1, atmos: true, sol: true, filantes: true, suivre: false }); calculer(); const v = SC.H(e.v); S.az = azDe(v); S.alt = Math.max(28, Math.min(70, hDe(v))); S.fov = 115; }); });
  }
  C.bouton(C.boutons(sFi), "Prochains maximums à partir de la date affichée", listeEssaims);
  C.note(sFi, "Les traînées semblent partir d'un même point, le radiant: ce sont des trajectoires parallèles vues en perspective. Dates calculées d'après la longitude du Soleil; taux moyens, variables d'une année à l'autre.");

  // =================================================================== silhouette de Caen vue de la Prairie
  const MONU = (() => {
    const L = [], pol = (az, dist, base, pts, o) => L.push(Object.assign({ pts: pts.map(([x, y]) => [az + Math.atan(x / dist) * R2D, Math.atan((y + base) / dist) * R2D]) }, o || {}));
    // toits de la ville
    let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    { const p = [[-420, 0]]; let x = -420; while (x < 1500) { const w = 14 + 26 * rnd(), h = 9 + 9 * rnd(); p.push([x, h], [x + w / 2, h + 5 * rnd()], [x + w, h]); x += w; } p.push([x, 0]); pol(18, 1500, 4, p, { t: 0.55, fen: 60 }); }
    // CHU de Caen (tour, sur le plateau au nord)
    pol(19.5, 3900, 48, [[-45, 0], [-45, 84], [-30, 84], [-30, 92], [30, 92], [30, 84], [45, 84], [45, 0]], { t: 0.6, fen: 46 });
    // château ducal: remparts, tours, église Saint-Georges
    { const p = [[-140, 0], [-140, 20]]; for (let x = -140; x < 140; x += 8) p.push([x, 22], [x + 5, 22], [x + 5, 20], [x + 8, 20]); p.push([140, 20], [140, 0]); pol(31, 1750, 8, p, { t: 0.9, or: 1 });
      for (const x of [-140, -70, 5, 78, 135]) pol(31, 1748, 8, [[x - 9, 0], [x - 9, 28], [x - 9, 30], [x - 5, 30], [x - 5, 28], [x - 2, 28], [x - 2, 30], [x + 2, 30], [x + 2, 28], [x + 5, 28], [x + 5, 30], [x + 9, 30], [x + 9, 0]], { t: 1, or: 1 });
      pol(31, 1752, 8, [[30, 20], [30, 32], [36, 40], [62, 40], [66, 32], [66, 20]], { t: 0.9 }); }
    // église Saint-Pierre: nef et flèche
    pol(40, 1625, 2, [[-50, 0], [-50, 22], [-44, 30], [22, 30], [28, 20], [34, 26], [44, 14], [44, 0]], { t: 0.9, or: 1 });
    pol(40, 1622, 2, [[-8, 0], [-8, 40], [-9, 41], [-8, 50], [-6.5, 42], [-5.5, 43], [-0.7, 76], [0, 78], [0.7, 76], [5.5, 43], [6.5, 42], [8, 50], [9, 41], [8, 40], [8, 0]], { t: 1, or: 1, baies: [[-4, 24, 2.4, 13], [1.6, 24, 2.4, 13]] });
    // Abbaye aux Dames: deux tours carrées sur la colline
    pol(46, 2180, 22, [[-46, 0], [-46, 30], [-45, 32], [-34, 32], [-33, 30], [-33, 18], [-30, 24], [34, 24], [38, 18], [38, 0]], { t: 0.85, or: 1 }); pol(46, 2181, 22, [[-28, 0], [-28, 30], [-27, 32], [-17, 32], [-16, 30], [-16, 0]], { t: 0.8, or: 1 });
    // Abbaye aux Hommes: abbatiale Saint-Étienne (façade ouest à gauche), puis bâtiments conventuels
    const AZ = 10.5, D = 980, tour = (x, dz, t) => pol(AZ, D + dz, 4, [[x - 5.5, 0], [x - 5.5, 47], [x - 6.5, 48], [x - 5.4, 60], [x - 4, 50], [x - 3.6, 52], [x - 0.5, 80], [x, 82], [x + 0.5, 80], [x + 3.6, 52], [x + 4, 50], [x + 5.4, 60], [x + 6.5, 48], [x + 5.5, 47], [x + 5.5, 0]], { t, or: 1, baies: [[x - 3.6, 32, 1.6, 11], [x - 0.8, 32, 1.6, 11], [x + 2, 32, 1.6, 11]] });
    tour(-38, 14, 0.85); tour(-54, 0, 1);
    pol(AZ, D, 4, [[-50, 0], [-50, 22], [-46, 30], [24, 30], [24, 22], [34, 22], [38, 34], [44, 38], [66, 38], [72, 28], [80, 16], [80, 0]], { t: 0.92, or: 1 });
    pol(AZ, D, 4, [[14, 28], [14, 42], [16, 43], [21, 49], [26, 43], [28, 42], [28, 28]], { t: 1, or: 1 });
    for (const [x, h] of [[40, 52], [48, 58], [60, 58], [68, 50]]) pol(AZ, D, 4, [[x - 2.4, 20], [x - 2.4, h - 14], [x - 2.9, h - 13.5], [x, h], [x + 2.9, h - 13.5], [x + 2.4, h - 14], [x + 2.4, 20]], { t: 1, or: 1 });
    pol(AZ, D - 60, 4, [[-30, 0], [-30, 15], [-26, 20], [112, 20], [116, 15], [116, 0]], { t: 0.75, or: 0.8, etages: [-26, 112, 3, 11, 24] });
    return L;
  })();
  function monuments() {
    const lum = 0.06 + 0.94 * Math.pow(luminositeCiel(), 1.6), nuit = Math.max(0, 1 - luminositeCiel() * 3), q = proj(dirAzAlt(28, 1)); if (!q || V3.dot(dirAzAlt(28, 1), CAM.f) < -0.2) return;
    const P = ([a, h]) => { const v = dirAzAlt(a, h), c = Math.max(-0.9, V3.dot(v, CAM.f)), k = 2 / (1 + c) * CAM.k; return [C.W / 2 + k * V3.dot(v, CAM.r), C.H / 2 - k * V3.dot(v, CAM.u)]; };
    for (const m of MONU) {
      ctx.beginPath(); m.pts.forEach((p, i) => { const r = P(p); i ? ctx.lineTo(r[0], r[1]) : ctx.moveTo(r[0], r[1]); }); ctx.closePath();
      // de jour: pierre de Caen à contre-jour; de nuit: éclairage doré des monuments
      const t = m.t || 1, o = (m.or || 0) * nuit, j = lum;
      ctx.fillStyle = "rgb(" + [10 + 150 * j * t + 88 * o * t, 13 + 140 * j * t + 58 * o * t, 14 + 112 * j * t + 20 * o * t].map(Math.round) + ")"; ctx.fill();
      if (S.fov < 75 && (j > 0.3 || o)) { ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 0.8; ctx.stroke(); }
      if (S.fov < 60 && (m.baies || m.etages)) { const conv = (x, y, D) => P([10.5 + Math.atan(x / D) * R2D, Math.atan((y + 4) / D) * R2D]); ctx.fillStyle = nuit > 0.5 ? "rgba(40,24,8,0.75)" : "rgba(30,28,24,0.55)";
        if (m.etages) { const [x0, x1, y0, y1, n] = m.etages; for (let e = 0; e < 2; e++) for (let i = 0; i < n; i++) { const a = conv(x0 + (x1 - x0) * (i + 0.3) / n, y0 + e * (y1 - y0) / 1.6 + 4, 920), b = conv(x0 + (x1 - x0) * (i + 0.62) / n, y0 + e * (y1 - y0) / 1.6, 920); if (nuit > 0.5) ctx.fillStyle = (i * 7 + e * 3) % 5 < 2 ? "rgba(255,225,150,0.85)" : "rgba(40,24,8,0.75)"; ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); } }
        else { const az = m.pts[0][0] > 30; for (const [x, y, w, h] of m.baies) { const f = az ? (u, v) => P([40 + Math.atan(u / 1622) * R2D, Math.atan((v + 2) / 1622) * R2D]) : (u, v) => conv(u, v, 980), a = f(x, y + h), b = f(x + w, y); ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); } } }
      if (m.fen && nuit > 0.3) { ctx.fillStyle = "rgba(255,214,130," + 0.75 * nuit + ")"; let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, a0 = m.pts[0][0], a1 = m.pts[m.pts.length - 1][0], hm = Math.max(...m.pts.map(p => p[1])), hb = m.pts[0][1]; for (let i = 0; i < m.fen; i++) { const p = P([a0 + (a1 - a0) * (0.04 + 0.92 * rnd()), hb + (hm - hb) * (m.fen < 50 ? 0.9 : 0.55) * rnd()]), z = S.fov < 40 ? 2.4 : 1.4; ctx.fillRect(p[0], p[1], z, z); } }
    }
    if (S.fov < 45 && S.cardinaux) for (const [n, a, h] of [["Abbaye aux Hommes", 9, 5.6], ["Château", 31, 1.9], ["Saint-Pierre", 40, 3.3], ["Abbaye aux Dames", 46, 1.9], ["CHU", 19.5, 2.5]]) { const p = P([a, h]); texte(n, p[0], p[1], "rgba(255,230,180,0.9)", "center", 11.5); }
  }
  C.bouton(bVue, "Monuments de Caen", () => { quitterPrec(); if (!estCaen()) fixerLat(CAEN); aller("sol"); S.sol = true; synchroCases(); S.suivre = false; vol({ az: 26, alt: 7, fov: 36 }, 2.5); });

  // =================================================================== aiguillage
  function aller(v) { if (v !== "sol") quitterPrec(); S.vue = v; rVue.fixer(v); surVue(); }
  function surVue() { if (S.vue !== "sol" && S.prec != null) { const v = S.vue; quitterPrec(); S.vue = v; } if (S.vue === "jup") { if (JP.t0 == null || SC && Math.abs(SC.J - JP.t0) > JP.fen && !JP.mes.some(m => m.length)) JP.t0 = A.jd(S.date) - 0.05; majJup(); } if (S.vue === "dessus" && S.sel && S.sel.genre === "planete") { DS.cible = selD.value = S.sel.pl.k; const r = { mercure: 0.4, venus: 0.7, mars: 1.6, jupiter: 5.4, saturne: 10, uranus: 20, neptune: 30 }[DS.cible]; if (r > DS.ech) DS.ech = r * 1.2; } }
  function retourCaen() { quitterPrec(); if (!estCaen()) fixerLat(CAEN); S.analemme = false; caseAn.checked = false; }
  let tPrec = performance.now();
  function ciel() { const t = performance.now(), dt = Math.min(0.1, (t - tPrec) / 1000); tPrec = t; if (S.prec != null) { dessinerPrec(dt); return; } if (S.analemme) analemme(); if (S.filantes) filantes(dt); }
  function hudCiel() { let h = ""; const nuit = !S.atmos || SC.hSol < -9; if (S.vue === "sol" && S.filantes && nuit) for (const t of taux) h += "<br><span style='color:#a8ffe0'>" + t.e.nom + ": " + (t.n > 0.5 ? "environ " + Math.round(t.n) + " par heure" : t.d[2] < 0 ? "radiant sous l'horizon" : "moins de 1 par heure") + (S.multEF > 1 ? " (affichées ×" + S.multEF + ")" : "") + "</span>"; return h; }
  let dg = null;
  const vues = {
    jup: { dessiner: dessinerJup },
    dessus: { dessiner: dessinerDessus, zoom: f => { DS.ech = Math.max(0.5, Math.min(40, DS.ech * f)); }, bas: (x, y) => { dg = [x, y]; }, haut: (x, y) => { if (!dg || !DS.pts) return; const p = DS.pts.find(q => Math.hypot(q[0] - x, q[1] - y) < 16); if (p) { DS.cible = selD.value = p[2]; } dg = null; } },
    hr: { dessiner: dessinerHR, survol: (x, y) => { HR.cib = viserHR(x, y); }, bas: (x, y) => { HR.cib = viserHR(x, y); }, haut: (x, y) => { const p = viserHR(x, y); if (p && p.e) selectionner({ genre: "etoile", e: p.e }); } }
  };
  const hud = () => S.vue === "dessus" ? hudDessus() : S.vue === "jup" ? "<br>Jupiter à D = " + fr(distJup(), 2) + " UA · satellites vus au télescope" : "<br>" + (S.sel && S.sel.genre === "etoile" ? "Étoile sélectionnée entourée en rose" : "Toucher un point pour identifier l'étoile");
  // rubrique « Comprendre »
  comp("Les satellites de Jupiter et la masse de la planète", "Vue par la tranche, une orbite circulaire de rayon a donne une position apparente x = a sin(2πt/T + φ). La troisième loi de Kepler T²/a³ = 4π²/(GM) relie a et T à la seule masse M de Jupiter: les quatre satellites doivent donner la même valeur. La période mesurée depuis la Terre diffère très légèrement de la période sidérale, car Jupiter et la Terre se déplacent.");
  comp("Rétrogradation", "Vue du Soleil, une planète tourne toujours dans le même sens. Vue de la Terre, elle semble reculer quand la plus rapide des deux dépasse l'autre: près de l'opposition pour Mars, Jupiter ou Saturne, près de la conjonction inférieure pour Mercure et Vénus. La ligne de visée de la vue de dessus tourne alors en sens inverse.");
  comp("Diagramme de Hertzsprung-Russell", "Une étoile de rayon R et de température T rayonne L = 4πR²σT⁴ (loi de Stefan). À température égale, une étoile plus lumineuse est donc plus grande: les géantes et supergéantes sont en haut à droite, les naines blanches en bas à gauche. La plupart des étoiles sont sur la séquence principale, où elles fusionnent l'hydrogène; leur position y dépend de leur masse. Luminosités et rayons des fiches sont des estimations tirées de la couleur, sans correction de l'absorption interstellaire.");
  comp("Précession des équinoxes", "L'attraction de la Lune et du Soleil sur le bourrelet équatorial exerce un moment qui fait précesser l'axe de la Terre, comme une toupie, en environ 25 800 ans. Le pôle céleste décrit parmi les étoiles un cercle de 23,4° de rayon autour du pôle de l'écliptique: l'étoile polaire change au cours des millénaires.");
  majJup(); listeEssaims();
  return { vues, ciel, hud, hudPrec, hudCiel, aller, surVue, monuments, satellitesCiel, satellites, distance, luminosite, arrondi, retourCaen, fixerLat, entrerPrec, quitterPrec, LL, JP, DS, HR, ESSAIMS, maximum, relever, analemme, equation: A.equationTemps };
})();

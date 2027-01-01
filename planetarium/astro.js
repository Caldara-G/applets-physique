/* astro.js — calculs astronomiques du planétarium (MP* Malherbe).
   Toutes les positions sont exprimées dans le repère équatorial J2000 (vecteurs unitaires ou en UA / km),
   puis converties pour l'observateur par précession (IAU 1976) et rotation terrestre (temps sidéral).
   Planètes: éléments képlériens de E. M. Standish (JPL, validité 1800-2050, précision de l'ordre de la minute d'arc).
   Lune: théorie de J. Meeus (Astronomical Algorithms, ch. 47) tronquée aux principaux termes (≈ 0,05°).
   Le Soleil est déduit de la position de la Terre. */
"use strict";
const ASTRO = (function () {
  const D2R = Math.PI / 180, R2D = 180 / Math.PI;
  const LAT = 49.1829, LON = -0.3707;   // Caen
  const EPS0 = 23.43928 * D2R;
  let lat0 = LAT, anPrec = null;   // latitude courante; années écoulées depuis J2000 en mode précession
  const norm = v => { const n = Math.hypot(v[0], v[1], v[2]); return [v[0] / n, v[1] / n, v[2] / n]; };
  const jd = date => date.getTime() / 86400000 + 2440587.5;
  function eclVersEq(v) { const c = Math.cos(EPS0), s = Math.sin(EPS0); return [v[0], c * v[1] - s * v[2], s * v[1] + c * v[2]]; }
  function eqVersEcl(v) { const c = Math.cos(EPS0), s = Math.sin(EPS0); return [v[0], c * v[1] + s * v[2], -s * v[1] + c * v[2]]; }
  const radec = (ra, dec) => [Math.cos(dec * D2R) * Math.cos(ra * D2R), Math.cos(dec * D2R) * Math.sin(ra * D2R), Math.sin(dec * D2R)];
  function versRaDec(v) { const n = norm(v); let ra = Math.atan2(n[1], n[0]) * R2D; if (ra < 0) ra += 360; return [ra, Math.asin(Math.max(-1, Math.min(1, n[2]))) * R2D]; }

  // ------------------------------------------------------------ temps sidéral, précession
  function gmst(J) { const d = J - 2451545.0, T = d / 36525; let g = 280.46061837 + 360.98564736629 * d + 0.000387933 * T * T - T * T * T / 38710000; return ((g % 360) + 360) % 360; }
  function precession(T) {
    const as = D2R / 3600;
    const z1 = (2306.2181 * T + 0.30188 * T * T + 0.017998 * T * T * T) * as, z2 = (2306.2181 * T + 1.09468 * T * T + 0.018203 * T * T * T) * as, th = (2004.3109 * T - 0.42665 * T * T - 0.041833 * T * T * T) * as;
    const cz = Math.cos(z1), sz = Math.sin(z1), cZ = Math.cos(z2), sZ = Math.sin(z2), ct = Math.cos(th), st = Math.sin(th);
    return [[cz * cZ * ct - sz * sZ, -sz * cZ * ct - cz * sZ, -cZ * st], [cz * sZ * ct + sz * cZ, -sz * sZ * ct + cz * cZ, -sZ * st], [cz * st, -sz * st, ct]];
  }
  /** Précession sur de longues durées: rotation uniforme de 50,29″ par an autour du pôle de l'écliptique (obliquité supposée constante). */
  function precessionLongue(an) {
    const p = 50.29 / 3600 * an * D2R, c = Math.cos(p), s = Math.sin(p);
    const col = v => { const e = eqVersEcl(v); return eclVersEq([c * e[0] - s * e[1], s * e[0] + c * e[1], e[2]]); }, a = col([1, 0, 0]), b = col([0, 1, 0]), d = col([0, 0, 1]);
    return [0, 1, 2].map(i => [a[i], b[i], d[i]]);
  }
  /** Équation du temps (minutes): temps solaire vrai − temps solaire moyen. */
  function equationTemps(J) {
    const T = (J - 2451545) / 36525, v = mulMV(precession(T), soleil(J).eq), ra = Math.atan2(v[1], v[0]) * R2D, ut = ((J + 0.5) % 1) * 360;
    return 4 * ((((gmst(J) - ra - ut + 180) % 360) + 540) % 360 - 180);
  }
  const mulMV = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2], M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2], M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2]];
  const mulMM = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  /** Matrice J2000 → horizontal (x est, y nord, z zénith) pour la date J, et temps sidéral local (°). */
  function repere(J, lat, lon) {
    lat = lat == null ? lat0 : lat; lon = lon == null ? LON : lon;
    const T = (J - 2451545.0) / 36525, lst = ((gmst(J) + lon) % 360 + 360) % 360, L = lst * D2R, p = lat * D2R;
    const H = [[-Math.sin(L), Math.cos(L), 0], [-Math.sin(p) * Math.cos(L), -Math.sin(p) * Math.sin(L), Math.cos(p)], [Math.cos(p) * Math.cos(L), Math.cos(p) * Math.sin(L), Math.sin(p)]];
    const P = anPrec == null ? precession(T) : precessionLongue(anPrec);
    return { M: mulMM(H, P), H, P, lst, T, J };
  }

  // ------------------------------------------------------------ planètes (Standish, J2000)
  const ELEM = {
    mercure: [0.38709927, 0.20563593, 7.00497902, 252.25032350, 77.45779628, 48.33076593, 0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
    venus: [0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255, 0.00000390, -0.00004107, -0.00078890, 58517.81538729, 0.00268329, -0.27769418],
    terre: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0.0, 0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0.0],
    mars: [1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
    jupiter: [5.20288700, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
    saturne: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -0.00125060, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794],
    uranus: [19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.95427630, 74.01692503, -0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589],
    neptune: [30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, 0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664]
  };
  /** Position héliocentrique écliptique J2000 (UA). */
  function helio(nom, J) {
    const T = (J - 2451545.0) / 36525, e = ELEM[nom];
    const a = e[0] + e[6] * T, ex = e[1] + e[7] * T, I = (e[2] + e[8] * T) * D2R, L = e[3] + e[9] * T, w = e[4] + e[10] * T, O = (e[5] + e[11] * T) * D2R;
    let M = ((L - w) % 360) * D2R; const om = (w - (e[5] + e[11] * T)) * D2R;
    let E = M + ex * Math.sin(M);
    for (let k = 0; k < 12; k++) E -= (E - ex * Math.sin(E) - M) / (1 - ex * Math.cos(E));
    const xp = a * (Math.cos(E) - ex), yp = a * Math.sqrt(1 - ex * ex) * Math.sin(E);
    const co = Math.cos(om), so = Math.sin(om), cO = Math.cos(O), sO = Math.sin(O), cI = Math.cos(I), sI = Math.sin(I);
    return [(co * cO - so * sO * cI) * xp + (-so * cO - co * sO * cI) * yp, (co * sO + so * cO * cI) * xp + (-so * sO + co * cO * cI) * yp, so * sI * xp + co * sI * yp];
  }
  /** Position géocentrique équatoriale J2000 (UA), avec correction du temps de lumière. */
  function geoPlanete(nom, J) {
    const t = helio("terre", J);
    let p = helio(nom, J), d = Math.hypot(p[0] - t[0], p[1] - t[1], p[2] - t[2]);
    p = helio(nom, J - d * 0.0057755);
    return { eq: eclVersEq([p[0] - t[0], p[1] - t[1], p[2] - t[2]]), helioEcl: p, terre: t };
  }
  function soleil(J) { const t = helio("terre", J); return { eq: eclVersEq([-t[0], -t[1], -t[2]]), dist: Math.hypot(t[0], t[1], t[2]) }; }

  // ------------------------------------------------------------ Lune (Meeus, ch. 47, termes principaux)
  const TL = [[0, 0, 1, 0, 6288774, -20905355], [2, 0, -1, 0, 1274027, -3699111], [2, 0, 0, 0, 658314, -2955968], [0, 0, 2, 0, 213618, -569925],
    [0, 1, 0, 0, -185116, 48888], [0, 0, 0, 2, -114332, -3149], [2, 0, -2, 0, 58793, 246158], [2, -1, -1, 0, 57066, -152138], [2, 0, 1, 0, 53322, -170733],
    [2, -1, 0, 0, 45758, -204586], [0, 1, -1, 0, -40923, -129620], [1, 0, 0, 0, -34720, 108743], [0, 1, 1, 0, -30383, 104755], [2, 0, 0, -2, 15327, 10321],
    [0, 0, 1, 2, -12528, 0], [0, 0, 1, -2, 10980, 79661], [4, 0, -1, 0, 10675, -34782], [0, 0, 3, 0, 10034, -23210], [4, 0, -2, 0, 8548, -21636],
    [2, 1, -1, 0, -7888, 24208], [2, 1, 0, 0, -6766, 30824], [1, 0, -1, 0, -5163, -8379], [1, 1, 0, 0, 4987, -16675], [2, -1, 1, 0, 4036, -12831],
    [2, 0, 2, 0, 3994, -10445], [4, 0, 0, 0, 3861, -11650], [2, 0, -3, 0, 3665, 14403], [0, 1, -2, 0, -2689, -7003], [2, 0, -1, 2, -2602, 0],
    [2, -1, -2, 0, 2390, 10056], [1, 0, 1, 0, -2348, 6322], [2, -2, 0, 0, 2236, -9884]];
  const TB = [[0, 0, 0, 1, 5128122], [0, 0, 1, 1, 280602], [0, 0, 1, -1, 277693], [2, 0, 0, -1, 173237], [2, 0, -1, 1, 55413], [2, 0, -1, -1, 46271],
    [2, 0, 0, 1, 32573], [0, 0, 2, 1, 17198], [2, 0, 1, -1, 9266], [0, 0, 2, -1, 8822], [2, -1, 0, -1, 8216], [2, 0, -2, -1, 4324], [2, 0, 1, 1, 4200],
    [2, 1, 0, -1, -3359], [2, -1, -1, 1, 2463], [2, -1, 0, 1, 2211], [2, -1, -1, -1, 2065], [0, 1, -1, -1, -1870], [4, 0, -1, -1, 1828]];
  function lune(J) {
    const T = (J - 2451545.0) / 36525;
    const Lp = 218.3164477 + 481267.88123421 * T, D = (297.8501921 + 445267.1114034 * T) * D2R, M = (357.5291092 + 35999.0502909 * T) * D2R,
      Mp = (134.9633964 + 477198.8675055 * T) * D2R, F = (93.2720950 + 483202.0175233 * T) * D2R, E = 1 - 0.002516 * T;
    let sl = 0, sr = 0, sb = 0;
    for (const [d, m, mp, f, l, r] of TL) { const a = d * D + m * M + mp * Mp + f * F, k = Math.abs(m) === 1 ? E : Math.abs(m) === 2 ? E * E : 1; sl += l * k * Math.sin(a); sr += r * k * Math.cos(a); }
    for (const [d, m, mp, f, b] of TB) { const a = d * D + m * M + mp * Mp + f * F, k = Math.abs(m) === 1 ? E : Math.abs(m) === 2 ? E * E : 1; sb += b * k * Math.sin(a); }
    const lam = (Lp + sl / 1e6 - 1.396971 * T) * D2R, bet = sb / 1e6 * D2R, dist = 385000.56 + sr / 1000;
    const ecl = [dist * Math.cos(bet) * Math.cos(lam), dist * Math.cos(bet) * Math.sin(lam), dist * Math.sin(bet)];
    return { eq: eclVersEq(ecl), dist, lam, bet };
  }
  /** Direction topocentrique (horizontale) de la Lune, en tenant compte de la parallaxe (≈ 1°). */
  function luneHorizontale(J, R) {
    const l = lune(J);
    const v = mulMV(R.M, l.eq);     // km, repère horizontal centré sur la Terre
    const obs = [0, 0, 6371];        // l'observateur est au zénith du lieu (à 6371 km du centre)
    const t = [v[0] - obs[0], v[1] - obs[1], v[2] - obs[2]];
    return { dir: norm(t), dist: Math.hypot(t[0], t[1], t[2]), geo: l };
  }

  // ------------------------------------------------------------ magnitudes et phases
  const MAG = { mercure: [-0.42, a => 0.0380 * a - 0.000273 * a * a + 2e-6 * a * a * a], venus: [-4.40, a => 0.0009 * a + 0.000239 * a * a - 6.5e-7 * a * a * a],
    mars: [-1.52, a => 0.016 * a], jupiter: [-9.40, a => 0.005 * a], saturne: [-8.88, a => 0.044 * a], uranus: [-7.19, a => 0.002 * a], neptune: [-6.87, () => 0] };
  function infoPlanete(nom, J) {
    const g = geoPlanete(nom, J), p = g.helioEcl, r = Math.hypot(p[0], p[1], p[2]), d = Math.hypot(g.eq[0], g.eq[1], g.eq[2]), R = Math.hypot(g.terre[0], g.terre[1], g.terre[2]);
    const cosa = (r * r + d * d - R * R) / (2 * r * d), alpha = Math.acos(Math.max(-1, Math.min(1, cosa))) * R2D;
    let an = 0;
    if (nom === "saturne") { const q = radec(40.59, 83.54), sB = Math.abs(q[0] * g.eq[0] + q[1] * g.eq[1] + q[2] * g.eq[2]) / d; an = -2.6 * sB + 1.25 * sB * sB; }   // éclat des anneaux selon leur ouverture B (Meeus, ch. 41)
    const m = an + MAG[nom][0] + 5 * Math.log10(r * d) + MAG[nom][1](alpha);
    return { eq: g.eq, h: eclVersEq(p), r, d, phase: (1 + Math.cos(alpha * D2R)) / 2, alpha, mag: m };
  }
  const RAYONS = { soleil: 696000, lune: 1737.4, mercure: 2439.7, venus: 6051.8, mars: 3389.5, jupiter: 69911, saturne: 58232, uranus: 25362, neptune: 24622 };
  const UA = 149597870.7;

  // ------------------------------------------------------------ réfraction atmosphérique (Sæmundsson), en degrés
  function refraction(h) { if (h < -1.5) return 0; return 1.02 / Math.tan((h + 10.3 / (h + 5.11)) * D2R) / 60; }

  // ------------------------------------------------------------ événements: phases, éclipses, saisons
  function elongLongitude(J) { const s = soleil(J), l = lune(J); const ls = Math.atan2(eqVersEcl(s.eq)[1], eqVersEcl(s.eq)[0]), ll = l.lam; let d = (ll - ls) * R2D; d = ((d % 360) + 360) % 360; return d; }
  /** Prochain instant (après J) où l'élongation en longitude vaut cible (0 = nouvelle lune, 180 = pleine lune). */
  function prochainePhase(J, cible) {
    let t = J, e0 = elongLongitude(t);
    let delta = ((cible - e0) % 360 + 360) % 360; if (delta < 1) delta += 360;
    t += delta / 12.19;
    for (let k = 0; k < 30; k++) { const e = elongLongitude(t); let d = ((cible - e + 540) % 360) - 180; t += d / 12.19; if (Math.abs(d) < 1e-5) break; }
    return t;
  }
  function anglEntre(a, b) { const na = norm(a), nb = norm(b); return Math.acos(Math.max(-1, Math.min(1, na[0] * nb[0] + na[1] * nb[1] + na[2] * nb[2]))) * R2D; }
  /** Éclipse de Lune autour de la pleine lune Jp: renvoie null ou {J, type, mag, visible, hLune}. */
  function eclipseLune(Jp) {
    const f = J => { const s = soleil(J), l = lune(J); return anglEntre([-s.eq[0], -s.eq[1], -s.eq[2]], l.eq); };
    let a = Jp - 0.25, b = Jp + 0.25;
    for (let k = 0; k < 40; k++) { const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3; if (f(m1) < f(m2)) b = m2; else a = m1; }
    const J = (a + b) / 2, gam = f(J), l = lune(J), s = soleil(J);
    const piM = Math.asin(6378.14 / l.dist) * R2D, piS = 8.794 / 3600 / s.dist, sS = 959.63 / 3600 / s.dist, sM = Math.asin(1737.4 / l.dist) * R2D;
    const rU = 1.02 * (piM - sS + piS), rP = 1.02 * (piM + sS + piS);
    const magU = (rU + sM - gam) / (2 * sM), magP = (rP + sM - gam) / (2 * sM);
    if (magP <= 0) return null;
    const type = magU >= 1 ? "totale" : magU > 0 ? "partielle" : "par la pénombre";
    const R = repere(J), h = Math.asin(luneHorizontale(J, R).dir[2]) * R2D;
    return { J, type, mag: magU > 0 ? magU : magP, visible: h > 0, hLune: h };
  }
  /** Type d'une éclipse de Soleil pour l'ensemble de la Terre: distance γ de l'axe du cône d'ombre au centre de la Terre, puis rayon du cône d'ombre à la surface. */
  function typeGlobal(Jn) {
    const axe = J => { const l = lune(J).eq, s = soleil(J).eq.map(x => x * UA), v = [l[0] - s[0], l[1] - s[1], l[2] - s[2]], D = Math.hypot(v[0], v[1], v[2]), u = v.map(x => x / D), z = -(l[0] * u[0] + l[1] * u[1] + l[2] * u[2]);
      return { g: Math.hypot(l[0] + z * u[0], l[1] + z * u[1], l[2] + z * u[2]) / 6378.14, z, D }; };
    let a = Jn - 0.15, b = Jn + 0.15; for (let k = 0; k < 40; k++) { const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3; if (axe(m1).g < axe(m2).g) b = m2; else a = m1; }
    const Jg = (a + b) / 2, x = axe(Jg); if (x.g > 0.9972) return { J: Jg, type: "partielle" };
    const sf = (RAYONS.soleil - RAYONS.lune) / x.D, tf = sf / Math.sqrt(1 - sf * sf), rayon = z => RAYONS.lune / Math.sqrt(1 - sf * sf) - z * tf;
    const pres = rayon(x.z - 6378.14 * Math.sqrt(1 - x.g * x.g)), loin = rayon(x.z);
    return { J: Jg, type: pres < 0 ? "annulaire" : loin < 0 ? "hybride" : "totale" };
  }
  /** Éclipse de Soleil autour de la nouvelle lune Jn: vue de Caen (séparation topocentrique) et globale. */
  function eclipseSoleil(Jn) {
    const l0 = lune(Jn); if (Math.abs(l0.bet * R2D) > 1.6) return null;
    const sep = J => { const R = repere(J), lh = luneHorizontale(J, R), sh = mulMV(R.M, soleil(J).eq); return { s: anglEntre(lh.dir, sh), lh, sh: norm(sh), R }; };
    let best = null;
    for (let t = Jn - 0.25; t <= Jn + 0.25; t += 1 / 288) { const x = sep(t); if (!best || x.s < best.s) best = Object.assign({ J: t }, x); }
    let a = best.J - 1 / 288, b = best.J + 1 / 288;
    for (let k = 0; k < 30; k++) { const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3; if (sep(m1).s < sep(m2).s) b = m2; else a = m1; }
    const J = (a + b) / 2, x = sep(J), s = soleil(J), sS = 959.63 / 3600 / s.dist, sM = Math.asin(1737.4 / x.lh.dist) * R2D;
    const hS = Math.asin(x.sh[2]) * R2D;
    const visible = x.s < sS + sM && hS > -0.8;
    const mag = Math.max(0, (sS + sM - x.s) / (2 * sS));
    const glob = typeGlobal(Jn), typeG = glob.type;
    // éclipse non visible du lieu: on donne l'instant du maximum pour l'ensemble de la Terre
    return { J: visible ? J : glob.J, visible, mag: visible ? Math.min(mag, 1) : 0, hSoleil: hS, typeG, totaleIci: visible && x.s < Math.abs(sM - sS) && sM > sS };
  }
  function evenements(J0, nMois) {
    const L = [];
    let t = J0;
    for (let k = 0; k < nMois; k++) {
      const n = prochainePhase(t, 0), p = prochainePhase(t, 180);
      const premier = Math.min(n, p);
      if (premier === n) { const e = eclipseSoleil(n); if (e) L.push(Object.assign({ genre: "eclSol" }, e)); }
      else { const e = eclipseLune(p); if (e) L.push(Object.assign({ genre: "eclLune" }, e)); }
      t = premier + 1;
    }
    return L;
  }
  function phasesProchaines(J0) {
    return [[0, "Nouvelle lune"], [90, "Premier quartier"], [180, "Pleine lune"], [270, "Dernier quartier"]].map(([c, n]) => ({ J: prochainePhase(J0, c), nom: n })).sort((a, b) => a.J - b.J);
  }
  function longitudeSoleil(J) { const s = soleil(J), e = eqVersEcl(s.eq); const T = (J - 2451545) / 36525; let l = Math.atan2(e[1], e[0]) * R2D + 1.396971 * T; return ((l % 360) + 360) % 360; }
  function prochaineSaison(J0) {
    const noms = { 0: "Équinoxe de printemps", 90: "Solstice d'été", 180: "Équinoxe d'automne", 270: "Solstice d'hiver" };
    const l0 = longitudeSoleil(J0); let cible = (Math.floor(l0 / 90) + 1) * 90 % 360;
    let t = J0 + (((cible - l0) % 360 + 360) % 360) / 0.9856;
    for (let k = 0; k < 20; k++) { const l = longitudeSoleil(t); const d = ((cible - l + 540) % 360) - 180; t += d / 0.9856; if (Math.abs(d) < 1e-6) break; }
    return { J: t, nom: noms[cible] };
  }
  /** Lever, culmination et coucher d'un objet dont la direction J2000 (fonction de J) est fournie, pour la journée commençant à J0 (minuit local). */
  function leverCoucher(J0, dirJ2000, h0) {
    h0 = h0 == null ? -0.5667 : h0;
    const alt = J => { const R = repere(J); const v = norm(mulMV(R.M, dirJ2000(J, R))); return Math.asin(v[2]) * R2D; };
    let lev = null, cou = null, culm = null, hmax = -99, prec = alt(J0);
    for (let k = 1; k <= 144; k++) {
      const J = J0 + k / 144, h = alt(J);
      if (h > hmax) { hmax = h; culm = J; }
      if ((prec - h0) * (h - h0) < 0) {
        let a = J - 1 / 144, b = J;
        for (let q = 0; q < 20; q++) { const m = (a + b) / 2; if ((alt(a) - h0) * (alt(m) - h0) <= 0) b = m; else a = m; }
        if (h > prec) lev = lev || (a + b) / 2; else cou = cou || (a + b) / 2;
      }
      prec = h;
    }
    return { lever: lev, coucher: cou, culmination: culm, hmax, circumpolaire: lev === null && cou === null && hmax > h0, invisible: lev === null && cou === null && hmax <= h0 };
  }
  return { fixerLatitude: x => { lat0 = Math.max(-89.99, Math.min(89.99, x)); }, precessionLongue: x => { anPrec = x; }, equationTemps, D2R, R2D, LAT, LON, jd, radec, versRaDec, norm, mulMV, repere, geoPlanete, soleil, lune, luneHorizontale, infoPlanete, RAYONS, UA,
    refraction, eclipseLune, eclipseSoleil, evenements, phasesProchaines, prochaineSaison, prochainePhase, leverCoucher, eclVersEq, eqVersEcl, anglEntre, longitudeSoleil, helio };
})();

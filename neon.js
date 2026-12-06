/* neon.js — thème « néon » commun aux applets MP* Malherbe
   (fond bleu nuit, traits lumineux, comme onde_em_polarisee.html).
   - Interrupteur clair/sombre dans l'en-tête du panneau, choix mémorisé dans le navigateur
     (commun à toutes les applets du site).
   - À charger AVANT le script de l'applet:  <script src="neon.js"></script>
   - Chaque canevas s'inscrit avec neonInscrire(obj) pour être redessiné au changement de thème.

   Deux conventions de couleurs coexistent:
   - code écrit avec la palette CLAIRE d'origine (animations pas à pas): nc(c) et rgbNeon(c)
     convertissent vers le néon en thème sombre, et ne changent rien en thème clair;
   - code écrit avec la palette NÉON (triplets "r,g,b"): teinte(rgb) et cl(c) convertissent
     vers des couleurs lisibles sur fond blanc en thème clair, et ne changent rien en sombre. */
"use strict";

var NEON_CLE = "mpm-theme";
var NEON_SOMBRE = (function () {
  try { return localStorage.getItem(NEON_CLE) !== "clair"; } catch (e) { return true; }
})();
var TEXTE_CLAIR, TEXTE_DOUX, LUMIERE;
var NEON_CANEVAS = [], NEON_RAPPELS = [];

function neonAppliquer() {
  TEXTE_CLAIR = NEON_SOMBRE ? "#dbe4ff" : "#222";
  TEXTE_DOUX = NEON_SOMBRE ? "#8fa2d0" : "#666";
  LUMIERE = NEON_SOMBRE ? "lighter" : "source-over";   // mode de composition des halos
  document.documentElement.classList.toggle("theme-clair", !NEON_SOMBRE);
}
neonAppliquer();

/** Inscrit un canevas {ctx, w, h, dessiner} pour qu'il soit redessiné au changement de thème. */
function neonInscrire(o) { NEON_CANEVAS.push(o); return o; }
/** Fonction appelée au changement de thème (après mise à jour des couleurs). */
function neonSurChangement(f) { NEON_RAPPELS.push(f); }

function neonBasculer(sombre) {
  NEON_SOMBRE = sombre;
  try { localStorage.setItem(NEON_CLE, sombre ? "sombre" : "clair"); } catch (e) { /* stockage indisponible */ }
  neonAppliquer();
  NEON_RAPPELS.forEach(function (f) { f(); });
  NEON_CANEVAS.forEach(function (o) { o._fondCle = null; if (o.dessiner) o.dessiner(o); });
  var b = document.querySelector(".neon-bascule");
  if (b) neonMajBouton(b);
}

// ------------------------------------------------------------------ correspondances de couleurs
/* couleurs vives d'origine (sur fond blanc) <-> couleurs néon */
var NEON_PAIRES = [
  ["198,40,40", "255,38,58"],     // E, rouge
  ["21,101,192", "34,229,255"],   // B, bleu -> cyan
  ["46,125,50", "60,255,130"],    // vert
  ["230,126,34", "255,160,40"],   // orange
  ["123,45,142", "190,140,255"],  // violet
  ["173,20,140", "255,70,225"],   // magenta
  ["255,152,0", "255,160,40"]
];
var NEON = {}, NEON_INV = {};
NEON_PAIRES.forEach(function (p) { NEON[p[0]] = p[1]; if (!NEON_INV[p[1]]) NEON_INV[p[1]] = p[0]; });
/* couleurs d'origine neutres -> équivalent sur fond sombre */
var NEON_NEUTRES = { "#111": "#dbe4ff", "#222": "#dbe4ff", "#333": "#dbe4ff", "#455a64": "#b9c8ec",
  "#555": "#b9c8ec", "#777": "#8fa2d0", "#888": "#8fa2d0", "#999": "#8fa2d0", "#9e9e9e": "#8fa2d0",
  "#7b8794": "#a9b8e0", "#bbb": "rgba(143,162,208,0.6)", "#eee": "rgba(143,162,208,0.3)",
  "#fff": "#02040d", "#eceff1": "#1a2233", "#cfd8dc": "rgba(150,175,230,0.07)",
  "#f3e5f5": "rgba(150,90,230,0.10)", "#c8e6c9": "#0f3344" };

function neonAnalyser(c) {
  if (typeof c !== "string") return null;
  var k = c.trim().toLowerCase(), m;
  if ((m = k.match(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/))) return [parseInt(m[1] + m[1], 16), parseInt(m[2] + m[2], 16), parseInt(m[3] + m[3], 16), 1];
  if ((m = k.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/))) return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16), 1];
  if ((m = k.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/)))
    return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
  return null;
}
function neonHexRgb(c) { var a = neonAnalyser(c); return a ? a[0] + "," + a[1] + "," + a[2] : null; }

/** [palette d'origine] couleur CSS -> couleur adaptée au thème courant. */
function nc(c) {
  if (!NEON_SOMBRE || typeof c !== "string") return c;
  var k = c.toLowerCase();
  if (NEON_NEUTRES[k] !== undefined) return NEON_NEUTRES[k];
  var a = neonAnalyser(k);
  if (a) { var n = NEON[a[0] + "," + a[1] + "," + a[2]]; if (n) return a[3] === 1 ? "rgb(" + n + ")" : "rgba(" + n + "," + a[3] + ")"; }
  return c;
}
/** [palette d'origine] [triplet néon, opacité] d'une couleur vive en thème sombre, sinon null
    (tracé simple, sans halo). */
function rgbNeon(c) {
  if (!NEON_SOMBRE) return null;
  var a = neonAnalyser(c);
  if (!a) return null;
  var n = NEON[a[0] + "," + a[1] + "," + a[2]];
  return n ? [n, a[3]] : null;
}
/** [palette néon] triplet "r,g,b" -> triplet lisible sur fond blanc en thème clair. */
function teinte(rgb) {
  if (NEON_SOMBRE) return rgb;
  if (NEON_INV[rgb]) return NEON_INV[rgb];
  var a = neonAnalyser("rgb(" + rgb + ")");
  if (!a) return rgb;
  var lum = (0.3 * a[0] + 0.59 * a[1] + 0.11 * a[2]) / 255;
  if (lum > 0.55) return [a[0], a[1], a[2]].map(function (v) { return Math.round(v * 0.35); }).join(",");
  return rgb;
}
/** [palette néon] couleur CSS -> couleur lisible sur fond blanc en thème clair. */
function cl(c) {
  if (NEON_SOMBRE) return c;
  var a = neonAnalyser(c);
  if (!a) return c;
  var rgb = a[0] + "," + a[1] + "," + a[2];
  if (NEON_INV[rgb]) return "rgba(" + NEON_INV[rgb] + "," + a[3] + ")";
  var lum = (0.3 * a[0] + 0.59 * a[1] + 0.11 * a[2]) / 255;
  if (lum > 0.55) return "rgba(40,52,80," + Math.min(1, a[3] * 1.5).toFixed(3) + ")";   // traits pâles -> gris bleu foncé
  if (lum < 0.13 && a[3] < 1) return "rgba(255,255,255," + a[3] + ")";                    // voiles sombres -> voiles blancs
  return c;
}
/** Couleur d'ombre portée (halo de texte): aucune en thème clair. */
function ombre(c) { return NEON_SOMBRE ? c : "rgba(0,0,0,0)"; }

// ------------------------------------------------------------------ fonds
function neonCache(o, dessin) {
  var dpr = window.devicePixelRatio || 1, cle = o.w + "x" + o.h + "@" + dpr + (NEON_SOMBRE ? "s" : "c");
  if (o._fondCle !== cle) {
    var off = document.createElement("canvas");
    off.width = Math.max(1, Math.round(o.w * dpr)); off.height = Math.max(1, Math.round(o.h * dpr));
    var c = off.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    dessin(c);
    o._fond = off; o._fondCle = cle;
  }
  var ctx = o.ctx;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(o._fond, 0, 0); ctx.restore();
}
function neonDegrade(c, o) {
  var R = Math.hypot(o.w, o.h) * 0.62;
  var g = c.createRadialGradient(o.w * 0.48, o.h * 0.46, 0, o.w * 0.5, o.h * 0.5, R);
  g.addColorStop(0, "#131c4a"); g.addColorStop(0.5, "#080d2a"); g.addColorStop(1, "#01020a");
  c.fillStyle = g; c.fillRect(0, 0, o.w, o.h);
  [[0.18, 0.22, "110,60,210"], [0.85, 0.8, "0,140,210"], [0.65, 0.12, "200,40,120"]].forEach(function (n) {
    var r = Math.max(o.w, o.h) * 0.42;
    var gg = c.createRadialGradient(o.w * n[0], o.h * n[1], 0, o.w * n[0], o.h * n[1], r);
    gg.addColorStop(0, "rgba(" + n[2] + ",0.11)"); gg.addColorStop(1, "rgba(" + n[2] + ",0)");
    c.fillStyle = gg; c.fillRect(0, 0, o.w, o.h);
  });
}
/** Fond bleu nuit sans étoiles (blanc en thème clair). */
function fondNuit(o) {
  neonCache(o, function (c) {
    if (NEON_SOMBRE) neonDegrade(c, o); else { c.fillStyle = "#fff"; c.fillRect(0, 0, o.w, o.h); }
  });
}
/** Générateur pseudo-aléatoire reproductible. */
function aleatoire(graine) {
  var s = graine >>> 0;
  return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}
/** Fond spatial: bleu nuit, nébuleuses, étoiles fixes et étoiles scintillantes (blanc en thème clair). */
function fondCosmos(o) {
  neonCache(o, function (c) {
    if (!NEON_SOMBRE) { c.fillStyle = "#fff"; c.fillRect(0, 0, o.w, o.h); o._scint = []; return; }
    neonDegrade(c, o);
    var rnd = aleatoire(20261204), n = Math.round(o.w * o.h / 2200);
    for (var i = 0; i < n; i++) {
      var x = rnd() * o.w, y = rnd() * o.h, r = rnd() < 0.93 ? 0.35 + rnd() * 0.65 : 1 + rnd() * 0.9;
      c.fillStyle = "rgba(" + (205 + 50 * rnd() | 0) + "," + (215 + 40 * rnd() | 0) + ",255," + (0.2 + 0.6 * rnd()).toFixed(2) + ")";
      c.beginPath(); c.arc(x, y, r, 0, 2 * Math.PI); c.fill();
    }
    o._scint = [];
    for (var j = 0; j < Math.round(n / 14); j++) o._scint.push([rnd() * o.w, rnd() * o.h, 0.7 + rnd() * 1.1, rnd() * 6.283, 0.6 + rnd() * 1.8]);
  });
  if (!NEON_SOMBRE) return;
  var ctx = o.ctx, tt = performance.now() / 1000;
  ctx.save();
  o._scint.forEach(function (s) {
    var a = 0.3 + 0.4 * Math.max(0, Math.sin(tt * s[4] + s[3]));
    var g = ctx.createRadialGradient(s[0], s[1], 0, s[0], s[1], s[2] * 3.5);
    g.addColorStop(0, "rgba(235,242,255," + a.toFixed(2) + ")"); g.addColorStop(1, "rgba(235,242,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s[0], s[1], s[2] * 3.5, 0, 2 * Math.PI); ctx.fill();
  });
  ctx.restore();
}
/** Conducteur: métal sombre bleuté (gris clair uni en thème clair). */
function metal(ctx, x, y, w, h) {
  ctx.save();
  if (!NEON_SOMBRE) { ctx.fillStyle = "#eceff1"; ctx.fillRect(x, y, w, h); ctx.restore(); return; }
  var g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, "#2a3550"); g.addColorStop(0.35, "#1a2236"); g.addColorStop(0.6, "#232d45"); g.addColorStop(1, "#111727");
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  var r = ctx.createLinearGradient(x, y, x + Math.min(w, 140), y);
  r.addColorStop(0, "rgba(170,200,255,0.16)"); r.addColorStop(1, "rgba(170,200,255,0)");
  ctx.fillStyle = r; ctx.fillRect(x, y, w, h);
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.strokeStyle = "rgba(160,185,240,0.06)"; ctx.lineWidth = 1;
  ctx.beginPath();
  for (var s = x - h; s < x + w; s += 22) { ctx.moveTo(s, y + h); ctx.lineTo(s + h, y); }
  ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------------ tracés lumineux [palette néon]
/** Trait lumineux le long d'un Path2D: halo large + cœur blanc (trait simple en thème clair). */
function traitNeon(ctx, chemin, rgb, lw, intensite) {
  var k = intensite === undefined ? 1 : +intensite;
  ctx.save();
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  if (!NEON_SOMBRE) {
    ctx.lineWidth = lw; ctx.strokeStyle = "rgba(" + teinte(rgb) + "," + Math.min(1, 0.25 + 0.8 * k).toFixed(3) + ")";
    ctx.stroke(chemin); ctx.restore(); return;
  }
  ctx.globalCompositeOperation = "lighter";
  [[lw * 6, 0.05], [lw * 3, 0.14], [lw * 1.6, 0.35], [lw, 0.9]].forEach(function (p) {
    ctx.lineWidth = p[0]; ctx.strokeStyle = "rgba(" + rgb + "," + (p[1] * k).toFixed(3) + ")"; ctx.stroke(chemin);
  });
  ctx.lineWidth = Math.max(0.6, lw * 0.35);
  ctx.strokeStyle = "rgba(255,255,255," + (0.4 * k).toFixed(3) + ")"; ctx.stroke(chemin);
  ctx.restore();
}
/** Flèche lumineuse (coordonnées écran). */
function flecheNeon(ctx, x0, y0, x1, y1, rgb, lw, tete, intensite) {
  var k = intensite === undefined ? 1 : intensite;
  var dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
  if (L < 0.5) return;
  var t = Math.min(tete, 0.45 * L), ux = dx / L, uy = dy / L;
  var tige = new Path2D();
  tige.moveTo(x0, y0); tige.lineTo(x1 - ux * t * 0.8, y1 - uy * t * 0.8);
  traitNeon(ctx, tige, rgb, lw, k);
  var pointe = new Path2D();
  pointe.moveTo(x1, y1);
  pointe.lineTo(x1 - ux * t - uy * t * 0.48, y1 - uy * t + ux * t * 0.48);
  pointe.lineTo(x1 - ux * t + uy * t * 0.48, y1 - uy * t - ux * t * 0.48);
  pointe.closePath();
  ctx.save();
  if (!NEON_SOMBRE) { ctx.fillStyle = "rgba(" + teinte(rgb) + "," + Math.min(1, 0.25 + 0.8 * k) + ")"; ctx.fill(pointe); ctx.restore(); return; }
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = Math.min(1, k);
  ctx.shadowColor = "rgb(" + rgb + ")"; ctx.shadowBlur = 16;
  ctx.fillStyle = "rgb(" + rgb + ")"; ctx.fill(pointe);
  ctx.shadowBlur = 0; ctx.fillStyle = "rgba(255,255,255,0.45)"; ctx.fill(pointe);
  ctx.restore();
}
/** Point lumineux (halo radial); disque plein en thème clair. */
function pointNeon(ctx, x, y, r, rgb, a) {
  ctx.save();
  if (!NEON_SOMBRE) {
    ctx.fillStyle = "rgba(" + teinte(rgb) + "," + Math.min(1, +a) + ")";
    ctx.beginPath(); ctx.arc(x, y, Math.max(2.5, r * 0.32), 0, 2 * Math.PI); ctx.fill(); ctx.restore(); return;
  }
  var g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, "rgba(255,255,255," + a + ")");
  g.addColorStop(0.25, "rgba(" + rgb + "," + (0.8 * a).toFixed(3) + ")");
  g.addColorStop(1, "rgba(" + rgb + ",0)");
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fill();
  ctx.restore();
}
/** Légende sur fond translucide. items = [[texte, rgb, tirets|"plan"|"bande"|"point"], ...] */
function legendeSombre(ctx, x, y, items, o) {
  o = o || {};
  ctx.save();
  ctx.font = (o.taille || 12) + "px system-ui, sans-serif";
  var larg = Math.max.apply(null, items.map(function (it) { return ctx.measureText(it[0]).width; })) + 40;
  var h = items.length * 19 + 8;
  if (o.droite) x -= larg;
  ctx.fillStyle = NEON_SOMBRE ? "rgba(6,10,30,0.72)" : "rgba(255,255,255,0.9)";
  ctx.strokeStyle = NEON_SOMBRE ? "rgba(140,170,240,0.35)" : "#ccc";
  ctx.beginPath(); ctx.roundRect(x, y, larg, h, 6); ctx.fill(); ctx.stroke();
  items.forEach(function (it, i) {
    var txt = it[0], rgb = it[1], style = it[2], yy = y + 13 + 19 * i, c = teinte(rgb);
    var p = new Path2D(); p.moveTo(x + 8, yy); p.lineTo(x + 30, yy);
    if (style === "plan" || style === "bande") {
      ctx.fillStyle = "rgba(" + c + ",0.3)"; ctx.fillRect(x + 8, yy - 6, 22, 12);
      ctx.strokeStyle = "rgba(" + c + ",0.9)"; ctx.lineWidth = 1; ctx.strokeRect(x + 8.5, yy - 5.5, 21, 11);
    } else if (style === "point") {
      pointNeon(ctx, x + 19, yy, 8, rgb, 1);
    } else {
      ctx.save(); if (style) ctx.setLineDash(style); traitNeon(ctx, p, rgb, NEON_SOMBRE ? 1.8 : 2, 0.9); ctx.restore();
    }
    ctx.fillStyle = TEXTE_CLAIR; ctx.textBaseline = "middle";
    ctx.fillText(txt, x + 36, yy);
  });
  ctx.restore();
}

// ------------------------------------------------------------------ interrupteur clair / sombre
(function () {
  var css = document.createElement("style");
  css.textContent = [
    "html:not(.theme-clair) .zone{background:#02040d;border-color:#1c2446}",
    "html:not(.theme-clair) #principal .filigrane{background:rgba(6,10,30,0.75);color:#a9bcff;border-color:rgba(140,170,240,0.45)}",
    ".neon-bascule{display:inline-flex;align-items:center;justify-content:center;flex:none;width:26px;height:22px;padding:0;",
    "  font:inherit;font-size:13px;line-height:1;color:#3b5f96;background:#fff;border:1px solid #c9d3e2;border-radius:12px;cursor:pointer}",
    ".neon-bascule:hover{border-color:#7f9fcf}",
    ".neon-bascule svg{width:14px;height:14px}",
    "#panneau .haut{gap:5px}",
    "#panneau .haut .retour,#panneau .haut .etiquette{white-space:nowrap}",
    "#panneau .haut .mt-bascule .mt-txt{display:none}"   /* place pour le bouton clair/sombre: icône seule (infobulle conservée) */
  ].join("\n");
  document.head.appendChild(css);
})();
var NEON_LUNE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10.5 1.5a6.5 6.5 0 1 0 4 11.6A6 6 0 0 1 10.5 1.5z" fill="#1d2a52"/></svg>';
var NEON_SOLEIL = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3.2" fill="#f2a900"/>' +
  '<g stroke="#f2a900" stroke-width="1.5" stroke-linecap="round"><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6L13 13M3 13l1.4-1.4M11.6 4.4L13 3"/></g></svg>';
function neonMajBouton(b) {
  b.innerHTML = NEON_SOMBRE ? NEON_SOLEIL : NEON_LUNE;
  b.title = NEON_SOMBRE ? "Passer en thème clair (fond blanc)" : "Passer en thème sombre (néon)";
  b.setAttribute("aria-label", b.title);
}
document.addEventListener("DOMContentLoaded", function () {
  var haut = document.querySelector("#panneau .haut") || document.querySelector(".haut");
  if (!haut) return;
  var b = document.createElement("button");
  b.type = "button"; b.className = "neon-bascule";
  neonMajBouton(b);
  b.addEventListener("click", function () { neonBasculer(!NEON_SOMBRE); });
  var et = haut.querySelector(".etiquette");
  if (et && et.parentNode === haut) haut.insertBefore(b, et); else haut.appendChild(b);
});

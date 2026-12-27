/* textes.js — textes des graphes en mode téléphone (MP* Malherbe).
   Quand un texte horizontal dépasse du canvas: il est décalé vers l'intérieur; s'il est trop long, il est réduit
   puis écrit sur deux lignes. Rien ne change sur ordinateur. À charger avant le script de l'applet.
   window.TEXTES_COURTS = { "texte long": "texte court" }: remplacements facultatifs en mode téléphone. */
(function () {
  "use strict";
  var P = CanvasRenderingContext2D.prototype, ecrire = P.fillText, MARGE = 5;
  function telephone() { return document.body && document.body.classList.contains("mode-tel"); }
  function court(t) { var c = window.TEXTES_COURTS; return c && Object.prototype.hasOwnProperty.call(c, t) ? c[t] : t; }
  /** Échelle d'une scène prévue pour un grand écran: < 1 si le téléphone est plus étroit que largeurMin (px). */
  window.echelleTelephone = function (largeur, largeurMin) {
    return telephone() && largeur > 50 ? Math.min(1, largeur / largeurMin) : 1;
  };
  /** Bornes horizontales du canvas dans les coordonnées courantes, ou null si le texte est incliné. */
  function bornes(ctx, t, y) {
    var M = ctx.getTransform(), d = window.devicePixelRatio || 1;
    if (Math.abs(M.b) > 1e-6 || M.a <= 0 || !ctx.canvas.isConnected || ctx.canvas.clientWidth > 700) return null;
    // note en bas du graphe: ne pas passer sous le filigrane (en bas à droite)
    var cache = t.length > 14 && (M.d * y + M.f) / d > ctx.canvas.clientHeight - 32 ? 102 : 0;
    return [(MARGE * d - M.e) / M.a, (ctx.canvas.width - (MARGE + cache) * d - M.e) / M.a];
  }
  function taille(police) { var m = police.match(/([\d.]+)px/); return m ? parseFloat(m[1]) : 12; }
  function reduire(police, k) { return police.replace(/([\d.]+)px/, function (_, v) { return Math.round(v * k * 10) / 10 + "px"; }); }
  /** Coupe un texte vers le milieu, de préférence après une ponctuation. */
  function couper(t) {
    var m = t.length / 2, meilleur = -1, score = 1e9, prof = 0;
    for (var i = 1; i < t.length - 1; i++) {
      if (t[i] === "{" || t[i] === "(") prof++; else if (t[i] === "}" || t[i] === ")") prof--;
      if (t[i] !== " ") continue;
      var s = Math.abs(i - m) + (prof > 0 ? 10 : 0) - (/[:;,—|)]/.test(t[i - 1]) ? 8 : 0) + (/[=+−×/]/.test(t[i - 1] + t[i + 1]) ? 6 : 0);
      if (s < score) { score = s; meilleur = i; }
    }
    return meilleur < 0 ? null : [t.slice(0, meilleur).trim(), t.slice(meilleur + 1).trim()];
  }
  /** Mise en place commune. mesurer(t, k) -> largeur; tracer(t, x gauche, y, k). */
  function placer(t, x, y, al, h, b, mesurer, tracer) {
    var place = b[1] - b[0], L = mesurer(t, 1);
    var gauche = function (l) { var g = al === "c" ? x - l / 2 : al === "d" ? x - l : x; return Math.max(b[0], Math.min(b[1] - l, g)); };
    if (L <= place) { tracer(t, gauche(L), y, 1); return; }
    var k = Math.max(0.84, place / L * 0.995), d = null;
    if (L * k > place) d = couper(t);
    if (!d) { k = place / L * 0.995; L = mesurer(t, k); tracer(t, gauche(L), y, k); return; }
    var l1 = mesurer(d[0], k), l2 = mesurer(d[1], k), g = Math.max(l1, l2);
    if (g > place) { k *= place / g * 0.995; l1 = mesurer(d[0], k); l2 = mesurer(d[1], k); }
    tracer(d[0], gauche(l1), y - 0.56 * h * k, k); tracer(d[1], gauche(l2), y + 0.56 * h * k, k);
  }
  P.fillText = function (t, x, y, m) {
    if (!telephone()) return m === undefined ? ecrire.call(this, t, x, y) : ecrire.call(this, t, x, y, m);
    var ctx = this; t = court(String(t));
    var b = bornes(ctx, t, y), L = ctx.measureText(t).width; if (m !== undefined) L = Math.min(L, m);
    var al = ctx.textAlign === "center" ? "c" : ctx.textAlign === "right" || ctx.textAlign === "end" ? "d" : "g";
    var g = al === "c" ? x - L / 2 : al === "d" ? x - L : x;
    if (!b || (g >= b[0] - 3 && g + L <= b[1] + 3) || g > b[1] || g + L < b[0] || t.length < 2)
      return m === undefined ? ecrire.call(ctx, t, x, y) : ecrire.call(ctx, t, x, y, m);
    var police = ctx.font;
    ctx.save(); ctx.textAlign = "left";
    placer(t, x, y, al, taille(police) * 1.15, b,
      function (s, k) { ctx.font = reduire(police, k); return ctx.measureText(s).width; },
      function (s, gx, gy, k) { ctx.font = reduire(police, k); ecrire.call(ctx, s, gx, gy); });
    ctx.restore();
  };
  /** Même service pour texteIndices («_x», «_{éq}»): renvoie true si le texte a été tracé ici. */
  window.texteTelephone = function (ctx, x, y, t, police, aligne) {
    if (!telephone()) return false;
    t = court(t);
    var b = bornes(ctx, t, y); if (!b) return false;
    var decouper = function (s) {
      var r = [], i = 0;
      while (i < s.length) {
        if (s[i] === "_" && i + 1 < s.length) { if (s[i + 1] === "{") { var j = s.indexOf("}", i); r.push([s.slice(i + 2, j), 1]); i = j + 1; } else { r.push([s[i + 1], 1]); i += 2; } }
        else { var q = i; while (q < s.length && s[q] !== "_") q++; if (q === i) q++; r.push([s.slice(i, q), 0]); i = q; }
      }
      return r;
    };
    var h = taille(police);
    var parcours = function (s, k, gx, gy) {
      var l = 0;
      decouper(s).forEach(function (o) {
        ctx.font = reduire(police, k * (o[1] ? 0.7 : 1));
        if (gx !== undefined) ecrire.call(ctx, o[0], gx + l, gy + (o[1] ? h * k * 0.3 : 0));
        l += ctx.measureText(o[0]).width;
      });
      return l;
    };
    ctx.save(); ctx.textAlign = "left";
    placer(t, x, y, aligne === "g" ? "g" : aligne === "d" ? "d" : "c", h * 1.2, b,
      function (s, k) { return parcours(s, k); }, function (s, gx, gy, k) { parcours(s, k, gx, gy); });
    ctx.restore();
    return true;
  };
})();

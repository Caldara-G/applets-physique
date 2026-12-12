/* outils.js — fonctions communes aux applets de la page Outils (MP* Malherbe).
   el(), entete(), section(), curseur(), radios(), liste(), canevas(), Graphe(), fmt()… */
"use strict";

// ------------------------------------------------------------------ DOM
function el(tag, o, parent) {
  const e = document.createElement(tag);
  o = o || {};
  for (const k in o) {
    if (k === "text") e.textContent = o[k];
    else if (k === "html") e.innerHTML = o[k];
    else if (k === "style") e.style.cssText = o[k];
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), o[k]);
    else e.setAttribute(k, o[k]);
  }
  if (parent) parent.appendChild(e);
  return e;
}

/** En-tête du panneau: retour, étiquette, filigrane, titre. */
function entete(panneau, titre, sousTitre) {
  const haut = el("div", { class: "haut" }, panneau);
  el("a", { class: "retour", href: "outils.html", text: "← Outils" }, haut);
  el("span", { class: "etiquette", text: "MP* Malherbe" }, haut);
  const principal = document.getElementById("principal");
  if (principal) el("div", { class: "filigrane", text: "MP* Malherbe" }, principal);
  el("h1", { html: titre }, panneau);
  if (sousTitre) el("p", { class: "sous-titre", html: sousTitre }, panneau);
}

function section(panneau, titre) {
  const s = el("div", { class: "section" }, panneau);
  if (titre) el("div", { class: "titre", html: titre }, s);
  return s;
}

/** Curseur avec saisie. o = {nom, min, max, pas, val, unite, log, chiffres, change} */
function curseur(parent, o) {
  const c = el("div", { class: "curseur" }, parent);
  const tete = el("div", { class: "tete" }, c);
  el("span", { html: o.nom }, tete);
  const v = el("span", { class: "valeur" }, tete);
  const saisie = el("input", { class: "saisie", type: "text" }, v);
  if (o.unite) el("span", { html: o.unite }, v);
  const r = el("input", { type: "range", min: 0, max: 1000, step: 1 }, c);
  const versR = x => o.log ? 1000 * Math.log(x / o.min) / Math.log(o.max / o.min) : 1000 * (x - o.min) / (o.max - o.min);
  const deR = t => {
    let x = o.log ? o.min * Math.pow(o.max / o.min, t / 1000) : o.min + (o.max - o.min) * t / 1000;
    if (o.pas && !o.log) x = Math.round(x / o.pas) * o.pas;
    if (o.log) x = arrondiSig(x, 3);
    return x;
  };
  const obj = {
    val: o.val, el: c,
    fixer(x, silencieux) {
      x = Math.min(o.max, Math.max(o.min, x));
      obj.val = x; r.value = versR(x);
      saisie.value = fmt(x, o.chiffres || 3);
      if (!silencieux && o.change) o.change(x);
    },
    montrer(b) { c.style.display = b ? "" : "none"; }
  };
  r.addEventListener("input", () => obj.fixer(deR(+r.value)));
  saisie.addEventListener("change", () => { const x = lireNombre(saisie.value); if (isFinite(x)) obj.fixer(x); else obj.fixer(obj.val, true); });
  obj.fixer(o.val, true);
  return obj;
}

/** Boutons radio. options = [[valeur, libellé], ...] */
function radios(parent, nom, options, val, change) {
  const box = el("div", {}, parent);
  const obj = { val, boutons: {} };
  options.forEach(([v, lib]) => {
    const l = el("label", { class: "choix" }, box);
    const i = el("input", { type: "radio", name: nom }, l);
    i.checked = v === val;
    obj.boutons[v] = i;
    el("span", { html: lib }, l);
    i.addEventListener("change", () => { if (i.checked) { obj.val = v; change && change(v); } });
  });
  obj.fixer = v => { obj.val = v; if (obj.boutons[v]) obj.boutons[v].checked = true; };
  return obj;
}

function caseACocher(parent, lib, val, change) {
  const l = el("label", { class: "choix" }, parent);
  const i = el("input", { type: "checkbox" }, l);
  i.checked = !!val;
  el("span", { html: lib }, l);
  i.addEventListener("change", () => change && change(i.checked));
  return i;
}

/** Liste déroulante. options = [[valeur, libellé], ...] ou [{groupe, options}] */
function liste(parent, options, val, change) {
  const s = el("select", { class: "liste" }, parent);
  const ajout = (p, [v, lib]) => { const o = el("option", { value: v }, p); o.textContent = lib; };
  options.forEach(op => {
    if (op.groupe) { const g = el("optgroup", { label: op.groupe }, s); op.options.forEach(x => ajout(g, x)); }
    else ajout(s, op);
  });
  s.value = val;
  s.addEventListener("change", () => change && change(s.value));
  return s;
}

/** Onglets. noms = [[cle, libellé]] */
function onglets(parent, noms, val, change) {
  const box = el("div", { class: "onglets" }, parent);
  const b = {};
  const obj = { val };
  noms.forEach(([k, lib]) => {
    b[k] = el("button", { html: lib, onclick: () => obj.fixer(k) }, box);
  });
  obj.fixer = (k, silencieux) => { obj.val = k; for (const x in b) b[x].classList.toggle("actif", x === k); if (!silencieux && change) change(k); };
  obj.fixer(val, true);
  return obj;
}

function bouton(parent, lib, f, cls) { return el("button", { class: "b " + (cls || ""), html: lib, onclick: f }, parent); }

function comprendre(parent, titre, html) {
  const d = el("details", { class: "q" }, parent);
  el("summary", { html: titre }, d);
  el("div", { html }, d);
  return d;
}

// ------------------------------------------------------------------ nombres
function lireNombre(s) { return parseFloat(String(s).trim().replace(/\s/g, "").replace(",", ".").replace(/×10\^?/, "e")); }
function arrondiSig(x, n) { if (x === 0 || !isFinite(x)) return x; const p = Math.pow(10, n - 1 - Math.floor(Math.log10(Math.abs(x)))); return Math.round(x * p) / p; }
/** Format français à n chiffres significatifs (notation scientifique hors de [1e-3, 1e5[). */
function fmt(x, n) {
  if (n === undefined) n = 3;
  if (!isFinite(x)) return x > 0 ? "∞" : (x < 0 ? "−∞" : "—");
  if (x === 0) return "0";
  const a = Math.abs(x);
  if (a >= 1e-3 && a < 1e5) {
    const dec = Math.max(0, n - 1 - Math.floor(Math.log10(a)));
    return (+x.toFixed(Math.min(dec, 12))).toString().replace(".", ",").replace("-", "−");
  }
  return sci(x, n);
}
function sci(x, n) {
  if (x === 0) return "0";
  let e = Math.floor(Math.log10(Math.abs(x)));
  let m = x / Math.pow(10, e);
  m = +m.toFixed(n - 1);
  if (Math.abs(m) >= 10) { m /= 10; e++; }
  return String(m).replace(".", ",").replace("-", "−") + "×10" + exposant(e);
}
function exposant(e) {
  const t = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
  return String(e).split("").map(c => t[c] || c).join("");
}
/** Valeur avec préfixe SI: fmtSI(0.0123, "A") -> "12,3 mA" */
function fmtSI(x, u, n) {
  if (!isFinite(x)) return fmt(x) + " " + u;
  if (x === 0) return "0 " + u;
  const pref = [[1e9, "G"], [1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"], [1e-12, "p"]];
  const a = Math.abs(x);
  for (const [f, p] of pref) if (a >= f * 0.9995) return fmt(x / f, n || 3) + " " + p + u;
  return fmt(x / 1e-12, n || 3) + " p" + u;
}

// ------------------------------------------------------------------ canvas
/** Canvas HiDPI qui remplit son conteneur. dessiner(ctx, w, h). Renvoie {cv, ctx, w, h, redessiner}. */
function canevas(zone, dessiner) {
  const cv = el("canvas", {}, zone);
  const o = { cv, ctx: cv.getContext("2d"), w: 0, h: 0, dessiner };
  o.redessiner = () => { if (o.w > 0) { o.ctx.setTransform(o.dpr, 0, 0, o.dpr, 0, 0); o.ctx.clearRect(0, 0, o.w, o.h); dessiner(o.ctx, o.w, o.h); } };
  const ajuster = () => {
    const r = zone.getBoundingClientRect();
    o.dpr = window.devicePixelRatio || 1;
    o.w = r.width; o.h = r.height;
    cv.width = Math.round(r.width * o.dpr); cv.height = Math.round(r.height * o.dpr);
    cv.style.width = r.width + "px"; cv.style.height = r.height + "px";
    o.redessiner();
  };
  new ResizeObserver(ajuster).observe(zone);
  o.pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  return o;
}

function zone(parent, titre, style) {
  const z = el("div", { class: "zone", style: style || "" }, parent);
  if (titre) { z.setAttribute("data-mt-nom", titre.replace(/<[^>]+>/g, "")); el("div", { class: "titre-zone", html: titre }, z); }
  return z;
}

// ------------------------------------------------------------------ graphes
function pasJoli(etendue, n) {
  const brut = etendue / (n || 6);
  const p = Math.pow(10, Math.floor(Math.log10(brut)));
  const r = brut / p;
  return (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * p;
}

/** Graphe 2D. o = {xmin,xmax,ymin,ymax, logx, logy, xlabel, ylabel, marges, grille, fond}
    Méthodes: cadre(ctx,w,h) dessine axes et grille et fixe la transformation; X(x), Y(y); courbe(ctx, xs, ys, style)… */
function Graphe(o) {
  const g = Object.assign({ marges: [58, 18, 28, 44], grille: true, xlabel: "", ylabel: "", logx: false, logy: false }, o);
  g.X = x => { const u = g.logx ? (Math.log10(x) - Math.log10(g.xmin)) / (Math.log10(g.xmax) - Math.log10(g.xmin)) : (x - g.xmin) / (g.xmax - g.xmin); return g.x0 + u * (g.x1 - g.x0); };
  g.Y = y => { const u = g.logy ? (Math.log10(y) - Math.log10(g.ymin)) / (Math.log10(g.ymax) - Math.log10(g.ymin)) : (y - g.ymin) / (g.ymax - g.ymin); return g.y0 - u * (g.y0 - g.y1); };
  g.Xinv = px => { const u = (px - g.x0) / (g.x1 - g.x0); return g.logx ? Math.pow(10, Math.log10(g.xmin) + u * (Math.log10(g.xmax) - Math.log10(g.xmin))) : g.xmin + u * (g.xmax - g.xmin); };
  g.Yinv = py => { const u = (g.y0 - py) / (g.y0 - g.y1); return g.logy ? Math.pow(10, Math.log10(g.ymin) + u * (Math.log10(g.ymax) - Math.log10(g.ymin))) : g.ymin + u * (g.ymax - g.ymin); };
  g.dedans = (px, py) => px >= g.x0 && px <= g.x1 && py >= g.y1 && py <= g.y0;
  g.cadre = (ctx, w, h, decal) => {
    const [ml, mr, mt, mb] = g.marges;
    const dx = decal ? decal[0] : 0, dy = decal ? decal[1] : 0;
    g.x0 = dx + ml; g.x1 = dx + w - mr; g.y0 = dy + h - mb; g.y1 = dy + mt;
    ctx.save();
    ctx.fillStyle = g.fond || "#fff"; ctx.fillRect(g.x0, g.y1, g.x1 - g.x0, g.y0 - g.y1);
    ctx.font = "11.5px system-ui, sans-serif"; ctx.fillStyle = "#4b5563"; ctx.strokeStyle = "#e5e9ef"; ctx.lineWidth = 1;
    // graduations x
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    graduations(g.xmin, g.xmax, g.logx, (x, maj) => {
      const px = Math.round(g.X(x)) + 0.5;
      if (g.grille) { ctx.strokeStyle = maj ? "#e3e8ee" : "#f2f4f7"; ctx.beginPath(); ctx.moveTo(px, g.y0); ctx.lineTo(px, g.y1); ctx.stroke(); }
      if (maj) ctx.fillText(g.fmtx ? g.fmtx(x) : fmtAxe(x, g.logx), px, g.y0 + 5);
    }, (g.x1 - g.x0) / 75);
    ctx.textAlign = "right"; ctx.textBaseline = "middle";
    graduations(g.ymin, g.ymax, g.logy, (y, maj) => {
      const py = Math.round(g.Y(y)) + 0.5;
      if (g.grille) { ctx.strokeStyle = maj ? "#e3e8ee" : "#f2f4f7"; ctx.beginPath(); ctx.moveTo(g.x0, py); ctx.lineTo(g.x1, py); ctx.stroke(); }
      if (maj) ctx.fillText(g.fmty ? g.fmty(y) : fmtAxe(y, g.logy), g.x0 - 6, py);
    }, (g.y0 - g.y1) / 40, g.pasy);
    // axes zéro
    ctx.strokeStyle = "#9aa5b4"; ctx.lineWidth = 1;
    if (!g.logy && g.ymin < 0 && g.ymax > 0) { const py = Math.round(g.Y(0)) + 0.5; ctx.beginPath(); ctx.moveTo(g.x0, py); ctx.lineTo(g.x1, py); ctx.stroke(); }
    if (!g.logx && g.xmin < 0 && g.xmax > 0) { const px = Math.round(g.X(0)) + 0.5; ctx.beginPath(); ctx.moveTo(px, g.y0); ctx.lineTo(px, g.y1); ctx.stroke(); }
    ctx.strokeStyle = "#8a96a6"; ctx.strokeRect(g.x0 + 0.5, g.y1 + 0.5, g.x1 - g.x0, g.y0 - g.y1);
    // libellés
    ctx.fillStyle = "#2a3442"; ctx.font = "600 12px system-ui, sans-serif";
    if (g.xlabel) { ctx.textAlign = "right"; ctx.textBaseline = "bottom"; ctx.fillText(g.xlabel, g.x1 - 4, g.y0 - 4); }
    if (g.ylabel) { ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText(g.ylabel, g.x0 + 6, g.y1 + 4); }
    ctx.restore();
  };
  g.clip = ctx => { ctx.save(); ctx.beginPath(); ctx.rect(g.x0, g.y1, g.x1 - g.x0, g.y0 - g.y1); ctx.clip(); };
  g.courbe = (ctx, xs, ys, coul, ep, tirets) => {
    g.clip(ctx);
    ctx.strokeStyle = coul; ctx.lineWidth = ep || 2; ctx.lineJoin = "round";
    if (tirets) ctx.setLineDash(tirets);
    ctx.beginPath(); let lev = true;
    for (let i = 0; i < xs.length; i++) {
      const y = ys[i];
      if (!isFinite(y) || (g.logy && y <= 0)) { lev = true; continue; }
      let py = g.Y(y); py = Math.max(-1e4, Math.min(1e4, py));
      if (lev) { ctx.moveTo(g.X(xs[i]), py); lev = false; } else ctx.lineTo(g.X(xs[i]), py);
    }
    ctx.stroke(); ctx.restore();
  };
  g.points = (ctx, xs, ys, coul, r, forme) => {
    g.clip(ctx); ctx.fillStyle = coul; ctx.strokeStyle = coul;
    for (let i = 0; i < xs.length; i++) {
      if (!isFinite(ys[i])) continue;
      const px = g.X(xs[i]), py = g.Y(ys[i]);
      ctx.beginPath();
      if (forme === "croix") { ctx.lineWidth = 1.6; ctx.moveTo(px - r, py - r); ctx.lineTo(px + r, py + r); ctx.moveTo(px - r, py + r); ctx.lineTo(px + r, py - r); ctx.stroke(); }
      else { ctx.arc(px, py, r || 3, 0, 7); ctx.fill(); }
    }
    ctx.restore();
  };
  g.legende = (ctx, items, coin) => {
    ctx.save(); ctx.font = "12px system-ui, sans-serif"; ctx.textAlign = "left";
    const lw = Math.max(...items.map(i => ctx.measureText(i[0]).width)) + 38, lh = 17;
    let x = coin === "gauche" ? g.x0 + 10 : g.x1 - lw - 10, y = coin === "bas" ? g.y0 - items.length * lh - 14 : g.y1 + 26;
    if (coin === "basgauche") { x = g.x0 + 10; y = g.y0 - items.length * lh - 14; }
    ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.strokeStyle = "#d5dbe3";
    ctx.beginPath(); ctx.roundRect(x, y, lw, items.length * lh + 8, 6); ctx.fill(); ctx.stroke();
    items.forEach(([t, c, tir], i) => {
      const yy = y + 12 + i * lh;
      ctx.strokeStyle = c; ctx.lineWidth = 2.5; ctx.setLineDash(tir || []);
      ctx.beginPath(); ctx.moveTo(x + 8, yy); ctx.lineTo(x + 28, yy); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "#2a3442"; ctx.textBaseline = "middle"; ctx.fillText(t, x + 33, yy);
    });
    ctx.restore();
  };
  return g;
}
function graduations(a, b, log, f, nMax, pasForce) {
  if (log) {
    const e0 = Math.floor(Math.log10(a)), e1 = Math.ceil(Math.log10(b));
    const saut = Math.max(1, Math.ceil((e1 - e0) / Math.max(2, nMax)));
    for (let e = e0; e <= e1; e++) for (let k = 1; k < 10; k++) {
      const x = k * Math.pow(10, e);
      if (x < a * 0.9999 || x > b * 1.0001) continue;
      if (k === 1) f(x, (e - e0) % saut === 0); else if (saut === 1) f(x, false);
    }
    return;
  }
  let p = pasJoli(b - a, Math.max(2, nMax));
  if (pasForce) { p = pasForce; while ((b - a) / p > Math.max(2, nMax) * 1.6) p *= 2; }
  for (let x = Math.ceil(a / p - 1e-9) * p; x <= b + p * 1e-9; x += p) f(Math.abs(x) < p * 1e-9 ? 0 : x, true);
}
function fmtAxe(x, log) {
  if (x === 0) return "0";
  if (log) { const e = Math.round(Math.log10(x)); return Math.abs(e) <= 3 ? fmt(x, 1) : "10" + exposant(e); }
  const a = Math.abs(x);
  if (a >= 1e-3 && a < 1e5) return String(+x.toPrecision(6)).replace(".", ",").replace("-", "−");
  return sci(x, 2);
}

// ------------------------------------------------------------------ dessin
function fleche(ctx, x1, y1, x2, y2, t) {
  t = t || 8; const a = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - t * Math.cos(a - 0.4), y2 - t * Math.sin(a - 0.4));
  ctx.lineTo(x2 - t * Math.cos(a + 0.4), y2 - t * Math.sin(a + 0.4)); ctx.closePath(); ctx.fill();
}
function rectArrondi(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
/** Texte avec indices simples: "U_{AB}" ou "R_1" */
function texteIndice(ctx, s, x, y) {
  const m = s.match(/^(.*?)_\{?([^}]*)\}?$/);
  if (!m) { ctx.fillText(s, x, y); return; }
  const f = ctx.font, al = ctx.textAlign;
  const w1 = ctx.measureText(m[1]).width;
  const taille = parseFloat(f.match(/(\d+(\.\d+)?)px/)[1]);
  const fi = f.replace(/(\d+(\.\d+)?)px/, (taille * 0.72).toFixed(1) + "px");
  ctx.font = fi; const w2 = ctx.measureText(m[2]).width; ctx.font = f;
  let x0 = al === "center" ? x - (w1 + w2) / 2 : al === "right" ? x - w1 - w2 : x;
  ctx.textAlign = "left"; ctx.fillText(m[1], x0, y);
  ctx.font = fi; ctx.fillText(m[2], x0 + w1, y + taille * 0.28); ctx.font = f; ctx.textAlign = al;
}

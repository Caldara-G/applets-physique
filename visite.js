/* visite.js — visite guidée et rubrique « Comprendre » communes à certaines applets de la page Compléments (MP* Malherbe).
   Usage (après complements.js) :
     const V = Visite(C, ETAPES, appliquer);   // ETAPES = [{ t: titre, x: html, d: durée (s), ... }]
       appliquer(etape, i) règle la simulation ; etape.a(u) (facultatif) est appelée à chaque image, u de 0 à 1.
     V.avancer(dt) à appeler dans pas(dt) ; V.bouton(section) ajoute le bouton « Commencer la visite guidée ».
     const q = Comprendre(C);  q("Titre", "html") ajoute une question dépliable. */
"use strict";
(function () {
  const css = `
#visite { position: absolute; left: 50%; transform: translateX(-50%); bottom: 14px; z-index: 7; width: min(760px, 92%);
  background: rgba(14, 4, 26, 0.9); color: #f3ecff; border: 1px solid rgba(255, 43, 214, 0.75); border-radius: 10px;
  padding: 10px 14px 8px; line-height: 1.5; font-size: 13.5px; box-shadow: 0 0 22px rgba(255, 43, 214, 0.25); display: none; }
#visite h3 { margin: 0 0 4px; font-size: 15.5px; color: #ff8cf0; text-shadow: 0 0 8px rgba(255, 43, 214, 0.6); }
#visite .corps b { color: #7ff9ff; }
#visite .barre { display: flex; align-items: center; gap: 6px; margin-top: 8px; flex-wrap: wrap; }
#visite .barre span { flex: 1; font-size: 12px; color: #b9a8d8; }
#visite button { padding: 4px 10px; border: 1px solid #6b3d8f; background: #1d0c30; color: #fff; border-radius: 4px; cursor: pointer; font: inherit; font-size: 12.5px; }
#visite button:hover { background: #2e1248; border-color: #ff2bd6; }
#visite button.actif { background: #ff2bd6; border-color: #ff2bd6; color: #000; font-weight: 600; }
#visite button:disabled { opacity: 0.4; cursor: default; }
#visite .prog { height: 3px; background: linear-gradient(90deg, #ff2bd6, #00f0ff); width: 0; margin-top: 6px; border-radius: 2px; }
#visite .reduire { position: absolute; right: 8px; top: 5px; padding: 0 7px !important; font-size: 12px; }
#visite.mini .corps, #visite.mini .barre span { display: none; }
button.b.pri { background: #ff2bd6; border-color: #ff2bd6; color: #000; font-weight: 700; }
button.b.pri:hover { background: #ff63e2; }
button.b.petit { padding: 3px 7px; font-size: 12px; }
details.q { margin: 5px 0; border: 1px solid #2f2448; border-radius: 6px; padding: 4px 8px; background: #140f22; }
details.q summary { cursor: pointer; font-weight: 600; color: #ffb3f4; padding: 2px 0; }
details.q[open] summary { color: #ff8cf0; }
details.q div { margin-top: 5px; font-size: 12.5px; color: #d8d4ea; line-height: 1.55; }
details.q b { color: #7ff9ff; }
.f { font-family: "Cambria Math", "STIX Two Math", Georgia, serif; font-size: 14px; color: #fff; white-space: nowrap; }
.fbloc { display: block; text-align: center; margin: 5px 0; font-family: "Cambria Math", "STIX Two Math", Georgia, serif; font-size: 14.5px; color: #fff; }`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();

function Visite(C, ETAPES, appliquer) {
  const el = C.el;
  const vBox = el("div", { id: "visite" }, C.zone);
  const vRed = el("button", { class: "reduire", text: "–", title: "Réduire" }, vBox);
  const vTitre = el("h3", {}, vBox), vCorps = el("div", { class: "corps" }, vBox), vBarre = el("div", { class: "barre" }, vBox);
  const vPrec = el("button", { text: "◀ Précédent" }, vBarre), vSuiv = el("button", { text: "Suivant ▶" }, vBarre);
  const vTout = el("button", { text: "▶▶ Tout enchaîner" }, vBarre), vNum = el("span", {}, vBarre), vFin = el("button", { text: "✕ Quitter la visite" }, vBarre);
  const vProg = el("div", { class: "prog" }, vBox);
  vRed.onclick = () => { vBox.classList.toggle("mini"); vRed.textContent = vBox.classList.contains("mini") ? "+" : "–"; };
  const V = { etat: null };
  function aller(i) {
    if (i < 0 || i >= ETAPES.length) { fin(); return; }
    const e = ETAPES[i];
    V.etat = { i, t: 0, auto: V.etat ? V.etat.auto : false };
    appliquer(e, i);
    if (e.a) e.a(0);
    vBox.style.display = "block"; vTitre.textContent = (i + 1) + ". " + e.t; vCorps.innerHTML = e.x;
    vNum.textContent = `étape ${i + 1} sur ${ETAPES.length}`; vPrec.disabled = i === 0;
    vSuiv.textContent = i + 1 < ETAPES.length ? "Suivant ▶" : "Terminer ✓";
    vTout.classList.toggle("actif", V.etat.auto);
  }
  function fin() { V.etat = null; vBox.style.display = "none"; vProg.style.width = "0"; }
  vPrec.onclick = () => V.etat && aller(V.etat.i - 1);
  vSuiv.onclick = () => V.etat && (V.etat.i + 1 < ETAPES.length ? aller(V.etat.i + 1) : fin());
  vFin.onclick = fin;
  vTout.onclick = () => { if (!V.etat) return; V.etat.auto = !V.etat.auto; vTout.classList.toggle("actif", V.etat.auto); };
  window.addEventListener("keydown", e => { if (e.key === "Escape") fin(); });
  V.aller = aller; V.fin = fin;
  V.active = () => !!V.etat;
  V.avancer = dt => {
    if (!V.etat) return;
    const e = ETAPES[V.etat.i], D = e.d || 10;
    V.etat.t += dt;
    const u = Math.min(1, V.etat.t / D);
    if (e.a && V.etat.t <= D + dt) e.a(u);
    vProg.style.width = (100 * u) + "%";
    if (V.etat.auto && V.etat.t > D + 6) {
      if (V.etat.i + 1 < ETAPES.length) aller(V.etat.i + 1);
      else { V.etat.auto = false; vTout.classList.remove("actif"); }
    }
  };
  V.bouton = (parent, texte) => {
    const s = C.section("Visite guidée", parent);
    C.note(s, "Une suite d'étapes commentées qui règlent la simulation: à suivre pas à pas ou d'un seul tenant.").style.fontStyle = "normal";
    const b = C.boutons(s);
    C.bouton(b, texte || "▶ Commencer la visite guidée", () => aller(0)).classList.add("pri");
    return s;
  };
  return V;
}

function Comprendre(C, titre) {
  const sE = C.section(titre || "Comprendre");
  return (t, html) => { const d = C.el("details", { class: "q" }, sE); C.el("summary", { html: t }, d); C.el("div", { html }, d); return d; };
}

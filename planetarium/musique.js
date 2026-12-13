/* musique.js — musique d'ambiance générée en direct (Web Audio), composition originale.
   Nappes lentes (accords tenus, filtre qui respire, réverbération) et quelques notes de cloche.
   MP* Malherbe. */
"use strict";
const MUSIQUE = (function () {
  let ac = null, maitre, duck, filtre, reverb, sec, actif = false, vol = 0.5, minuterie = null, cloches = null, iAcc = 0;
  const f = m => 440 * Math.pow(2, (m - 69) / 12);
  // progression modale lente (ré majeur / si mineur), voix médianes resserrées
  const ACCORDS = [
    [38, 50, 57, 62, 66, 69, 76],   // Dmaj9
    [35, 47, 54, 59, 62, 66, 73],   // Bm9
    [31, 43, 54, 57, 62, 67, 71],   // Gmaj7(9)
    [33, 45, 52, 57, 61, 64, 71],   // A6/9
    [40, 52, 55, 59, 62, 66, 71],   // Em9
    [31, 43, 50, 55, 59, 62, 69]    // G6/9
  ];
  const ECHELLE = [74, 76, 78, 81, 83, 86, 88, 90, 93];   // pentatonique de ré, aigu
  function impulsion(duree) {
    const n = Math.round(ac.sampleRate * duree), b = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); }
    return b;
  }
  function initialiser() {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    maitre = ac.createGain(); maitre.gain.value = 0;
    duck = ac.createGain(); duck.gain.value = 1;
    filtre = ac.createBiquadFilter(); filtre.type = "lowpass"; filtre.frequency.value = 1100; filtre.Q.value = 0.6;
    reverb = ac.createConvolver(); reverb.buffer = impulsion(6);
    const humide = ac.createGain(); humide.gain.value = 0.75; sec = ac.createGain(); sec.gain.value = 0.35;
    filtre.connect(sec); filtre.connect(reverb); reverb.connect(humide);
    sec.connect(duck); humide.connect(duck); duck.connect(maitre); maitre.connect(ac.destination);
    // respiration lente du filtre
    const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 0.035; lg.gain.value = 450; lfo.connect(lg); lg.connect(filtre.frequency); lfo.start();
  }
  function accord() {
    const t = ac.currentTime, A = ACCORDS[iAcc % ACCORDS.length]; iAcc++;
    const tenue = 13, att = 4.5, rel = 7;
    A.forEach((m, k) => {
      const g = ac.createGain(), pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
      const niveau = (k === 0 ? 0.05 : k === 1 ? 0.04 : 0.022) / (k > 4 ? 1.6 : 1);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(niveau, t + att); g.gain.setValueAtTime(niveau, t + tenue - rel); g.gain.linearRampToValueAtTime(0, t + tenue + rel);
      const types = k < 2 ? ["sine", "triangle"] : ["triangle", "sawtooth"];
      types.forEach((ty, j) => {
        const o = ac.createOscillator(); o.type = ty; o.frequency.value = f(m); o.detune.value = (j ? 1 : -1) * (5 + 3 * Math.random());
        const go = ac.createGain(); go.gain.value = ty === "sawtooth" ? 0.35 : 1;
        o.connect(go); go.connect(g); o.start(t); o.stop(t + tenue + rel + 0.5);
      });
      if (pan) { pan.pan.value = (k % 2 ? 1 : -1) * 0.35 * Math.random(); g.connect(pan); pan.connect(filtre); } else g.connect(filtre);
    });
  }
  function cloche() {
    if (!actif) return;
    const t = ac.currentTime, m = ECHELLE[Math.floor(Math.random() * ECHELLE.length)];
    [1, 2.01, 3.98].forEach((h, k) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.value = f(m) * h;
      const a = [0.028, 0.008, 0.004][k];
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 5 / h);
      o.connect(g); g.connect(reverb); g.connect(sec); o.start(t); o.stop(t + 5.5);
    });
    cloches = setTimeout(cloche, 2500 + Math.random() * 6000);
  }
  function demarrer() {
    if (!ac) initialiser();
    if (ac.state === "suspended") ac.resume();
    if (actif) return;
    actif = true;
    maitre.gain.cancelScheduledValues(ac.currentTime); maitre.gain.setValueAtTime(maitre.gain.value, ac.currentTime); maitre.gain.linearRampToValueAtTime(vol, ac.currentTime + 3);
    accord(); minuterie = setInterval(accord, 9500); cloches = setTimeout(cloche, 3000);
  }
  function arreter() {
    if (!ac || !actif) return; actif = false;
    clearInterval(minuterie); clearTimeout(cloches);
    maitre.gain.cancelScheduledValues(ac.currentTime); maitre.gain.setValueAtTime(maitre.gain.value, ac.currentTime); maitre.gain.linearRampToValueAtTime(0, ac.currentTime + 2.5);
  }
  function volume(v) { vol = v; if (ac && actif) { maitre.gain.cancelScheduledValues(ac.currentTime); maitre.gain.setTargetAtTime(v, ac.currentTime, 0.3); } }
  /** Baisse la musique pendant que la voix parle. */
  function attenuer(oui) { if (ac) duck.gain.setTargetAtTime(oui ? 0.4 : 1, ac.currentTime, 0.6); }
  // une page cachée coupe le son (onglet en arrière-plan)
  document.addEventListener("visibilitychange", () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (actif) ac.resume(); });
  return { demarrer, arreter, volume, attenuer, get actif() { return actif; } };
})();

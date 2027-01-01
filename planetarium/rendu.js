/* rendu.js — rendus réalistes du planétarium (MP* Malherbe): Voie lactée photographique, Lune et planètes en sphères texturées.
   Voie lactée: panorama d'Axel Mellinger (université de Potsdam), modifié. Lune: R. Kabatsayev d'après LROC (NASA), CC BY-SA 4.0.
   Planètes: J. Hastings-Trew, O. Pluton (CC BY 4.0), JPL (NASA), d'après les textures du logiciel Stellarium. */
"use strict";
const RENDU = (function () {
  const D = Math.PI / 180, tex = {};
  function charger(nom, url) {
    const im = new Image(), t = tex[nom] = { ok: false, w: 0, h: 0, d: null, im };
    im.onload = () => {
      try { const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
        t.d = x.getImageData(0, 0, c.width, c.height).data; t.w = c.width; t.h = c.height; t.ok = true; } catch (e) { t.ok = false; }
    };
    im.src = url;
  }
  for (const n of ["voie_lactee", "lune", "jupiter", "saturne", "mars", "venus", "mercure", "uranus", "neptune"]) charger(n, "planetarium/" + n + ".jpg");

  // ------------------------------------------------------------ Voie lactée: rééchantillonnage pixel par pixel
  // version WebGL (calcul par la carte graphique); à défaut, calcul pixel par pixel ci-dessous
  let GL = null;
  function initGL() {
    GL = { ok: false };
    try {
      const c = document.createElement("canvas"), g = c.getContext("webgl", { alpha: false, antialias: false, depth: false }); if (!g) return;
      const prog = g.createProgram(), sh = (t, src) => { const s = g.createShader(t); g.shaderSource(s, src); g.compileShader(s); g.attachShader(prog, s); };
      sh(g.VERTEX_SHADER, "attribute vec2 p; varying vec2 q; void main(){ q = p; gl_Position = vec4(p, 0., 1.); }");
      sh(g.FRAGMENT_SHADER, `precision highp float; varying vec2 q; uniform sampler2D T; uniform vec2 D; uniform vec3 f, r, u; uniform mat3 M; uniform float e, sol;
        void main(){ vec2 X = q * D; float r2 = dot(X, X) / 4., c = (1. - r2) / (1. + r2), s = (1. + c) / 2.;
          vec3 v = f * c + (r * X.x + u * X.y) * s; if (sol > .5 && v.z < -.03) { gl_FragColor = vec4(0., 0., 0., 1.); return; }
          vec3 w = M * v; float tx = fract(.25 - atan(w.y, w.x) / 6.283185307), ty = .5 - asin(clamp(w.z, -1., 1.)) / 3.14159265;
          vec3 t = texture2D(T, vec2(tx, ty)).rgb; float m = (t.r + t.g + t.b) / 3., k = e * (sol > .5 ? clamp(v.z * 5. + .15, 0., 1.) : 1.);
          gl_FragColor = vec4((m + (t - m) * vec3(.6, .6, .55)) * k, 1.); }`);
      g.linkProgram(prog); if (!g.getProgramParameter(prog, g.LINK_STATUS)) return; g.useProgram(prog);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      const a = g.getAttribLocation(prog, "p"); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
      g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, tex.voie_lactee.im);
      for (const [n, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, n, v);
      const U = {}; for (const n of ["D", "f", "r", "u", "M", "e", "sol"]) U[n] = g.getUniformLocation(prog, n);
      c.addEventListener("webglcontextlost", () => { GL.ok = false; });
      GL = { ok: g.getError() === 0, c, g, U };
    } catch (x) { GL = { ok: false }; }
  }
  function voieLacteeGL(ctx, W, H, cam, M, e, sol) {
    const { c, g, U } = GL, k = Math.min(1, 600 / Math.max(W, H)), w = Math.round(W * k), h = Math.round(H * k);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } g.viewport(0, 0, w, h);
    g.uniform2f(U.D, W / 2 / cam.k, H / 2 / cam.k); g.uniform3fv(U.f, cam.f); g.uniform3fv(U.r, cam.r); g.uniform3fv(U.u, cam.u);
    g.uniformMatrix3fv(U.M, false, [].concat(...[0, 1, 2].map(i => [M[i][0], M[i][1], M[i][2]])));   // colonnes = lignes de M: matrice transposée (horizontal → J2000)
    g.uniform1f(U.e, e); g.uniform1f(U.sol, sol ? 1 : 0); g.drawArrays(g.TRIANGLES, 0, 3);
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.imageSmoothingEnabled = true; ctx.drawImage(c, 0, 0, W, H); ctx.restore();
  }
  // ------------------------------------------------------------ photographies des objets de Messier, à leur place dans le ciel
  const PH = {}, MERE = { M32: "M31", M110: "M31", M43: "M42" }, RD = Math.PI / 180;
  const dirJ = ([a, b]) => [Math.cos(b * RD) * Math.cos(a * RD), Math.cos(b * RD) * Math.sin(a * RD), Math.sin(b * RD)];
  /** taille: diamètre de l'objet en pixels; nuit: 0..1; P: direction J2000 → écran. Renvoie true si la photographie remplace le dessin. */
  function photo(ctx, id, taille, nuit, P, W, H) {
    if (MERE[id] && PH[MERE[id]] && PH[MERE[id]].ok) return taille > 3;
    const d = PHOTOS[id]; if (!d || taille < 7) return false;
    let t = PH[id]; if (!t) { t = PH[id] = { im: new Image(), ok: false, v: d.c.map(dirJ) }; t.im.onload = () => { t.ok = true; t.t0 = performance.now(); }; t.im.src = "planetarium/messier/" + id.toLowerCase() + ".jpg"; }
    if (!t.ok) return false;
    const q = t.v.map(P); if (q.some(x => !x)) return false;
    if (Math.max(...q.map(x => x[0])) < 0 || Math.min(...q.map(x => x[0])) > W || Math.max(...q.map(x => x[1])) < 0 || Math.min(...q.map(x => x[1])) > H) return true;
    const w = t.im.naturalWidth, h = t.im.naturalHeight, [a, b, , c] = q;
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    ctx.globalAlpha = nuit * Math.min(1, (taille - 5) / 25) * Math.min(1, (performance.now() - t.t0) / 500);
    ctx.transform((b[0] - a[0]) / w, (b[1] - a[1]) / w, (c[0] - a[0]) / h, (c[1] - a[1]) / h, a[0], a[1]); ctx.drawImage(t.im, 0, 0); ctx.restore();
    return true;
  }

  const cv = document.createElement("canvas"), cx = cv.getContext("2d"); let img = null, cle = "";
  /** Dessine la Voie lactée sur ctx. cam = {f, r, u, k}; M: matrice J2000 → horizontal; a: intensité; sol: ne pas dessiner sous l'horizon. */
  function voieLactee(ctx, W, H, cam, M, a, fov, sol) {
    const t = tex.voie_lactee; if (!t.ok || a <= 0.01) return;
    if (!GL) initGL();
    if (GL.ok) { voieLacteeGL(ctx, W, H, cam, M, a * Math.min(1, Math.max(0.25, fov / 40)), sol); return; }
    const pas = Math.max(3, Math.sqrt(W * H / 130000)), w = Math.max(8, Math.round(W / pas)), h = Math.max(8, Math.round(H / pas));
    const c2 = [w, h, cam.f[0].toFixed(5), cam.f[1].toFixed(5), cam.f[2].toFixed(5), cam.k.toFixed(2), M[0][0].toFixed(5), M[1][1].toFixed(5), M[2][0].toFixed(5), a.toFixed(3), sol].join();
    if (c2 !== cle) {
      cle = c2; if (cv.width !== w || cv.height !== h || !img) { cv.width = w; cv.height = h; img = cx.createImageData(w, h); }
      const { f, r, u, k } = cam, px = W / w, py = H / h, T = t.d, tw = t.w, th = t.h, o = img.data;
      // zoomée, la photographie n'a plus assez de détails: on l'atténue
      const fz = a * Math.min(1, Math.max(0.25, fov / 40));
      let q = 0;
      for (let j = 0; j < h; j++) {
        const Y = -((j + 0.5) * py - H / 2) / k;
        for (let i = 0; i < w; i++, q += 4) {
          const X = ((i + 0.5) * px - W / 2) / k, r2 = (X * X + Y * Y) / 4, c = (1 - r2) / (1 + r2), s = (1 + c) / 2, xs = X * s, ys = Y * s;
          const vx = f[0] * c + r[0] * xs + u[0] * ys, vy = f[1] * c + r[1] * xs + u[1] * ys, vz = f[2] * c + r[2] * xs + u[2] * ys;
          o[q + 3] = 255;
          if (sol && vz < -0.03) { o[q] = o[q + 1] = o[q + 2] = 0; continue; }
          const ex = M[0][0] * vx + M[1][0] * vy + M[2][0] * vz, ey = M[0][1] * vx + M[1][1] * vy + M[2][1] * vz, ez = M[0][2] * vx + M[1][2] * vy + M[2][2] * vz;
          // carte: ascension droite 90° au bord gauche, décroissante vers la droite
          let tx = (0.25 - Math.atan2(ey, ex) / (2 * Math.PI)); tx = (tx - Math.floor(tx)) * tw - 0.5; const ty = (0.5 - Math.asin(ez > 1 ? 1 : ez < -1 ? -1 : ez) / Math.PI) * th - 0.5;
          const x0 = Math.floor(tx), y0 = Math.max(0, Math.min(th - 2, Math.floor(ty))), gx = tx - x0, gy = Math.max(0, Math.min(1, ty - y0));
          const xa = (x0 + tw) % tw, xb = (x0 + 1) % tw, p00 = (y0 * tw + xa) * 4, p10 = (y0 * tw + xb) * 4, p01 = p00 + tw * 4, p11 = p10 + tw * 4;
          const c00 = (1 - gx) * (1 - gy), c10 = gx * (1 - gy), c01 = (1 - gx) * gy, c11 = gx * gy;
          let R = T[p00] * c00 + T[p10] * c10 + T[p01] * c01 + T[p11] * c11, G = T[p00 + 1] * c00 + T[p10 + 1] * c10 + T[p01 + 1] * c01 + T[p11 + 1] * c11, B = T[p00 + 2] * c00 + T[p10 + 2] * c10 + T[p01 + 2] * c01 + T[p11 + 2] * c11;
          const m = (R + G + B) / 3, ext = sol ? Math.min(1, Math.max(0, vz * 5 + 0.15)) : 1, e = fz * ext;
          o[q] = (m + (R - m) * 0.6) * e; o[q + 1] = (m + (G - m) * 0.6) * e; o[q + 2] = (m + (B - m) * 0.55) * e;
        }
      }
      cx.putImageData(img, 0, 0);
    }
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; ctx.drawImage(cv, 0, 0, W, H); ctx.restore();
  }

  // ------------------------------------------------------------ sphère texturée éclairée
  const caches = {};
  const mul = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  /** ctx: destination; (x, y, r): disque en pixels; ex, ey, ez: axes écran (droite, haut, vers l'observateur) dans le repère de travail;
      B: matrice repère de travail → repère du corps (méridien origine, est, pôle); s: direction du Soleil (repère de travail);
      o: {nom, sombre (0..1: visibilité de la nuit), jour (0..1: ciel de jour, la nuit devient transparente), gain, aplat} */
  function sphere(ctx, x, y, r, ex, ey, ez, B, s, o) {
    const t = tex[o.nom]; if (!t || !t.ok) return false;
    const n = Math.max(8, Math.min(o.max || 420, Math.ceil(2 * r * 1.5))), id = o.id || o.nom, c = caches[id] || (caches[id] = { cv: document.createElement("canvas"), cle: "" });
    const E = [ex, ey, ez].map(v => [B[0][0] * v[0] + B[0][1] * v[1] + B[0][2] * v[2], B[1][0] * v[0] + B[1][1] * v[1] + B[1][2] * v[2], B[2][0] * v[0] + B[2][1] * v[1] + B[2][2] * v[2]]);
    const L = [ex, ey, ez].map(v => v[0] * s[0] + v[1] * s[1] + v[2] * s[2]);
    const cl = [n, ...E.flat(), ...L, o.jour || 0].map(z => z.toFixed(n > 250 ? 3 : 2)).join();
    if (cl !== c.cle) {
      c.cle = cl; c.cv.width = c.cv.height = n; const g = c.cv.getContext("2d"), im = g.createImageData(n, n), d = im.data, T = t.d, tw = t.w, th = t.h, R = n / 2 - 0.5, sombre = o.sombre || 0, jour = o.jour || 0, gain = o.gain || 1;
      let q = 0;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++, q += 4) {
        const X = (i + 0.5 - n / 2) / R, Y = -(j + 0.5 - n / 2) / R, r2 = X * X + Y * Y; if (r2 > 1.03) continue;
        const Z = Math.sqrt(Math.max(0, 1 - r2)), bord = Math.min(1, Math.max(0, (1 - Math.sqrt(r2)) * R + 0.5));
        const bx = E[0][0] * X + E[1][0] * Y + E[2][0] * Z, by = E[0][1] * X + E[1][1] * Y + E[2][1] * Z, bz = E[0][2] * X + E[1][2] * Y + E[2][2] * Z;
        const lon = Math.atan2(by, bx), lat = Math.asin(Math.max(-1, Math.min(1, bz)));
        const u = (lon / (2 * Math.PI) + 0.5) * tw, v = Math.min(th - 1, (0.5 - lat / Math.PI) * th), p = ((v | 0) * tw + ((u | 0) % tw)) * 4;
        const mu = L[0] * X + L[1] * Y + L[2] * Z;
        // Lune: diffusion presque uniforme sur la partie éclairée; planètes à atmosphère: loi de Lambert adoucie
        let e = mu <= 0 ? 0 : o.lune ? Math.min(1, Math.pow(mu, 0.35) * 1.05) : Math.pow(mu, 0.6); e = Math.min(1, e);
        const lu = (sombre + (1 - sombre) * e) * gain;
        d[q] = Math.min(255, T[p] * lu); d[q + 1] = Math.min(255, T[p + 1] * lu); d[q + 2] = Math.min(255, T[p + 2] * lu); d[q + 3] = 255 * bord * (1 - jour * (1 - Math.min(1, e * 1.4)));
      }
      g.putImageData(im, 0, 0);
    }
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; const k = r * n / (n - 1); ctx.drawImage(c.cv, x - k, y - k, 2 * k, 2 * k); return true;
  }
  /** Matrice équatorial J2000 → repère du corps, à partir du pôle (α0, δ0) et du méridien W (degrés, conventions UAI). */
  function corps(a0, d0, W) {
    const a = (a0 + 90) * D, i = (90 - d0) * D, w = W * D, ca = Math.cos(a), sa = Math.sin(a), ci = Math.cos(i), si = Math.sin(i), cw = Math.cos(w), sw = Math.sin(w);
    return mul([[cw, sw, 0], [-sw, cw, 0], [0, 0, 1]], mul([[1, 0, 0], [0, ci, si], [0, -si, ci]], [[ca, sa, 0], [-sa, ca, 0], [0, 0, 1]]));
  }
  const POLES = { mercure: [281.01, 61.414, 329.548, 6.1385025], venus: [272.76, 67.16, 160.20, -1.4813688], mars: [317.681, 52.887, 176.630, 350.89198226], jupiter: [268.057, 64.495, 284.95, 870.5366420],
    saturne: [40.589, 83.537, 38.90, 810.7939024], uranus: [257.311, -15.175, 203.81, -501.1600928], neptune: [299.36, 43.46, 253.18, 536.3128492] };
  const orientation = (nom, J) => { const p = POLES[nom]; return corps(p[0], p[1], (p[2] + p[3] * (J - 2451545)) % 360); };
  /** Orientation de la Lune (lois de Cassini, libration optique; Meeus, ch. 53): équatorial J2000 → repère sélénographique. */
  function orientationLune(J) {
    const T = (J - 2451545) / 36525, Om = (125.0445479 - 1934.1362891 * T - 1.396971 * T) * D, F = (93.2720950 + 483202.0175233 * T) * D, I = 1.54242 * D, e = 23.43928 * D;
    const cO = Math.cos(Om), sO = Math.sin(Om), cI = Math.cos(I), sI = Math.sin(I), w = F + Math.PI, cw = Math.cos(w), sw = Math.sin(w);
    return mul([[cw, sw, 0], [-sw, cw, 0], [0, 0, 1]], mul([[1, 0, 0], [0, cI, -sI], [0, sI, cI]], mul([[cO, sO, 0], [-sO, cO, 0], [0, 0, 1]], [[1, 0, 0], [0, Math.cos(e), Math.sin(e)], [0, -Math.sin(e), Math.cos(e)]])));
  }
  const transp = M => [0, 1, 2].map(i => [M[0][i], M[1][i], M[2][i]]);
  return { tex, charger, voieLactee, photo, gl: () => GL, sphere, orientation, orientationLune, POLES, mul, transp };
})();

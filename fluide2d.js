/* fluide2d.js — écoulement 2D incompressible dans l'approximation de Boussinesq (MP* Malherbe).
   Utilisé par convection.html (Rayleigh-Bénard) et rayleigh_taylor.html.
   Formulation vorticité ω – fonction de courant ψ :  u = ∂ψ/∂y, v = −∂ψ/∂x, ∇²ψ = −ω,
     Dθ/Dt = κ ∇²θ,     Dω/Dt = ν ∇²ω + b ∂θ/∂x     (θ : scalaire de flottabilité, b : coefficient).
   Domaine : 0 ≤ x < L périodique, 0 ≤ y ≤ 1 entre deux parois glissantes (ψ = 0, ω = 0).
   Pour θ : parois à température imposée (θ = θbas en bas, θhaut en haut) ou parois isolantes (flux nul).
   Méthode : advection semi-lagrangienne (BFECC pour θ et ω), diffusion implicite et équation de Poisson
   résolues exactement par transformée de Fourier en x et système tridiagonal en y. */
"use strict";
function Fluide2D(o) {
  const NX = o.NX, NY = o.NY, L = o.L, n = NX * NY;
  const h = 1 / (NY - 1), dx = L / NX;
  const F = { NX, NY, L, h, dx, nu: 1e-3, kappa: 1e-3, b: 1, bc: o.bc || "dirichlet",
    thetaBas: o.thetaBas == null ? 1 : o.thetaBas, thetaHaut: o.thetaHaut == null ? 0 : o.thetaHaut, t: 0, cfl: 1.6, dtmax: 0.05, bfeccOmega: false };
  const th = new Float32Array(n), om = new Float32Array(n), psi = new Float32Array(n), u = new Float32Array(n), v = new Float32Array(n);
  F.th = th; F.om = om; F.psi = psi; F.u = u; F.v = v;
  const A = new Float32Array(n), B = new Float32Array(n), Cc = new Float32Array(n);
  const depX = new Float32Array(n), depY = new Float32Array(n), depX2 = new Float32Array(n), depY2 = new Float32Array(n);
  // ------------------------------------------------------------------ FFT radix 2
  const LOG = Math.round(Math.log2(NX));
  if (1 << LOG !== NX) throw new Error("NX doit être une puissance de 2");
  const rev = new Uint32Array(NX);
  for (let i = 0; i < NX; i++) { let r = 0; for (let b = 0; b < LOG; b++) if (i & (1 << b)) r |= 1 << (LOG - 1 - b); rev[i] = r; }
  const cs = new Float64Array(NX / 2), sn = new Float64Array(NX / 2);
  for (let i = 0; i < NX / 2; i++) { cs[i] = Math.cos(2 * Math.PI * i / NX); sn[i] = -Math.sin(2 * Math.PI * i / NX); }
  function fft(re, im, inv) {
    for (let i = 0; i < NX; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    const sg = inv ? -1 : 1;
    for (let s = 2; s <= NX; s <<= 1) {
      const hs = s >> 1, st = NX / s;
      for (let k = 0; k < NX; k += s) for (let j = 0; j < hs; j++) {
        const wr = cs[j * st], wi = sg * sn[j * st], a = k + j, b = a + hs;
        const xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
      }
    }
    if (inv) for (let i = 0; i < NX; i++) { re[i] /= NX; im[i] /= NX; }
  }
  const K = NX / 2 + 1;                         // modes k = 0 … NX/2 (spectres de champs réels)
  const kx = new Float64Array(K);
  for (let k = 0; k < K; k++) kx[k] = 2 * Math.PI * k / L;
  // filtre spectral exponentiel : n'amortit que les modes proches de la coupure (oscillations maille à maille)
  const filtre = new Float64Array(K);
  for (let k = 0; k < K; k++) filtre[k] = Math.exp(-36 * Math.pow(k / (K - 1), 16));
  const SA_r = new Float64Array(K * NY), SA_i = new Float64Array(K * NY), SB_r = new Float64Array(K * NY), SB_i = new Float64Array(K * NY);
  const SP_r = new Float64Array(K * NY), SP_i = new Float64Array(K * NY);
  const re = new Float64Array(NX), im = new Float64Array(NX);
  // deux champs réels → leurs spectres (une seule FFT complexe par ligne)
  function versSpectre(f, g) {
    for (let j = 0; j < NY; j++) {
      const o = j * NX;
      for (let i = 0; i < NX; i++) { re[i] = f[o + i]; im[i] = g[o + i]; }
      fft(re, im, false);
      for (let k = 0; k < K; k++) {
        const m = (NX - k) % NX, q = j * K + k;
        SA_r[q] = 0.5 * (re[k] + re[m]); SA_i[q] = 0.5 * (im[k] - im[m]);
        SB_r[q] = 0.5 * (im[k] + im[m]); SB_i[q] = -0.5 * (re[k] - re[m]);
      }
    }
  }
  // deux spectres (de champs réels) → deux champs réels
  function versChamps(Ar, Ai, Br, Bi, f, g) {
    for (let j = 0; j < NY; j++) {
      const o = j * NX;
      for (let k = 0; k < K; k++) {
        const q = j * K + k;
        re[k] = Ar[q] - Bi[q]; im[k] = Ai[q] + Br[q];
        if (k > 0 && k < NX / 2) { const m = NX - k; re[m] = Ar[q] + Bi[q]; im[m] = -Ai[q] + Br[q]; }
      }
      fft(re, im, true);
      for (let i = 0; i < NX; i++) { f[o + i] = re[i]; g[o + i] = im[i]; }
    }
  }
  // système tridiagonal à coefficients constants (lignes j0…j1), modifié aux bords si « neumann »
  const cp = new Float64Array(NY), dr = new Float64Array(NY), di = new Float64Array(NY);
  function thomas(Sr, Si, k, off, diag, j0, j1, neumann, Or, Oi) {
    // off : coefficient hors diagonale ; Or/Oi : tableaux résultat (peuvent être Sr/Si)
    let c0 = neumann ? 2 * off : off;
    let beta = diag;
    cp[j0] = c0 / beta; dr[j0] = Sr[j0 * K + k] / beta; di[j0] = Si[j0 * K + k] / beta;
    for (let j = j0 + 1; j <= j1; j++) {
      const a = neumann && j === j1 ? 2 * off : off;
      const c = off;
      beta = diag - a * cp[j - 1];
      cp[j] = c / beta;
      dr[j] = (Sr[j * K + k] - a * dr[j - 1]) / beta;
      di[j] = (Si[j * K + k] - a * di[j - 1]) / beta;
    }
    Or[j1 * K + k] = dr[j1]; Oi[j1 * K + k] = di[j1];
    for (let j = j1 - 1; j >= j0; j--) {
      dr[j] -= cp[j] * dr[j + 1]; di[j] -= cp[j] * di[j + 1];
      Or[j * K + k] = dr[j]; Oi[j * K + k] = di[j];
    }
  }
  // ------------------------------------------------------------------ advection
  function departs(dt) {
    // points de départ par la méthode du point milieu (unités de maille)
    const ax = dt / dx, ay = dt / h;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const q = j * NX + i;
      let x1 = i - 0.5 * ax * u[q], y1 = j - 0.5 * ay * v[q];
      const um = echant(u, x1, y1), vm = echant(v, x1, y1);
      depX[q] = i - ax * um; depY[q] = j - ay * vm;
      depX2[q] = i + ax * um; depY2[q] = j + ay * vm;
    }
  }
  function echant(f, x, y) {
    if (y < 0) y = 0; else if (y > NY - 1) y = NY - 1;
    while (x < 0) x += NX; while (x >= NX) x -= NX;
    let i0 = x | 0, j0 = y | 0; if (j0 > NY - 2) j0 = NY - 2;
    const fx = x - i0, fy = y - j0, i1 = i0 + 1 === NX ? 0 : i0 + 1;
    const a = j0 * NX, b = a + NX;
    return (f[a + i0] * (1 - fx) + f[a + i1] * fx) * (1 - fy) + (f[b + i0] * (1 - fx) + f[b + i1] * fx) * fy;
  }
  function advecter(src, dst, DX, DY, ref) {
    for (let q = 0; q < n; q++) {
      let x = DX[q], y = DY[q];
      if (y < 0) y = 0; else if (y > NY - 1) y = NY - 1;
      while (x < 0) x += NX; while (x >= NX) x -= NX;
      let i0 = x | 0, j0 = y | 0; if (j0 > NY - 2) j0 = NY - 2;
      const fx = x - i0, fy = y - j0, i1 = i0 + 1 === NX ? 0 : i0 + 1;
      const a = j0 * NX, b = a + NX;
      let val = (src[a + i0] * (1 - fx) + src[a + i1] * fx) * (1 - fy) + (src[b + i0] * (1 - fx) + src[b + i1] * fx) * fy;
      if (ref) {   // limiteur : pas de nouvel extremum
        const p = ref[a + i0], r = ref[a + i1], s = ref[b + i0], w = ref[b + i1];
        const mn = Math.min(p, r, s, w), mx = Math.max(p, r, s, w);
        if (val < mn) val = mn; else if (val > mx) val = mx;
      }
      dst[q] = val;
    }
  }
  function bfecc(f) {
    advecter(f, A, depX, depY, null);
    advecter(A, B, depX2, depY2, null);
    for (let q = 0; q < n; q++) Cc[q] = 1.5 * f[q] - 0.5 * B[q];
    advecter(Cc, A, depX, depY, f);
    f.set(A);
  }
  // ------------------------------------------------------------------ un pas de temps
  const thC = new Float32Array(NY);   // profil de conduction (parois à température imposée)
  F.profilConduction = () => { for (let j = 0; j < NY; j++) thC[j] = F.thetaBas + (F.thetaHaut - F.thetaBas) * j / (NY - 1); };
  F.profilConduction();
  F.pasMax = () => {
    let m = 1e-9;
    for (let q = 0; q < n; q++) { const a = Math.abs(u[q]) / dx, b = Math.abs(v[q]) / h; if (a > m) m = a; if (b > m) m = b; }
    return Math.min(F.dtmax, F.cfl / m);
  };
  F.pas = dt => {
    departs(dt);
    bfecc(th);
    if (F.bfeccOmega) bfecc(om); else { advecter(om, A, depX, depY, null); om.set(A); }
    // force de flottabilité : ∂θ/∂x
    const cb = dt * F.b / (2 * dx);
    for (let j = 1; j < NY - 1; j++) {
      const o = j * NX;
      for (let i = 0; i < NX; i++) {
        const ip = i + 1 === NX ? 0 : i + 1, im_ = i === 0 ? NX - 1 : i - 1;
        om[o + i] += cb * (th[o + ip] - th[o + im_]);
      }
    }
    for (let i = 0; i < NX; i++) { om[i] = 0; om[(NY - 1) * NX + i] = 0; }
    const dir = F.bc === "dirichlet";
    if (dir) for (let j = 0; j < NY; j++) { const o = j * NX, c = thC[j]; for (let i = 0; i < NX; i++) th[o + i] -= c; }
    versSpectre(th, om);
    const ih2 = 1 / (h * h);
    for (let k = 0; k < K; k++) {
      const k2 = kx[k] * kx[k];
      // θ : (1 − dt κ ∇²) θ = θ*
      const aT = -dt * F.kappa * ih2, dT = 1 + dt * F.kappa * (2 * ih2 + k2);
      if (dir) { thomas(SA_r, SA_i, k, aT, dT, 1, NY - 2, false, SA_r, SA_i); SA_r[k] = SA_i[k] = 0; SA_r[(NY - 1) * K + k] = SA_i[(NY - 1) * K + k] = 0; }
      else thomas(SA_r, SA_i, k, aT, dT, 0, NY - 1, true, SA_r, SA_i);
      // ω : (1 − dt ν ∇²) ω = ω*, ω = 0 aux parois
      const aO = -dt * F.nu * ih2, dO = 1 + dt * F.nu * (2 * ih2 + k2);
      thomas(SB_r, SB_i, k, aO, dO, 1, NY - 2, false, SB_r, SB_i);
      SB_r[k] = SB_i[k] = 0; SB_r[(NY - 1) * K + k] = SB_i[(NY - 1) * K + k] = 0;
      const fk = filtre[k];
      if (fk < 0.9999) for (let j = 0; j < NY; j++) { const q = j * K + k; SA_r[q] *= fk; SA_i[q] *= fk; SB_r[q] *= fk; SB_i[q] *= fk; }
      // ψ : ∇²ψ = −ω  ⇔  −ψ'' + k² ψ = ω
      thomas(SB_r, SB_i, k, -ih2, 2 * ih2 + k2, 1, NY - 2, false, SP_r, SP_i);
      SP_r[k] = SP_i[k] = 0; SP_r[(NY - 1) * K + k] = SP_i[(NY - 1) * K + k] = 0;
    }
    versChamps(SA_r, SA_i, SB_r, SB_i, th, om);
    if (dir) for (let j = 0; j < NY; j++) { const o = j * NX, c = thC[j]; for (let i = 0; i < NX; i++) th[o + i] += c; }
    // v = −∂ψ/∂x (spectral) : réutilise SA comme spectre de v
    for (let q = 0; q < K * NY; q++) { const k = q % K; SA_r[q] = kx[k] * SP_i[q]; SA_i[q] = -kx[k] * SP_r[q]; }
    versChamps(SP_r, SP_i, SA_r, SA_i, psi, v);
    vitesseU();
    F.t += dt;
  };
  function vitesseU() {
    for (let j = 0; j < NY; j++) {
      const o = j * NX;
      for (let i = 0; i < NX; i++) {
        const q = o + i;
        if (j === 0) u[q] = psi[q + NX] / h;            // ψ impaire à la paroi glissante
        else if (j === NY - 1) u[q] = -psi[q - NX] / h;
        else u[q] = (psi[q + NX] - psi[q - NX]) / (2 * h);
      }
    }
  }
  F.majVitesses = () => {   // après une modification directe de ω (souris, initialisation)
    versSpectre(om, om);
    for (let k = 0; k < K; k++) {
      thomas(SA_r, SA_i, k, -1 / (h * h), 2 / (h * h) + kx[k] * kx[k], 1, NY - 2, false, SP_r, SP_i);
      SP_r[k] = SP_i[k] = 0; SP_r[(NY - 1) * K + k] = SP_i[(NY - 1) * K + k] = 0;
    }
    for (let q = 0; q < K * NY; q++) { const k = q % K; SA_r[q] = kx[k] * SP_i[q]; SA_i[q] = -kx[k] * SP_r[q]; }
    versChamps(SP_r, SP_i, SA_r, SA_i, psi, v);
    vitesseU();
  };
  F.echant = echant;
  F.vitesse = (X, Y) => [echant(u, X / dx, Y / h), echant(v, X / dx, Y / h)];   // coordonnées physiques
  // remuer : force gaussienne (fx, fy) centrée en (X, Y), rayon s → vorticité ∂Fy/∂x − ∂Fx/∂y
  F.remuer = (X, Y, fx, fy, s) => {
    const r2 = s * s;
    for (let j = 1; j < NY - 1; j++) for (let i = 0; i < NX; i++) {
      let ddx = i * dx - X; if (ddx > L / 2) ddx -= L; else if (ddx < -L / 2) ddx += L;
      const ddy = j * h - Y, e = Math.exp(-(ddx * ddx + ddy * ddy) / r2);
      if (e < 1e-3) continue;
      om[j * NX + i] += e * (-2 / r2) * (fy * ddx - fx * ddy);
    }
    F.majVitesses();
  };
  F.tache = (X, Y, s, val, force) => {   // modifie θ autour de (X, Y) (vers val, avec un poids force)
    const r2 = s * s;
    for (let j = 1; j < NY - 1; j++) for (let i = 0; i < NX; i++) {
      let ddx = i * dx - X; if (ddx > L / 2) ddx -= L; else if (ddx < -L / 2) ddx += L;
      const ddy = j * h - Y, e = force * Math.exp(-(ddx * ddx + ddy * ddy) / r2);
      if (e < 1e-3) continue;
      const q = j * NX + i; th[q] += (val - th[q]) * Math.min(1, e);
    }
  };
  // moyennes utiles
  F.nusselt = () => {     // Nu = 1 + <v θ>/(κ ΔT/H)
    let s = 0;
    for (let q = 0; q < n; q++) s += v[q] * th[q];
    return 1 + s / n / (F.kappa * Math.abs(F.thetaBas - F.thetaHaut));
  };
  F.vmax = () => { let m = 0; for (let q = 0; q < n; q++) { const a = u[q] * u[q] + v[q] * v[q]; if (a > m) m = a; } return Math.sqrt(m); };
  F.n = n;
  return F;
}

/* unites_si.js — onglet « Histoire des unités » de constantes.html (MP* Malherbe).
   Définitions successives des sept unités de base du SI et expériences associées (schémas animés et réglables).
   Utilise outils.js. Point d'entrée: HistoireSI(zone, boitePanneau) -> { montrer(bool), aller(unite, etape) }. */
"use strict";
function HistoireSI(zH, boite) {
  const PI = Math.PI, H = 6.62607015e-34, C = 299792458, E = 1.602176634e-19, KB = 1.380649e-23, NA = 6.02214076e23, G = 9.81;
  const it = s => "<i>" + s + "</i>", ESP = "\u202f";
  /** nombre décimal avec virgule et milliers séparés */
  const dec = (x, n) => { const [a, b] = Math.abs(x).toFixed(n).split("."); return (x < 0 && +x.toFixed(n) !== 0 ? "−" : "") + a.replace(/\B(?=(\d{3})+$)/g, ESP) + (b ? "," + b : ""); };
  const signe = (x, n) => (x > 0 ? "+" : "") + dec(x, n);
  const sciS = (x, n) => (x > 0 ? "+" : "") + sci(x, n);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * PI * Math.random());
  const borne = (x, a, b) => Math.min(b, Math.max(a, x));

  // =================================================================== textes
  const U = {
    s: { nom: "seconde", sym: "s", coul: "#0e7490", cst: "Δν<sub>Cs</sub>", val: "9 192 631 770 Hz", l: [
      { an: "Avant 1960", t0: 1790, titre: "Une fraction du jour solaire moyen", e: 0,
        def: "La seconde est la fraction 1/86 400 du jour solaire moyen.",
        exp: "On repère à la lunette méridienne les passages successifs d'une étoile (ou du Soleil) dans le plan du méridien: la Terre sert d'horloge.",
        pb: "La rotation de la Terre est irrégulière: les marées la ralentissent (le jour s'allonge d'environ 2 ms par siècle) et les saisons la modulent. Les horloges à quartz des années 1930 l'ont montré directement.",
        plus: "Le jour solaire <i>vrai</i> varie de près d'une minute au cours de l'année, car l'orbite est elliptique et l'axe de rotation incliné: on doit donc utiliser un jour <i>moyen</i>.<br>En un an, la Terre fait un tour de plus par rapport aux étoiles que par rapport au Soleil: T<sub>sid</sub> = T<sub>sol</sub> × 365,2422/366,2422 = 86 164 s.<br>Stabilité relative: de l'ordre de 10⁻⁸." },
      { an: "1960", t0: 1960, titre: "La seconde des éphémérides", e: 0,
        def: "La seconde est la fraction 1/31 556 925,9747 de l'année tropique 1900 (11e CGPM, définition préparée par le CIPM dès 1956).",
        exp: "On compare la position observée de la Lune parmi les étoiles à celle que prévoit la mécanique céleste: l'horloge est cette fois le mouvement orbital, plus régulier que la rotation de la Terre.",
        pb: "Il faut des années d'observations pour réaliser l'unité, et l'année 1900 ne peut pas être remesurée.",
        plus: "L'année tropique est la durée entre deux équinoxes de printemps. Sa valeur en 1900 vient des tables du Soleil de Newcomb.<br>Cette définition a peu servi en pratique: la première horloge à césium fonctionnait déjà depuis 1955 au National Physical Laboratory (L. Essen et J. Parry)." },
      { an: "1967", t0: 1967, titre: "L'horloge à césium", e: 1,
        def: "La seconde est la durée de 9 192 631 770 périodes de la radiation correspondant à la transition entre les deux niveaux hyperfins de l'état fondamental de l'atome de césium 133 (13e CGPM).",
        exp: "Des atomes de césium traversent deux fois un champ micro-onde. Si sa fréquence est exactement celle de la transition, ils changent tous d'état: on ajuste la fréquence pour rester sur ce maximum, puis on compte les périodes.",
        pb: "Rien de défectueux: seule la formulation a changé en 2019. Mais les horloges optiques font désormais mieux.",
        plus: "Le nombre 9 192 631 770 vient d'une comparaison de près de trois ans (1955-1958) entre l'horloge à césium et la seconde des éphémérides, connue alors à ± 20 Hz: on a gardé la taille de l'unité.<br><b>Méthode de Ramsey</b>: deux interactions brèves séparées par une durée T donnent des franges d'interférences, de probabilité P = ½[1 + cos(2πδT)], où δ est l'écart à la résonance. La frange centrale a pour largeur 1/(2T): plus T est grand, plus la mesure est fine. C'est l'analogue temporel des fentes d'Young." },
      { an: "2019", t0: 2019, actuelle: true, titre: "Définition actuelle: on fixe Δν<sub>Cs</sub>", e: 1,
        def: "La seconde est définie en fixant la fréquence de la transition hyperfine de l'état fondamental du césium 133 non perturbé à Δν<sub>Cs</sub> = 9 192 631 770 Hz exactement.",
        exp: "Dans une fontaine atomique, les atomes refroidis par laser à environ 1 µK sont lancés vers le haut: ils traversent la cavité à la montée puis à la descente, avec T ≈ 0,5 s. Incertitude relative: environ 10⁻¹⁶, soit 1 s en 300 millions d'années.",
        pb: "Prochaine étape: la 28e CGPM (octobre 2026) a préparé le terrain pour une nouvelle définition, fondée sur des transitions optiques, à présenter en 2030.",
        plus: "Avec T = 0,5 s, la frange centrale a une largeur de 1 Hz sur 9,2 GHz: il reste à pointer son centre à 10⁻⁶ de sa largeur, en moyennant longtemps.<br>Les horloges optiques (strontium, ytterbium…) utilisent des fréquences environ 10⁵ fois plus élevées et atteignent 10⁻¹⁸ en incertitude relative. À ce niveau, une différence d'altitude de 1 cm se voit par effet de relativité générale: Δν/ν = gh/c² ≈ 10⁻¹⁸." }] },
    m: { nom: "mètre", sym: "m", coul: "#1d4ed8", cst: "<i>c</i>", val: "299 792 458 m·s⁻¹", l: [
      { an: "1791-1799", t0: 1791, titre: "La mesure de la Terre", e: 0,
        def: "Le mètre est la dix-millionième partie du quart du méridien terrestre.",
        exp: "De 1792 à 1798, Delambre et Méchain mesurent par triangulation l'arc de méridien entre Dunkerque et Barcelone. Le résultat est matérialisé par une règle en platine, déposée aux Archives le 22 juin 1799.",
        pb: "Refaire la mesure donnerait chaque fois un autre mètre. En pratique, la référence devient donc la règle elle-même, et non plus la Terre.",
        plus: "On ne mesure sur le sol que deux bases d'environ 12 km; tout le reste s'obtient par des angles: dans un triangle, un côté et les angles donnent les autres côtés, a/sin A = b/sin B.<br>La différence de latitude des extrémités (environ 9,67°) se mesure par la hauteur des étoiles.<br>Le mètre obtenu vaut 443,296 lignes de Paris. Il est trop court d'environ 0,2 mm: le quart de méridien mesure en fait 10 002 km, l'aplatissement de la Terre ayant été mal évalué.<br><b>L'autre projet</b>: la longueur du pendule battant la seconde, ℓ = g/π² ≈ 0,994 m. Il fut écarté, car il dépend du lieu et de la définition de la seconde." },
      { an: "1889", t0: 1889, titre: "Le prototype en platine iridié", e: 1,
        def: "Le mètre est la distance, à la température de la glace fondante, entre deux traits gravés sur le prototype international en platine iridié conservé à Sèvres (1re CGPM).",
        exp: "On compare les règles au microscope. Dès 1892-1893, Michelson et Benoît mesurent le prototype en longueurs d'onde de la raie rouge du cadmium, avec un interféromètre: 1 m ≈ 1 553 164 λ dans l'air.",
        pb: "Les traits ont une largeur de quelques micromètres: on ne fait guère mieux que 10⁻⁷ en valeur relative. Et l'objet est unique, donc vulnérable.",
        plus: "L'alliage à 10 % d'iridium est dur, inoxydable et peu dilatable (α ≈ 9 × 10⁻⁶ K⁻¹). La section en X, due à Tresca, donne une grande rigidité et place les traits sur la fibre neutre, dont la longueur ne change pas en flexion.<br>Une erreur de 0,01 K sur la température modifie déjà la longueur de 0,09 µm." },
      { an: "1960", t0: 1960, titre: "La longueur d'onde du krypton 86", e: 1,
        def: "Le mètre est égal à 1 650 763,73 longueurs d'onde dans le vide de la radiation correspondant à la transition entre les niveaux 2p<sub>10</sub> et 5d<sub>5</sub> de l'atome de krypton 86 (11e CGPM).",
        exp: "On compte les franges qui défilent dans un interféromètre de Michelson éclairé par une lampe à krypton refroidie à l'azote (raie orange, 605,78 nm).",
        pb: "La raie est légèrement large et asymétrique: l'incertitude relative ne descend pas sous 4 × 10⁻⁹. Les lasers, apparus la même année, sont bien plus cohérents.",
        plus: "Quand le miroir se déplace de d, la différence de marche varie de 2d et il défile N = 2d/λ franges. Un déplacement de 50 cm fait donc défiler 1 650 763,73 franges, soit exactement le nombre de la définition.<br>On choisit un isotope pair (pas de structure hyperfine) et une lampe froide (moins d'effet Doppler), pour que la raie soit fine et que les franges restent visibles à grande différence de marche." },
      { an: "1983", t0: 1983, titre: "Le trajet de la lumière", e: 1,
        def: "Le mètre est la longueur du trajet parcouru dans le vide par la lumière pendant une durée de 1/299 792 458 de seconde (17e CGPM).",
        exp: "En 1972, l'équipe d'Evenson mesure à la fois la fréquence et la longueur d'onde d'un laser He-Ne stabilisé sur le méthane. Le produit c = λν est alors limité par la définition du mètre elle-même!",
        pb: "Le principe est resté le même en 2019: seule la rédaction a été harmonisée.",
        plus: "Mesure de 1972: ν = 88,376 181 627 THz et λ = 3,392 231 376 µm, d'où c = 299 792 456,2 ± 1,1 m·s⁻¹.<br>Puisqu'on mesure bien mieux une fréquence qu'une longueur, il est plus efficace de <b>fixer c</b> et de ramener toute longueur à une durée: λ = c/ν. Depuis 1983, mesurer la vitesse de la lumière dans le vide n'a plus de sens: on étalonne une règle." },
      { an: "2019", t0: 2019, actuelle: true, titre: "Définition actuelle: on fixe <i>c</i>", e: 1,
        def: "Le mètre est défini en fixant la vitesse de la lumière dans le vide à <i>c</i> = 299 792 458 m·s⁻¹ exactement, la seconde étant définie par Δν<sub>Cs</sub>.",
        exp: "On compte les franges d'un interféromètre éclairé par un laser de fréquence connue, par exemple un He-Ne asservi sur une raie de l'iode (λ = 632,991 nm, à quelques 10⁻¹¹ près). Aux grandes distances, on mesure un temps de vol, comme pour la distance Terre-Lune.",
        pb: "",
        plus: "Le mètre dépend de la seconde: 1 m = (9 192 631 770/299 792 458) c/Δν<sub>Cs</sub> ≈ 30,66 c/Δν<sub>Cs</sub>.<br>Les fréquences optiques sont reliées à l'horloge à césium grâce aux peignes de fréquences (prix Nobel 2005 de J. Hall et T. Hänsch)." }] },
    kg: { nom: "kilogramme", sym: "kg", coul: "#6d28d9", cst: "<i>h</i>", val: "6,626 070 15 × 10⁻³⁴ J·s", l: [
      { an: "1795", t0: 1795, titre: "La masse d'un litre d'eau", e: 0,
        def: "Le gramme est la masse d'un centimètre cube d'eau pure à la température de la glace fondante (loi du 18 germinal an III). Le kilogramme est donc celle d'un décimètre cube.",
        exp: "Lavoisier et Haüy, puis Lefèvre-Gineau et Fabbroni, pèsent un cylindre de laiton dans l'air puis dans l'eau: la différence donne la masse d'eau déplacée, et le volume du cylindre se déduit de ses dimensions.",
        pb: "Près de 0 °C, la masse volumique de l'eau varie avec la température: on retient en 1799 la température de son maximum, environ 4 °C.",
        plus: "Poussée d'Archimède: m<sub>air</sub> − m<sub>eau</sub> = (ρ<sub>eau</sub> − ρ<sub>air</sub>)V.<br>À 4 °C, dρ/dT = 0: une petite erreur sur la température n'a pas d'effet au premier ordre. À 0 °C, l'eau est moins dense de 0,013 %, soit 0,13 g par litre.<br>Mesuré aujourd'hui, un décimètre cube d'eau à 4 °C a une masse de 999,975 g: l'écart de 25 mg montre la qualité du travail de 1799." },
      { an: "1799", t0: 1799, titre: "Le kilogramme des Archives", e: 0,
        def: "Le kilogramme est la masse d'un cylindre de platine déposé aux Archives de la République le 22 juin 1799, ajusté à celle d'un décimètre cube d'eau à 4 °C.",
        exp: "On ajuste le cylindre par comparaison avec les résultats de la pesée hydrostatique.",
        pb: "Comme pour le mètre, l'objet remplace le phénomène naturel dont il est issu.",
        plus: "Comparer deux masses sur une balance est bien plus précis que mesurer un volume: on atteint facilement 10⁻⁸ en valeur relative, contre 10⁻⁵ environ pour la détermination du volume. C'est ce qui explique la longévité des étalons matériels de masse." },
      { an: "1889", t0: 1889, titre: "Le grand K", e: 1,
        def: "Le kilogramme est la masse du prototype international, un cylindre en platine iridié conservé au BIPM à Sèvres (1re CGPM; la 3e précise en 1901 qu'il s'agit d'une masse et non d'un poids).",
        exp: "Le prototype n'est sorti que pour de rares vérifications. Lors de celle de 1989-1991, plusieurs copies s'en étaient écartées d'environ 50 µg en un siècle.",
        pb: "Impossible de savoir qui, du prototype ou des copies, a varié: par définition, sa masse valait exactement 1 kg! Et cette dérive se répercutait sur l'ampère, la mole et la candela.",
        plus: "Le cylindre a une hauteur et un diamètre d'environ 39 mm: cette forme minimise la surface, donc les dépôts. 50 µg sur 1 kg représentent 5 × 10⁻⁸ en valeur relative.<br>Bryan Kibble propose en 1975 la balance du watt, qui compare une puissance mécanique à une puissance électrique. Elle a servi à mesurer h tant que le kilogramme était un objet; elle sert désormais à mesurer des masses, h étant fixée." },
      { an: "2019", t0: 2019, actuelle: true, titre: "Définition actuelle: on fixe <i>h</i>", e: 1,
        def: "Le kilogramme est défini en fixant la constante de Planck à <i>h</i> = 6,626 070 15 × 10⁻³⁴ J·s exactement (1 J·s = 1 kg·m²·s⁻¹), le mètre et la seconde étant définis par <i>c</i> et Δν<sub>Cs</sub>.",
        exp: "Dans la balance de Kibble, une bobine placée dans un champ magnétique équilibre un poids (mode statique), puis on la déplace à vitesse connue (mode dynamique). L'autre voie consiste à compter les atomes d'une sphère de silicium (voir la mole).",
        pb: "",
        plus: "Mode statique: mg = BℓI. Mode dynamique: U = Bℓv. On élimine Bℓ, difficile à mesurer: <b>UI = mgv</b>.<br>La tension se mesure par effet Josephson, U = nf h/(2e), et la résistance par effet Hall quantique, R = h/(ie²). Comme UI = UU′/R, la charge e disparaît et il reste m ∝ h f f′/(gv).<br>Meilleure mesure de h avant 2019: celle du laboratoire canadien NRC, à 9,1 × 10⁻⁹ près." }] },
    A: { nom: "ampère", sym: "A", coul: "#a16207", cst: "<i>e</i>", val: "1,602 176 634 × 10⁻¹⁹ C", l: [
      { an: "1908", t0: 1893, titre: "L'ampère international", e: 0,
        def: "L'ampère international est le courant constant qui dépose 1,118 00 mg d'argent par seconde dans une solution de nitrate d'argent (proposé à Chicago en 1893, adopté à Londres en 1908).",
        exp: "Dans un voltamètre à argent, on pèse la cathode avant et après l'électrolyse, dont on chronomètre la durée.",
        pb: "Cette unité « pratique » n'est pas reliée aux unités mécaniques: la puissance UI ne coïncide pas exactement avec des watts.",
        plus: "Loi de Faraday: à la cathode, Ag⁺ + e⁻ = Ag, d'où m = M<sub>Ag</sub> I Δt/F. Avec M<sub>Ag</sub> = 107,87 g·mol⁻¹ et F = 96 485 C·mol⁻¹, on trouve bien 1,118 mg·s⁻¹ pour 1 A.<br>Dès 1881, le Congrès international des électriciens de Paris avait adopté le nom « ampère »." },
      { an: "1948", t0: 1948, titre: "La force entre deux fils", e: 1,
        def: "L'ampère est l'intensité d'un courant constant qui, maintenu dans deux conducteurs parallèles, rectilignes, infinis, de section négligeable et distants de 1 m dans le vide, produit entre eux une force de 2 × 10⁻⁷ N par mètre de longueur (CIPM 1946, 9e CGPM).",
        exp: "Les fils infinis n'existent pas: on mesure avec une balance la force entre des bobines de géométrie connue, ce qui revient au même.",
        pb: "La réalisation plafonne à quelques 10⁻⁷ en valeur relative. À partir de 1990, les laboratoires préfèrent les effets Josephson et Hall quantique, avec des valeurs conventionnelles, en marge du SI.",
        plus: "Le premier fil crée B = μ₀I/(2πd); le second subit la force de Laplace, F/L = μ₀I²/(2πd). La définition revient à <b>fixer μ₀ = 4π × 10⁻⁷ H·m⁻¹</b>.<br>Avec c fixée en 1983, ε₀ = 1/(μ₀c²) devenait exacte à son tour. Depuis 2019, μ₀ et ε₀ se mesurent, à 1,6 × 10⁻¹⁰ près." },
      { an: "2019", t0: 2019, actuelle: true, titre: "Définition actuelle: on fixe <i>e</i>", e: 2,
        def: "L'ampère est défini en fixant la charge élémentaire à <i>e</i> = 1,602 176 634 × 10⁻¹⁹ C exactement (1 C = 1 A·s), la seconde étant définie par Δν<sub>Cs</sub>.",
        exp: "Une pompe à électrons laisse passer les électrons un par un, au rythme d'une horloge: I = nef. En pratique, on obtient surtout l'ampère par la loi d'Ohm, avec un étalon de tension Josephson et un étalon de résistance Hall.",
        pb: "",
        plus: "1 A correspond à 1/e ≈ 6,24 × 10¹⁸ électrons par seconde. Une pompe cadencée à 1 GHz ne donne que 0,16 nA: il faut donc mesurer ou amplifier de très faibles courants.<br>L'électron est retenu dans un îlot si petit que son énergie de charge e²/(2C) dépasse k<sub>B</sub>T: c'est le <b>blocage de Coulomb</b>, observable à très basse température.<br>Josephson: U = nf h/(2e). Hall quantique: R = h/(ie²) = 25 812,807… Ω/i." }] },
    K: { nom: "kelvin", sym: "K", coul: "#c2410c", cst: "<i>k</i><sub>B</sub>", val: "1,380 649 × 10⁻²³ J·K⁻¹", l: [
      { an: "1742-1889", t0: 1790, titre: "Deux points fixes, cent degrés", e: 0,
        def: "Le degré centigrade est la centième partie de l'intervalle entre la glace fondante et l'ébullition de l'eau sous 1 atm. À partir de 1889, l'échelle est réalisée par un thermomètre à hydrogène.",
        exp: "On enferme un gaz à volume constant et on mesure sa pression dans la glace fondante, dans la vapeur d'eau bouillante, puis dans le milieu étudié.",
        pb: "L'ébullition dépend fortement de la pression et la glace fondante de sa pureté: il faut deux points fixes, tous deux délicats.",
        plus: "Celsius propose son échelle en 1742. En 1848, William Thomson (le futur lord Kelvin) définit une température <i>absolue</i> à partir du théorème de Carnot, indépendante de tout corps thermométrique: T<sub>c</sub>/T<sub>f</sub> = Q<sub>c</sub>/|Q<sub>f</sub>| pour un cycle réversible.<br>En extrapolant P(θ) à pression nulle, tous les gaz peu denses pointent vers θ = −273,15 °C." },
      { an: "1954", t0: 1954, titre: "Le point triple de l'eau", e: 0,
        def: "Le kelvin est la fraction 1/273,16 de la température thermodynamique du point triple de l'eau (10e CGPM; le nom « kelvin », sans degré, date de 1967).",
        exp: "Une cellule de verre scellée contient de l'eau pure, sa glace et sa vapeur en équilibre: la température y est fixée. On y plonge le thermomètre à gaz pour l'étalonner en un seul point.",
        pb: "La température obtenue dépend de la pureté et de la composition isotopique de l'eau: les cellules diffèrent entre elles de quelques 10⁻⁷ en valeur relative. Et loin de 273 K, il faut extrapoler.",
        plus: "Au point triple d'un corps pur, la variance est nulle: T = 273,16 K et P = 611,7 Pa sont imposées, sans avoir à mesurer la pression.<br>Le second point fixe est le zéro absolu. Pour un gaz réel, T = 273,16 × lim (P/P₃) quand P₃ → 0: à la limite des faibles densités, tous les gaz sont parfaits et donnent la même valeur." },
      { an: "2019", t0: 2019, actuelle: true, titre: "Définition actuelle: on fixe <i>k</i><sub>B</sub>", e: 1,
        def: "Le kelvin est défini en fixant la constante de Boltzmann à <i>k</i><sub>B</sub> = 1,380 649 × 10⁻²³ J·K⁻¹ exactement, le kilogramme, le mètre et la seconde étant définis par <i>h</i>, <i>c</i> et Δν<sub>Cs</sub>.",
        exp: "On mesure la vitesse du son dans un gaz monoatomique enfermé dans une cavité quasi sphérique, en repérant ses fréquences de résonance. En 2017, le LNE-Cnam a ainsi obtenu k<sub>B</sub> à 0,6 × 10⁻⁶ près, avec de l'hélium et une cavité de 3 L.",
        pb: "",
        plus: "Pour un gaz parfait monoatomique, c<sub>s</sub>² = γk<sub>B</sub>T/m avec γ = 5/3. À T = 273,16 K, mesurer c<sub>s</sub> revenait à mesurer k<sub>B</sub>; maintenant que k<sub>B</sub> est fixée, la même expérience mesure T.<br>Modes radiaux d'une sphère de rayon a: f = z c<sub>s</sub>/(2πa), avec tan z = z (z = 4,493; 7,725…). Le rayon est mesuré par des résonances micro-ondes, et on extrapole à pression nulle.<br>Conséquence: le point triple de l'eau n'est plus exactement à 273,16 K, il se mesure (à environ 0,1 mK près)." }] },
    mol: { nom: "mole", sym: "mol", coul: "#15803d", cst: "<i>N</i><sub>A</sub>", val: "6,022 140 76 × 10²³ mol⁻¹", l: [
      { an: "Vers 1900", t0: 1895, titre: "La molécule-gramme", e: 0,
        def: "Une « molécule-gramme » est la masse d'un corps, en grammes, égale à sa masse moléculaire relative. On compte donc en masse, sans connaître le nombre de molécules.",
        exp: "En 1908, Jean Perrin compte au microscope des grains microscopiques en suspension: leur répartition en altitude suit la loi de Boltzmann et donne le nombre d'Avogadro. L'existence des atomes ne fait plus de doute.",
        pb: "Deux échelles coexistent jusqu'en 1960: les physiciens posent 16 pour l'oxygène 16, les chimistes pour l'oxygène naturel. L'écart est d'environ 3 × 10⁻⁴.",
        plus: "En 1811, Avogadro avance que des volumes égaux de gaz, à mêmes T et P, contiennent le même nombre de molécules.<br><b>Perrin</b>: un grain de masse apparente m′ = (4/3)πr³(ρ − ρ<sub>eau</sub>) se comporte comme une molécule géante. Sa densité suit n(z) = n₀ exp(−m′gz/k<sub>B</sub>T), avec k<sub>B</sub> = R/N<sub>A</sub>. La hauteur caractéristique est H = RT/(N<sub>A</sub>m′g): quelques dizaines de micromètres, au lieu de 8 km pour l'air.<br>Perrin trouve entre 6 et 7 × 10²³ et reçoit le prix Nobel en 1926." },
      { an: "1971", t0: 1971, titre: "Autant d'atomes que dans 12 g de carbone 12", e: 1,
        def: "La mole est la quantité de matière d'un système contenant autant d'entités élémentaires qu'il y a d'atomes dans 0,012 kg de carbone 12 (14e CGPM: la mole devient la septième unité de base).",
        exp: "Le spectromètre de masse compare très précisément les masses des atomes à celle du carbone 12; N<sub>A</sub>, lui, reste à mesurer.",
        pb: "La mole dépend du kilogramme, donc du prototype. Et la définition mélange masse et quantité de matière, deux grandeurs distinctes.",
        plus: "Physiciens et chimistes s'étaient accordés en 1959-1960 pour attribuer la valeur 12 au carbone 12.<br>Avec cette définition, M(¹²C) = 12 g·mol⁻¹ exactement, et N<sub>A</sub> était une constante mesurée." },
      { an: "2019", t0: 2019, actuelle: true, titre: "Définition actuelle: on fixe <i>N</i><sub>A</sub>", e: 1,
        def: "Une mole contient exactement 6,022 140 76 × 10²³ entités élémentaires. Ce nombre est la valeur de la constante d'Avogadro exprimée en mol⁻¹.",
        exp: "On compte les atomes d'une sphère de silicium 28 presque parfaite, de 1 kg: son diamètre se mesure par interférométrie, la maille du cristal par diffraction des rayons X. Incertitude relative: environ 10⁻⁸.",
        pb: "",
        plus: "La maille cubique du silicium (structure diamant) contient 8 atomes: N = 8V/a³, d'où N<sub>A</sub> = 8M V/(m a³).<br>Un diamètre connu à 1 nm près sur 94 mm donne 3 × 10⁻⁸ sur le volume: il faut mesurer dans des centaines de directions. On corrige aussi la couche d'oxyde et les défauts du cristal.<br>Comme N<sub>A</sub>h est très bien connu par ailleurs (constante de Rydberg), la sphère donne aussi h: les deux voies, balance de Kibble et sphère, se recoupent.<br>Désormais, M(¹²C) n'est plus exactement 12 g·mol⁻¹, mais se mesure (à 3 × 10⁻¹⁰ près)." }] },
    cd: { nom: "candela", sym: "cd", coul: "#be185d", cst: "<i>K</i><sub>cd</sub>", val: "683 lm·W⁻¹", l: [
      { an: "Avant 1948", t0: 1800, titre: "Des bougies et des lampes", e: 0,
        def: "Chaque pays a son étalon d'intensité lumineuse: bougie de cire ou de spermaceti, lampe Carcel à huile en France, lampe Hefner en Allemagne, puis lampes à filament de carbone.",
        exp: "Avec un photomètre, on éclaire deux plages voisines par les deux sources et on règle les distances pour que l'œil ne voie plus de différence: I₁/d₁² = I₂/d₂².",
        pb: "Une flamme dépend du combustible, de la mèche, de l'air… Dans les années 1880, Jules Violle propose une référence reproductible: la lumière émise par 1 cm² de platine à sa température de fusion.",
        plus: "L'intensité lumineuse est une grandeur <b>physiologique</b>: elle pondère la puissance rayonnée par la sensibilité de l'œil V(λ), maximale vers 555 nm.<br>L'idée de Violle est excellente, mais l'émissivité du platine dépend de l'état de sa surface: il faut remplacer la surface par un corps noir." },
      { an: "1948", t0: 1948, titre: "Le corps noir au point de solidification du platine", e: 0,
        def: "La luminance du corps noir à la température de solidification du platine vaut 60 candelas par centimètre carré (« bougie nouvelle » du CIPM en 1946, nommée candela par la 9e CGPM, rédaction précisée en 1967).",
        exp: "Un petit tube de thorine plonge dans du platine qui se solidifie: la température reste constante pendant tout le changement d'état, et l'ouverture du tube rayonne comme un corps noir.",
        pb: "Travailler à plus de 2 000 K est difficile, et les laboratoires obtiennent des résultats en désaccord. La mesure directe d'une puissance lumineuse devient plus sûre.",
        plus: "La loi de Planck donne la luminance spectrale L<sub>λ</sub>(T); on intègre avec la sensibilité de l'œil: L = 683 ∫ V(λ) L<sub>λ</sub> dλ. Avec la valeur admise à l'époque, 2 045 K, le calcul redonne bien 60 cd·cm⁻².<br>La luminance augmente très vite avec T (environ comme T¹² dans ce domaine): d'où l'intérêt d'un palier de changement d'état." },
      { an: "1979", t0: 1979, titre: "Une radiation verte de 1/683 W par stéradian", e: 1,
        def: "La candela est l'intensité lumineuse, dans une direction donnée, d'une source émettant un rayonnement monochromatique de fréquence 540 × 10¹² Hz et dont l'intensité énergétique dans cette direction est 1/683 W·sr⁻¹ (16e CGPM).",
        exp: "On mesure la puissance d'un faisceau avec un radiomètre: une cavité noire absorbe la lumière, puis on la chauffe électriquement pour retrouver la même température.",
        pb: "La définition de 2019 a le même contenu, écrit autrement.",
        plus: "540 THz correspond à λ = 555 nm, près du maximum de sensibilité de l'œil le jour. Le nombre 683 a été choisi pour assurer la continuité avec la définition précédente.<br>Pour une autre longueur d'onde, on utilise la courbe conventionnelle V(λ): I<sub>v</sub> = 683 V(λ) I<sub>e</sub>." },
      { an: "2019", t0: 2019, actuelle: true, titre: "Définition actuelle: on fixe <i>K</i><sub>cd</sub>", e: 1,
        def: "La candela est définie en fixant à <i>K</i><sub>cd</sub> = 683 lm·W⁻¹ exactement l'efficacité lumineuse d'un rayonnement monochromatique de fréquence 540 × 10¹² Hz.",
        exp: "Le radiomètre cryogénique fonctionne vers 4 K: la cavité s'échauffe plus vite et les fuites thermiques sont faibles. On atteint environ 10⁻⁴ en valeur relative sur la puissance.",
        pb: "",
        plus: "<b>Substitution électrique</b>: à l'équilibre thermique, la même élévation de température correspond à la même puissance, optique ou électrique. On lit alors P = UI: la mesure de lumière est ramenée à une mesure électrique.<br>K<sub>cd</sub> n'est pas une constante de la nature comme h ou c: c'est une convention liée à l'œil humain." }] }
  };
  const ORDRE = ["s", "m", "kg", "A", "K", "mol", "cd"];

  // =================================================================== dessin
  const VW = 600, VH = 420;
  let pal = null;       // couleurs courantes (fond clair ou sombre)
  const CLAIR = { nuit: false, f1: "#fbfcfe", f2: "#e8eef6", txt: "#1e2733", doux: "#5b6675", trait: "#475569", grille: "#d5dde8" };
  const NUIT = { nuit: true, f1: "#141d45", f2: "#040818", txt: "#e6edff", doux: "#9fb0dc", trait: "#8ea2d6", grille: "#2a3768" };
  function txt(c, s, x, y, o) {         // indices en ligne: "N_A = …", "λ_{max}"
    o = o || {}; const T = o.t || 14, pol = k => (o.it ? "italic " : "") + (o.g ? "650 " : "") + (T * k).toFixed(1) + "px " + (o.it ? "Georgia, 'Cambria Math', serif" : "system-ui, sans-serif");
    const L = []; let q = 0; s.replace(/_(?:\{([^}]*)\}|(.))/g, (m, a, b, pos) => { L.push([s.slice(q, pos), 0], [a || b, 1]); q = pos + m.length; }); L.push([s.slice(q), 0]);
    const w = L.map(([u, k]) => { c.font = pol(k ? .72 : 1); return c.measureText(u).width; }), W = w.reduce((a, b) => a + b, 0);
    let X = o.a === "center" ? x - W / 2 : o.a === "right" ? x - W : x; c.textAlign = "left"; c.textBaseline = o.b || "middle"; c.fillStyle = o.c || pal.txt;
    L.forEach(([u, k], i) => { c.font = pol(k ? .72 : 1); c.fillText(u, X, y + (k ? T * .28 : 0)); X += w[i]; });
  }
  function ligne(c, pts, coul, ep, tirets) { c.strokeStyle = coul; c.lineWidth = ep || 1.5; c.setLineDash(tirets || []); c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.setLineDash([]); }
  function disque(c, x, y, r, coul) { c.fillStyle = coul; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 2 * PI); c.fill(); }
  function halo(c, x, y, r, coul, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, coul); g.addColorStop(1, "rgba(0,0,0,0)"); c.globalAlpha = a === undefined ? 1 : a; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.fill(); c.globalAlpha = 1; }
  function boiteR(c, x, y, w, h, r, f, s, ep) { rectArrondi(c, x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = ep || 1.5; c.stroke(); } }
  function fl(c, x1, y1, x2, y2, coul, ep) { if (Math.hypot(x2 - x1, y2 - y1) < 3) return; c.strokeStyle = c.fillStyle = coul; c.lineWidth = ep || 2.5; fleche(c, x1, y1, x2, y2, 10); }
  function sphere(c, x, y, r, coul, clair) { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r); g.addColorStop(0, clair || "#fff"); g.addColorStop(1, coul); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.fill(); }
  /** petit repère: r = {x,y,w,h, x0,x1,y0,y1, xl, yl, gx:[..], gy:[..]} -> {X, Y} */
  function repere(c, r) {
    const X = v => r.x + (v - r.x0) / (r.x1 - r.x0) * r.w, Y = v => r.y + r.h - (v - r.y0) / (r.y1 - r.y0) * r.h;
    (r.gx || []).forEach(g => { const [v, l] = Array.isArray(g) ? g : [g, String(g).replace(".", ",").replace("-", "−")]; ligne(c, [[X(v), r.y], [X(v), r.y + r.h]], pal.grille, 1); txt(c, l, X(v), r.y + r.h + 11, { a: "center", t: 12.5, c: pal.doux }); });
    (r.gy || []).forEach(g => { const [v, l] = Array.isArray(g) ? g : [g, String(g).replace(".", ",").replace("-", "−")]; ligne(c, [[r.x, Y(v)], [r.x + r.w, Y(v)]], pal.grille, 1); txt(c, l, r.x - 5, Y(v), { a: "right", t: 12.5, c: pal.doux }); });
    ligne(c, [[r.x, r.y], [r.x, r.y + r.h], [r.x + r.w, r.y + r.h]], pal.trait, 1.5);
    if (r.xl) txt(c, r.xl, r.x + r.w, r.y + r.h + 28, { a: "right", t: 13 });
    if (r.yl) txt(c, r.yl, r.x, r.y - 12, { t: 13 });
    return { X, Y };
  }
  function clip(c, r, f) { c.save(); c.beginPath(); c.rect(r.x, r.y - 1, r.w, r.h + 2); c.clip(); f(); c.restore(); }
  function rgbLambda(l) {      // couleur approchée d'une radiation (nm)
    let r = 0, g = 0, b = 0;
    if (l < 440) { r = (440 - l) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = (510 - l) / 20; }
    else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = (645 - l) / 65; } else r = 1;
    return [r, g, b].map(x => Math.round(255 * Math.pow(borne(x, 0, 1), .8)));
  }
  const rgba = (t, a) => "rgba(" + t.map(Math.round).join(",") + "," + a + ")";
  const Vl = l => 1.019 * Math.exp(-285.4 * Math.pow(l / 1000 - .559, 2));     // sensibilité photopique (ajustement gaussien)

  // =================================================================== expériences
  const EXP = {};
  // chaque expérience: { titre, nuit, aide, regler(p), dessiner(c, t, dt), lire() }

  // ------------------------------------------------------------------ seconde
  EXP.s = [(() => {
    const e = { titre: "La Terre comme horloge", nuit: true, n: 12, jour: 45, ph: 0, marche: true,
      aide: "Le trait blanc est le méridien d'un observateur. Quand il pointe de nouveau vers l'étoile (très lointaine), il s'est écoulé un jour sidéral; vers le Soleil, un jour solaire. Le nombre de jours par an est réduit pour rendre l'effet visible." };
    e.regler = p => {
      curseur(p, { nom: "Jours solaires par an (schéma)", min: 6, max: 60, pas: 1, val: e.n, change: x => { e.n = x; } });
      curseur(p, { nom: "Date (jour de l'année)", min: 1, max: 365, pas: 1, val: e.jour, change: x => { e.jour = x; } });
      const b = el("div", { class: "boutons" }, p);
      bouton(b, "Pause / reprise", () => { e.marche = !e.marche; });
      bouton(b, "Jour suivant", () => { e.ph = Math.floor(e.ph) + 1; });
    };
    const eqT = j => { const B = 2 * PI * (j - 81) / 365; return 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B); };
    e.dessiner = (c, t, dt) => {
      if (e.marche) e.ph += dt / 5;                         // un jour solaire en 5 s
      const xs = 170, ys = 175, R = 118, aO = 2 * PI * e.ph / e.n, xt = xs + R * Math.cos(aO), yt = ys - R * Math.sin(aO);
      for (let i = 0; i < 60; i++) disque(c, (i * 137.5) % 600, (i * 91.7) % 420, i % 7 ? .7 : 1.3, "rgba(255,255,255,.45)");
      c.strokeStyle = "#33457f"; c.lineWidth = 1.2; c.setLineDash([4, 5]); c.beginPath(); c.arc(xs, ys, R, 0, 2 * PI); c.stroke(); c.setLineDash([]);
      halo(c, xs, ys, 62, "#ffb300", .55); sphere(c, xs, ys, 20, "#ff9100", "#fffde7"); txt(c, "Soleil", xs, ys + 36, { a: "center", t: 13, c: "#ffd54f" });
      // rotation propre: méridien vers le Soleil quand ph est entier
      const rot = PI + aO + 2 * PI * e.ph, f = e.ph - Math.floor(e.ph);
      ligne(c, [[xt, yt], [xt - 92 * 1, yt]], "rgba(140,200,255,.85)", 1.3, [5, 4]);
      txt(c, "vers l'étoile", xt - 92, yt - 9, { t: 12, c: "#8fd0ff", a: "center" });
      ligne(c, [[xt, yt], [xs, ys]], "rgba(255,213,79,.6)", 1.3, [5, 4]);
      sphere(c, xt, yt, 21, "#0d3b8c", "#6ec6ff");
      c.fillStyle = "rgba(0,0,10,.5)"; c.beginPath(); c.arc(xt, yt, 21, -aO - PI / 2, -aO + PI / 2); c.fill();
      ligne(c, [[xt, yt], [xt + 33 * Math.cos(rot), yt - 33 * Math.sin(rot)]], "#fff", 3); disque(c, xt + 33 * Math.cos(rot), yt - 33 * Math.sin(rot), 3.5, "#fff");
      // chronomètre
      const fs = e.n / (e.n + 1), xc = 350, yc = 52;
      txt(c, "Avancement du jour", xc, 26, { g: 1, t: 14 });
      boiteR(c, xc, yc - 8, 215, 16, 8, "#1d2958"); if (f > .02) boiteR(c, xc, yc - 8, 215 * f, 16, 8, "#ffb300");
      const j0 = Math.floor(e.ph);          // passages de l'étoile au méridien pendant ce jour (ph = k n/(n+1))
      for (let k = Math.floor(j0 / fs) + 1; k * fs <= j0 + 1 + 1e-9; k++) { const x = xc + 215 * (k * fs - j0); ligne(c, [[x, yc - 14], [x, yc + 14]], "#8fd0ff", 2.5); }
      txt(c, "étoile au méridien", xc, yc + 26, { t: 12.5, c: "#8fd0ff" });
      txt(c, "jour " + (j0 + 1), xc + 215, 26, { a: "right", t: 13, c: pal.doux }); txt(c, "Soleil au méridien", xc + 215, yc + 26, { a: "right", t: 12.5, c: "#ffd54f" });
      // équation du temps
      const r = { x: 362, y: 170, w: 205, h: 150, x0: 1, x1: 365, y0: -18, y1: 18, gx: [[1, "janv."], [121, "mai"], [244, "sept."], [335, "déc."]], gy: [-15, 0, 15], xl: "", yl: "Midi solaire vrai − midi moyen (min)" };
      const { X, Y } = repere(c, r), L = []; for (let j = 1; j <= 365; j += 3) L.push([X(j), Y(-eqT(j))]);
      ligne(c, L, "#4dd0e1", 2.2); disque(c, X(e.jour), Y(-eqT(e.jour)), 5.5, "#ffb300");
      const dj = -(eqT(e.jour + 1) - eqT(e.jour)) * 60;
      txt(c, "Ce jour-là, le jour solaire vrai dure 86 400 s " + (dj < 0 ? "− " : "+ ") + Math.abs(dj).toFixed(0) + " s", 300, 385, { a: "center", t: 14 });
      e.fs = fs;
    };
    e.lire = () => "Sur le schéma (" + e.n + " jours/an): jour sidéral = " + fmt(e.n / (e.n + 1), 4) + " jour solaire.<br>En réalité (365,2422 jours/an): 86 400 × 365,2422/366,2422 = <b>86 164 s</b>, soit 3 min 56 s de moins que le jour solaire moyen.";
    return e;
  })(), (() => {
    const e = { titre: "La fontaine atomique à césium", nuit: true, T: .5, d: 1.3, pts: [], ph: 0, serv: false,
      aide: "À chaque cycle, un nuage d'atomes froids traverse la cavité micro-onde à la montée et à la descente, puis on mesure la proportion d'atomes ayant changé d'état. Régler la fréquence pour rester au sommet de la frange centrale. L'asservissement s'accroche à la frange la plus proche: si l'on part trop loin, ce n'est pas la bonne!" };
    const P = d => .5 + .5 * Math.cos(2 * PI * d * e.T) * Math.exp(-Math.pow(d * e.T / 2.6, 2));
    let cd;
    e.regler = p => {
      cd = curseur(p, { nom: "Écart δ = f − Δν<sub>Cs</sub>", min: -5, max: 5, pas: .01, val: e.d, unite: "Hz", chiffres: 3, change: x => { e.d = x; e.serv = false; } });
      curseur(p, { nom: "Durée T entre les deux passages", min: .2, max: .7, pas: .01, val: e.T, unite: "s", change: x => { e.T = x; e.pts = []; } });
      const b = el("div", { class: "boutons" }, p);
      bouton(b, "Asservir la fréquence", () => { e.serv = true; });
      bouton(b, "Effacer les points", () => { e.pts = []; });
    };
    e.dessiner = (c, t, dt) => {
      const yb = 372, yc = 262, xF = 110, hmax = 30 + 185 * Math.pow(e.T / .7, 2);        // hauteur ∝ T²
      e.ph += dt / 2.4;
      if (e.ph >= 1) {
        e.ph = 0; const mes = borne(P(e.d) + .012 * gauss(), 0, 1); e.pts.push([e.d, mes]); if (e.pts.length > 160) e.pts.shift();
        if (e.serv) { e.d -= .55 * (Math.sin(2 * PI * e.d * e.T) / (2 * PI * e.T)) + .004 * gauss(); cd.fixer(e.d, true); }
      }
      // tube et cavité
      boiteR(c, xF - 34, 26, 68, yb - 26, 10, "rgba(120,150,230,.10)", "#3d4f8f");
      const g = c.createLinearGradient(xF - 58, 0, xF + 58, 0); g.addColorStop(0, "#8d5a2b"); g.addColorStop(.5, "#e0a36a"); g.addColorStop(1, "#8d5a2b");
      boiteR(c, xF - 58, yc - 15, 46, 30, 4, g); boiteR(c, xF + 12, yc - 15, 46, 30, 4, g);
      for (let i = 0; i < 5; i++) { const x = xF - 10 + 5 * i; ligne(c, [[x, yc - 13], [x, yc + 13]], "rgba(255,120,220," + (.35 + .35 * Math.sin(t * 9 + i)) + ")", 2); }
      txt(c, "cavité", xF + 64, yc - 8, { t: 13, c: "#f0b27a" }); txt(c, "micro-onde", xF + 64, yc + 8, { t: 13, c: "#f0b27a" });
      // lasers de détection
      ligne(c, [[xF - 80, yb - 38], [xF + 80, yb - 38]], "rgba(255,70,70,.8)", 3); txt(c, "détection laser", xF + 84, yb - 38, { t: 13, c: "#ff8a8a" });
      txt(c, "refroidissement laser", xF + 74, yb + 2, { t: 13, c: pal.doux }); [-1, 1].forEach(s => fl(c, xF + s * 66, yb + 2, xF + s * 26, yb - 10, "#ff5252", 2));
      // nuage: parabole
      const u = e.ph, y = yb - 14 - 4 * u * (1 - u) * (yb - 14 - (yc - hmax)), pr = P(e.d);
      const hc = yb - 14 - yc, htot = yb - 14 - (yc - hmax), rac = Math.sqrt(1 - hc / htot), u1 = (1 - rac) / 2, u2 = (1 + rac) / 2;
      const etat = u < u1 ? 0 : u < u2 ? .5 : pr;
      for (let i = 0; i < 90; i++) { const a = i * 2.399, r = (5 + 9 * u) * Math.sqrt(i / 90); disque(c, xF + r * Math.cos(a), y + r * Math.sin(a), 1.7, u >= u1 && u < u2 ? "#d8a0ff" : ((i * .618) % 1 < etat ? "#ffb74d" : "#4fc3f7")); }
      if (Math.abs(y - (yb - 38)) < 9 && u > .5) halo(c, xF, y, 38, "#ffb74d", .8);
      disque(c, 24, 398, 5, "#4fc3f7"); txt(c, "état initial", 34, 398, { t: 13 }); disque(c, 122, 398, 5, "#ffb74d"); txt(c, "état excité", 132, 398, { t: 13 }); disque(c, 218, 398, 5, "#d8a0ff"); txt(c, "superposition", 228, 398, { t: 13 });
      // franges
      const r = { x: 288, y: 60, w: 288, h: 245, x0: -5, x1: 5, y0: 0, y1: 1, gx: [-4, -2, 0, 2, 4], gy: [0, .5, 1], xl: "δ (Hz)", yl: "Proportion d'atomes excités" };
      const { X, Y } = repere(c, r), L = []; for (let d = -5; d <= 5.001; d += .02) L.push([X(d), Y(P(d))]);
      ligne(c, L, "rgba(77,208,225,.55)", 1.6); e.pts.forEach(([d, m]) => disque(c, X(d), Y(m), 2.6, "#ffb300"));
      ligne(c, [[X(e.d), r.y], [X(e.d), r.y + r.h]], "#ff80ab", 1.8);
      txt(c, "f = 9 192 631 770 " + (e.d < 0 ? "− " : "+ ") + dec(Math.abs(e.d), 2) + " Hz", 432, 360, { a: "center", t: 16, g: 1, c: Math.abs(e.d) < .05 ? "#69f0ae" : pal.txt });
    };
    e.lire = () => "Hauteur atteinte au-dessus de la cavité: gT²/8 = <b>" + fmt(G * e.T * e.T / 8 * 100, 2) + " cm</b><br>Largeur de la frange centrale: 1/(2T) = <b>" + fmt(1 / (2 * e.T), 3) + " Hz</b><br>Écart relatif: δ/Δν<sub>Cs</sub> = <b>" + (Math.abs(e.d) < 1e-9 ? "0" : sci(e.d / 9192631770, 2)) + "</b>";
    return e;
  })()];

  // ------------------------------------------------------------------ mètre
  EXP.m = [(() => {
    const e = { titre: "La méridienne de Delambre et Méchain", sa: 1, sl: 1, res: [], rec: null,
      aide: "Chaîne schématique de triangles entre Dunkerque et Barcelone. On ne mesure qu'une longueur, la base (en rouge); les angles donnent le reste. Chaque campagne simulée tire au hasard les erreurs d'angle et de latitude. Modèle de Terre sphérique." };
    const NP = 20, DPHI = 9.6738, Q0 = 10001966, ARC = Q0 * DPHI / 90, pts = [];
    for (let i = 0; i < NP; i++) pts.push([(i % 2 ? 1 : -1) * (.036 + .012 * Math.sin(i * 2.1)) + .02 * Math.sin(i * .5), i / (NP - 1) + (i > 0 && i < NP - 1 ? .008 * Math.sin(i * 3.3) : 0)]);
    const ang = (a, b, c) => { const u = Math.atan2(b[1] - a[1], b[0] - a[0]), v = Math.atan2(c[1] - a[1], c[0] - a[0]); let d = v - u; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return d; };
    const sec = PI / 648000;
    function mesurer() {
      const q = [pts[0].slice(), pts[1].slice()];
      for (let i = 2; i < NP; i++) {
        const A = pts[i - 2], B = pts[i - 1], K = pts[i], a = ang(A, B, K) + e.sa * sec * gauss(), b = ang(B, A, K) + e.sa * sec * gauss();
        const a0 = q[i - 2], b0 = q[i - 1], d = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]), th = Math.atan2(b0[1] - a0[1], b0[0] - a0[0]);
        const l = d * Math.sin(Math.abs(b)) / Math.sin(PI - Math.abs(a) - Math.abs(b)); q.push([a0[0] + l * Math.cos(th + a), a0[1] + l * Math.sin(th + a)]);
      }
      const arc = ARC * (q[NP - 1][1] - q[0][1]) / (pts[NP - 1][1] - pts[0][1]), dphi = DPHI + e.sl / 3600 * gauss() * Math.SQRT2;
      e.rec = q; e.arc = arc; e.dphi = dphi; e.q = arc * 90 / dphi; e.res.push(e.q / 1e7); if (e.res.length > 400) e.res.shift(); lecture();
    }
    e.regler = p => {
      curseur(p, { nom: "Erreur-type sur chaque angle", min: 0, max: 5, pas: .1, val: e.sa, unite: "″", change: x => { e.sa = x; e.res = []; mesurer(); } });
      curseur(p, { nom: "Erreur-type sur chaque latitude", min: 0, max: 5, pas: .1, val: e.sl, unite: "″", change: x => { e.sl = x; e.res = []; mesurer(); } });
      const b = el("div", { class: "boutons" }, p); bouton(b, "Nouvelle campagne", mesurer); bouton(b, "50 campagnes", () => { for (let i = 0; i < 50; i++) mesurer(); });
      if (!e.rec) mesurer();
    };
    e.dessiner = (c, t) => {
      const S = 345, X = q => 130 + q[0] * S * 2.1, Y = q => 38 + q[1] * S, EX = 400, g = c.createLinearGradient(0, 20, 0, 400); g.addColorStop(0, "#e3f0d8"); g.addColorStop(1, "#f5e9cf");
      boiteR(c, 20, 14, 235, 394, 14, g, "#c9d3b8"); ligne(c, [[130, 24], [130, 396]], "#8a9ab0", 1.2, [6, 5]); txt(c, "méridien", 136, 402, { t: 12, c: pal.doux });
      const tri = (q, coul, ep, ti) => { for (let i = 0; i < NP - 1; i++) { ligne(c, [[X(q[i]), Y(q[i])], [X(q[i + 1]), Y(q[i + 1])]], coul, ep, ti); if (i < NP - 2) ligne(c, [[X(q[i]), Y(q[i])], [X(q[i + 2]), Y(q[i + 2])]], coul, ep, ti); } };
      tri(pts, "#5d7f3f", 1.6); const am = e.rec.map((q, i) => [pts[i][0] + EX * (q[0] - pts[i][0]), pts[i][1] + EX * (q[1] - pts[i][1])]);
      c.save(); c.beginPath(); c.rect(20, 14, 235, 394); c.clip(); tri(am, "rgba(230,81,0,.75)", 1.3, [4, 3]); c.restore();
      ligne(c, [[X(pts[0]), Y(pts[0])], [X(pts[1]), Y(pts[1])]], "#d32f2f", 4); const k = Math.floor(t * 1.5) % (NP - 2), s = [pts[k], pts[k + 1], pts[k + 2]];
      c.fillStyle = "rgba(29,78,216,.18)"; c.beginPath(); s.forEach((q, i) => i ? c.lineTo(X(q), Y(q)) : c.moveTo(X(q), Y(q))); c.fill();
      pts.forEach(q => disque(c, X(q), Y(q), 3, "#33501f")); txt(c, "Dunkerque", 150, 28, { g: 1, t: 13 }); txt(c, "Barcelone", 160, 388, { g: 1, t: 13 });
      ligne(c, [[262, 292], [286, 292]], "rgba(230,81,0,.85)", 2, [4, 3]); txt(c, "chaîne reconstruite (écarts × 400)", 292, 292, { t: 13 }); ligne(c, [[262, 312], [286, 312]], "#d32f2f", 4); txt(c, "base mesurée sur le terrain", 292, 312, { t: 13 });
      // histogramme
      const r = { x: 300, y: 62, w: 270, h: 165, x0: 999.7, x1: 1000.7, y0: 0, y1: 1, gx: [[999.8, "999,8"], [1000, "1 000"], [1000.2, "1 000,2"], [1000.4, "1 000,4"], [1000.6, ""]], gy: [], xl: "« mètre » obtenu (mm actuels)", yl: e.res.length + " campagne" + (e.res.length > 1 ? "s" : "") + " simulée" + (e.res.length > 1 ? "s" : "") };
      const { X: Hx, Y: Hy } = repere(c, r), nb = 40, h = Array(nb).fill(0); e.res.forEach(v => { const i = Math.floor((v * 1000 - r.x0) / (r.x1 - r.x0) * nb); if (i >= 0 && i < nb) h[i]++; });
      const mx = Math.max(3, ...h); h.forEach((v, i) => { if (v) { c.fillStyle = "#5c86e0"; c.fillRect(r.x + i * r.w / nb + .5, Hy(v / mx * .94), r.w / nb - 1, r.y + r.h - Hy(v / mx * .94)); } });
      ligne(c, [[Hx(1000), r.y], [Hx(1000), r.y + r.h]], "#d32f2f", 2); txt(c, "mètre de 1799", Hx(1000) + 6, r.y + 8, { t: 12.5, c: "#d32f2f" });
      const d = e.res[e.res.length - 1] * 1000; fl(c, Hx(borne(d, 999.72, 1000.68)), r.y + 22, Hx(borne(d, 999.72, 1000.68)), r.y + r.h - 2, "#e65100", 2);
      txt(c, "Mètre exact d'après la Terre: 1 000,197 mm", 292, 340, { t: 13.5 }); txt(c, "1″ de latitude représente 31 m au sol", 292, 362, { t: 13.5, c: pal.doux });
    };
    e.lire = () => { if (!e.res.length) return ""; const n = e.res.length, m = e.res.reduce((a, b) => a + b, 0) / n, s = Math.sqrt(e.res.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, n - 1)); return "Arc mesuré: <b>" + dec(e.arc / 1000, 3) + " km</b> pour <b>" + dec(e.dphi, 4) + "°</b><br>Quart de méridien: <b>" + dec(e.q / 1000, 2) + " km</b><br>« Mètre » déduit: <b>" + dec(e.q / 1e4, 3) + " mm</b>" + (n > 2 ? "<br>Dispersion: " + fmt(s * 1000, 2) + " mm sur " + n + " campagnes" : ""); };
    return e;
  })(), (() => {
    const SRC = { Cd: ["Lampe au cadmium (Michelson, 1892)", 643.84696, 250], Kr: ["Lampe au krypton 86 (1960)", 605.78021, 520], He: ["Laser He-Ne asservi sur l'iode", 632.99121258, 1e7] };
    const e = { titre: "Compter les franges d'un interféromètre", nuit: true, src: "Kr", d: 0, fin: 0, avance: false, sig: [],
      aide: "Déplacer le miroir mobile et compter les franges qui défilent. Avec le krypton, 500 mm font défiler exactement le nombre de franges de la définition de 1960. Comparer la visibilité des franges à grande distance pour les trois sources. Le défilement des anneaux est ralenti." };
    let cur;
    e.regler = p => {
      el("div", { class: "note", text: "Source:", style: "font-style:normal" }, p); liste(p, Object.keys(SRC).map(k => [k, SRC[k][0]]), e.src, v => { e.src = v; e.sig = []; lecture(); });
      cur = curseur(p, { nom: "Déplacement d du miroir", min: 0, max: 500, pas: .5, val: e.d, unite: "mm", chiffres: 5, change: x => { e.d = x; e.avance = false; } });
      const b = el("div", { class: "boutons" }, p); bouton(b, "Avancer jusqu'à 500 mm", () => { if (e.d >= 500) e.d = 0; e.avance = true; }); bouton(b, "Arrêter", () => { e.avance = false; }); bouton(b, "Revenir à 0", () => { e.d = 0; e.avance = false; cur.fixer(0, true); });
    };
    e.dessiner = (c, t, dt) => {
      if (e.avance) { e.d = Math.min(500, e.d + 50 * dt); cur.fixer(e.d, true); if (e.d >= 500) e.avance = false; e.fin += 3 * dt; } else e.fin += .35 * dt;
      const [, lam, Lc] = SRC[e.src], col = rgbLambda(lam), V = Math.exp(-Math.pow(2 * e.d / Lc, 2) * .7), f = (a, p) => rgba(col, a * (p === undefined ? 1 : p));
      const xS = 150, yS = 190, xM = 250 + 62 * e.d / 500;
      // faisceaux
      ligne(c, [[62, yS], [xM, yS]], f(.75), 5); ligne(c, [[xS, 78], [xS, 322]], f(.75), 5);
      halo(c, 40, yS, 44, f(1), .7); boiteR(c, 14, yS - 20, 50, 40, 8, "#26346b", "#7f93d0"); txt(c, SRC[e.src][0].split(" ")[0], 40, yS + 34, { a: "center", t: 13 });
      c.save(); c.translate(xS, yS); c.rotate(-PI / 4); boiteR(c, -34, -4, 68, 8, 2, "rgba(170,210,255,.55)", "#cfe3ff"); c.restore();
      boiteR(c, xS - 30, 66, 60, 11, 2, "#cfd8e8"); txt(c, "miroir fixe", xS, 52, { a: "center", t: 13 });
      boiteR(c, xM, yS - 30, 11, 60, 2, "#cfd8e8"); txt(c, "miroir mobile", 286, yS - 46, { a: "center", t: 13 }); ligne(c, [[238, yS + 44], [336, yS + 44]], pal.doux, 1.5); fl(c, 250, yS + 58, xM + 6, yS + 58, "#ffb300", 2.2); txt(c, "d = " + dec(e.d, 1) + " mm", 288, yS + 76, { a: "center", t: 14, c: "#ffb300" });
      boiteR(c, xS - 22, 322, 44, 16, 4, "#3a4a86", "#7f93d0"); txt(c, "détecteur", xS, 352, { a: "center", t: 13 });
      // anneaux
      const xa = 470, ya = 122, Ra = 92, ph = 2 * PI * e.fin; c.save(); c.beginPath(); c.arc(xa, ya, Ra, 0, 2 * PI); c.clip();
      for (let r = Ra; r > 0; r -= 1.5) { const I = .5 * (1 + V * Math.cos(ph - 2 * PI * 4 * (r / Ra) ** 2)); disque(c, xa, ya, r, rgba(col.map(x => x * I), 1)); } c.restore();
      c.strokeStyle = "#7f93d0"; c.lineWidth = 1.5; c.beginPath(); c.arc(xa, ya, Ra, 0, 2 * PI); c.stroke(); txt(c, "Contraste: " + dec(V * 100, 0) + " %", xa, 230, { a: "center", t: 14 });
      // signal
      e.sig.push(.5 * (1 + V * Math.cos(ph))); while (e.sig.length > 190) e.sig.shift(); ligne(c, [[375, 325], [566, 325]], pal.grille, 1); ligne(c, e.sig.map((s, i) => [375 + i, 325 - 62 * s]), f(1), 2); txt(c, "Signal du détecteur", 375, 250, { t: 13, c: pal.doux });
      const N = 2 * e.d * 1e6 / lam; txt(c, "N = 2d/λ = " + dec(N, 2) + " franges", 300, 388, { a: "center", t: 18, g: 1, c: "#ffe082" });
    };
    e.lire = () => { const [n, l] = SRC[e.src], N = 2 * e.d * 1e6 / l; return "λ (vide) = <b>" + dec(l, e.src === "He" ? 5 : 4) + " nm</b><br>1 m = <b>" + dec(1e9 / l, 2) + " λ</b><br>Fréquence: ν = c/λ = <b>" + fmt(C / l / 1000, 6) + " THz</b><br>Franges défilées: <b>" + dec(N, 2) + "</b>"; };
    return e;
  })()];

  // ------------------------------------------------------------------ kilogramme
  EXP.kg = [(() => {
    const e = { titre: "Peser un volume d'eau connu", th: 0, dans: true, z: 1,
      aide: "Un cylindre de volume exactement égal à 1 dm³ est suspendu à une balance, d'abord dans l'air puis dans l'eau. La différence des lectures donne la masse d'eau déplacée (poussée de l'air négligée). Chercher la température où cette masse est maximale." };
    const rho = t => 999.97495 * (1 - Math.pow(t - 3.983035, 2) * (t + 301.797) / (522528.9 * (t + 69.34881))), Mc = 1500;
    e.regler = p => { curseur(p, { nom: "Température de l'eau", min: 0, max: 20, pas: .1, val: e.th, unite: "°C", change: x => { e.th = x; } }); caseACocher(p, "Cylindre plongé dans l'eau", e.dans, v => { e.dans = v; lecture(); }); };
    e.dessiner = (c, t, dt) => {
      e.z += ((e.dans ? 1 : 0) - e.z) * Math.min(1, 4 * dt); const m = rho(e.th), im = borne((e.z - .35) / .6, 0, 1), lect = Mc - m * im;
      // bac
      const yE = 250; c.fillStyle = "rgba(66,165,245,.30)"; c.fillRect(42, yE, 196, 134); for (let k = 0; k < 2; k++) { c.fillStyle = "rgba(66,165,245,.18)"; c.beginPath(); c.moveTo(42, yE + 6); for (let x = 42; x <= 238; x += 4) c.lineTo(x, yE + 2 * Math.sin(x / 14 + t * (1.6 + k)) - 1); c.lineTo(238, yE + 6); c.fill(); }
      ligne(c, [[40, 226], [40, 386], [240, 386], [240, 226]], "#607d8b", 3);
      if (e.th < .6) for (let i = 0; i < 5; i++) { c.save(); c.translate(56 + i * 9 + (i > 2 ? 120 : 0), yE + 3 * Math.sin(t + i)); c.rotate(.3 * i); boiteR(c, -8, -7, 16, 14, 3, "rgba(255,255,255,.85)", "#90caf9"); c.restore(); }
      // balance
      const yc = 150 + 118 * e.z; boiteR(c, 40, 28, 200, 50, 10, "#37474f"); boiteR(c, 62, 38, 156, 30, 5, "#c8e6c9"); txt(c, dec(lect, 2) + " g", 208, 53, { a: "right", t: 19, g: 1, c: "#1b5e20" });
      ligne(c, [[140, 78], [140, yc]], "#455a64", 2); const g = c.createLinearGradient(98, 0, 182, 0); g.addColorStop(0, "#a87b1e"); g.addColorStop(.4, "#ffe28a"); g.addColorStop(1, "#8d6410"); boiteR(c, 98, yc, 84, 88, 4, g, "#7a5a12", 1); txt(c, "1 dm³", 140, yc + 44, { a: "center", g: 1, c: "#4e3a06" });
      if (im > .1) fl(c, 200, yc + 70, 200, yc + 20, "#1565c0", 3), txt(c, "Π", 210, yc + 40, { it: 1, t: 17, c: "#1565c0" });
      txt(c, "θ = " + dec(e.th, 1) + " °C", 140, 404, { a: "center", t: 15 });
      // courbe
      const r = { x: 330, y: 50, w: 240, h: 230, x0: 0, x1: 20, y0: 998, y1: 1000.2, gx: [0, 4, 8, 12, 16, 20], gy: [[998, "998"], [998.5, "998,5"], [999, "999"], [999.5, "999,5"], [1000, "1 000"]], xl: "θ (°C)", yl: "Masse de 1 dm³ d'eau (g)" };
      const { X, Y } = repere(c, r), L = []; for (let x = 0; x <= 20; x += .2) L.push([X(x), Y(rho(x))]); ligne(c, L, "#6d28d9", 2.5);
      ligne(c, [[X(3.98), Y(rho(3.98))], [X(3.98), r.y + r.h]], "#ef6c00", 1.4, [4, 4]); disque(c, X(0), Y(rho(0)), 4.5, "#1565c0"); txt(c, "1795", X(0) + 8, Y(rho(0)) + 12, { t: 13, c: "#1565c0" }); disque(c, X(3.98), Y(rho(3.98)), 4.5, "#ef6c00"); txt(c, "1799", X(3.98), Y(rho(3.98)) - 13, { t: 13, c: "#ef6c00", a: "center" });
      disque(c, X(e.th), Y(m), 7, "rgba(109,40,217,.35)"); disque(c, X(e.th), Y(m), 3.5, "#6d28d9");
      txt(c, "Masse d'eau déplacée: " + dec(m, 3) + " g", 445, 348, { a: "center", t: 16, g: 1 }); txt(c, "Écart à 1 kg actuel: " + dec((m - 1000) * 1000, 0) + " mg", 445, 374, { a: "center", t: 14, c: pal.doux });
    };
    e.lire = () => "Dans l'air: <b>" + dec(Mc, 2) + " g</b><br>Dans l'eau: <b>" + dec(Mc - rho(e.th), 3) + " g</b><br>Différence: <b>" + dec(rho(e.th), 3) + " g</b> pour 1 dm³<br>Pente: dm/dθ = " + dec((rho(e.th + .05) - rho(e.th - .05)) * 10000, 0) + " mg·K⁻¹";
    return e;
  })(), (() => {
    const BL = 712.4, gl = 9.80943, e = { titre: "La balance de Kibble", mode: "stat", m: 1, I: 10, v: 2, th: 0, om: 0, Ir: null, r: null,
      aide: "Mode statique: régler le courant pour que la force de Laplace équilibre le poids. Mode dynamique: sans courant, la bobine se déplace à la vitesse v et on mesure la tension induite. Enregistrer les deux mesures pour obtenir la masse, sans jamais connaître Bℓ." };
    let cI, on, sI, sV;
    const enreg = () => { if (e.mode === "stat") { if (Math.abs(e.th) > .02) { e.msg = "La balance n'est pas équilibrée."; } else { e.Ir = e.I; e.msg = ""; } } else { e.r = { U: BL * e.v * 1e-3, v: e.v }; e.msg = ""; } lecture(); };
    e.regler = p => {
      on = onglets(p, [["stat", "Mode statique"], ["dyn", "Mode dynamique"]], e.mode, k => { e.mode = k; sI.style.display = k === "stat" ? "" : "none"; sV.style.display = k === "dyn" ? "" : "none"; lecture(); });
      curseur(p, { nom: "Masse posée (à déterminer)", min: .1, max: 1, pas: .05, val: e.m, unite: "kg", change: x => { e.m = x; e.Ir = null; } });
      sI = el("div", {}, p); sV = el("div", {}, p);
      cI = curseur(sI, { nom: "Courant I dans la bobine", min: 0, max: 16, pas: .001, val: e.I, unite: "mA", chiffres: 5, change: x => { e.I = x; } });
      curseur(sV, { nom: "Vitesse v de la bobine", min: .5, max: 4, pas: .1, val: e.v, unite: "mm/s", change: x => { e.v = x; } });
      const b = el("div", { class: "boutons" }, p); bouton(b, "Enregistrer la mesure", enreg); bouton(b, "Asservir (équilibrer)", () => { if (e.mode !== "stat") on.fixer("stat"); e.I = e.m * gl / BL * 1000; cI.fixer(e.I, true); lecture(); });
      sI.style.display = e.mode === "stat" ? "" : "none"; sV.style.display = e.mode === "dyn" ? "" : "none";
    };
    e.dessiner = (c, t, dt) => {
      const st = e.mode === "stat", P = e.m * gl, F = BL * e.I * 1e-3;
      const cible = st ? borne((P - F) / 5, -1, 1) * .16 : .1 * Math.sin(t * e.v * .7); if (st) { e.om += ((cible - e.th) * 40 - 7 * e.om) * dt; e.th += e.om * dt; } else { e.th = cible; e.om = 0; }
      const xp = 210, yp = 82, R = 60, dy = e.th * 190;
      // colonne et roue
      boiteR(c, xp - 2, yp, 16, 300, 3, "#b0bec5"); boiteR(c, xp - 100, 380, 200, 12, 4, "#90a4ae");
      sphere(c, xp, yp, R, "#7e57c2", "#ede7f6"); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + e.th * 3; ligne(c, [[xp, yp], [xp + (R - 6) * Math.cos(a), yp + (R - 6) * Math.sin(a)]], "rgba(69,39,160,.5)", 3); } disque(c, xp, yp, 6, "#4527a0");
      const xg = xp - R, xd = xp + R, yg = 215 + dy, yd = 215 - dy;
      ligne(c, [[xg, yp], [xg, yg + (st ? 0 : 30)]], "#455a64", 2); ligne(c, [[xd, yp], [xd, yd]], "#455a64", 2);
      boiteR(c, xd - 16, yd, 32, 26, 3, "#b0bec5", "#607d8b"); txt(c, "tare", xd + 22, yd + 12, { t: 13, c: pal.doux });
      // plateau, masse, bobine à gauche
      if (st) { const h = 18 + 16 * e.m; const g = c.createLinearGradient(xg - 18, 0, xg + 18, 0); g.addColorStop(0, "#78909c"); g.addColorStop(.4, "#fff"); g.addColorStop(1, "#78909c"); boiteR(c, xg - 17, yg + 18 - h + 12, 34, h, 3, g, "#546e7a"); }
      boiteR(c, xg - 32, yg + 30, 64, 5, 2, "#546e7a"); ligne(c, [[xg - 28, yg + 34], [xg - 28, yg + 82]], "#546e7a", 2); ligne(c, [[xg + 28, yg + 34], [xg + 28, yg + 82]], "#546e7a", 2);
      // aimant fixe
      boiteR(c, xg - 66, 286, 28, 72, 4, "#e53935"); boiteR(c, xg + 38, 286, 28, 72, 4, "#e53935"); boiteR(c, xg - 18, 286, 36, 72, 4, "#1e88e5"); txt(c, "N", xg - 52, 322, { a: "center", g: 1, c: "#fff" }); txt(c, "N", xg + 52, 322, { a: "center", g: 1, c: "#fff" }); txt(c, "S", xg, 322, { a: "center", g: 1, c: "#fff" });
      for (let i = 0; i < 4; i++) { [[xg - 28], [xg + 28]].forEach(([x]) => { const y = yg + 82 + i * 7; disque(c, x, y, 4, "#ef6c00"); }); }
      txt(c, "bobine et aimant", xg - 68, 370, { t: 13, c: pal.doux, a: "left" });
      if (st) { const e1 = 6; fl(c, xg - 48, yg + 18, xg - 48, yg + 18 + P * e1, "#c62828", 3); txt(c, "mg", xg - 56, yg + 34, { a: "right", it: 1, t: 16, c: "#c62828" }); fl(c, xg - 82, 286, xg - 82, 286 - F * e1, "#2e7d32", 3); txt(c, "BℓI", xg - 88, 274, { a: "right", it: 1, t: 16, c: "#2e7d32" }); }
      else { const s = Math.cos(t * e.v * .7) > 0 ? 1 : -1; fl(c, xg - 50, yg + 45, xg - 50, yg + 45 + s * (12 + 9 * e.v), "#1565c0", 3); txt(c, "v", xg - 64, yg + 48, { it: 1, t: 17, c: "#1565c0" }); }
      // panneau de lecture
      boiteR(c, 322, 24, 258, 150, 12, "#fff", "#cbd5e1"); txt(c, st ? "Mode statique" : "Mode dynamique", 338, 46, { g: 1, t: 15, c: "#4527a0" });
      if (st) { txt(c, "I = " + dec(e.I, 3) + " mA", 338, 74, { t: 16 }); const ok = Math.abs(P - F) < .012; txt(c, ok ? "Équilibre atteint" : P > F ? "Le poids l'emporte" : "La force de Laplace l'emporte", 338, 102, { t: 14, c: ok ? "#2e7d32" : "#c62828" }); ligne(c, [[345, 140], [557, 140]], "#94a3b8", 2); ligne(c, [[451, 130], [451, 150]], "#2e7d32", 2.5); disque(c, 451 + borne(e.th * 600, -104, 104), 140, 7, ok ? "#2e7d32" : "#c62828"); }
      else { txt(c, "v = " + dec(e.v, 1) + " mm/s", 338, 74, { t: 16 }); txt(c, "U = " + dec(BL * e.v * 1e-3, 5) + " V", 338, 100, { t: 16 }); ligne(c, Array.from({ length: 106 }, (_, i) => [345 + 2 * i, 140 - 18 * Math.cos((t - (105 - i) * .03) * e.v * .7) * e.v / 4 ]), "#1565c0", 2); }
      boiteR(c, 322, 190, 258, 148, 12, "#f3f0fb", "#c4b5fd"); txt(c, "Mesures enregistrées", 338, 212, { g: 1, t: 15 }); txt(c, "I = " + (e.Ir !== null ? dec(e.Ir, 3) + " mA" : "à faire (statique)"), 338, 240, { t: 14.5, c: e.Ir !== null ? pal.txt : pal.doux }); txt(c, e.r ? "U = " + dec(e.r.U, 5) + " V à " + dec(e.r.v, 1) + " mm/s" : "U et v: à faire (dynamique)", 338, 264, { t: 14.5, c: e.r ? pal.txt : pal.doux });
      if (e.Ir !== null && e.r) txt(c, "m = UI/(gv) = " + dec(e.r.U * e.Ir / (gl * e.r.v), 4) + " kg", 338, 304, { t: 17, g: 1, c: "#4527a0" }); else txt(c, "m = UI/(gv)", 338, 304, { t: 16, c: pal.doux });
      txt(c, "g = 9,809 43 m·s⁻² (mesuré sur place)", 451, 362, { a: "center", t: 13, c: pal.doux });
    };
    e.lire = () => (e.msg ? "<span style='color:#c62828'>" + e.msg + "</span><br>" : "") + "Statique: mg = BℓI. Dynamique: U = Bℓv." + (e.Ir !== null && e.r ? "<br>Puissance UI = mgv = <b>" + fmtSI(e.r.U * e.Ir * 1e-3, "W", 4) + "</b><br>Bℓ = U/v = <b>" + dec(e.r.U / e.r.v * 1000, 1) + " T·m</b> (éliminé du résultat)" : "");
    return e;
  })()];

  // ------------------------------------------------------------------ ampère
  EXP.A = [(() => {
    const K = 1.118, e = { titre: "Le voltamètre à argent", I: 1, m: 0, s: 0, on: true,
      aide: "Le courant réduit les ions argent sur la cathode. On pèse le dépôt et on divise par la durée: 1,118 mg par seconde pour 1 ampère. Le temps est accéléré 60 fois." };
    const raz = () => { e.m = 0; e.s = 0; e.on = true; };
    e.regler = p => { curseur(p, { nom: "Courant I", min: .1, max: 3, pas: .1, val: e.I, unite: "A", change: x => { e.I = x; raz(); } }); const b = el("div", { class: "boutons" }, p); bouton(b, "Arrêter et peser", () => { e.on = false; lecture(); }); bouton(b, "Recommencer", raz); };
    e.dessiner = (c, t, dt) => {
      if (e.on && e.s < 3600) { e.s += 60 * dt; e.m += 60 * dt * K * e.I; } else e.on = false;
      const y0 = 150, ep = 3 + 13 * Math.min(1, e.m / 12000), act = e.on;
      ligne(c, [[95, 128], [95, 52], [160, 52]], "#c62828", 3); ligne(c, [[212, 52], [265, 52], [265, 128]], "#1565c0", 3); disque(c, 186, 52, 26, "#fff"); c.strokeStyle = "#475569"; c.lineWidth = 2; c.beginPath(); c.arc(186, 52, 26, 0, 2 * PI); c.stroke(); txt(c, "I", 186, 52, { a: "center", it: 1, t: 19 }); fl(c, 112, 40, 148, 40, "#c62828", 2.2);
      c.fillStyle = "rgba(144,202,249,.35)"; c.fillRect(42, y0 + 22, 276, 196); ligne(c, [[40, y0], [40, 370], [320, 370], [320, y0]], "#607d8b", 3);
      boiteR(c, 88, 120, 15, 214, 2, "#b0bec5", "#78909c", 1); boiteR(c, 260, 120, 11, 214, 2, "#90a4ae", "#607d8b", 1);
      boiteR(c, 260 - ep, y0 + 26, ep, 156, 2, "#eceff1", "#90a4ae", 1); for (let i = 0; i < 16; i++) disque(c, 260 - ep + (i % 3) - 1, y0 + 32 + i * 9.4, 2.5 + ep / 6, "#f5f7f9");
      for (let i = 0; i < 26; i++) { const u = ((act ? e.s / 60 * e.I * .16 : 0) + i * .381) % 1, x = 108 + (144 - ep) * u, y = y0 + 34 + (i * 61) % 142 + 3 * Math.sin(t * 2 + i); disque(c, x, y, 6.5, "#5c6bc0"); txt(c, "+", x, y, { a: "center", t: 12, g: 1, c: "#fff" }); }
      txt(c, "anode en argent", 95, 390, { a: "center", t: 13 }); txt(c, "cathode", 265, 390, { a: "center", t: 13 }); txt(c, "ions Ag⁺", 180, 356, { a: "center", t: 13, c: "#3949ab" });
      const mn = Math.floor(e.s / 60), sc = Math.floor(e.s % 60); boiteR(c, 360, 40, 210, 74, 12, "#fff", "#cbd5e1"); txt(c, "Durée", 376, 60, { t: 13, c: pal.doux }); txt(c, mn + " min " + sc + " s", 376, 88, { t: 21, g: 1 });
      boiteR(c, 360, 128, 210, 74, 12, "#fff", "#cbd5e1"); txt(c, "Masse d'argent déposée", 376, 148, { t: 13, c: pal.doux }); txt(c, dec(e.m, 0) + " mg", 376, 176, { t: 21, g: 1, c: "#a16207" });
      boiteR(c, 360, 216, 210, 112, 12, "#fdf6e7", "#e6c67a"); txt(c, "m/Δt = " + dec(e.I * K, 3) + " mg/s", 376, 242, { t: 16 }); txt(c, "I = " + dec(e.I * K, 3) + "/1,118", 376, 272, { t: 16 }); txt(c, "I = " + dec(e.I, 2) + " A", 376, 304, { t: 20, g: 1, c: "#a16207" }); txt(c, "Cathode: Ag⁺ + e⁻ = Ag", 465, 356, { a: "center", t: 15 });
    };
    e.lire = () => "Loi de Faraday: m = M<sub>Ag</sub>IΔt/F<br>Charge écoulée: Q = IΔt = <b>" + dec(e.I * e.s, 0) + " C</b><br>Quantité d'argent déposée: Q/F = <b>" + fmt(e.I * e.s / 96485.332 * 1000, 3) + " mmol</b>";
    return e;
  })(), (() => {
    const e = { titre: "La force entre deux fils parallèles", I1: 1, I2: 1, d: 1,
      aide: "Les flèches donnent la force de Laplace subie par chaque fil (échelle logarithmique). Pour deux courants de 1 A à 1 m, on retrouve la définition de 1948: 2 × 10⁻⁷ N par mètre. En bas, vue en coupe des lignes de champ du premier fil." };
    e.regler = p => { curseur(p, { nom: "Courant I<sub>1</sub>", min: -10, max: 10, pas: .1, val: e.I1, unite: "A", change: x => { e.I1 = x; } }); curseur(p, { nom: "Courant I<sub>2</sub>", min: -10, max: 10, pas: .1, val: e.I2, unite: "A", change: x => { e.I2 = x; } }); curseur(p, { nom: "Distance d", min: .01, max: 1, log: true, val: e.d, unite: "m", change: x => { e.d = x; } }); bouton(el("div", { class: "boutons" }, p), "Conditions de la définition", () => { e.I1 = e.I2 = 1; e.d = 1; monter(); }); };
    const FL = () => 2e-7 * e.I1 * e.I2 / e.d;
    e.dessiner = (c, t) => {
      const F = FL(), at = F > 0, x0 = 300, D = 50 + 65 * (2 + Math.log10(e.d)), xs = [x0 - D / 2 - 20, x0 + D / 2 + 20], am = F === 0 ? 0 : borne(Math.log10(Math.abs(F) / 1e-9) * 13, 5, 75), fle = F === 0 ? 0 : borne(Math.log10(Math.abs(F) / 1e-7) * 2.2, 0, 12) * (at ? 1 : -1);
      [0, 1].forEach(k => {
        const I = k ? e.I2 : e.I1, s = k ? -1 : 1, x = xs[k], L = []; for (let y = 24; y <= 226; y += 4) L.push([x + s * fle * Math.sin((y - 24) / 202 * PI), y]);
        ligne(c, L, "#8d5a1b", 9); ligne(c, L, "#e6a04a", 5); if (I) for (let i = 0; i < 6; i++) { const u = (((t * I * .12 + i / 6) % 1) + 1) % 1, y = 226 - 202 * u; disque(c, x + s * fle * Math.sin((y - 24) / 202 * PI), y, 3.4, "#1565c0"); }
        txt(c, k ? "I_2" : "I_1", x + (k ? 14 : -14), 34, { a: k ? "left" : "right", it: 1, t: 18, c: "#1565c0" }); if (I) fl(c, x + (k ? 24 : -24), I > 0 ? 78 : 48, x + (k ? 24 : -24), I > 0 ? 48 : 78, "#1565c0", 2.2);
        if (F) { const dir = (at ? 1 : -1) * s; fl(c, x + s * fle, 125, x + s * fle + dir * am, 125, "#c62828", 3.5); }
      });
      ligne(c, [[xs[0], 246], [xs[1], 246]], pal.doux, 1.3); txt(c, "d = " + (e.d < .1 ? fmt(e.d * 100, 3) + " cm" : fmt(e.d, 3) + " m"), x0, 260, { a: "center", t: 14 });
      // coupe
      const yc = 340; c.save(); c.beginPath(); c.rect(20, 278, 560, 126); c.clip(); boiteR(c, 20, 278, 560, 126, 10, "#fff", "#d5dde8"); for (let i = 1; i < 9; i++) { c.strokeStyle = "rgba(109,40,217," + (.75 * Math.min(1, Math.abs(e.I1) / 3 + .25) / Math.sqrt(i)) + ")"; c.lineWidth = 1.5; if (e.I1) { c.beginPath(); c.arc(xs[0], yc, 14 * Math.pow(1.45, i), 0, 2 * PI); c.stroke(); } }
      [0, 1].forEach(k => { const I = k ? e.I2 : e.I1; disque(c, xs[k], yc, 11, "#e6a04a"); if (I > 0) disque(c, xs[k], yc, 4, "#1565c0"); if (I < 0) { ligne(c, [[xs[k] - 5, yc - 5], [xs[k] + 5, yc + 5]], "#1565c0", 2.5); ligne(c, [[xs[k] - 5, yc + 5], [xs[k] + 5, yc - 5]], "#1565c0", 2.5); } });
      if (e.I1) { const s = Math.sign(e.I1); fl(c, xs[1], yc - s * 14, xs[1], yc - s * 52, "#6d28d9", 3); txt(c, "B_1", xs[1] + 10, yc - s * 42, { it: 1, t: 17, c: "#6d28d9" }); } c.restore(); txt(c, "vue de dessus", 30, 292, { t: 12.5, c: pal.doux });
      txt(c, "F/L", 30, 150, { t: 17, it: 1 }); txt(c, F ? sci(Math.abs(F), 3) : "0", 30, 174, { t: 16, g: 1, c: "#c62828" }); txt(c, "N·m⁻¹", 30, 194, { t: 14 }); txt(c, F === 0 ? "" : at ? "attraction" : "répulsion", 30, 216, { t: 14, c: pal.doux });
    };
    e.lire = () => "B<sub>1</sub> sur le fil 2: <b>" + fmtSI(Math.abs(2e-7 * e.I1 / e.d), "T") + "</b><br>F/L = μ₀I<sub>1</sub>I<sub>2</sub>/(2πd) = <b>" + (FL() ? sci(Math.abs(FL()), 3) : "0") + " N·m⁻¹</b><br>Pour 1 m de fil, c'est le poids de <b>" + fmtSI(Math.abs(FL()) / G * 1000, "g") + "</b>.";
    return e;
  })(), (() => {
    const e = { titre: "La pompe à électrons", nuit: true, f: 1e9, n: 1, p: 0, ph: 0, tot: 0, cyc: 0, rat: 0, ok: true,
      aide: "Deux barrières de potentiel s'abaissent à tour de rôle: un électron entre dans l'îlot, puis en sort de l'autre côté. Le courant est imposé par l'horloge. L'animation est évidemment très ralentie. Augmenter le taux d'échec pour voir l'effet des cycles ratés." };
    e.regler = p => { curseur(p, { nom: "Fréquence de pompage f", min: 1e6, max: 1e10, log: true, val: e.f, unite: "Hz", change: x => { e.f = x; } }); curseur(p, { nom: "Électrons par cycle n", min: 1, max: 3, pas: 1, val: e.n, change: x => { e.n = x; e.tot = e.cyc = e.rat = 0; } }); curseur(p, { nom: "Taux d'échec par cycle", min: 0, max: .3, pas: .01, val: e.p, change: x => { e.p = x; e.tot = e.cyc = e.rat = 0; } }); };
    e.dessiner = (c, t, dt) => {
      e.ph += dt / 2; if (e.ph >= 1) { e.ph -= 1; e.cyc++; if (e.ok) e.tot += e.n; else e.rat++; e.ok = Math.random() >= e.p; }
      const u = e.ph, bos = (x, a, b) => x > a && x < b ? Math.sin((x - a) / (b - a) * PI) ** 2 : 0, h1 = 118 * (1 - .82 * bos(u, .05, .45)), h2 = 118 * (1 - .82 * bos(u, .55, .95)), yB = 238, xa = 225, xb = 375, yI = 188 - 26 * Math.sin(2 * PI * borne((u - .25) / .5, 0, .5));
      const mer = (x, w, y) => { const g = c.createLinearGradient(0, y, 0, yB + 30); g.addColorStop(0, "#00bcd4"); g.addColorStop(1, "#0a3a66"); c.fillStyle = g; c.fillRect(x, y, w, yB + 30 - y); };
      mer(20, xa - 45, 196); mer(xb + 25, 580 - xb - 25, 212); const L = []; for (let x = xa - 25; x <= xb + 25; x += 2) { const b = (x0, h) => h * Math.exp(-Math.pow((x - x0) / 13, 2)); L.push([x, yB - b(xa, h1) - b(xb, h2)]); }
      c.fillStyle = "rgba(126,87,194,.35)"; c.beginPath(); c.moveTo(xa - 25, yB + 30); L.forEach(q => c.lineTo(...q)); c.lineTo(xb + 25, yB + 30); c.fill(); ligne(c, L, "#b39ddb", 2.5);
      for (let i = 0; i < 26; i++) { disque(c, 32 + (i * 47) % 158, 210 + (i * 29) % 50, 3.2, "#fff59d"); disque(c, 412 + (i * 41) % 156, 224 + (i * 23) % 38, 3.2, "#fff59d"); }
      if (e.ok) for (let k = 0; k < e.n; k++) { const v = borne(u - .025 * k, 0, 1); let x, y; if (v < .15) { x = 182; y = 200; } else if (v < .35) { const s = (v - .15) / .2; x = 182 + (300 - 182 + (k - (e.n - 1) / 2) * 17) * s; y = 200 + (yB - 12 - 200) * s - 26 * Math.sin(PI * s); } else if (v < .65) { x = 300 + (k - (e.n - 1) / 2) * 17; y = yB - 12; } else if (v < .85) { const s = (v - .65) / .2; x = 300 + (k - (e.n - 1) / 2) * 17 + 122 * s; y = yB - 12 - 14 * s - 24 * Math.sin(PI * s); } else { x = 422 + 260 * (v - .85); y = 220; } halo(c, x, y, 17, "#ffeb3b", .7); disque(c, x, y, 5.5, "#ffee58"); txt(c, "−", x, y, { a: "center", t: 11, g: 1, c: "#5d4037" }); }
      txt(c, "source", 95, 290, { a: "center" }); txt(c, "îlot", 300, 290, { a: "center" }); txt(c, "drain", 490, 290, { a: "center" }); txt(c, "barrière 1", xa, 104, { a: "center", t: 13, c: "#b39ddb" }); txt(c, "barrière 2", xb, 104, { a: "center", t: 13, c: "#b39ddb" });
      txt(c, "I = nef = " + fmtSI(e.n * E * e.f * (1 - e.p), "A", 4), 300, 38, { a: "center", t: 21, g: 1, c: "#ffe082" }); if (!e.ok) txt(c, "cycle raté", 300, 66, { a: "center", c: "#ff8a80", g: 1 });
      // commandes
      [[0, "#80deea", .05, .45, 325], [1, "#f48fb1", .55, .95, 372]].forEach(([k, col, a, b, y]) => { txt(c, "grille " + (k + 1), 22, y - 8, { t: 13, c: col }); const M = []; for (let x = 80; x <= 580; x += 3) { const w = ((u + (x - 580) / 200) % 1 + 1) % 1; M.push([x, y - 28 * bos(w, a, b)]); } ligne(c, M, col, 2); });
      txt(c, "Cycles: " + e.cyc + "   Électrons transférés: " + e.tot, 300, 400, { a: "center", t: 14 });
    };
    e.lire = () => "I = <b>" + fmtSI(e.n * E * e.f * (1 - e.p), "A", 4) + "</b>" + (e.p ? " (avec un taux d'échec de " + fmt(e.p * 100, 2) + " %)" : "") + "<br>Électrons par seconde: <b>" + sci(e.n * e.f * (1 - e.p), 3) + "</b><br>Pour obtenir 1 A, il faudrait <b>" + sci(1 / (e.n * E * e.f * (1 - e.p)), 2) + "</b> pompes en parallèle.";
    return e;
  })()];

  // ------------------------------------------------------------------ kelvin
  EXP.K = [(() => {
    const GZ = { He: ["Hélium", -.6, "#0288d1"], H2: ["Dihydrogène", 1.9, "#2e7d32"], N2: ["Diazote", 16.7, "#6a1b9a"], Ar: ["Argon", 17.3, "#e65100"] }, T0 = 373.124, Vb = 8.314462618;
    const e = { titre: "Le thermomètre à gaz à volume constant", gaz: "N2", P3: 80, bain: "vap", h: 1, pts: [],
      aide: "On mesure la pression P₃ dans la cellule à point triple, puis P dans la vapeur d'eau bouillante sous 1 atm. La température apparente 273,16 × P/P₃ dépend du gaz. Relever des points à des pressions de plus en plus faibles: toutes les droites se rejoignent." };
    const Tap = (g, P) => T0 * (1 + GZ[g][1] * 1e-6 * P * 1e3 / (Vb * 273.16));
    e.regler = p => {
      el("div", { class: "note", text: "Gaz thermométrique:", style: "font-style:normal" }, p); liste(p, Object.keys(GZ).map(k => [k, GZ[k][0]]), e.gaz, v => { e.gaz = v; lecture(); });
      curseur(p, { nom: "Pression P<sub>3</sub> au point triple", min: 5, max: 100, pas: 1, val: e.P3, unite: "kPa", change: x => { e.P3 = x; } });
      radios(p, "bain", [["tri", "Bulbe dans la cellule à point triple"], ["vap", "Bulbe dans la vapeur d'eau bouillante"]], e.bain, v => { e.bain = v; lecture(); });
      const b = el("div", { class: "boutons" }, p); bouton(b, "Relever ce point", () => { e.pts.push([e.gaz, e.P3, Tap(e.gaz, e.P3) + .004 * gauss()]); lecture(); }); bouton(b, "Relever 5 points", () => { [90, 70, 50, 30, 12].forEach(P => e.pts.push([e.gaz, P, Tap(e.gaz, P) + .004 * gauss()])); lecture(); }); bouton(b, "Effacer", () => { e.pts = []; lecture(); });
    };
    const reg = g => { const L = e.pts.filter(q => q[0] === g), n = L.length; if (n < 2) return null; const mx = L.reduce((a, q) => a + q[1], 0) / n, my = L.reduce((a, q) => a + q[2], 0) / n, sxx = L.reduce((a, q) => a + (q[1] - mx) ** 2, 0); if (sxx < 1) return null; const b = L.reduce((a, q) => a + (q[1] - mx) * (q[2] - my), 0) / sxx; return [my - b * mx, b]; };
    e.dessiner = (c, t, dt) => {
      const v = e.bain === "vap", P = v ? e.P3 * Tap(e.gaz, e.P3) / 273.16 : e.P3; e.h += (P / 140 - e.h) * Math.min(1, 4 * dt);
      // bain
      const xb = 78; if (v) { boiteR(c, 26, 214, 104, 172, 10, "#eceff1", "#90a4ae", 2.5); c.fillStyle = "rgba(66,165,245,.4)"; c.fillRect(29, 344, 98, 38); for (let i = 0; i < 12; i++) { const u = (t * .5 + i * .37) % 1; disque(c, 36 + (i * 31) % 84, 380 - 34 * u, 2 + 2 * u, "rgba(255,255,255,.9)"); c.globalAlpha = .5 * (1 - u); disque(c, 34 + (i * 43) % 88, 340 - 118 * u, 7 + 5 * u, "#fff"); c.globalAlpha = 1; } halo(c, xb, 398, 40, "#ff7043", .7); }
      else { boiteR(c, 26, 214, 104, 172, 26, "rgba(66,165,245,.35)", "#5c9bd1", 2.5); boiteR(c, 40, 262, 76, 114, 20, "rgba(255,255,255,.75)", "#bbdefb"); txt(c, "vapeur", xb, 228, { a: "center", t: 12, c: "#1565c0" }); txt(c, "glace", 45, 366, { t: 12, c: "#1565c0" }); txt(c, "eau", 128, 380, { t: 12, c: "#1565c0", a: "right" }); }
      disque(c, xb, 310, 27, "#eef5ff"); c.strokeStyle = "#546e7a"; c.lineWidth = 2.5; c.beginPath(); c.arc(xb, 310, 27, 0, 2 * PI); c.stroke(); for (let i = 0; i < 24; i++) { const vit = v ? 2.4 : 2; disque(c, xb + 21 * Math.sin(i * 1.9 + t * vit * (.6 + (i % 5) * .15)) * Math.cos(i), 310 + 21 * Math.cos(i * 2.7 + t * vit * (.5 + (i % 4) * .2)) * Math.sin(i + 1), 2.3, GZ[e.gaz][2]); }
      // tube et manomètre
      ligne(c, [[xb, 283], [xb, 120], [166, 120], [166, 190]], "#546e7a", 7); ligne(c, [[xb, 283], [xb, 120], [166, 120], [166, 190]], "#eef5ff", 3);
      const yr = 330, hh = 262 * borne(e.h, 0, 1); ligne(c, [[166, 188], [166, 382], [226, 382], [226, 34]], "#90a4ae", 17); ligne(c, [[166, 188], [166, 382], [226, 382], [226, 34]], "#fff", 12); ligne(c, [[166, yr], [166, 382], [226, 382], [226, yr - hh]], "#78909c", 12);
      ligne(c, [[156, yr], [186, yr]], "#c62828", 1.6); txt(c, "repère: volume constant", 256, yr + 12, { t: 12.5, c: "#c62828" }); fl(c, 246, yr - 12, 246, yr - hh, "#37474f", 1.8); fl(c, 246, yr - hh + 12, 246, yr - 1, "#37474f", 1.8); txt(c, "vide", 226, 22, { a: "center", t: 12.5, c: pal.doux }); txt(c, "P = " + dec(P, 2) + " kPa", 254, yr - 34, { t: 15, g: 1 }); txt(c, v ? "eau bouillante" : "point triple", xb, 406, { a: "center", t: 13 });
      // graphe
      const r = { x: 325, y: 42, w: 250, h: 190, x0: 0, x1: 100, y0: 373.05, y1: 373.45, gx: [0, 25, 50, 75, 100], gy: [[373.1, "373,1"], [373.2, "373,2"], [373.3, "373,3"], [373.4, "373,4"]], xl: "P₃ (kPa)", yl: "273,16 × P/P₃ (K)" }, { X, Y } = repere(c, r);
      clip(c, r, () => { Object.keys(GZ).forEach(g => { const q = reg(g); if (q) { ligne(c, [[X(0), Y(q[0])], [X(100), Y(q[0] + 100 * q[1])]], GZ[g][2], 1.6, [5, 4]); disque(c, X(0), Y(q[0]), 5, GZ[g][2]); } }); e.pts.forEach(([g, p3, T]) => disque(c, X(p3), Y(T), 4, GZ[g][2])); });
      if (v) { c.strokeStyle = GZ[e.gaz][2]; c.lineWidth = 2; c.beginPath(); c.arc(X(e.P3), Y(Tap(e.gaz, e.P3)), 7, 0, 2 * PI); c.stroke(); } if (!e.pts.length) txt(c, "Relever des points pour chaque gaz", 450, 62, { a: "center", t: 13, c: pal.doux });
      Object.keys(GZ).forEach((g, i) => { disque(c, 372 + (i % 2) * 108, 362 + 20 * Math.floor(i / 2), 5, GZ[g][2]); txt(c, GZ[g][0], 382 + (i % 2) * 108, 362 + 20 * Math.floor(i / 2), { t: 13 }); });
    };
    e.lire = () => { const q = reg(e.gaz), P = e.P3 * Tap(e.gaz, e.P3) / 273.16; return "P<sub>3</sub> = <b>" + dec(e.P3, 0) + " kPa</b>; P = <b>" + dec(P, 3) + " kPa</b><br>Température apparente: <b>" + dec(Tap(e.gaz, e.P3), 3) + " K</b>" + (q ? "<br>Extrapolation à P<sub>3</sub> → 0 (" + GZ[e.gaz][0].toLowerCase() + "): <b>" + dec(q[0], 3) + " K</b>" : ""); };
    return e;
  })(), (() => {
    const GZ = { He: ["Hélium 4", 4.002602], Ar: ["Argon", 39.948] }, Z = { 1: 4.493409, 2: 7.725252, 3: 10.904122 }, a = .0895, u0 = 1.66053906892e-27, T = 273.16, Q = 1500;
    const e = { titre: "Le résonateur acoustique sphérique", gaz: "Ar", mode: 1, x: -12, ph: 0, pts: {}, bal: false,
      aide: "Un haut-parleur excite le gaz, un microphone mesure la réponse. Chercher la fréquence de résonance: elle donne la vitesse du son, donc la constante de Boltzmann. Température: 273,16 K; rayon de la cavité: 89,50 mm (3 L)." };
    const cs = () => Math.sqrt(5 / 3 * KB * T / (GZ[e.gaz][1] * u0)), f0 = () => Z[e.mode] * cs() / (2 * PI * a), f = () => f0() * (1 + e.x / Q), A = x => 1 / Math.sqrt(1 + 4 * x * x);
    let cx, sf;
    const raz = () => { e.pts = {}; e.x = -9 - 4 * Math.random(); if (cx) monter(); };
    e.regler = p => {
      el("div", { class: "note", text: "Gaz:", style: "font-style:normal" }, p); liste(p, Object.keys(GZ).map(k => [k, GZ[k][0]]), e.gaz, v => { e.gaz = v; raz(); });
      el("div", { class: "note", text: "Mode radial:", style: "font-style:normal;margin-top:5px" }, p); liste(p, [["1", "premier (z = 4,493)"], ["2", "deuxième (z = 7,725)"], ["3", "troisième (z = 10,904)"]], String(e.mode), v => { e.mode = +v; raz(); });
      const F = f0(), l = 15 * F / Q; cx = curseur(p, { nom: "Fréquence du haut-parleur", min: F - l, max: F + l, val: f(), unite: "Hz", chiffres: 7, change: x => { e.x = (x / F - 1) * Q; e.bal = false; } });
      const b = el("div", { class: "boutons" }, p); bouton(b, "Balayer en fréquence", () => { e.x = -15; e.pts = {}; e.bal = true; }); bouton(b, "Aller au maximum", () => { e.bal = false; e.x = 0; cx.fixer(f(), true); lecture(); });
    };
    e.dessiner = (c, t, dt) => {
      if (e.bal) { e.x += 5 * dt; if (e.x >= 15) { e.x = 15; e.bal = false; } cx.fixer(f(), true); }
      e.pts[Math.round(e.x * 5)] = A(e.x); const am = A(e.x), z = Z[e.mode], X0 = 165, Y0 = 190, R = 118; e.ph += dt * 7;
      for (let r = R; r > 0; r -= 2) { const k = z * r / R, p = (k < 1e-3 ? 1 : Math.sin(k) / k) * Math.cos(e.ph) * am; const q = borne(Math.abs(p) * 1.6, 0, 1); disque(c, X0, Y0, r, p > 0 ? "rgb(255," + Math.round(250 - 160 * q) + "," + Math.round(245 - 205 * q) + ")" : "rgb(" + Math.round(250 - 215 * q) + "," + Math.round(250 - 120 * q) + ",255)"); }
      c.strokeStyle = "#b87333"; c.lineWidth = 15; c.beginPath(); c.arc(X0, Y0, R + 7, 0, 2 * PI); c.stroke(); c.strokeStyle = "#8a4f1d"; c.lineWidth = 1.5; c.beginPath(); c.arc(X0, Y0, R + 15, 0, 2 * PI); c.stroke();
      boiteR(c, X0 - R - 26, Y0 - 16, 22, 32, 4, "#37474f"); txt(c, "haut-parleur", 14, 60, { t: 13 }); ligne(c, [[34, 70], [32, Y0 - 20]], pal.doux, 1); boiteR(c, X0 + R + 4, Y0 - 9, 20, 18, 4, "#c62828"); txt(c, "micro", X0 + R + 30, Y0 - 24, { t: 13, a: "left", c: "#c62828" });
      fl(c, X0, Y0, X0 + (R - 2) * Math.cos(.9), Y0 + (R - 2) * Math.sin(.9), "#263238", 1.8); txt(c, "a", X0 + 42, Y0 + 32, { it: 1, t: 17 }); txt(c, "surpression (rouge) et dépression (bleu)", X0, 340, { a: "center", t: 13, c: pal.doux }); txt(c, GZ[e.gaz][0] + ", T = 273,16 K", X0, 361, { a: "center", t: 14 });
      const r = { x: 362, y: 52, w: 212, h: 200, x0: -15, x1: 15, y0: 0, y1: 1.05, gx: [], gy: [[0, "0"], [.5, "0,5"], [1, "1"]], xl: "fréquence", yl: "Amplitude au microphone (relative)" }, { X, Y } = repere(c, r);
      Object.keys(e.pts).forEach(k => disque(c, X(k / 5), Y(e.pts[k]), 2.4, "#c2410c")); ligne(c, [[X(e.x), r.y], [X(e.x), r.y + r.h]], "#1565c0", 1.5, [4, 3]); disque(c, X(e.x), Y(am), 5.5, "#1565c0");
      const vs = 2 * PI * a * f() / z, k = 3 / 5 * GZ[e.gaz][1] * u0 * vs * vs / T, ok = am > .995; txt(c, "f = " + dec(f(), 2) + " Hz", 466, 308, { a: "center", t: 16, g: 1, c: "#1565c0" }); txt(c, ok ? "Résonance!" : "Hors résonance", 466, 332, { a: "center", t: 14, c: ok ? "#2e7d32" : "#c62828" });
      if (ok) txt(c, "k_B = 3mc_s²/(5T) = " + sci(k, 5) + " J·K⁻¹", 330, 396, { a: "center", t: 16, g: 1, c: "#c2410c" }); else txt(c, "Amener la fréquence sur le maximum pour déduire la constante", 330, 396, { a: "center", t: 14, c: pal.doux });
      e.k = k; e.vs = vs; e.ok = ok;
    };
    e.lire = () => { const vs = 2 * PI * a * f() / Z[e.mode], k = 3 / 5 * GZ[e.gaz][1] * u0 * vs * vs / T, ok = A(e.x) > .995; return "Modèle: f = z c<sub>s</sub>/(2πa) et c<sub>s</sub>² = 5k<sub>B</sub>T/(3m)<br>" + (ok ? "Vitesse du son: <b>" + dec(vs, 2) + " m·s⁻¹</b><br>k<sub>B</sub> = <b>" + sci(k, 6) + " J·K⁻¹</b><br>Écart relatif à la valeur fixée: " + (Math.abs(k / KB - 1) < 1e-9 ? "0" : sci(k / KB - 1, 2)) : "Chercher la résonance pour obtenir c<sub>s</sub>."); };
    return e;
  })()];

  // ------------------------------------------------------------------ mole
  EXP.mol = [(() => {
    const e = { titre: "Les grains de Jean Perrin", r: .212, th: 20, g: [], b: Array(10).fill(0), n: 0, na: null,
      aide: "Des grains de gomme-gutte (masse volumique 1,194 g·cm⁻³) flottent dans une goutte d'eau de 100 µm de haut, vue au microscope. Compter les grains à chaque altitude sur plusieurs clichés: l'ajustement de la loi de Boltzmann donne la constante d'Avogadro." };
    const m1 = () => 4 / 3 * PI * Math.pow(e.r * 1e-6, 3) * 194, Hh = () => KB * (e.th + 273.15) / (m1() * G) * 1e6, tir = () => { const h = Hh(); return -h * Math.log(1 - Math.random() * (1 - Math.exp(-100 / h))); };
    const raz = () => { e.g = Array.from({ length: 230 }, () => [Math.random(), tir()]); e.b.fill(0); e.n = 0; e.na = null; };
    const cliche = k => { for (let j = 0; j < k * 230; j++) e.b[Math.min(9, Math.floor(tir() / 10))]++; e.n += k; let s = 0, sx = 0, sy = 0, sxx = 0, sxy = 0; e.b.forEach((v, i) => { if (v > 0) { const x = 10 * i + 5, y = Math.log(v); s += v; sx += v * x; sy += v * y; sxx += v * x * x; sxy += v * x * y; } }); const D = s * sxx - sx * sx, p = (s * sxy - sx * sy) / D; e.p = p; e.o = (sy - p * sx) / s; const hm = -1 / p * 1e-6; e.na = 8.314462618 * (e.th + 273.15) / (m1() * G * hm); e.una = e.na * Math.sqrt(s / D) / Math.abs(p); lecture(); };
    raz();
    e.regler = p => { curseur(p, { nom: "Rayon des grains", min: .15, max: .4, pas: .002, val: e.r, unite: "µm", change: x => { e.r = x; raz(); } }); curseur(p, { nom: "Température", min: 5, max: 60, pas: 1, val: e.th, unite: "°C", change: x => { e.th = x; raz(); } }); const b = el("div", { class: "boutons" }, p); bouton(b, "Compter un cliché", () => cliche(1)); bouton(b, "50 clichés", () => cliche(50)); bouton(b, "Recommencer", () => { raz(); lecture(); }); };
    e.dessiner = (c, t, dt) => {
      const h = Hh(), D = KB * (e.th + 273.15) / (6 * PI * 1e-3 * e.r * 1e-6) * 1e12 * 25, s = Math.sqrt(2 * D * dt), Yz = z => 372 - 3.3 * z;      // mouvement brownien accéléré 25 fois
      const g = c.createLinearGradient(0, 42, 0, 372); g.addColorStop(0, "#e3f2fd"); g.addColorStop(1, "#bbdefb"); boiteR(c, 58, 40, 212, 334, 4, g, "#5c9bd1", 2);
      e.g.forEach(q => { q[1] += -D / h * dt + s * gauss(); q[0] += s * gauss() / 64; if (q[1] < 0) q[1] = -q[1]; if (q[1] > 100) q[1] = 200 - q[1]; if (q[0] < 0) q[0] = -q[0]; if (q[0] > 1) q[0] = 2 - q[0]; sphere(c, 64 + 200 * q[0], Yz(q[1]) - 1, 2.2 + 5 * e.r, "#b26a00", "#ffe082"); });
      for (let i = 0; i <= 10; i++) { ligne(c, [[58, Yz(10 * i)], [270, Yz(10 * i)]], "rgba(21,101,192,.18)", 1); if (i % 2 === 0) txt(c, String(10 * i), 52, Yz(10 * i), { a: "right", t: 12.5, c: pal.doux }); } txt(c, "z (µm)", 16, 24, { t: 13 }); fl(c, 288, 300, 288, 348, "#37474f", 2.2); txt(c, "g", 296, 326, { it: 1, t: 17 });
      const mx = Math.max(10, ...e.b), X0 = 340, W = 225; ligne(c, [[X0, 40], [X0, 374], [X0 + W, 374]], pal.trait, 1.5); txt(c, e.n ? "Grains comptés (" + e.n + " cliché" + (e.n > 1 ? "s" : "") + ")" : "Aucun cliché compté", X0, 24, { t: 13 });
      e.b.forEach((v, i) => { if (v) { boiteR(c, X0 + 1, Yz(10 * i + 10) + 3, W * .92 * v / mx, 27, 3, "#66bb6a"); txt(c, String(v), X0 + 7, Yz(10 * i + 5), { t: 12.5, c: "#0b3d12", g: 1 }); } });
      if (e.na) { const L = []; for (let z = 0; z <= 100; z += 2) L.push([X0 + W * .92 * Math.exp(e.o + e.p * z) / mx, Yz(z)]); ligne(c, L, "#c62828", 2.5); txt(c, "N_A ≈ " + sci(e.na, 3) + " mol⁻¹", 480, 78, { a: "center", t: 17, g: 1, c: "#15803d" }); }
    };
    e.lire = () => "Masse apparente: m′ = <b>" + sci(m1(), 3) + " kg</b><br>Hauteur caractéristique théorique: H = <b>" + fmt(Hh(), 3) + " µm</b>" + (e.na ? "<br>Hauteur ajustée: <b>" + fmt(-1 / e.p, 3) + " µm</b><br>N<sub>A</sub> = RT/(m′gH) = <b>(" + dec(e.na / 1e23, 2) + " ± " + dec(e.una / 1e23, 2) + ") × 10²³ mol⁻¹</b>" : "");
    return e;
  })(), (() => {
    const M = 27.97697e-3, a0 = 543.099624e-12, m0 = 1, V0 = NA * m0 * a0 ** 3 / (8 * M), D0 = Math.cbrt(6 * V0 / PI);
    const e = { titre: "Compter les atomes d'une sphère de silicium", dD: 0, da: 0, dm: 0,
      aide: "Sphère de silicium 28 de 1 kg, l'un des objets les plus ronds jamais fabriqués. Introduire une erreur sur chaque mesure et observer l'effet sur le nombre d'atomes par mole: diamètre et maille comptent triple." };
    e.regler = p => { curseur(p, { nom: "Erreur sur le diamètre D", min: -10, max: 10, pas: .1, val: e.dD, unite: "nm", change: x => { e.dD = x; } }); curseur(p, { nom: "Erreur sur la maille a", min: -20, max: 20, pas: .5, val: e.da, unite: "am", change: x => { e.da = x; } }); curseur(p, { nom: "Erreur sur la masse m", min: -100, max: 100, pas: 1, val: e.dm, unite: "µg", change: x => { e.dm = x; } }); bouton(el("div", { class: "boutons" }, p), "Mesures parfaites", () => { e.dD = e.da = e.dm = 0; monter(); }); };
    const bud = () => { const x = [3 * e.dD * 1e-9 / D0, -3 * e.da * 1e-18 / a0, -e.dm * 1e-9 / m0]; return [x, x[0] + x[1] + x[2]]; };
    const AT = []; for (let i = 0; i <= 1; i++) for (let j = 0; j <= 1; j++) for (let k = 0; k <= 1; k++) AT.push([i, j, k, 0]); for (const f of [0, 1]) AT.push([.5, .5, f, 1], [.5, f, .5, 1], [f, .5, .5, 1]); [[1, 1, 1], [3, 3, 1], [3, 1, 3], [1, 3, 3]].forEach(q => AT.push([q[0] / 4, q[1] / 4, q[2] / 4, 2]));
    e.dessiner = (c, t) => {
      const X0 = 150, Y0 = 150, R = 98; c.fillStyle = "rgba(30,41,59,.18)"; c.beginPath(); c.ellipse(X0, 262, 72, 10, 0, 0, 2 * PI); c.fill(); const g = c.createRadialGradient(X0 - 36, Y0 - 44, 4, X0, Y0, R); g.addColorStop(0, "#fff"); g.addColorStop(.35, "#b0bec5"); g.addColorStop(.8, "#455a64"); g.addColorStop(1, "#263238"); c.fillStyle = g; c.beginPath(); c.arc(X0, Y0, R, 0, 2 * PI); c.fill();
      // laser de mesure du diamètre, direction variable
      const al = t * .35, co = Math.cos(al), si = Math.sin(al); [-1, 1].forEach(s => { ligne(c, [[X0 + s * (R + 36) * co, Y0 + s * (R + 36) * si], [X0 + s * R * co, Y0 + s * R * si]], "#e53935", 3); disque(c, X0 + s * R * co, Y0 + s * R * si, 4, "#ff5252"); }); ligne(c, [[X0 - R * co, Y0 - R * si], [X0 + R * co, Y0 + R * si]], "rgba(255,255,255,.75)", 1.3, [5, 4]);
      txt(c, "D = 93,72 mm", X0, 288, { a: "center", t: 15, g: 1 }); txt(c, "interférométrie optique", X0, 307, { a: "center", t: 13, c: pal.doux });
      // maille
      const w = t * .4, S = 112, X1 = 438, Y1 = 150, pr = ([x, y, z]) => { x -= .5; y -= .5; z -= .5; const x1 = x * Math.cos(w) + y * Math.sin(w), y1 = -x * Math.sin(w) + y * Math.cos(w); return [X1 + S * 1.12 * x1, Y1 - S * 1.12 * (z * .94 + y1 * .34), y1 * .94 - z * .34]; };
      ligne(c, [[X0 + 62, Y0 + 62], [334, 246]], "#94a3b8", 1.2, [4, 4]); ligne(c, [[X0 + 62, Y0 + 54], [334, 46]], "#94a3b8", 1.2, [4, 4]); boiteR(c, 334, 40, 208, 216, 12, "#fff", "#cbd5e1");
      [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]].forEach(([i, j]) => { const A = pr(AT[i]), B = pr(AT[j]); ligne(c, [A, B], "#94a3b8", 1.4); });
      AT.forEach((A, i) => { for (let j = 0; j < i; j++) { const B = AT[j], d = Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); if (d < .45) ligne(c, [pr(A), pr(B)], "#78909c", 3); } });
      AT.map(q => [pr(q), q[3]]).sort((p, q) => q[0][2] - p[0][2]).forEach(([q, k]) => sphere(c, q[0], q[1], 9.5 - 2 * q[2], ["#1565c0", "#2e7d32", "#e65100"][k], "#fff"));
      txt(c, "a = 543,10 pm", X1, 288, { a: "center", t: 15, g: 1 }); txt(c, "diffraction des rayons X", X1, 307, { a: "center", t: 13, c: pal.doux });
      const [b, tot] = bud(), v = dec(6.02214076 * (1 + tot), 8); txt(c, "8 atomes par maille: 8 × 1/8 + 6 × 1/2 + 4", 300, 338, { a: "center", t: 14 }); txt(c, "N_A = 8MV/(ma³) = " + v + " × 10²³ mol⁻¹", 300, 368, { a: "center", t: 17, g: 1, c: "#15803d" });
      txt(c, "écart relatif: " + (tot ? sciS(tot, 2) : "0"), 300, 396, { a: "center", t: 14, c: Math.abs(tot) > 2e-8 ? "#c62828" : "#2e7d32" });
    };
    e.lire = () => { const [b, tot] = bud(), f = x => x ? sciS(x, 2) : "0"; return "Effet du diamètre: 3δD/D = <b>" + f(b[0]) + "</b><br>Effet de la maille: −3δa/a = <b>" + f(b[1]) + "</b><br>Effet de la masse: −δm/m = <b>" + f(b[2]) + "</b><br>Incertitude visée en 2017: environ 10⁻⁸<br>Atomes dans la sphère: <b>" + sci(NA * m0 / M, 4) + "</b>"; };
    return e;
  })()];

  // ------------------------------------------------------------------ candela
  EXP.cd = [(() => {
    const e = { titre: "Le corps noir et le platine en fusion", nuit: true, T: 2045,
      aide: "L'ouverture du tube rayonne comme un corps noir à la température T. La courbe est la luminance spectrale de Planck; la partie colorée est celle que l'œil perçoit (pondérée par V(λ)). À la solidification du platine, on retrouve 60 cd·cm⁻²." };
    const Lb = (l, T) => 2 * H * C * C / Math.pow(l * 1e-9, 5) / (Math.exp(H * C / (l * 1e-9 * KB * T)) - 1) * 1e-9, lum = T => { let s = 0; for (let l = 380; l < 780; l += 2) s += 2 * Vl(l) * Lb(l, T); return 683 * s / 1e4; };
    let cT; e.regler = p => { cT = curseur(p, { nom: "Température T", min: 1200, max: 2800, pas: 5, val: e.T, unite: "K", chiffres: 4, change: x => { e.T = x; } }); bouton(el("div", { class: "boutons" }, p), "Solidification du platine (2 045 K)", () => { cT.fixer(2045); }); };
    e.dessiner = (c, t) => {
      const T = e.T, L = lum(T), br = borne(Math.pow(L / 60, .28), .12, 1.6), col = [255 * Math.min(1, br), borne((99.47 * Math.log(T / 100) - 161.1) * br, 0, 255), borne((T > 1900 ? 138.5 * Math.log(T / 100 - 10) - 305 : 0) * br, 0, 255)], X0 = 130;
      halo(c, X0, 230, 175, rgba(col, 1), .4 * Math.min(1, br)); boiteR(c, 40, 130, 180, 200, 16, "#5d6480", "#8f98bb", 2); boiteR(c, 62, 150, 136, 162, 8, rgba(col.map(x => x * .72), 1), "#c7cce0"); txt(c, T > 2045 ? "platine liquide" : T < 2045 ? "platine solide" : "platine liquide + solide", X0, 350, { a: "center", t: 13.5 });
      if (T >= 2045) for (let i = 0; i < 8; i++) { const u = (t * .25 + i * .29) % 1; disque(c, 72 + (i * 53) % 116, 304 - 140 * u, 2.5, "rgba(255,255,255,.35)"); } if (T === 2045) for (let i = 0; i < 7; i++) { c.save(); c.translate(76 + (i * 37) % 112, 292 - (i % 3) * 13); c.rotate(i); c.fillStyle = "rgba(210,214,230,.6)"; c.fillRect(-7, -5, 14, 10); c.restore(); }
      boiteR(c, X0 - 13, 112, 26, 176, 5, rgba(col.map(x => x * .55), 1), "#e8eaf6"); boiteR(c, X0 - 7, 112, 14, 168, 3, rgba(col, 1)); halo(c, X0, 112, 44, rgba(col, 1), .95); c.fillStyle = (() => { const g = c.createLinearGradient(0, 112, 0, 20); g.addColorStop(0, rgba(col, .75)); g.addColorStop(1, rgba(col, 0)); return g; })(); c.beginPath(); c.moveTo(X0 - 7, 112); c.lineTo(X0 - 34, 16); c.lineTo(X0 + 34, 16); c.lineTo(X0 + 7, 112); c.fill(); txt(c, "ouverture (corps noir)", X0 + 34, 92, { t: 13 });
      const mx = Math.max(Lb(2898e3 / T, T), 1e-9), r = { x: 322, y: 60, w: 252, h: 205, x0: 300, x1: 2500, y0: 0, y1: 1.05, gx: [500, 1000, 1500, 2000, 2500], gy: [], xl: "λ (nm)", yl: "Luminance spectrale (échelle adaptée)" }, { X, Y } = repere(c, r);
      for (let l = 380; l < 750; l += 3) { const y = Lb(l, T) / mx; c.fillStyle = rgba(rgbLambda(l), .28); c.fillRect(X(l), Y(y), X(l + 3) - X(l) + .4, r.y + r.h - Y(y)); c.fillStyle = rgba(rgbLambda(l), 1); const z = y * Vl(l); c.fillRect(X(l), Y(z), X(l + 3) - X(l) + .4, r.y + r.h - Y(z)); }
      const Q = []; for (let l = 300; l <= 2500; l += 15) Q.push([X(l), Y(Lb(l, T) / mx)]); ligne(c, Q, "#ffb74d", 2.4); const lm = 2898e3 / T; if (lm < 2500) { ligne(c, [[X(lm), r.y], [X(lm), r.y + r.h]], "#ffcc80", 1.2, [4, 4]); txt(c, "λ_{max}", X(lm) + 6, r.y + r.h - 14, { t: 13, c: "#ffcc80" }); }
      txt(c, "L = " + fmt(L, 3) + " cd·cm⁻²", 448, 330, { a: "center", t: 21, g: 1, c: T === 2045 ? "#69f0ae" : "#ffe082" }); txt(c, "T = " + dec(T, 0) + " K", 448, 360, { a: "center", t: 15 }); if (T === 2045) txt(c, "valeur de la définition de 1948", 448, 384, { a: "center", t: 13.5, c: "#69f0ae" });
    };
    e.lire = () => { const L = lum(e.T), n = Math.log(lum(e.T * 1.005) / lum(e.T * .995)) / Math.log(1.005 / .995); return "Luminance: <b>" + fmt(L, 3) + " cd·cm⁻²</b><br>Intensité d'une ouverture de 1/60 cm²: <b>" + fmt(L / 60, 3) + " cd</b><br>Maximum d'émission: λ<sub>max</sub> = <b>" + dec(2898e3 / e.T, 0) + " nm</b> (infrarouge)<br>Autour de T, L varie comme T puissance <b>" + fmt(n, 2) + "</b>: 1 K d'erreur donne " + fmt(100 * n / e.T, 2) + " %."; };
    return e;
  })(), (() => {
    const OM = .01, T0 = 4.2, Rt = 1.5, e = { titre: "Le radiomètre à substitution électrique", nuit: true, l: 555, Pe: .2, Po: .62, opt: true, T: T0, tr: [],
      aide: "La cavité noire s'échauffe sous le faisceau. Noter la température atteinte, fermer l'obturateur, puis régler la puissance électrique pour retrouver la même température: elle est alors égale à la puissance lumineuse." };
    let cP, ro; const TO = () => T0 + Rt * e.Po, TE = () => T0 + Rt * e.Pe, ok = () => Math.abs(e.Pe - e.Po) < .003;
    e.regler = p => {
      ro = radios(p, "radio", [["o", "Obturateur ouvert (chauffage par la lumière)"], ["f", "Obturateur fermé (chauffage électrique)"]], e.opt ? "o" : "f", v => { e.opt = v === "o"; lecture(); });
      cP = curseur(p, { nom: "Puissance électrique", min: 0, max: 1, pas: .001, val: e.Pe, unite: "mW", chiffres: 3, change: x => { e.Pe = x; } }); curseur(p, { nom: "Longueur d'onde", min: 420, max: 700, pas: 1, val: e.l, unite: "nm", change: x => { e.l = x; } });
      const b = el("div", { class: "boutons" }, p); bouton(b, "Équilibrer", () => { e.Pe = Math.round(e.Po * 1000) / 1000; e.opt = false; cP.fixer(e.Pe, true); ro.fixer("f"); lecture(); }); bouton(b, "Autre faisceau", () => { e.Po = Math.round(200 + 700 * Math.random()) / 1000; lecture(); });
    };
    e.dessiner = (c, t, dt) => {
      e.T += ((e.opt ? TO() : TE()) - e.T) * Math.min(1, 1.6 * dt); e.acc = (e.acc || 0) + dt; if (e.acc > .05) { e.acc = 0; e.tr.push([e.T, e.opt]); if (e.tr.length > 250) e.tr.shift(); }
      const col = rgbLambda(e.l), y = 120; boiteR(c, 14, y - 18, 56, 36, 6, "#26346b", "#7f93d0"); txt(c, "source", 42, y + 32, { a: "center", t: 13 }); ligne(c, [[70, y], [e.opt ? 326 : 124, y]], rgba(col, .3), 11); ligne(c, [[70, y], [e.opt ? 326 : 124, y]], rgba(col, 1), 4);
      boiteR(c, 124, e.opt ? y - 62 : y - 24, 9, 48, 2, "#cfd8e8"); txt(c, "obturateur", 128, y + 42, { a: "center", t: 13 }); boiteR(c, 196, 34, 226, 172, 16, "rgba(100,181,246,.10)", "#5c7fc4", 2); txt(c, "enceinte à 4,2 K", 309, 192, { a: "center", t: 13, c: "#90caf9" });
      const ch = borne((e.T - T0) / 1.5, 0, 1), cc = "rgb(" + Math.round(45 + 190 * ch) + "," + Math.round(50 + 60 * ch) + "," + Math.round(85 - 40 * ch) + ")"; c.fillStyle = cc; c.strokeStyle = "#e0b080"; c.lineWidth = 2; c.beginPath(); c.moveTo(250, y - 30); c.lineTo(330, y - 30); c.lineTo(368, y); c.lineTo(330, y + 30); c.lineTo(250, y + 30); c.lineTo(250, y + 22); c.lineTo(322, y + 22); c.lineTo(348, y); c.lineTo(322, y - 22); c.lineTo(250, y - 22); c.closePath(); c.fill(); c.stroke(); if (e.opt) halo(c, 332, y, 28, rgba(col, 1), .8);
      const on = !e.opt; ligne(c, Array.from({ length: 15 }, (_, i) => [262 + i * 4.6, y - 37 + (i % 2 ? -5 : 5)]), on ? "#ff7043" : "#7a86ad", 2.5); if (on) halo(c, 295, y - 37, 36, "#ff5722", .5); txt(c, "résistance", 295, y - 58, { a: "center", t: 13, c: on ? "#ff8a65" : pal.doux });
      boiteR(c, 372, y - 11, 42, 22, 5, "#0d1430", "#69f0ae"); txt(c, "T", 393, y, { a: "center", it: 1, c: "#69f0ae" });
      txt(c, dec(e.T, 3) + " K", 508, 74, { a: "center", t: 24, g: 1, c: "#69f0ae" }); txt(c, on ? "P = UI = " + dec(e.Pe, 3) + " mW" : "P lumineuse = ?", 508, 108, { a: "center", t: 15 }); if (ok()) txt(c, "Égalité des puissances", 508, 134, { a: "center", t: 13.5, c: "#69f0ae" });
      const r = { x: 48, y: 248, w: 262, h: 124, x0: 0, x1: 250, y0: 4.1, y1: 5.8, gx: [], gy: [[4.2, "4,2"], [5, "5"], [5.8, "5,8"]], yl: "Température (K)", xl: "temps" }, { X, Y } = repere(c, r); e.tr.forEach(([T, o], i) => { if (i) ligne(c, [[X(i - 1), Y(e.tr[i - 1][0])], [X(i), Y(T)]], o ? rgba(col, 1) : "#ff7043", 2.4); });
      const s = { x: 362, y: 248, w: 212, h: 124, x0: 400, x1: 720, y0: 0, y1: 1.08, gx: [450, 550, 650], gy: [0, .5, 1], xl: "λ (nm)", yl: "Sensibilité de l'œil V(λ)" }, q = repere(c, s); for (let l = 400; l < 720; l += 3) { c.fillStyle = rgba(rgbLambda(l), .85); c.fillRect(q.X(l), q.Y(Vl(l)), q.X(l + 3) - q.X(l) + .4, s.y + s.h - q.Y(Vl(l))); } ligne(c, [[q.X(e.l), s.y], [q.X(e.l), s.y + s.h]], "#fff", 2);
    };
    e.lire = () => { if (!ok()) return "Régler la puissance électrique, obturateur fermé, pour retrouver la température obtenue avec la lumière."; const Ie = e.Pe * 1e-3 / OM, V = Math.min(1, Vl(e.l)); return "Puissance lumineuse: <b>" + dec(e.Pe, 3) + " mW</b><br>Faisceau d'angle solide 0,01 sr: I<sub>e</sub> = <b>" + fmt(Ie * 1000, 3) + " mW·sr⁻¹</b><br>V(" + dec(e.l, 0) + " nm) = <b>" + fmt(V, 3) + "</b><br>I<sub>v</sub> = 683 V(λ) I<sub>e</sub> = <b>" + fmt(683 * V * Ie, 3) + " cd</b>"; };
    return e;
  })()];

  // =================================================================== interface
  el("style", { text: `
#zH{overflow-y:auto;padding:10px 12px;display:none;flex-direction:column;gap:8px}
.si-unites{display:flex;gap:6px;flex:none;flex-wrap:wrap}
.si-u{flex:1 1 84px;min-width:0;font:inherit;cursor:pointer;border:1.5px solid color-mix(in srgb,var(--cu) 45%,#fff);background:color-mix(in srgb,var(--cu) 8%,#fff);color:var(--cu);border-radius:10px;padding:4px 6px;text-align:center;line-height:1.25}
.si-u b{display:block;font-size:17px}.si-u span{font-size:12px}
.si-u.actif{background:var(--cu);color:#fff}
.si-frise{display:flex;flex:none;position:relative;margin:2px 4px 0}
.si-frise::before{content:"";position:absolute;left:4%;right:4%;top:9px;height:4px;border-radius:2px;background:color-mix(in srgb,var(--cu) 35%,#fff)}
.si-e{flex:1;min-width:0;position:relative;display:block;align-self:flex-start;font:inherit;background:none;border:0;cursor:pointer;padding:0 4px;color:#475569;text-align:center;line-height:1.3}
.si-e>i:first-child{display:block;width:18px;height:18px;border-radius:50%;margin:2px auto 4px;background:#fff;border:4px solid var(--cu);box-sizing:border-box}
.si-e b{display:block;font-size:13.5px;color:var(--cu)}.si-e span{font-size:12px}
.si-e.actif>i:first-child{background:var(--cu);box-shadow:0 0 0 4px color-mix(in srgb,var(--cu) 25%,transparent)}
.si-e.actif span{font-weight:650;color:#1e2733}
.si-corps{display:flex;gap:10px;flex:1 1 auto;min-height:430px}
.si-fiche{flex:0 0 39%;min-width:0;overflow-y:auto;border:1px solid #e0e6ee;border-left:5px solid var(--cu);border-radius:10px;padding:10px 14px;font-size:14px;line-height:1.5}
.si-fiche h2{font-size:17px;margin:0 0 6px;color:var(--cu)}
.si-def{background:color-mix(in srgb,var(--cu) 9%,#fff);border-radius:8px;padding:8px 11px;font-size:14.5px}
.si-fiche h4{margin:10px 0 2px;font-size:13px;color:var(--cu)}.si-fiche p{margin:0}
.si-fiche details{margin-top:10px;border-top:1px solid #e0e6ee;padding-top:7px}.si-fiche summary{cursor:pointer;font-weight:650;color:var(--cu)}
.si-act{display:inline-block;background:#15803d;color:#fff;font-size:12px;font-weight:650;border-radius:9px;padding:1px 9px;margin-bottom:4px}
.si-exp{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.si-choix{display:flex;gap:6px;flex-wrap:wrap}.si-choix button{font:inherit;cursor:pointer;border:1px solid #c9d3e0;background:#fff;border-radius:14px;padding:3px 12px;color:#334155}
.si-choix button.actif{background:var(--cu);border-color:var(--cu);color:#fff}
.si-toile{flex:1;min-height:0;position:relative;border-radius:10px;overflow:hidden;border:1px solid #d3d9e2}
.si-toile canvas{position:absolute;left:0;top:0}
.si-nav{display:flex;justify-content:space-between;gap:8px;margin-top:12px}
.si-vue{display:flex;flex-direction:column;gap:9px;padding:4px 2px 40px;font-size:14px;line-height:1.5}
.si-ligne{display:flex;align-items:center;gap:10px}
.si-ligne>b{flex:0 0 108px;color:var(--cu);font-size:14px}
.si-barre{flex:1;position:relative;height:36px;border-radius:8px;background:#eef2f7;min-width:0}
.si-barre button{position:absolute;top:0;height:100%;font:inherit;font-size:12.5px;font-weight:650;text-align:left;border:0;border-left:2px solid #fff;padding:0 0 0 6px;cursor:pointer;color:#fff;overflow:hidden;white-space:nowrap;border-radius:5px}
.si-barre button:hover{filter:brightness(1.18)}
.si-cst{flex:0 0 200px;font-size:13px}.si-cst b{color:var(--cu)}
.si-axe{position:relative;height:18px;font-size:12px;color:#64748b;margin:0 210px 0 118px}.si-axe span{position:absolute;transform:translateX(-50%)}
.si-lect{background:#f5f8fb;border-radius:8px;padding:7px 10px;line-height:1.55;margin-top:8px}
@media (max-width:1150px){.si-corps{flex-direction:column}.si-exp{order:-1;flex:none}.si-toile{flex:none;aspect-ratio:600/420}.si-fiche{flex:none;overflow:visible}}
body.mode-tel .si-corps{flex-direction:column}body.mode-tel .si-exp{order:-1;flex:none}body.mode-tel .si-toile{flex:none;aspect-ratio:600/420}body.mode-tel .si-fiche{flex:none;overflow:visible;margin-bottom:34px}
@media (max-width:700px){.si-unites{gap:3px}.si-u{flex-basis:34px;padding:4px 1px}.si-u b{font-size:15px}.si-u span,.si-e span{display:none}.si-e b{font-size:12px}.si-cst{display:none}.si-axe{margin:0 0 0 88px}.si-ligne>b{flex-basis:78px;font-size:13px}.si-barre button{font-size:10px;padding-left:2px}}
` }, document.head);
  const etat = { u: null, k: 0, x: 0, on: false };
  const barU = el("div", { class: "si-unites" }, zH), btU = {};
  btU.tout = el("button", { class: "si-u", type: "button", style: "--cu:#334155", html: "<b>SI</b><span>vue d'ensemble</span>", onclick: () => aller(null) }, barU);
  ORDRE.forEach(u => { btU[u] = el("button", { class: "si-u", type: "button", style: "--cu:" + U[u].coul, title: U[u].nom, html: "<b>" + U[u].sym + "</b><span>" + U[u].nom + "</span>", onclick: () => aller(u, 0) }, barU); });
  const vue = el("div", { class: "si-vue" }, zH), frise = el("div", { class: "si-frise" }, zH), corps = el("div", { class: "si-corps" }, zH);
  const fiche = el("div", { class: "si-fiche" }, corps), zx = el("div", { class: "si-exp" }, corps), chx = el("div", { class: "si-choix" }, zx), toile = el("div", { class: "si-toile" }, zx);
  // vue d'ensemble
  const A0 = 1790, A1 = 2032, pc = a => 100 * (borne(a, A0, A1) - A0) / (A1 - A0);
  el("div", { html: "Chaque unité a suivi le même chemin: d'un <b>phénomène naturel</b> ou d'un <b>objet</b> vers une <b>constante de la physique</b> dont on fixe la valeur. Cliquer sur une période pour lire la définition et manipuler l'expérience associée." }, vue);
  const axe = el("div", { class: "si-axe" }, vue); [1800, 1850, 1900, 1950, 2000].forEach(a => el("span", { text: a, style: "left:" + pc(a) + "%" }, axe));
  ORDRE.forEach(u => { const o = U[u], L = el("div", { class: "si-ligne", style: "--cu:" + o.coul }, vue); el("b", { text: o.nom + " (" + o.sym + ")" }, L); const B = el("div", { class: "si-barre" }, L); o.l.forEach((s, i) => { const f = i + 1 < o.l.length ? o.l[i + 1].t0 : A1, p = Math.round(45 + 55 * (i + 1) / o.l.length); el("button", { type: "button", title: s.an + ": " + s.titre.replace(/<[^>]+>/g, ""), "aria-label": o.nom + ", " + s.an, text: pc(f) - pc(s.t0) > 3.5 ? (/^\d/.test(s.an) && pc(f) - pc(s.t0) < 12 ? s.an.slice(0, 4) : s.an) : "", style: "left:" + pc(s.t0) + "%;width:" + (pc(f) - pc(s.t0)) + "%;background:color-mix(in srgb," + o.coul + " " + p + "%,#94a3b8)", onclick: () => aller(u, i) }, B); }); el("div", { class: "si-cst", html: "<b>" + o.cst + "</b> = " + o.val }, L); });
  el("div", { html: "<b>Pourquoi fixer des constantes?</b> Un objet peut varier, se perdre, et n'existe qu'à un seul endroit. Une constante est la même partout, et toute expérience qui la fait intervenir peut réaliser l'unité: la définition reste valable quand les techniques progressent. Les valeurs ont été choisies pour que les unités ne changent pas de taille.", style: "margin-top:4px" }, vue);
  el("div", { class: "note", html: "D'après la Brochure sur le SI (BIPM, 9e édition, 2019, annexe 4), les résolutions de la CGPM et les travaux du NIST, du LNE et du NRC. CGPM: Conférence générale des poids et mesures; CIPM: Comité international des poids et mesures; BIPM: Bureau international des poids et mesures.", style: "margin-top:2px" }, vue);
  // panneau
  const pUn = el("div", { class: "note", style: "font-style:normal", html: "Choisir une unité ou cliquer sur une période de la frise." }, boite), pEx = el("div", {}, boite);
  let lect = null, dernier = "";
  function lecture() { if (!lect || !etat.u) return; const h = EXP[etat.u][etat.x].lire(); if (h !== dernier) { lect.innerHTML = h; dernier = h; } }
  function monter() {
    pEx.innerHTML = ""; lect = null; dernier = ""; pUn.style.display = etat.u ? "none" : ""; if (!etat.u) return;
    const e = EXP[etat.u][etat.x]; el("div", { html: "<b>Expérience: " + e.titre + "</b>", style: "margin:4px 0" }, pEx); el("div", { class: "note", text: e.aide, style: "margin-bottom:6px" }, pEx); e.regler(pEx); lect = el("div", { class: "si-lect" }, pEx); lecture();
  }
  function choisirExp(x) { etat.x = x; chx.innerHTML = ""; EXP[etat.u].forEach((e, i) => el("button", { type: "button", class: i === x ? "actif" : "", text: e.titre, onclick: () => choisirExp(i) }, chx)); monter(); cv.redessiner(); }
  function aller(u, k) {
    const memeU = u === etat.u; etat.u = u; etat.k = k || 0; for (const x in btU) btU[x].classList.toggle("actif", x === (u || "tout"));
    vue.style.display = u ? "none" : ""; frise.style.display = corps.style.display = u ? "" : "none"; if (!u) { monter(); zH.scrollTop = 0; return; }
    const o = U[u], s = o.l[etat.k]; frise.style.setProperty("--cu", o.coul); corps.style.setProperty("--cu", o.coul); frise.innerHTML = "";
    o.l.forEach((q, i) => el("button", { type: "button", class: "si-e" + (i === etat.k ? " actif" : ""), html: "<i></i><b>" + q.an + "</b><span>" + q.titre.replace("Définition actuelle: on", "On") + "</span>", onclick: () => aller(u, i) }, frise));
    fiche.innerHTML = ""; fiche.scrollTop = 0; if (s.actuelle) el("div", { class: "si-act", text: "En vigueur depuis le 20 mai 2019" }, fiche); el("h2", { html: s.titre }, fiche); el("div", { class: "si-def", html: s.def }, fiche);
    el("h4", { text: "L'expérience" }, fiche); el("p", { html: s.exp }, fiche); if (s.pb) { el("h4", { text: s.actuelle ? "Et ensuite?" : "Pourquoi en changer?" }, fiche); el("p", { html: s.pb }, fiche); }
    const d = el("details", {}, fiche); el("summary", { text: "En savoir plus" }, d); el("div", { html: s.plus, style: "margin-top:6px" }, d);
    const nv = el("div", { class: "si-nav" }, fiche); if (etat.k > 0) bouton(nv, "← " + o.l[etat.k - 1].an, () => aller(u, etat.k - 1)); else el("span", {}, nv); if (etat.k + 1 < o.l.length) bouton(nv, o.l[etat.k + 1].an + " →", () => aller(u, etat.k + 1));
    if (!memeU || etat.x !== s.e) choisirExp(s.e);
  }
  let tps = 0, pas = 0, av = 0;
  const cv = canevas(toile, (c, w, h) => {
    if (!etat.u) return; const e = EXP[etat.u][etat.x]; pal = e.nuit ? NUIT : CLAIR; const g = c.createRadialGradient(w * .45, h * .4, 20, w * .5, h * .5, Math.max(w, h) * .8); g.addColorStop(0, pal.f1); g.addColorStop(1, pal.f2); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const s = Math.min(w / VW, h / VH); c.save(); c.translate((w - s * VW) / 2, (h - s * VH) / 2); c.scale(s, s); c.lineCap = "round"; c.lineJoin = "round"; e.dessiner(c, tps, pas); c.restore();
  });
  cv.cv.style.touchAction = "auto";
  function boucle(t) { if (!etat.on) return; pas = Math.min(.05, (t - av) / 1000 || 0); av = t; tps += pas; if (etat.u) { cv.redessiner(); pas = 0; lecture(); } requestAnimationFrame(boucle); }
  aller(null);
  return { montrer(b) { zH.style.display = b ? "flex" : "none"; boite.style.display = b ? "" : "none"; if (b && !etat.on) { etat.on = true; requestAnimationFrame(boucle); } else if (!b) etat.on = false; }, aller, etat, U, EXP };
}

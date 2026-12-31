// Séances sur machines. À charger après programme.js. Matériel 4 = poids réglé sur la machine.
Object.assign(EXOS, {
  presse: ['Presse à cuisses', 'Cuisses et fesses', 10, 'fois', 4, ['cu', 'fe'], 'c', 'Dos collé, genoux toujours souples.'],
  legcurl: ['Leg curl', 'Arrière des cuisses', 10, 'fois', 4, ['is'], 'c', 'Hanches collées, redescends lentement.'],
  tirage: ['Tirage vertical', 'Dos', 10, 'fois', 4, ['do', 'bi'], 'a', "Tire vers le haut de la poitrine."],
  rame: ['Tirage assis', 'Dos', 10, 'fois', 4, ['do', 'bi'], 'a', 'Dos droit, tire les coudes en arrière.'],
  poitrine: ['Presse poitrine', 'Poitrine et arrière des bras', 10, 'fois', 4, ['tr'], 'a', 'Dos collé, pousse devant toi.'],
  epaulem: ['Presse épaules', 'Épaules', 10, 'fois', 4, ['ep', 'tr'], 'a', 'Dos collé, pousse vers le haut.'],
  curlp: ['Curl à la poulie', 'Avant des bras', 10, 'fois', 4, ['bi'], 'a', 'Coudes contre le corps.'],
  tricepsp: ['Triceps à la poulie', 'Arrière des bras', 10, 'fois', 4, ['tr'], 'a', 'Coudes fixes, pousse vers le bas.'],
  molletm: ['Mollets à la machine', 'Mollets', 15, 'fois', 4, ['mo'], 't', 'Monte haut, redescends lentement.']
});
for (const id of ['presse', 'legcurl', 'tirage', 'rame', 'poitrine', 'epaulem', 'curlp', 'tricepsp']) PALIERS[id] = [12, 10, 10, 15, 1];
PALIERS.molletm = [15, 15, 15, 20, 1];
// [poids de départ, pas] en kg, volontairement léger. Valeurs estimées, à confirmer
const KGM = { presse: [30, 5], legcurl: [15, 5], tirage: [20, 5], rame: [20, 5], poitrine: [10, 5], epaulem: [5, 5], curlp: [5, 2.5], tricepsp: [10, 2.5], molletm: [20, 5] };
const MACHINES = [
  ['Cuisses et dos', ['presse', 'tirage', 'poitrine', 'molletm', 'deadbug'], 'inverse'],
  ['Dos et épaules', ['legcurl', 'rame', 'epaulem', 'molletm', 'gainage'], 'crunch'],
  ['Cuisses et bras', ['presse', 'curlp', 'tricepsp', 'crunch', 'jambes'], 'gainage'],
  ['Dos et mollets', ['legcurl', 'tirage', 'poitrine', 'molletm', 'deadbug'], 'crunch'],
  ['Cuisses et épaules', ['presse', 'rame', 'epaulem', 'crunch', 'inverse'], 'gainage']
];
const programme = (r) => r.lieu === 'salle' ? MACHINES : PROGRAMME;
const kgDe = (id, r) => (r.kg || {})[id] ?? (KGM[id] ? KGM[id][0] : 5);
const kgPas = (id) => KGM[id] ? KGM[id][1] : 1;

// Personnage : positions calculées depuis épaule, bassin, cheville et main
(() => {
  const ik = (a, b, l1, l2, s) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.5) || 1, h = Math.hypot(dx, dy) || 1, u = [dx / h, dy / h], x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)) * s; return [a[0] + u[0] * x - u[1] * y, a[1] + u[1] * x + u[0] * y]; };
  const P = (H, S, B, F, W, g, c) => { const K = ik(B, F, 62, 62, g), h = Math.hypot(F[0] - K[0], F[1] - K[1]), u = [(F[0] - K[0]) / h, (F[1] - K[1]) / h], T = [F[0] + u[1] * 24, F[1] - u[0] * 24], E = ik(S, W, 45, 42, c), l = [K, F, T].flat(); return [H, S, B].flat().concat(l, l, E, W); };
  const assis = (W) => P([166, 98], [160, 128], [158, 222], [214, 266], W, -1, 1);
  Object.assign(MOUV, {
    presse: [P([58, 134], [74, 160], [134, 233], [204, 178], [122, 226], -1, 1), P([58, 134], [74, 160], [134, 233], [240, 176], [122, 226], -1, 1)],
    legcurl: [P([312, 196], [282, 202], [188, 202], [65, 206], [318, 254], 1, 1), P([312, 196], [282, 202], [188, 202], [146, 146], [318, 254], 1, 1)],
    tirage: [P([188, 82], [180, 110], [176, 204], [232, 266], [208, 30], -1, -1), P([180, 82], [172, 110], [176, 204], [232, 266], [206, 98], -1, 1)],
    rame: [P([166, 96], [156, 124], [146, 217], [248, 240], [236, 154], -1, 1), P([150, 94], [142, 123], [146, 217], [248, 240], [180, 160], -1, 1)],
    poitrine: [assis([196, 152]), assis([243, 146])],
    epaulem: [assis([186, 112]), assis([180, 46])],
    curlp: MOUV.curl, molletm: MOUV.mollet,
    tricepsp: [MOUV.curl[0].slice(0, 18).concat([194, 93, 232, 74]), MOUV.curl[0].slice(0, 18).concat([194, 93, 210, 132])]
  });
})();
// Dessin : mf bâti, mp coussins, mc câble ou levier, mm partie tenue
function machine(id, J, o) {
  const [, , B, K, F, , , , , , W] = J, f = (...l) => 'M' + l.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L'), pl = (d) => [W[0] + d[0], W[1] + d[1]];
  Object.assign(o, { mf: 'M0 0', mp: 'M0 0', mc: 'M0 0', mm: 'M0 0' });
  const siege = f([112, 270], [166, 270]) + f([140, 270], [140, 246]), dossier = f([132, 122], [130, 218]) + f([134, 246], [182, 246]);
  const D = {
    presse: () => ({ mf: f([60, 270], [320, 270]) + f([110, 270], [110, 250]) + f([300, 270], [300, 120]), mp: f([48, 176], [104, 244]) + f([112, 258], [150, 258]), mc: f([F[0] + 12, F[1]], [300, F[1]]), mm: f([F[0] + 11, F[1] - 36], [F[0] + 11, F[1] + 18]) }),
    legcurl: () => ({ mf: f([110, 270], [330, 270]) + f([150, 270], [150, 230]) + f([290, 270], [290, 230]), mp: f([134, 226], [300, 226]), mc: f([K[0], K[1]], [F[0], F[1]]), mm: f([F[0] + (F[1] - K[1]) * -0.25, F[1] - 9 - (K[0] - F[0]) * 0.05], [F[0] + (F[1] - K[1]) * -0.25 + 0.1, F[1] - 9 - (K[0] - F[0]) * 0.05]) }),
    tirage: () => ({ mf: f([110, 270], [310, 270]) + f([300, 270], [300, -12], [208, -12]) + f([172, 270], [172, 232]), mp: f([152, 228], [200, 228]) + f([222, 178], [238, 178]), mc: f([208, -12], W), mm: f(pl([-15, -4]), pl([15, 4])) }),
    rame: () => ({ mf: f([90, 270], [340, 270]) + f([140, 270], [140, 246]) + f([330, 270], [330, 90]), mp: f([112, 241], [186, 241]), mc: f(W, [330, 158]), mm: f(pl([0, -13]), pl([0, 13])) + f([262, 210], [262, 264]) }),
    poitrine: () => ({ mf: siege + f([120, 270], [120, 40], [220, 40]), mp: dossier, mc: f([220, 40], W), mm: f(pl([0, -13]), pl([0, 13])) }),
    epaulem: () => ({ mf: siege + f([100, 270], [100, 90]), mp: dossier, mc: f([100, 90], W), mm: f(pl([-13, 0]), pl([13, 0])) }),
    curlp: () => ({ mf: f([310, 270], [310, 60]) + f([280, 270], [340, 270]), mc: f(W, [310, 256]), mm: f(pl([-6, -10]), pl([6, 10])) }),
    tricepsp: () => ({ mf: f([310, 270], [310, -12], [240, -12]) + f([280, 270], [340, 270]), mc: f([240, -12], W), mm: f(pl([-10, -6]), pl([10, 6])) }),
    molletm: () => ({ mf: f([100, 270], [100, 20]) + f([80, 270], [130, 270]), mc: f([100, J[1][1] + 6], [J[1][0] - 8, J[1][1] - 12]), mm: f([J[1][0] - 14, J[1][1] - 12], [J[1][0] + 8, J[1][1] - 12]) })
  }[id];
  return D ? Object.assign(o, D()) : o;
}

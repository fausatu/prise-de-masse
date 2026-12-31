// Ce que dit la voix pendant la séance. Le texte seulement : quand elle parle est décidé dans app.js
const MOTS = ['Continue comme ça.', 'Tu gères, lâche rien.', "C'est bien, garde ton rythme."];
const DERNIERE = "C'est la dernière, donne tout ce qu'il te reste.";
const ETIREMENTS = "C'est fini pour les exos. On s'étire et on respire.";
const FINIE = 'Séance finie, bravo. Tu peux être fier de toi.';
const ELASTIQUE = 'Prends ton élastique et mets tes pieds dessus.';
const DIT = {
  jack: "On s'échauffe. Saute en ouvrant les bras et les jambes, va à ton rythme.",
  // au sol
  squatdev: `Squat poussé, pour les cuisses et les épaules. ${ELASTIQUE} Descends les fesses en arrière, puis remonte en poussant les bras vers le haut.`,
  squat: "Squat, pour les cuisses et les fesses. Descends comme si tu t'asseyais sur une chaise, et garde tes talons au sol.",
  fente: 'Fentes arrière, pour les cuisses et les fesses. Recule un pied, descends, puis pousse sur ton talon avant pour remonter.',
  fentecurl: "Fentes et curl, pour les cuisses et les bras. Prends ton élastique et passe-le sous ton pied avant. Recule l'autre pied, et plie les bras en remontant.",
  pont: "Pont fessier, pour l'arrière des cuisses. Pousse sur tes talons et serre bien les fesses en haut.",
  pont1: "Pont sur une jambe, pour les fesses. Garde une jambe tendue et pousse sur l'autre talon.",
  mollet: 'Mollets debout. Monte le plus haut possible, puis redescends tout doucement.',
  mollet1: "Mollets, sur une jambe. Pose un doigt sur le mur pour garder l'équilibre.",
  matin: "Flexion du buste, pour l'arrière des cuisses et le bas du dos. Garde ton dos bien plat et recule les fesses.",
  rowing: `Rowing penché, pour le dos. ${ELASTIQUE} Garde ton dos bien plat et tire vers tes hanches.`,
  superman: 'Superman, pour le bas du dos et les fesses. Lève un peu les bras et les jambes, et garde les yeux vers le sol.',
  curl: `Curl, pour les bras. ${ELASTIQUE} Garde tes coudes collés au corps.`,
  developpe: `Développé, pour les épaules. ${ELASTIQUE} Pousse vers le haut en gardant le ventre serré.`,
  pompe: "Pompes serrées, pour l'arrière des bras. Mets-toi sur les genoux, avec les mains sous ta poitrine.",
  pompes: 'Pompes, pour les bras et la poitrine. Garde ton corps bien droit, avec les mains sous tes épaules.',
  pique: "Pompes piquées, pour les épaules. Garde les fesses en l'air et descends la tête vers le sol.",
  matine: "Soulevé de terre, pour l'arrière des cuisses et le bas du dos. Prends ton élastique, mets tes pieds dessus et tiens-le court. Garde ton dos bien plat, recule les fesses, puis remonte.",
  gainage1: 'Gainage, avec un pied levé. Garde les hanches bien droites, et change de pied à la moitié.',
  gainage: 'Gainage, pour tous les abdos. Garde ton corps bien droit, serre le ventre et respire.',
  crunch: 'Crunch, pour le haut des abdos. Décolle tes épaules du sol sans tirer sur ta nuque.',
  inverse: 'Crunch inversé, pour le bas des abdos. Ramène tes genoux vers toi et décolle un peu le bassin.',
  jambes: 'Relevé de jambes, pour le bas des abdos. Garde bien le bas de ton dos collé au sol.',
  deadbug: 'Dead bug, pour tous les abdos. Tends un bras et la jambe opposée, sans décoller le bas de ton dos.',
  // en salle
  presse: 'Presse à cuisses, pour les cuisses et les fesses. Garde ton dos bien collé, et ne tends jamais les genoux à fond.',
  legcurl: "Leg curl, pour l'arrière des cuisses. Garde tes hanches collées et redescends tout doucement.",
  molletm: 'Mollets à la machine. Monte le plus haut possible, puis redescends tout doucement.',
  tirage: 'Tirage vertical, pour le dos. Tire la barre vers le haut de ta poitrine.',
  rame: 'Tirage assis, pour le dos. Garde ton dos bien droit et tire tes coudes en arrière.',
  poitrine: 'Presse poitrine, pour la poitrine et les bras. Garde ton dos bien collé et pousse devant toi.',
  epaulem: 'Presse épaules. Garde ton dos bien collé et pousse vers le haut.',
  curlp: 'Curl à la poulie, pour les bras. Garde tes coudes collés au corps.',
  tricepsp: "Triceps à la poulie, pour l'arrière des bras. Garde tes coudes immobiles et pousse vers le bas.",
  // étirements
  etcuisse: 'Quadriceps debout. Ramène ton talon vers ta fesse, et pose une main au mur pour tenir.',
  etjambe: 'Pince debout. Penche-toi en avant et garde les genoux un peu souples.',
  etventre: 'Cobra. Pousse sur tes mains et laisse tes hanches au sol.',
  etdos: "Posture de l'enfant. Assieds-toi sur tes talons et tends les bras loin devant toi."
};
// Petit mot devant le nom : « ce sera le squat », « ce sera les pompes »
const LES = ['fente', 'fentecurl', 'mollet', 'mollet1', 'molletm', 'pompe', 'pompes', 'pique', 'tricepsp'], LA = ['matin', 'presse', 'poitrine', 'epaulem'];
// « 10 répétitions », « 8 répétitions par jambe » ou « 30 secondes »
const nombre = (e) => e[2] + (e[3] === 'secondes' ? ' secondes' : e[3] === 'par jambe' ? ' répétitions par jambe' : ' répétitions');
// Le nombre vient juste après la première phrase, qui donne le nom
const RACCOURCI = "Tiens l'élastique plus bas que d'habitude, pour qu'il tire plus fort.", DOUCEMENT = "Descends tout doucement, en comptant jusqu'à trois.";
const enPlus = (e) => (e[9]?.includes(COURT) ? ' ' + RACCOURCI : '') + (e[9]?.includes(LENT) ? ' ' + DOUCEMENT : '');
const consigne = (id, e) => ((DIT[geste(id)] || e[0] + '.') + enPlus(e)).replace(/\.( |$)/, `. ${nombre(e)}.$1`).replace(ELASTIQUE, e[4] === 3 ? 'Prends ton sac à dos.' : ELASTIQUE);
// x : l'exercice qui vient, e : celui en cours. L'élastique est rappelé seulement s'il n'est pas déjà en main
const ensuite = ([id, x], e) => { const n = x[0][0].toLowerCase() + x[0].slice(1); return `Juste après, ce sera ${LES.includes(geste(id)) ? 'les' : LA.includes(geste(id)) ? 'la' : 'le'} ${n}, ${nombre(x)}.${x[4] === 2 && e[4] !== 2 ? ' Prépare ton élastique.' : ''}`; };

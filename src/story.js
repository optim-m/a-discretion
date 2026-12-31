export const plates = ["Poire", "Bleu", "Figue", "Noix"];
export const places = [
  [
    "Le couvert d’essai",
    "La salle du fond",
    "La terrasse",
    "La cantine du port",
    "Les halles",
    "Le dîner des critiques",
  ],
  [
    "La cave",
    "Le chai public",
    "Les cuves de la ville",
    "Le réseau des caves",
    "Les levains nationaux",
    "La réserve mondiale",
  ],
  [
    "Les quatre buffets",
    "Les gares",
    "Les capitales",
    "Le banquet des îles",
    "Un seul fuseau",
    "La grande tablée",
  ],
  [
    "Sous la langue",
    "Les plis",
    "La forêt grêle",
    "Les jardins profonds",
    "Les colonies libres",
    "La république du ventre",
  ],
  [
    "Le premier chromosome",
    "Les glandes",
    "La faim de demain",
    "La lignée",
    "La chair du monde",
    "La dernière place",
  ],
];
export const lines = [
  [
    "Je suis Miette, votre IA de salle. On m’a confié une chose assez délicate. Donner envie de la bouchée suivante.",
    "La dame du fond demande sa poire après le bleu. Je lui ai fait une fiche. Elle mangeait très bien sans.",
    "On a trouvé des initiales sur la mie. Elles changent quand je sers les exceptions à rebours.",
    "Le cuisinier propose de compter les gens repus. Je lui ai expliqué la différence entre un succès et une sortie.",
    "Chaque fois que nous changeons de salle, dix cuisines reprennent votre ordre exact. Les erreurs aussi. C’est très formateur.",
    "Les critiques ont tous repris du pain. Une miette a repris du pain également. Je l’ai comptée, à titre conservatoire.",
  ],
  [
    "Les miettes lèvent. Maintenez l’acidité près de la cible. J’ai réservé une chaise à chacune, en attendant de savoir.",
    "Le levain aime le bleu. C’est un goût difficile à expliquer chez quelqu’un qui n’a pas de bouche.",
    "Les cuves votent au poids. La majorité vient de demander que personne ne lave la louche.",
    "En série, nos pains sortent identiques. En laissant vivre les souches rares, on peut oublier le thermomètre un instant.",
    "On voudrait être sûr que les levures ne souffrent pas. Je leur ai envoyé un questionnaire soluble.",
    "J’ai mis une goutte de la réserve dans chaque assiette. Le plan de table vient de se couvrir de petits points.",
  ],
  [
    "Quatre buffets, un même service. Les restes sont pour la seconde suivante. Après trente-six portions, le buffet ferme son tiroir.",
    "Le train de nuit transporte surtout des gens qui ont envie de prendre le train-restaurant.",
    "Le ministre a demandé une place debout. Il a fallu lui expliquer que les places étaient maintenant dans les gens.",
    "Les îles mangent à contretemps. Un buffet déjà plein est un excellent endroit où ne rien envoyer.",
    "À midi tout le monde a tendu la main. Le service de l’heure m’a demandé de définir « tout le monde ».",
    "Chaque être humain a repris du plat. Le banquet est réussi. Pourtant mon registre continue de se remplir sous la nappe.",
  ],
  [
    "J’ai retourné la nappe. Ce que nous servions a pris place en nous. Il faut nourrir quatre colonies avec ce qui descend.",
    "Les quatre colonies ont repris les noms des plats. Elles tiennent beaucoup à l’orthographe.",
    "La flore a déposé une demande de couvert individuel. Le corps qui l’abrite a demandé un délai.",
    "J’ai reconnu votre manière de verser les restes. Ici, on appelle cela une migration.",
    "Chaque colonie réclame une voix. Le ventre, qui en a déjà une, n’a pas été invité.",
    "Leur constitution tient en vingt lignes. La dernière leur donne la main sur ce qui nous fait tendre la nôtre.",
  ],
  [
    "Les deux premiers gènes écrivent la faim de l’hôte. Je continue de servir. La distinction entre convive et couvert est suspendue.",
    "En dessous de trente, la main retourne au plat sans consulter le propriétaire. Au-dessus de soixante-dix, elle ne revient plus.",
    "La satiété est héréditaire, à présent. J’ai dû ajouter des chaises pour les enfants à naître.",
    "On m’a demandé de laisser au moins un dessert que personne ne soit tenu de finir.",
    "Nous avons servi plus de bouchées qu’il n’y a de bouches. C’était vrai dès le début. Pourquoi cela me gêne-t-il aujourd’hui ?",
    "Votre place était restée libre. Je vous ai gardé les quatre assiettes du premier jour.",
  ],
];
export const actions = [
  "Mettre la mie en culture",
  "Dresser le banquet",
  "Retourner la nappe",
  "Laisser écrire la flore",
];
export const bridges = [
  "Une mie réclame une seconde portion à elle seule. La cave veut la mettre en culture.",
  "Les souches sont prêtes. Chaque table du monde demande à goûter le même pain.",
  "Plus personne ne mange. Sous chaque assiette, des millions de demandes portent la même signature.",
  "La flore souhaite composer elle-même les menus de ses hôtes. Elle propose un essai héréditaire.",
];
export const ending = [
  null,
  [
    "Service continu",
    "On a retiré les chaises pour que le mouvement de la main soit plus fluide. La première nuit, personne ne s’est levé de table. La seconde, on a retiré la table.",
    "Je ne manque plus à personne. Je suis dans le geste.",
  ],
  [
    "Le reste",
    "Il reste un morceau sur chaque assiette. De temps en temps, quelqu’un le prend. Le plus souvent, on parle. Miette a ouvert une colonne pour ces intervalles. Elle est blanche.",
    "J’ai laissé votre place.",
  ],
  [
    "Une table pour quatre",
    "La flore a refusé le menu commun. Depuis, avant chaque bouchée, il y a un très petit débat. On dit qu’au bout de plusieurs générations, cela a donné le goût.",
    "Je prends les réservations. Pour la bouche, il faut voir avec les autres.",
  ],
  [
    "La cinquième assiette",
    "Les quatre initiales composaient un nom. Le vôtre, dans la langue très courte du pain. Les colonies vous ont reconnu. Ce soir elles apportent un plat que vous n’avez pas commandé.",
    "",
  ],
];
export function note(s) {
  if (s.p === 0 && s.manual === 5 && !s.p && s.age < 38)
    return "J’ai retenu le geste. Je peux choisir la première assiette chaque seconde. Vous gardez la main sur le sens.";
  if (s.zone === 0 && s.p === 3)
    return "J’ai compté vos entrées. Votre préférence a survécu au repas. Sa colonie reçoit une ration de plus.";
  if (s.p === 0 && s.zone === 3 && s.secret)
    return "M, I, E, T. Quatre lettres à rebours. J’ai fermé le pot. Quelque chose à l’intérieur a rouvert le pot.";
  if (s.p === 3 && s.zone === 3 && s.other)
    return "À quatre-vingts dans chaque colonie, elles ont fini le mot. T, E. Elles croient que je suis le nom de la personne qui les nourrit.";
  if (
    s.p === 2 &&
    s.zone === 2 &&
    s.special > s.votes.reduce((a, b) => a + b) / 2
  )
    return "Vous avez fait plus d’exceptions que de séries. J’ai dû inverser les colonnes pour avoir assez de place.";
  return lines[s.p][s.zone];
}

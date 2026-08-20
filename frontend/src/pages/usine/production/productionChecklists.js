export const VERIF_DEMARRAGE_ITEMS = [
  "Disponibilité documentation appropriée",
  "Disponibilité et libération MP",
  "Disponibilité et libération AC",
  "Disponibilité équipement",
  "Équipement nettoyés et/ou désinfectés",
  "Équipement en état de fonctionnement",
  "Vide de ligne",
];

export const CONTROLE_MELANGE_ITEMS = [
  { label: "Aspect", criterion: "Par rapport au std" },
  { label: "Couleur", criterion: "Par rapport au std" },
  { label: "Odeur", criterion: "Par rapport au std" },
  { label: "PH", criterion: "Voir tableau des PH" },
];

export const CONTROLE_CONDITIONNEMENT_ITEMS = [
  { label: "Absence matière étrangère", criterion: "Visuel" },
  { label: "Cohérence AC/EtQ/PF", criterion: "Visuel" },
  { label: "Niveau de remplissage ou poids", criterion: "STD de Réf." },
  { label: "Étiquetage correctement collé", criterion: "Visuel" },
  { label: "Présence marquage", criterion: "Visuel" },
];

export const CONTROLE_FINAL_ITEMS = [
  { label: "Aspect", criterion: "Conforme par rapport au STD" },
  { label: "Couleur", criterion: "Conforme par rapport au STD" },
  { label: "Odeur", criterion: "Conforme par rapport au STD" },
  { label: "PH", criterion: "Selon type de produit (voir tableau des PH)" },
  { label: "Fermeture/Étanchéité/Niveau de remplissage/Poids", criterion: "Bien fermé/Étanche/par rapport au STD" },
  { label: "Étiquetage/état de l'emballage", criterion: "Intégrité/propreté/Texte lisible/Présence de marquage" },
  { label: "Analyse microbiologique", criterion: "Voir rapport N°" },
];

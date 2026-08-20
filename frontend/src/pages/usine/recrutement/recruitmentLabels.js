export const REQUEST_TYPE_LABELS = {
  REMPLACEMENT: "Remplacement",
  NOUVEAU_POSTE: "Nouveau poste",
  REORGANISATION: "Réorganisation",
};

export const STATUS_LABELS = {
  EN_ATTENTE: "En attente de visa RH",
  VALIDEE_RH: "Validée RH — attente DG",
  APPROUVEE_DG: "Approuvée DG",
  REFUSEE: "Refusée",
  TRANSFEREE: "Transférée au Personnel",
};

export const STATUS_BADGE = {
  EN_ATTENTE: "status-en_attente",
  VALIDEE_RH: "status-quarantaine",
  APPROUVEE_DG: "status-valide",
  REFUSEE: "status-refuse",
  TRANSFEREE: "status-expert",
};

export const DOC_TYPES = [
  { key: "FICHE_RENSEIGNEMENT", label: "Fiche de demande de renseignement" },
  { key: "GRILLE_SELECTION", label: "Grille de sélection de la candidature" },
  { key: "LETTRE_MUTATION", label: "Lettre de mutation" },
  { key: "EVALUATION_ESSAI", label: "Fiche d'évaluation période d'essai" },
  { key: "DOSSIER_PERSONNEL", label: "Dossier personnel" },
  { key: "PLAN_INTEGRATION", label: "Plan d'intégration" },
];

export const HEALTH_STATUS_LABELS = {
  APTE: "Apte",
  INAPTE: "Inapte",
  APTE_AVEC_RESERVES: "Apte avec réserves",
};

export const HEALTH_STATUS_BADGE = {
  APTE: "status-valide",
  INAPTE: "status-refuse",
  APTE_AVEC_RESERVES: "status-quarantaine",
};

export const GMP_LEVEL_LABELS = {
  INTERDIT: "0 — Interdit",
  FORME: "1 — Formé",
  SOUS_SUPERVISION: "2 — Sous supervision",
  HABILITE_AUTONOME: "3 — Habilité autonome",
  EXPERT_FORMATEUR: "4 — Expert / Formateur",
};

export const GMP_LEVEL_BADGE = {
  INTERDIT: "status-refuse",
  FORME: "status-en_attente",
  SOUS_SUPERVISION: "status-quarantaine",
  HABILITE_AUTONOME: "status-valide",
  EXPERT_FORMATEUR: "status-expert",
};

export const GMP_LEVEL_OPTIONS = ["INTERDIT", "FORME", "SOUS_SUPERVISION", "HABILITE_AUTONOME", "EXPERT_FORMATEUR"];

export const EMPLOYEE_CATEGORY_LABELS = {
  USINE: "Usine",
  ADMINISTRATION: "Administration",
  STOCK: "Stock",
  SAV: "SAV",
  COMMERCIAUX: "Commerciaux",
};

export const EMPLOYEE_CATEGORY_OPTIONS = ["USINE", "ADMINISTRATION", "STOCK", "SAV", "COMMERCIAUX"];

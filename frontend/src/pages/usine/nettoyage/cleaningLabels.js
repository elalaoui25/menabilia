export const TARGET_TYPE_LABELS = {
  MATERIEL: "Matériel",
  SURFACE: "Surface",
};

export const FREQUENCY_LABELS = {
  QUOTIDIENNE: "Quotidienne",
  HEBDOMADAIRE: "Hebdomadaire",
  MENSUELLE: "Mensuelle",
  TRIMESTRIELLE: "Trimestrielle",
  ANNUELLE: "Annuelle",
};

export const VERIFICATION_STATUS_LABELS = {
  CONFORME: "Conforme",
  NON_CONFORME: "Non conforme",
  NON_FAIT: "Non fait",
};

export const VERIFICATION_STATUS_BADGE = {
  CONFORME: "status-valide",
  NON_CONFORME: "status-refuse",
  NON_FAIT: "status-quarantaine",
};

export function verificationBadge(verification) {
  if (!verification) return { label: "Non vérifiée", cls: "status-en_attente" };
  return { label: VERIFICATION_STATUS_LABELS[verification.status], cls: VERIFICATION_STATUS_BADGE[verification.status] };
}

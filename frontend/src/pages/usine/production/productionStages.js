export const STAGE_ORDER = ["PESEE", "MELANGE", "CONDITIONNEMENT", "CONTROLE_FINAL"];

export const STAGE_LABELS = {
  PESEE: "Pesée",
  MELANGE: "Mélange",
  CONDITIONNEMENT: "Conditionnement",
  CONTROLE_FINAL: "Contrôle final",
};

export function stageFormButtonLabel(stage) {
  if (stage === "CONTROLE_FINAL") return "Renseigner le contrôle final";
  return `Compléter l'étape : ${STAGE_LABELS[stage]}`;
}

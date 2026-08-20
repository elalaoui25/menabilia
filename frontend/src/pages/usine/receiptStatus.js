export const RECEIPT_STATUSES = [
  { key: "EN_ATTENTE", label: "En attente" },
  { key: "VALIDE", label: "Libérée" },
  { key: "QUARANTAINE", label: "En quarantaine" },
  { key: "REFUSE", label: "Refusée" },
];

export function statusLabel(key) {
  return RECEIPT_STATUSES.find((s) => s.key === key)?.label ?? key;
}

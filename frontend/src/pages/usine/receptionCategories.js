export const RECEPTION_CATEGORIES = [
  { key: "CHIMIQUE", label: "Produit chimique" },
  { key: "EMBALLAGE", label: "Emballage" },
  { key: "CONSOMMABLE", label: "Consommable" },
];

export function categoryLabel(key) {
  return RECEPTION_CATEGORIES.find((c) => c.key === key)?.label ?? key;
}

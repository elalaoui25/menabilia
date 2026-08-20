export const MODULES = [
  { key: "USINE", label: "Usine", path: "/usine" },
  { key: "DEPOT", label: "Dépôt", path: "/depot" },
  { key: "CLIENT", label: "Client", path: "/client" },
  { key: "ADMINISTRATION", label: "Administration", path: "/administration" },
  { key: "SAV", label: "SAV", path: "/sav" },
];

export function hasModuleAccess(user, moduleKey) {
  if (!user) return false;
  return user.roles.some(
    (role) =>
      role.isAdmin || role.permissions.some((p) => p.module === moduleKey && p.canView)
  );
}

export function canEditModule(user, moduleKey) {
  if (!user) return false;
  return user.roles.some(
    (role) =>
      role.isAdmin || role.permissions.some((p) => p.module === moduleKey && p.canEdit)
  );
}

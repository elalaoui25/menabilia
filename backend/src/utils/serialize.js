export function toPublicUser(user) {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    isActive: user.isActive,
    roles: (user.roles ?? []).map((ur) => ({
      id: ur.role.id,
      name: ur.role.name,
      isAdmin: ur.role.isAdmin,
      permissions: (ur.role.permissions ?? []).map((p) => ({
        module: p.module,
        canView: p.canView,
        canEdit: p.canEdit,
      })),
    })),
  };
}

export function toPublicRole(role) {
  return {
    id: role.id,
    name: role.name,
    description: role.description,
    isAdmin: role.isAdmin,
    permissions: (role.permissions ?? []).map((p) => ({
      module: p.module,
      canView: p.canView,
      canEdit: p.canEdit,
    })),
  };
}

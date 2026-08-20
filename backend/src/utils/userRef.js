export function toPublicUserRef(user) {
  return user ? { id: user.id, firstName: user.firstName, lastName: user.lastName } : null;
}

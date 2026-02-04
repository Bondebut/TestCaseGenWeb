export function hasPerm(perms: string[] | undefined, required?: string[]) {
  if (!required?.length) return true;
  const set = new Set(perms ?? []);
  return required.every((p) => set.has(p));
}

import {
  PERMISSION_GROUP_LABELS,
  type AccessLevelValue,
} from "~/features/organization-setup/config/organization-setup-options";
import type {
  TeamPermission,
  TeamRole,
} from "~/features/team-management/types/team-management";

export type PermissionMatrixGroup = {
  key: string;
  label: string;
  rows: { key: string; label: string }[];
};

/** The part of `namespace:action` that decides which group a row sits in. */
function namespaceOf(code: string) {
  const separator = code.indexOf(":");
  return separator === -1 ? code : code.slice(0, separator);
}

function labelFor(permissionNamespace: string) {
  return PERMISSION_GROUP_LABELS[permissionNamespace] ?? permissionNamespace;
}

/**
 * The platform's flat permission catalogue as the matrix's grouped rows, in
 * the order the catalogue gives. A row is named by the platform's own
 * description, so a permission added there needs no change here.
 */
export function toPermissionGroups(
  permissions: readonly TeamPermission[]
): PermissionMatrixGroup[] {
  const groups = new Map<string, PermissionMatrixGroup>();
  for (const permission of permissions) {
    const key = namespaceOf(permission.code);
    const group = groups.get(key) ?? { key, label: labelFor(key), rows: [] };
    group.rows.push({ key: permission.code, label: permission.description });
    groups.set(key, group);
  }
  // The catalogue comes ordered by code, which puts "Paediatric dose guide"
  // between "Devices" and "Medicines". Readers look for the group by its
  // name, so the groups are ordered by that; rows keep the catalogue order.
  return [...groups.values()].sort((one, other) =>
    one.label.localeCompare(other.label)
  );
}

/**
 * Each role's permissions as matrix cells. A role holds a permission or it
 * does not, so every cell is one of the two levels.
 */
export function toPermissionValues(
  roles: readonly TeamRole[]
): Record<string, Record<string, AccessLevelValue>> {
  const values: Record<string, Record<string, AccessLevelValue>> = {};
  for (const role of roles) {
    const held: Record<string, AccessLevelValue> = {};
    for (const code of role.permissions) held[code] = "ALLOW";
    values[role.id] = held;
  }
  return values;
}

/** A role's columns, with the platform's own templates left unchangeable. */
export function toRoleColumns(roles: readonly TeamRole[]) {
  return roles.map((role) => ({
    key: role.id,
    label: role.name,
    readOnly: role.isPreset,
  }));
}

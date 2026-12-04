import { brand } from '../brand';
import { can, type Permission } from '../config/permissions';
import type { Role } from '../config/roles';

/**
 * The business and branch the user is working in, shown in the top bar.
 * Placeholder until the server provides the real workspace after sign-in.
 */
export function useWorkspace() {
  const role: Role = 'owner';
  return {
    name: brand.name,
    branch: 'Main branch',
    role,
    can: (permission: Permission) => can(role, permission),
  };
}

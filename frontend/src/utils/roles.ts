export type UserRole = 'user' | 'tech' | 'admin';

export const VALID_ROLES: readonly UserRole[] = ['user', 'tech', 'admin'];

export const ROLE_HOME_PATH: Record<UserRole, string> = {
  user: '/users/userpage',
  tech: '/technician/home',
  admin: '/admin/dashboard',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  user: 'นักศึกษา / บุคลากร',
  tech: 'เจ้าหน้าที่ IT',
  admin: 'ผู้ดูแลระบบ',
};

/**
 * Normalize role string from API or localStorage into a strict UserRole.
 */
export function normalizeRole(raw: string | null | undefined): UserRole | null {
  if (!raw) return null;
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'user' || normalized === 'tech' || normalized === 'admin') {
    return normalized;
  }
  return null;
}

/**
 * Check whether a user role is permitted for a route.
 */
export function isRoleAllowed(
  role: string | null | undefined,
  allowedRoles: readonly UserRole[]
): boolean {
  const normalized = normalizeRole(role);
  if (!normalized) return false;
  return allowedRoles.includes(normalized);
}

/**
 * Return the default home path for a role, falling back to login when unknown.
 */
export function getHomePathForRole(role: string | null | undefined): string {
  const normalized = normalizeRole(role);
  return normalized ? ROLE_HOME_PATH[normalized] : '/auth/login';
}

/**
 * Read the current user's normalized role from localStorage safely.
 */
export function getStoredRole(): UserRole | null {
  try {
    return normalizeRole(localStorage.getItem('role'));
  } catch {
    return null;
  }
}

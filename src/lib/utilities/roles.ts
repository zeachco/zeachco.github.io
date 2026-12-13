import { roles, type Role } from '$lib/types';

const knownRoles = new Set<string>(roles);

/** True when the value is one of the known roles. */
export function isRole(value: unknown): value is Role {
	return typeof value === 'string' && knownRoles.has(value);
}

/**
 * Parse a `?roles=frontend,backend` style parameter. Unknown entries are
 * dropped instead of trusted: the cast-free callers downstream (score lookups,
 * store writes) must never see a string that is not a role.
 */
export function parseRolesParam(param: string | null): Role[] {
	if (!param) return [];
	return param.split(',').filter(isRole);
}

/**
 * Parse a JSON array of roles (stored selections). Returns an empty list for
 * anything that is not a JSON array, so callers decide the fallback.
 */
export function parseRolesJson(stored: string | null): Role[] {
	if (!stored) return [];
	try {
		const parsed: unknown = JSON.parse(stored);
		if (!Array.isArray(parsed)) return [];
		return parsed.filter(isRole);
	} catch {
		return [];
	}
}

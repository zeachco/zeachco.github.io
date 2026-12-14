// The role list lives in src/lib/types.ts, the same source the site uses to
// parse ?roles= parameters. Importing it here keeps the CV variant generator
// and the site in sync: a role added to the site automatically gets its CV
// variants instead of being silently skipped.
import { roles } from '../src/lib/types';

export { roles };

export function generateCombinations(): string[][] {
	const combinations: string[][] = [[]]; // Empty = all roles

	for (let i = 1; i < 1 << roles.length; i++) {
		const combination: string[] = [];
		for (let j = 0; j < roles.length; j++) {
			if (i & (1 << j)) combination.push(roles[j]);
		}
		combinations.push(combination.sort()); // Alphabetical order
	}

	return combinations;
}

export function variantToFilename(variant: string[]): string {
	return variant.length === 0 ? 'all' : variant.join('-');
}

/**
 * Parse a `roleA,roleB` script argument into the canonical role order.
 * Unknown roles are an error, not a silent drop: the page drops them, so
 * trusting one would produce a variant for a different role set than the
 * caller asked for. An empty argument means "all roles".
 */
export function parseRolesArg(raw: string): string[] {
	if (!raw) return [];
	const requested = raw.split(',').filter((r) => r.length > 0);
	const unknown = requested.filter((r) => !(roles as readonly string[]).includes(r));
	if (unknown.length > 0) {
		throw new Error(`Unknown role(s): ${unknown.join(', ')}. Known roles: ${roles.join(', ')}`);
	}
	return roles.filter((r) => requested.includes(r));
}

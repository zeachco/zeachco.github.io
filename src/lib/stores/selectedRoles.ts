import { writable } from 'svelte/store';
import { browser } from '$app/environment';
import { roles, type Role } from '$lib/types';
import { parseRolesJson } from '$lib/utilities/roles';

function createSelectedRolesStore() {
	// Initialize with all roles, or from a stored selection of known roles.
	const getInitialValue = (): Role[] => {
		if (!browser) return [...roles];

		let stored: string | null = null;
		try {
			stored = localStorage.getItem('selectedRoles');
		} catch {
			// storage unavailable: the default applies
		}
		const parsed = parseRolesJson(stored);
		return parsed.length > 0 ? parsed : [...roles];
	};

	const { subscribe, set, update } = writable<Role[]>(getInitialValue());

	// Sync to localStorage when the store changes
	if (browser) {
		subscribe((value) => {
			localStorage.setItem('selectedRoles', JSON.stringify(value));
		});

		// Listen for storage changes from other tabs/windows
		window.addEventListener('storage', (e) => {
			if (e.key !== 'selectedRoles' || !e.newValue) return;
			const parsed = parseRolesJson(e.newValue);
			if (parsed.length > 0) set(parsed);
		});
	}

	return {
		subscribe,
		set,
		update,
		reset: () => set([...roles]),
	};
}

export const selectedRoles = createSelectedRolesStore();

const browser = typeof window !== 'undefined' && typeof localStorage !== 'undefined';

// Todas las claves llevan este prefijo para no chocar con otros simuladores
// (p. ej. Diseño Industrial) publicados en el mismo dominio.
const PREFIX = 'arq2026_';
const VERSION_KEY = `${PREFIX}app_version`;
const CURRENT_VERSION = '1.0'; // Incrementar cuando cambie el formato o las reglas

function safeGet(key: string): string | null {
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
	}
}

function safeSet(key: string, value: string) {
	try {
		localStorage.setItem(key, value);
	} catch {
		/* almacenamiento no disponible */
	}
}

let versionChecked = false;

function checkAndMigrateVersion() {
	if (!browser || versionChecked) return;
	versionChecked = true;

	const storedVersion = safeGet(VERSION_KEY);
	if (storedVersion !== CURRENT_VERSION) {
		// Formato nuevo o distinto: se descartan los datos guardados de este simulador.
		try {
			Object.keys(localStorage)
				.filter((k) => k.startsWith(PREFIX))
				.forEach((k) => localStorage.removeItem(k));
		} catch {
			/* noop */
		}
		safeSet(VERSION_KEY, CURRENT_VERSION);
	}
}

export class LocalStore<T> {
	value = $state<T>() as T;
	key: string;

	constructor(key: string, initial: T) {
		this.key = PREFIX + key;
		this.value = initial;

		if (browser) {
			checkAndMigrateVersion();
			const saved = safeGet(this.key);
			if (saved) {
				try {
					// Se mezcla con el valor inicial para tolerar materias nuevas.
					const parsed = JSON.parse(saved);
					this.value =
						initial && typeof initial === 'object' && !Array.isArray(initial)
							? { ...initial, ...parsed }
							: parsed;
				} catch {
					this.value = initial;
				}
			}
		}

		$effect(() => {
			if (browser) safeSet(this.key, JSON.stringify(this.value));
		});
	}
}

export function localStore<T>(key: string, initial: T) {
	return new LocalStore(key, initial);
}

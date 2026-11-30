const browser = typeof window !== 'undefined' && typeof localStorage !== 'undefined';

const CURRENT_VERSION = '2.0'; // Increment when rules change

function checkAndMigrateVersion() {
  if (!browser) return;
  
  const storedVersion = localStorage.getItem('app_version');
  
  if (storedVersion && storedVersion !== CURRENT_VERSION) {
    migrateOldData(storedVersion);
    console.log(`App upgraded from v${storedVersion} to v${CURRENT_VERSION}`);
  } else if (!storedVersion) {
    console.log(`First run - initializing app version ${CURRENT_VERSION}`);
  }
  
  localStorage.setItem('app_version', CURRENT_VERSION);
}

function migrateOldData(oldVersion: string) {
  console.log(`Migrating from version ${oldVersion} to ${CURRENT_VERSION}`);
  
  // Add migration logic for each version transition
  if (oldVersion === '1.0' || oldVersion === '1.1') {
    // Clear old data when rules change significantly
    localStorage.removeItem('subjects');
    localStorage.removeItem('plans');
    console.log('Cleared legacy subject data due to rule changes');
  }
  
  // Add future migrations here as needed
  // if (oldVersion === '2.0') {
  //   // Migrate from 2.0 to 3.0
  // }
}

export class LocalStore<T> {
  value = $state<T>();
  key: string;

  constructor(key: string, initial: T) {
    this.key = key;
    this.value = initial;

    if (browser) {
      // Check version on first initialization
      checkAndMigrateVersion();
      
      const saved = localStorage.getItem(key);
      if (saved) this.value = this.deserialize(saved);
    }

    // Persist on change
    $effect(() => {
      if (this.value !== undefined) {
        localStorage.setItem(this.key, this.serialize(this.value));
      } else {
        localStorage.removeItem(this.key);
      }
    });
  }

  serialize(value: T): string {
    return JSON.stringify(value);
  }

  deserialize(item: string): T {
    return JSON.parse(item);
  }
}

export function localStore<T>(key: string, initial: T) {
  return new LocalStore(key, initial);
}
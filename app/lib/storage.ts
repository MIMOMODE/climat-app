// Client-side storage utilities for persisting app data

export function saveToStorage(key: string, data: any): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(`app_${key}`, JSON.stringify(data));
  }
}

export function getFromStorage<T>(key: string, defaultValue?: T): T | null {
  if (typeof window !== 'undefined') {
    try {
      const item = localStorage.getItem(`app_${key}`);
      return item ? JSON.parse(item) : defaultValue || null;
    } catch {
      return defaultValue || null;
    }
  }
  return null;
}

export function removeFromStorage(key: string): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(`app_${key}`);
  }
}

export function clearAllStorage(): void {
  if (typeof window !== 'undefined') {
    const keys = Object.keys(localStorage).filter(k => k.startsWith('app_'));
    keys.forEach(key => localStorage.removeItem(key));
  }
}

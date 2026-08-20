/**
 * Utility functions for reading and writing cookies securely in the browser.
 */

export function setCookie(name: string, value: string, days: number = 90): void {
  try {
    const encodedValue = encodeURIComponent(value);
    const maxAge = days * 24 * 60 * 60;
    // Set cookie with SameSite=Strict and path=/
    document.cookie = `${encodeURIComponent(name)}=${encodedValue}; max-age=${maxAge}; path=/; SameSite=Strict`;
  } catch (err) {
    console.error('Failed to set cookie:', err);
  }
}

export function getCookie(name: string): string | null {
  try {
    const target = `${encodeURIComponent(name)}=`;
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
      cookie = cookie.trim();
      if (cookie.startsWith(target)) {
        return decodeURIComponent(cookie.substring(target.length));
      }
    }
  } catch (err) {
    console.error('Failed to get cookie:', err);
  }
  return null;
}

export function deleteCookie(name: string): void {
  try {
    document.cookie = `${encodeURIComponent(name)}=; max-age=0; path=/; SameSite=Strict`;
  } catch (err) {
    console.error('Failed to delete cookie:', err);
  }
}

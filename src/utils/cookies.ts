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
    const encName = encodeURIComponent(name);
    const expires = 'expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0';
    const paths = [
      '/',
      '',
      window.location.pathname,
      window.location.pathname.replace(/\/+$/, ''),
      window.location.pathname + '/',
    ];
    const host = window.location.hostname;
    const domains = ['', host, '.' + host];
    if (host && host.includes('.')) {
      const parts = host.split('.');
      if (parts.length > 2) {
        domains.push('.' + parts.slice(-2).join('.'));
      }
    }

    paths.forEach((p) => {
      domains.forEach((d) => {
        const domAttr = d ? `; domain=${d}` : '';
        document.cookie = `${encName}=; ${expires}; path=${p}${domAttr}; SameSite=Strict`;
        document.cookie = `${encName}=; ${expires}; path=${p}${domAttr}; SameSite=Lax`;
        document.cookie = `${encName}=; ${expires}; path=${p}${domAttr}`;
        document.cookie = `${name}=; ${expires}; path=${p}${domAttr}; SameSite=Strict`;
        document.cookie = `${name}=; ${expires}; path=${p}${domAttr}; SameSite=Lax`;
        document.cookie = `${name}=; ${expires}; path=${p}${domAttr}`;
      });
    });
  } catch (err) {
    console.error('Failed to delete cookie:', err);
  }
}

export function clearAllCookies(): void {
  try {
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
      const eqPos = cookie.indexOf('=');
      const name = (eqPos > -1 ? cookie.substring(0, eqPos) : cookie).trim();
      if (name) {
        deleteCookie(name);
      }
    }
  } catch (err) {
    console.error('Failed to clear cookies:', err);
  }
}

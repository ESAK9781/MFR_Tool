/**
 * Returns formatted military date strings adhering to Tongue & Quill.
 * e.g., "20 August 2026" or "20 Aug 26"
 */
export function getFormattedMilitaryDate(date: Date = new Date()): string {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const day = date.getDate();
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

/**
 * Returns DoD digital signature format timestamp:
 * e.g., "2026.08.20 14:23:45 -06'00'"
 */
export function getDoDCacTimestamp(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const s = String(date.getSeconds()).padStart(2, '0');

  // Timezone offset
  const offsetMinutes = date.getTimezoneOffset();
  const sign = offsetMinutes <= 0 ? '+' : '-';
  const absOffset = Math.abs(offsetMinutes);
  const offsetHours = String(Math.floor(absOffset / 60)).padStart(2, '0');
  const offsetMins = String(absOffset % 60).padStart(2, '0');

  return `${y}.${m}.${d} ${h}:${min}:${s} ${sign}${offsetHours}'${offsetMins}'`;
}

/**
 * Clean military name into DoD CAC format: e.g. "JOHN.Q.DOE.1234567890" or "FIRST.LAST"
 */
export function formatCacName(name: string): string {
  return name.trim().toUpperCase().replace(/\s+/g, '.');
}

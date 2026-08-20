/**
 * Sanitizes user input before sending to external AI models if PII redaction is active.
 */
export function sanitizeUserInput(text: string, enabled: boolean = true): string {
  if (!enabled) return text;
  
  let sanitized = text;

  // Redact Emails
  sanitized = sanitized.replace(/[\w\.-]+@[\w\.-]+\.\w+/gi, '[OFFICIAL EMAIL REDACTED]');

  // Redact Phone numbers & DSN formats (e.g. 719-333-1234, 333-1234, 123-456-7890)
  sanitized = sanitized.replace(/\b(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}\b/g, '[CONTACT NUMBER REDACTED]');

  // Redact potential SSN formats (XXX-XX-XXXX)
  sanitized = sanitized.replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[SSN REDACTED]');

  return sanitized;
}

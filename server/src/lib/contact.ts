/**
 * Cheap "does this contact look real" checks.
 *
 * Used when the owner removes a booking: a fake booking should not turn into a
 * WhatsApp or email to the fake number that was typed to place it. This is a
 * guess, not a verification, so the owner can always override it.
 */

const TEST_EMAIL_DOMAINS = new Set([
  'example.com',
  'example.in',
  'example.org',
  'test.com',
  'test.in',
  'localhost',
  'invalid',
  'mailinator.com',
  'tempmail.com',
  '10minutemail.com',
  'guerrillamail.com',
]);

function lastTenDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

/** Indian mobiles start 6-9. Numbers made of one or two digits, or a counting run, are typed to fill a form. */
export function looksRealPhone(phone: string | null | undefined): boolean {
  if (!phone) return false;
  const digits = lastTenDigits(phone);
  if (!/^[6-9]\d{9}$/.test(digits)) return false;
  if (new Set(digits).size <= 2) return false;

  const steps = new Set<number>();
  for (let index = 1; index < digits.length; index += 1) {
    steps.add(Number(digits[index]) - Number(digits[index - 1]));
  }
  if (steps.size === 1) return false;

  return true;
}

export function looksRealEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const trimmed = email.trim().toLowerCase();
  const parts = trimmed.split('@');
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (local.length === 0 || local.length > 64) return false;
  if (!/^[a-z0-9][a-z0-9._-]*$/.test(local)) return false;
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain)) return false;
  if (!/^[a-z]{2,}$/.test(domain.split('.').pop() ?? '')) return false;
  return !TEST_EMAIL_DOMAINS.has(domain);
}

export function contactLooksReal(phone: string | null | undefined, email: string | null | undefined): boolean {
  return looksRealPhone(phone) || looksRealEmail(email);
}

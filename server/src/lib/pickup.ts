/**
 * The pickup city as far as the pincode settles it.
 *
 * Only the Madurai range is claimed here, because that is the one the booking
 * form is built around. For anything else the city is left empty rather than
 * guessed, and the owner sets the real pickup city when confirming the job.
 */
export function pickupCityFromPincode(pincode: string): string {
  const digits = pincode.replace(/\D/g, '');
  if (/^625\d{3}$/.test(digits)) return 'Madurai';
  return '';
}

/**
 * Public pages show a masked registration. The series letters are kept so two
 * vehicles on the fleet cannot collapse to the same string, and the number is
 * hidden. The full plate belongs in the customer portal only, once a booking is
 * confirmed.
 */
export function maskPlate(plate: string): string {
  const parts = plate.trim().split(/\s+/);
  if (parts.length < 2) {
    return `${parts[0] ?? ''} ****`;
  }
  return [...parts.slice(0, -1), '****'].join(' ');
}

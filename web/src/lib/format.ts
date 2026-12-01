export function maskPlate(plate: string): string {
  const parts = plate.trim().split(/\s+/);
  if (parts.length < 2) return `${parts[0] ?? ''} ****`;
  return [...parts.slice(0, -1), '****'].join(' ');
}

export function shortDate(iso: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

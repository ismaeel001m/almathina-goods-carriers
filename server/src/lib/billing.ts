import crypto from 'node:crypto';
import { env } from '../env.js';
import type { BusinessProfile, Quote } from '../repo/types.js';

/** Escape one value for RFC 4180 CSV. A leading =, +, - or @ is quoted so Excel does not run it. */
function csvCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  let text = String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  if (/[",\r\n]/.test(text)) text = `"${text.replace(/"/g, '""')}"`;
  return text;
}

/** One row per booking, so every customer detail the site stores is in the file. */
export function customersCsv(quotes: Quote[]): string {
  const header = [
    'ref',
    'created_at',
    'customer_name',
    'phone',
    'email',
    'company',
    'customer_gstin',
    'pickup_pincode',
    'pickup_city',
    'drop_city',
    'goods_category',
    'description',
    'weight_kg',
    'distance_km',
    'freight',
    'labour',
    'gst',
    'total',
    'status',
    'payment_status',
    'advance_amount',
    'paid_at',
    'refunded_at',
    'verified_by_owner',
    'pickup_date',
    'deleted_at',
    'delete_reason',
  ];
  const rows = quotes.map((quote) =>
    [
      quote.ref,
      quote.createdAt,
      quote.customerName,
      quote.phone,
      quote.email ?? '',
      quote.company ?? '',
      quote.customerGstin ?? '',
      quote.pickupPincode,
      quote.pickupCity,
      quote.dropCity,
      quote.goodsCategory,
      quote.description,
      quote.weightKg,
      quote.distanceKm,
      quote.freight,
      quote.labour,
      quote.gst,
      quote.total,
      quote.status,
      quote.paymentStatus,
      quote.advanceAmount ?? '',
      quote.paidAt ?? '',
      quote.refundedAt ?? '',
      quote.verifiedByOwner ? 'yes' : 'no',
      quote.pickupDate ?? '',
      quote.deletedAt ?? '',
      quote.deleteReason ?? '',
    ]
      .map(csvCell)
      .join(','),
  );
  // The BOM makes Excel open Tamil names as UTF-8 instead of garbled text.
  return `\uFEFF${[header.join(','), ...rows].join('\r\n')}\r\n`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function rupees(value: number): string {
  return `Rs ${value.toLocaleString('en-IN')}`;
}

export interface BillFigures {
  advancePaid: number;
  balanceDue: number;
}

export function billFigures(quote: Quote): BillFigures {
  const advancePaid = quote.paymentStatus === 'paid' ? (quote.advanceAmount ?? 0) : 0;
  return { advancePaid, balanceDue: Math.max(0, quote.total - advancePaid) };
}

/** The itemised bill as plain text, used in email bodies and WhatsApp. */
export function billText(quote: Quote, profile: BusinessProfile, vehicleClass?: string | null): string {
  const { advancePaid, balanceDue } = billFigures(quote);
  const lines = [
    `${profile.englishName} — Bill for booking ${quote.ref}`,
    `Date: ${quote.createdAt.slice(0, 10)}`,
    `Customer: ${quote.customerName}`,
    `Route: ${quote.pickupCity || quote.pickupPincode} to ${quote.dropCity}`,
    vehicleClass ? `Vehicle: ${vehicleClass}` : `Vehicle: ${quote.vehicleId}`,
    `Goods: ${quote.goodsCategory}, ${quote.weightKg} kg, ${quote.distanceKm} km`,
    '',
    `Freight: ${rupees(quote.freight)}`,
    `Loading / labour: ${rupees(quote.labour)}`,
    `Subtotal: ${rupees(quote.subtotal)}`,
    `GST: ${rupees(quote.gst)}`,
    `Total: ${rupees(quote.total)}`,
    `Advance received: ${rupees(advancePaid)}`,
    `Balance on delivery: ${rupees(balanceDue)}`,
    '',
    `Questions? Call ${profile.phone1} or ${profile.phone2}.`,
  ];
  return lines.join('\n');
}

/** The same bill as a clean HTML email. */
export function billHtml(quote: Quote, profile: BusinessProfile, vehicleClass?: string | null): string {
  const { advancePaid, balanceDue } = billFigures(quote);
  const row = (label: string, value: string, strong = false) =>
    `<tr><td style="padding:6px 0;color:${strong ? '#16191D' : '#5C626A'}">${escapeHtml(label)}</td>` +
    `<td style="padding:6px 0;text-align:right;font-family:Consolas,monospace;color:#16191D;${
      strong ? 'font-weight:700' : ''
    }">${escapeHtml(value)}</td></tr>`;
  return `<!doctype html><html><body style="margin:0;padding:24px;background:#F8F7F4;font-family:Arial,Helvetica,sans-serif;color:#16191D">
<div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E6E3DC;border-radius:8px;padding:24px">
<p style="margin:0 0 4px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#A67C52">Bill</p>
<h1 style="margin:0 0 4px;font-size:20px">${escapeHtml(profile.englishName)}</h1>
<p style="margin:0 0 16px;font-size:13px;color:#5C626A">Booking <strong>${escapeHtml(quote.ref)}</strong> · ${escapeHtml(
    quote.createdAt.slice(0, 10),
  )}</p>
<p style="margin:0;font-size:13.5px"><strong>${escapeHtml(quote.customerName)}</strong><br>${escapeHtml(
    quote.pickupCity || quote.pickupPincode,
  )} to ${escapeHtml(quote.dropCity)}<br>${escapeHtml(vehicleClass || quote.vehicleId)} · ${escapeHtml(
    quote.goodsCategory,
  )} · ${quote.weightKg} kg · ${quote.distanceKm} km</p>
<table style="width:100%;margin-top:16px;border-collapse:collapse;font-size:13.5px;border-top:1px solid #E6E3DC">
${row('Freight', rupees(quote.freight))}
${row('Loading / labour', rupees(quote.labour))}
${row('Subtotal', rupees(quote.subtotal))}
${row('GST', rupees(quote.gst))}
${row('Total', rupees(quote.total), true)}
${row('Advance received', rupees(advancePaid))}
${row('Balance on delivery', rupees(balanceDue), true)}
</table>
<p style="margin:16px 0 0;font-size:12.5px;color:#5C626A">Questions? Call ${escapeHtml(profile.phone1)} or ${escapeHtml(
    profile.phone2,
  )}.</p>
</div></body></html>`;
}

export function reviewToken(ref: string): string {
  if (!env.reviewSecret) return '';
  return crypto.createHmac('sha256', env.reviewSecret).update(ref).digest('hex').slice(0, 32);
}

export function verifyReviewToken(ref: string, token: string): boolean {
  const expected = reviewToken(ref);
  if (!expected || !token) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(token.trim().toLowerCase());
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Public review page link, or empty when no secret is set (production without config). */
export function reviewUrl(ref: string): string {
  const token = reviewToken(ref);
  if (!token) return '';
  return `${env.publicSiteUrl}/review?ref=${encodeURIComponent(ref)}&t=${token}`;
}

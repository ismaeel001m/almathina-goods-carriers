import type { RateCard } from '../repo/types.js';

export interface PriceBreakdown {
  freight: number;
  labour: number;
  subtotal: number;
  gst: number;
  gstRate: number;
  total: number;
}

const GST_RATE = 0.05;

export function priceFor(
  rate: RateCard,
  distanceKm: number,
  loadingHelp: boolean,
  registeredForGst: boolean,
): PriceBreakdown {
  const freight = Math.max(rate.minCharge, Math.round(distanceKm * rate.perKm));
  const labour = loadingHelp ? rate.labourCharge : 0;
  const subtotal = freight + labour;
  const gst = registeredForGst ? Math.round(subtotal * GST_RATE) : 0;
  return {
    freight,
    labour,
    subtotal,
    gst,
    gstRate: registeredForGst ? 5 : 0,
    total: subtotal + gst,
  };
}

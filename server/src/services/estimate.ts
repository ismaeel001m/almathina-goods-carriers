import { AppError } from '../middleware/errors.js';
import { laneDistance } from '../lib/distance.js';
import { priceFor } from '../lib/pricing.js';
import { maskPlate } from '../lib/mask.js';
import { repo } from '../repo/index.js';
import type { RateCard, Vehicle } from '../repo/types.js';

export interface EstimateInput {
  pickupPincode: string;
  dropCity: string;
  vehicleId: string;
  weightKg: number;
  loadingHelp: boolean;
}

export interface EstimateResult {
  vehicle: Vehicle;
  rate: RateCard;
  distanceKm: number;
  distanceBasis: 'lane_table' | 'local';
  laneKnown: boolean;
  freight: number;
  labour: number;
  subtotal: number;
  gst: number;
  gstRate: number;
  total: number;
  gstRegistered: boolean;
  plateMasked: string;
}

export async function buildEstimate(input: EstimateInput): Promise<EstimateResult> {
  const payload = await repo().business();
  const vehicle = payload.vehicles.find((item) => item.id === input.vehicleId);
  if (!vehicle) {
    throw new AppError(400, 'vehicle_unavailable', 'That vehicle is not on the published fleet.');
  }
  if (!vehicle.rateClass) {
    throw new AppError(
      400,
      'vehicle_rate_missing',
      'That vehicle is quoted by phone, not instantly. Call 97900 51777 for a price.',
    );
  }
  const rate = payload.rates.find((item) => item.rateClass === vehicle.rateClass);
  if (!rate) {
    throw new AppError(400, 'rate_missing', 'No rate card is attached to that vehicle yet.');
  }
  if (vehicle.capacityKg !== null && input.weightKg > vehicle.capacityKg) {
    throw new AppError(
      400,
      'vehicle_too_small',
      `That vehicle carries ${vehicle.capacityKg} kg and your load is ${input.weightKg} kg. Pick a larger vehicle or split the load.`,
      { capacityKg: vehicle.capacityKg, weightKg: input.weightKg, vehicleId: vehicle.id },
    );
  }
  const distance = laneDistance(input.dropCity);
  const gstRegistered = Boolean(payload.profile.gstin);
  const price = priceFor(rate, distance.km, input.loadingHelp, gstRegistered);

  return {
    vehicle,
    rate,
    distanceKm: distance.km,
    distanceBasis: distance.basis,
    laneKnown: distance.known,
    freight: price.freight,
    labour: price.labour,
    subtotal: price.subtotal,
    gst: price.gst,
    gstRate: price.gstRate,
    total: price.total,
    gstRegistered,
    plateMasked: maskPlate(vehicle.plate),
  };
}

const LANES: Record<string, number> = {
  madurai: 15,
  chennai: 462,
  bengaluru: 435,
  bangalore: 435,
  coimbatore: 213,
  trichy: 130,
  tiruchirappalli: 130,
  tirunelveli: 150,
  rameswaram: 170,
  kanyakumari: 245,
  salem: 160,
  hosur: 400,
  thanjavur: 145,
  dindigul: 65,
  theni: 80,
  virudhunagar: 55,
  sivakasi: 75,
  karur: 130,
  erode: 160,
  vellore: 355,
  pondicherry: 330,
  puducherry: 330,
  hyderabad: 900,
  kochi: 280,
  ernakulam: 280,
  tirupati: 480,
};

const LOCAL_KM = 15;

export interface DistanceResult {
  km: number;
  basis: 'lane_table' | 'local';
  known: boolean;
}

export function laneDistance(dropCity: string): DistanceResult {
  const key = dropCity.trim().toLowerCase();
  const km = LANES[key];
  if (km === undefined) {
    return { km: LOCAL_KM, basis: 'local', known: false };
  }
  if (km === LOCAL_KM) {
    return { km, basis: 'local', known: true };
  }
  return { km, basis: 'lane_table', known: true };
}

export const SERVED_CITIES = Object.keys(LANES);

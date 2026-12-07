export const AIRPORT_COORDINATES = {
  CDG: [49.0097, 2.5479],
  ORY: [48.7233, 2.3794],
  BVA: [49.4544, 2.1128],
  LYS: [45.7256, 5.0811],
  MRS: [43.4393, 5.2214],
  NCE: [43.6584, 7.2159],
  TLS: [43.6293, 1.3638],
  BOD: [44.8283, -0.7156],
  NTE: [47.1532, -1.6108],
  LIL: [50.5636, 3.0869],
  SXB: [48.5383, 7.6282],
  BSL: [47.59, 7.5292],
  RNS: [48.0695, -1.7348],
  MPL: [43.5762, 3.963],
  AJA: [41.9236, 8.8029],
  BIA: [42.5528, 9.4837],
  RUN: [-20.8871, 55.5103],
  PTP: [16.2653, -61.5518],
  FDF: [14.591, -61.0032],
  LHR: [51.47, -0.4543],
  LGW: [51.1537, -0.1821],
  AMS: [52.3105, 4.7683],
  BRU: [50.9014, 4.4844],
  FRA: [50.0379, 8.5622],
  MUC: [48.3538, 11.7861],
  BER: [52.3667, 13.5033],
  MAD: [40.4983, -3.5676],
  BCN: [41.2974, 2.0833],
  LIS: [38.7742, -9.1342],
  OPO: [41.2481, -8.6814],
  FCO: [41.8003, 12.2389],
  MXP: [45.6306, 8.7281],
  VCE: [45.5053, 12.3519],
  ZRH: [47.4582, 8.5555],
  GVA: [46.2381, 6.1089],
  VIE: [48.1103, 16.5697],
  PRG: [50.1008, 14.26],
  WAW: [52.1657, 20.9671],
  CPH: [55.618, 12.6508],
  OSL: [60.1939, 11.1004],
  ARN: [59.6519, 17.9186],
  HEL: [60.3172, 24.9633],
  DUB: [53.4213, -6.2701],
  ATH: [37.9364, 23.9445],
  IST: [41.2753, 28.7519],
  CMN: [33.3675, -7.59],
  RAK: [31.6069, -8.0363],
  TUN: [36.851, 10.2272],
  ALG: [36.691, 3.2154],
  CAI: [30.1219, 31.4056],
  JNB: [-26.1392, 28.246],
  DXB: [25.2532, 55.3657],
  DOH: [25.2731, 51.6081],
  JFK: [40.6413, -73.7781],
  EWR: [40.6895, -74.1745],
  BOS: [42.3656, -71.0096],
  IAD: [38.9531, -77.4565],
  ORD: [41.9742, -87.9073],
  ATL: [33.6407, -84.4277],
  MIA: [25.7959, -80.287],
  LAX: [33.9416, -118.4085],
  SFO: [37.6213, -122.379],
  SEA: [47.4502, -122.3088],
  YUL: [45.4657, -73.7455],
  YYZ: [43.6777, -79.6248],
  MEX: [19.4361, -99.0719],
  GRU: [-23.4356, -46.4731],
  EZE: [-34.8222, -58.5358],
  BOG: [4.7016, -74.1469],
  HND: [35.5494, 139.7798],
  NRT: [35.772, 140.3929],
  ICN: [37.4602, 126.4407],
  SIN: [1.3644, 103.9915],
  BKK: [13.69, 100.7501],
  HKG: [22.308, 113.9185],
  SYD: [-33.9399, 151.1753],
};

function haversine(lat1, lon1, lat2, lon2) {
  const toRad = (value) => (value * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function nearestAirport(latitude, longitude, coordinates = AIRPORT_COORDINATES) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  let best = null;
  let bestDistance = Infinity;
  for (const [code, position] of Object.entries(coordinates)) {
    const distance = haversine(latitude, longitude, position[0], position[1]);
    if (distance < bestDistance) {
      best = code;
      bestDistance = distance;
    }
  }
  return best;
}

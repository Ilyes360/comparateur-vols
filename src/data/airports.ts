export type Airport = {
  code: string;
  city: string;
  name: string;
  country: string;
};

export const AIRPORTS: Airport[] = [
  { code: 'CDG', city: 'Paris', name: 'Charles de Gaulle', country: 'France' },
  { code: 'ORY', city: 'Paris', name: 'Orly', country: 'France' },
  { code: 'BVA', city: 'Paris', name: 'Beauvais', country: 'France' },
  { code: 'LYS', city: 'Lyon', name: 'Saint-Exupéry', country: 'France' },
  { code: 'MRS', city: 'Marseille', name: 'Provence', country: 'France' },
  { code: 'NCE', city: 'Nice', name: 'Côte d’Azur', country: 'France' },
  { code: 'TLS', city: 'Toulouse', name: 'Blagnac', country: 'France' },
  { code: 'BOD', city: 'Bordeaux', name: 'Mérignac', country: 'France' },
  { code: 'NTE', city: 'Nantes', name: 'Atlantique', country: 'France' },
  { code: 'LIL', city: 'Lille', name: 'Lesquin', country: 'France' },
  { code: 'SXB', city: 'Strasbourg', name: 'Entzheim', country: 'France' },
  { code: 'BSL', city: 'Bâle-Mulhouse', name: 'EuroAirport', country: 'France' },
  { code: 'RNS', city: 'Rennes', name: 'Saint-Jacques', country: 'France' },
  { code: 'MPL', city: 'Montpellier', name: 'Méditerranée', country: 'France' },
  { code: 'AJA', city: 'Ajaccio', name: 'Napoléon Bonaparte', country: 'France' },
  { code: 'BIA', city: 'Bastia', name: 'Poretta', country: 'France' },
  { code: 'RUN', city: 'Saint-Denis', name: 'Roland Garros', country: 'La Réunion' },
  { code: 'PTP', city: 'Pointe-à-Pitre', name: 'Le Raizet', country: 'Guadeloupe' },
  { code: 'FDF', city: 'Fort-de-France', name: 'Aimé Césaire', country: 'Martinique' },
  { code: 'LHR', city: 'Londres', name: 'Heathrow', country: 'Royaume-Uni' },
  { code: 'LGW', city: 'Londres', name: 'Gatwick', country: 'Royaume-Uni' },
  { code: 'AMS', city: 'Amsterdam', name: 'Schiphol', country: 'Pays-Bas' },
  { code: 'BRU', city: 'Bruxelles', name: 'Zaventem', country: 'Belgique' },
  { code: 'FRA', city: 'Francfort', name: 'Francfort', country: 'Allemagne' },
  { code: 'MUC', city: 'Munich', name: 'Munich', country: 'Allemagne' },
  { code: 'BER', city: 'Berlin', name: 'Brandebourg', country: 'Allemagne' },
  { code: 'MAD', city: 'Madrid', name: 'Barajas', country: 'Espagne' },
  { code: 'BCN', city: 'Barcelone', name: 'El Prat', country: 'Espagne' },
  { code: 'LIS', city: 'Lisbonne', name: 'Humberto Delgado', country: 'Portugal' },
  { code: 'OPO', city: 'Porto', name: 'Francisco Sá Carneiro', country: 'Portugal' },
  { code: 'FCO', city: 'Rome', name: 'Fiumicino', country: 'Italie' },
  { code: 'MXP', city: 'Milan', name: 'Malpensa', country: 'Italie' },
  { code: 'VCE', city: 'Venise', name: 'Marco Polo', country: 'Italie' },
  { code: 'ZRH', city: 'Zurich', name: 'Zurich', country: 'Suisse' },
  { code: 'GVA', city: 'Genève', name: 'Genève', country: 'Suisse' },
  { code: 'VIE', city: 'Vienne', name: 'Schwechat', country: 'Autriche' },
  { code: 'PRG', city: 'Prague', name: 'Václav Havel', country: 'Tchéquie' },
  { code: 'WAW', city: 'Varsovie', name: 'Chopin', country: 'Pologne' },
  { code: 'CPH', city: 'Copenhague', name: 'Kastrup', country: 'Danemark' },
  { code: 'OSL', city: 'Oslo', name: 'Gardermoen', country: 'Norvège' },
  { code: 'ARN', city: 'Stockholm', name: 'Arlanda', country: 'Suède' },
  { code: 'HEL', city: 'Helsinki', name: 'Vantaa', country: 'Finlande' },
  { code: 'DUB', city: 'Dublin', name: 'Dublin', country: 'Irlande' },
  { code: 'ATH', city: 'Athènes', name: 'Elefthérios Venizélos', country: 'Grèce' },
  { code: 'IST', city: 'Istanbul', name: 'Istanbul', country: 'Turquie' },
  { code: 'CMN', city: 'Casablanca', name: 'Mohammed V', country: 'Maroc' },
  { code: 'RAK', city: 'Marrakech', name: 'Ménara', country: 'Maroc' },
  { code: 'TUN', city: 'Tunis', name: 'Carthage', country: 'Tunisie' },
  { code: 'ALG', city: 'Alger', name: 'Houari Boumédiène', country: 'Algérie' },
  { code: 'CAI', city: 'Le Caire', name: 'Le Caire', country: 'Égypte' },
  { code: 'JNB', city: 'Johannesburg', name: 'O. R. Tambo', country: 'Afrique du Sud' },
  { code: 'DXB', city: 'Dubaï', name: 'Dubaï', country: 'Émirats arabes unis' },
  { code: 'DOH', city: 'Doha', name: 'Hamad', country: 'Qatar' },
  { code: 'JFK', city: 'New York', name: 'John F. Kennedy', country: 'États-Unis' },
  { code: 'EWR', city: 'New York', name: 'Newark', country: 'États-Unis' },
  { code: 'BOS', city: 'Boston', name: 'Logan', country: 'États-Unis' },
  { code: 'IAD', city: 'Washington', name: 'Dulles', country: 'États-Unis' },
  { code: 'ORD', city: 'Chicago', name: 'O’Hare', country: 'États-Unis' },
  { code: 'ATL', city: 'Atlanta', name: 'Hartsfield-Jackson', country: 'États-Unis' },
  { code: 'MIA', city: 'Miami', name: 'Miami', country: 'États-Unis' },
  { code: 'LAX', city: 'Los Angeles', name: 'Los Angeles', country: 'États-Unis' },
  { code: 'SFO', city: 'San Francisco', name: 'San Francisco', country: 'États-Unis' },
  { code: 'SEA', city: 'Seattle', name: 'SeaTac', country: 'États-Unis' },
  { code: 'YUL', city: 'Montréal', name: 'Trudeau', country: 'Canada' },
  { code: 'YYZ', city: 'Toronto', name: 'Pearson', country: 'Canada' },
  { code: 'MEX', city: 'Mexico', name: 'Benito Juárez', country: 'Mexique' },
  { code: 'GRU', city: 'São Paulo', name: 'Guarulhos', country: 'Brésil' },
  { code: 'EZE', city: 'Buenos Aires', name: 'Ezeiza', country: 'Argentine' },
  { code: 'BOG', city: 'Bogota', name: 'El Dorado', country: 'Colombie' },
  { code: 'HND', city: 'Tokyo', name: 'Haneda', country: 'Japon' },
  { code: 'NRT', city: 'Tokyo', name: 'Narita', country: 'Japon' },
  { code: 'ICN', city: 'Séoul', name: 'Incheon', country: 'Corée du Sud' },
  { code: 'SIN', city: 'Singapour', name: 'Changi', country: 'Singapour' },
  { code: 'BKK', city: 'Bangkok', name: 'Suvarnabhumi', country: 'Thaïlande' },
  { code: 'HKG', city: 'Hong Kong', name: 'Hong Kong', country: 'Hong Kong' },
  { code: 'SYD', city: 'Sydney', name: 'Kingsford Smith', country: 'Australie' },
];

function fold(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

export function airportByCode(code: string) {
  return AIRPORTS.find((airport) => airport.code === code) ?? null;
}

export function searchAirports(query: string) {
  const needle = fold(query.trim());
  if (!needle) return AIRPORTS;
  return AIRPORTS.filter((airport) => {
    const haystack = fold(`${airport.city} ${airport.name} ${airport.code} ${airport.country}`);
    return haystack.includes(needle);
  });
}

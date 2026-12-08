export function fold(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

export function searchAirports(airports, query) {
  const needle = fold(query.trim());
  if (!needle) return airports;
  return airports.filter((airport) => {
    const haystack = fold(`${airport.city} ${airport.name} ${airport.code} ${airport.country}`);
    return haystack.includes(needle);
  });
}

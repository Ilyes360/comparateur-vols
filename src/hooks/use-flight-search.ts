import { useQuery } from '@tanstack/react-query';

import type { FlightSearch } from '@/domain/contract';
import { fetchFlights } from '@/lib/api';

export function useFlightSearch(search: FlightSearch | null) {
  return useQuery({
    queryKey: ['flights', search],
    queryFn: () => fetchFlights(search as FlightSearch),
    enabled: search !== null,
    staleTime: 5 * 60 * 1000,
  });
}

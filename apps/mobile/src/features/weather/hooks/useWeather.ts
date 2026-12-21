import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { usePreferences } from '@/features/preferences';

import { askForLocation, fetchForecast, locationAccess } from '../api/weatherApi';

export function useLocationAccess() {
  return useQuery({ queryKey: ['weather', 'access'], queryFn: locationAccess, staleTime: 60_000 });
}

export function useAskForLocation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: askForLocation,
    onSuccess: (access) => client.setQueryData(['weather', 'access'], access),
  });
}

export function useWeather() {
  const unit = usePreferences((s) => s.tempUnit);
  const access = useLocationAccess();
  return useQuery({
    queryKey: ['weather', 'forecast', unit],
    queryFn: () => fetchForecast(unit),
    enabled: access.data === 'granted',
    staleTime: 15 * 60_000,
  });
}

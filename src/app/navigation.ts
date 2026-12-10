import type { IconName } from '../components/ui';

export const routes = [
  ['home', 'home', 'Overview', 'खेत की स्थिति'], ['soil', 'grass', 'Soil', 'मिट्टी'],
  ['weather', 'partly_cloudy_day', 'Weather', 'मौसम'], ['agri', 'auto_awesome', 'Agri AI', 'एग्री एआई'],
  ['history', 'history', 'History', 'पुरानी रीडिंग'], ['rover', 'smart_toy', 'Rover', 'रोवर'],
  ['crops', 'eco', 'Crops', 'फसलें'], ['irrigation', 'water_drop', 'Irrigation', 'सिंचाई'],
  ['market', 'storefront', 'Market', 'बाज़ार'], ['transport', 'local_shipping', 'Transport', 'परिवहन'],
  ['settings', 'settings', 'Settings', 'सेटिंग'],
] as const satisfies readonly (readonly [string, IconName, string, string])[];

export type NavRoute = typeof routes[number];
export type Route = NavRoute[0];
export const primaryRoutes: Route[] = ['home', 'soil', 'agri'];

export const agriLiveHash = '#agri-live';

export function readRoute(hash = location.hash): Route {
  if (hash === agriLiveHash) return 'agri';
  const route = routes.find(([id]) => id === hash.slice(1));
  return route?.[0] ?? (new URLSearchParams(location.search).has('agri') ? 'agri' : 'home');
}

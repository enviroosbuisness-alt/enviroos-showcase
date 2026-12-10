type PostOffice = { Name?: string; District?: string; State?: string };
type Place = { name: string; admin1?: string; latitude: number; longitude: number; country_code: string };
type Daily = {
  time: string[];
  temperature_2m_max?: (number | null)[];
  temperature_2m_min?: (number | null)[];
  precipitation_probability_max?: (number | null)[];
  weather_code?: (number | null)[];
};

export type ForecastDay = { date: string; high: number | null; low: number | null; rain: number | null; code: number | null };
export type Forecast = { location: string; state: string; days: ForecastDay[] };

async function fetchJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('Forecast unavailable');
  return response.json();
}

function available(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export async function loadForecast(pin: string, signal: AbortSignal): Promise<Forecast> {
  if (!/^[1-9][0-9]{5}$/.test(pin)) throw new Error('Invalid PIN code');
  const postal = await fetchJson<{ PostOffice?: PostOffice[] }[]>(`https://api.postalpincode.in/pincode/${pin}`, signal);
  const office = postal[0]?.PostOffice?.[0];
  const district = office?.District?.trim();
  if (!district) throw new Error('PIN code not found');

  const query = new URLSearchParams({ name: district, count: '10', countryCode: 'IN', language: 'en' });
  const places = await fetchJson<{ results?: Place[] }>(`https://geocoding-api.open-meteo.com/v1/search?${query}`, signal);
  const candidates = (places.results ?? []).filter(place => place.country_code === 'IN' &&
    Number.isFinite(place.latitude) && Number.isFinite(place.longitude));
  const state = office?.State?.trim();
  const point = candidates.find(place => state && place.admin1?.toLowerCase() === state.toLowerCase()) ?? candidates[0];
  if (!point) throw new Error('Location not found');

  const options = new URLSearchParams({
    latitude: String(point.latitude), longitude: String(point.longitude), timezone: 'Asia/Kolkata',
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code', forecast_days: '5',
  });
  const { daily } = await fetchJson<{ daily?: Daily }>(`https://api.open-meteo.com/v1/forecast?${options}`, signal);
  if (!Array.isArray(daily?.time) || !daily.time.length) throw new Error('Forecast unavailable');
  const days = daily.time.slice(0, 5).map((date, index) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date))) throw new Error('Invalid forecast date');
    const rain = available(daily.precipitation_probability_max?.[index]);
    return {
      date, high: available(daily.temperature_2m_max?.[index]), low: available(daily.temperature_2m_min?.[index]),
      rain: rain !== null && rain >= 0 && rain <= 100 ? rain : null, code: available(daily.weather_code?.[index]),
    };
  });
  return { location: point.name || district, state: point.admin1 || state || '', days };
}

import { readStored } from '../../app/storage';
import type { Reading } from '../../domain/readings';

export type CloudSettings = { url: string; anonKey: string; table: string; intervalMin: number; enabled: boolean };
export const cloudKey = 'enviroos.supabase.config';
export function cloudSettings(): CloudSettings {
  return { url: '', anonKey: '', table: 'sensor_readings', intervalMin: 15, enabled: true, ...readStored(cloudKey, {}) };
}
type Row = { recorded_at: string; moisture: number | null; temp_c: number | null; pressure_hpa: number | null } &
  Pick<Reading, 'lux' | 'ph' | 'n' | 'p' | 'k'>;
function endpoint(config: CloudSettings) {
  const base = new URL(config.url);
  if (base.protocol !== 'https:' || !/^[a-z_][a-z0-9_]*$/i.test(config.table)) throw new Error('Invalid cloud configuration');
  return new URL(`/rest/v1/${config.table}`, base);
}
function headers(config: CloudSettings) {
  return { apikey: config.anonKey, Authorization: 'Bearer ' + config.anonKey };
}
export async function loadCloudHistory(config: CloudSettings, device: string, signal: AbortSignal): Promise<Reading[]> {
  const url = endpoint(config);
  url.search = new URLSearchParams({ device_id: 'eq.' + device, order: 'recorded_at.desc', limit: '48' }).toString();
  const response = await fetch(url, { headers: headers(config), signal });
  if (!response.ok) throw new Error('Cloud history unavailable');
  const rows: Row[] = await response.json();
  return rows.map(row => ({ timestamp: Date.parse(row.recorded_at), moisture: row.moisture, temp: row.temp_c,
    pressure: row.pressure_hpa, lux: row.lux, ph: row.ph, n: row.n, p: row.p, k: row.k })).reverse();
}
export async function saveCloudReading(config: CloudSettings, device: string, reading: Reading, signal: AbortSignal) {
  const response = await fetch(endpoint(config), {
    signal, method: 'POST', headers: { ...headers(config), 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({ device_id: device, recorded_at: new Date(reading.timestamp).toISOString(),
      moisture: reading.moisture, temp_c: reading.temp, pressure_hpa: reading.pressure, lux: reading.lux,
      ph: reading.ph, n: reading.n, p: reading.p, k: reading.k }),
  });
  if (!response.ok) throw new Error('Cloud reading not saved');
}

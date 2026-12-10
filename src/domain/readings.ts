export type Reading = {
  timestamp: number; moisture: number | null; temp: number | null;
  lux: number | null; pressure: number | null; ph: number | null;
  n: number | null; p: number | null; k: number | null;
};

const record = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null ? value as Record<string, unknown> : {};

const number = (value: unknown) => {
  if (typeof value !== 'number' && (typeof value !== 'string' || value.trim() === '')) return null;
  const converted = Number(value);
  return Number.isFinite(converted) ? converted : null;
};

function block(value: unknown) {
  const fields = record(value);
  return fields.ok === false ? {} : fields;
}

export function parseReading(payload: unknown, device: string, timestamp = Date.now()): Reading | null {
  const root = record(payload);
  if (!Object.keys(root).length || (root.device && String(root.device).toUpperCase() !== device)) return null;
  const npk = block(root.npk);
  const bmp = block(root.bmp280);
  const raw = block(root.soil_analog).raw;
  const channels = Array.isArray(raw) ? raw.map(number).filter(value => value !== null) : [];
  const calibrated = channels.map(value => Math.max(0, Math.min(100, (3500 - value) / 2300 * 100)));
  return {
    timestamp, moisture: number(npk.moisture_pct) ?? (calibrated.length ? calibrated.reduce((a, b) => a + b, 0) / calibrated.length : null),
    temp: number(bmp.temperature_c) ?? number(npk.temperature_c),
    lux: number(block(root.bh1750).lux), pressure: number(bmp.pressure_hpa),
    ph: number(npk.ph), n: number(npk.n_mgkg), p: number(npk.p_mgkg), k: number(npk.k_mgkg),
  };
}

export function demoReading(timestamp: number): Reading {
  return { timestamp, moisture: 28, temp: 31, lux: 23500, pressure: 1008, ph: 6.7, n: 78, p: 32, k: 95 };
}

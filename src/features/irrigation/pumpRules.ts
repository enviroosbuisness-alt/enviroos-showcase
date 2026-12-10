import type { Reading } from '../../domain/readings';

export type PumpRules = {
  mode: 'auto' | 'manual';
  startBelow: number;
  stopAbove: number;
  tempAbove: number | null;
  luxAbove: number | null;
  maxRunMin: number;
  dryWaitSec: number;
};
export type PumpReadings = Pick<Reading, 'moisture' | 'temp' | 'lux'>;
export type Run = { startedAt: number; moisture: number };
export type Reason = 'manual-start' | 'manual-stop' | 'dry-soil' | 'heat' | 'light' | 'target' | 'runtime' | 'no-rise' | 'no-reading';
export type Decision = { action: 'start' | 'stop'; reason: Reason } | null;

export const defaultRules: PumpRules = {
  mode: 'auto', startBelow: 15, stopAbove: 25, tempAbove: null, luxAbove: null, maxRunMin: 30, dryWaitSec: 300,
};

const limits = {
  startBelow: [5, 80],
  stopAbove: [10, 90],
  tempAbove: [-20, 65],
  luxAbove: [1, 250000],
  maxRunMin: [1, 180],
  dryWaitSec: [15, 7200],
} as const;

type NumericRule = keyof typeof limits;
export const ruleLimits = limits;

export function validRules(rules: PumpRules) {
  return (rules.mode === 'auto' || rules.mode === 'manual') && rules.startBelow < rules.stopAbove &&
    (Object.keys(limits) as NumericRule[]).every(key => {
      const value = rules[key];
      const [min, max] = limits[key];
      if ((key === 'tempAbove' || key === 'luxAbove') && value === null) return true;
      if ((key === 'dryWaitSec' || key === 'luxAbove') && !Number.isInteger(value)) return false;
      return value !== null && Number.isFinite(value) && value >= min && value <= max;
    });
}

export function pumpDecision(reading: PumpReadings | null, run: Run | null, rules: PumpRules, now: number,
  automatic: boolean): Decision {
  const moisture = reading?.moisture;
  if (moisture == null || !Number.isFinite(moisture)) return run ? { action: 'stop', reason: 'no-reading' } : null;
  if (run) {
    const elapsed = now - run.startedAt;
    if (elapsed >= rules.maxRunMin * 60_000) return { action: 'stop', reason: 'runtime' };
    if (elapsed >= rules.dryWaitSec * 1_000 && moisture <= run.moisture + .5) return { action: 'stop', reason: 'no-rise' };
    return automatic && moisture >= rules.stopAbove ? { action: 'stop', reason: 'target' } : null;
  }
  if (!automatic || moisture >= rules.stopAbove) return null;
  if (moisture <= rules.startBelow) return { action: 'start', reason: 'dry-soil' };
  if (rules.tempAbove !== null && reading?.temp != null && reading.temp >= rules.tempAbove) return { action: 'start', reason: 'heat' };
  if (rules.luxAbove !== null && reading?.lux != null && reading.lux >= rules.luxAbove) return { action: 'start', reason: 'light' };
  return null;
}

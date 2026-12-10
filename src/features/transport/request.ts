import { loadKinds, trucks } from './catalog';

export type Kind = keyof typeof loadKinds;
export type Truck = typeof trucks[number];
export type TransportRequest = {
  id: string; truckId: string; kind: Kind; quantity: number; pickup: string; destination: string;
  crop: string; date: string; contactName: string; phone: string; status: string; createdAt: number;
};

const units: Record<Kind, [string, string]> = {
  loose: ['tonnes', 'टन'], sacks: ['sacks', 'बोरे'], crates: ['crates', 'पेटियाँ'], bulky: ['kg', 'किलो'],
};
const vehicleNames: Record<string, [string, string]> = {
  pickup: ['Pickup', 'पिकअप'], rigid: ['6-wheel truck', '6 पहियों वाला ट्रक'],
  heavy: ['Multi-axle truck', 'मल्टी-एक्सल ट्रक'], hopper: ['Grain hopper', 'अनाज हॉपर'],
  semi: ['Semi-trailer', 'सेमी-ट्रेलर'],
};

export function unitNames(kind: Kind) { return units[kind] ?? ['', '']; }
export function truckNames(truck: Truck): [string, string] { return vehicleNames[truck.id] ?? [truck.name, truck.name]; }
export function capacityFor(truck: Truck, kind: Kind) { return Number(truck.rows[kind]?.[2] ?? 0); }
export function wholeUnits(kind: Kind) { return kind === 'sacks' || kind === 'crates'; }
export function today() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

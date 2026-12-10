import type { ReactNode } from 'react';

type VehicleDrawing = { body: ReactNode; wheels: number[] };

const drawings = new Map<string, VehicleDrawing>([
  ['pickup', {
    body: <>
      <path d="M10 22h24v-7h13l9 8h5v9H10Z" fill="#90ae68" />
      <path d="M36 17h10l6 6H36Z" fill="#ebf3dc" />
      <path d="M13 22h17m6 5h3" />
    </>,
    wheels: [20, 51],
  }],
  ['rigid', {
    body: <>
      <path d="M7 13h34v17H7Z" fill="#b5c777" />
      <path d="M41 17h12l8 8v7H9v-2h32Z" fill="#83a45f" />
      <path d="M45 20h7l5 5H45Z" fill="#ebf3dc" />
      <path d="M12 18h24m-24 6h24" stroke="#6c894e" />
    </>,
    wheels: [17, 24, 52],
  }],
  ['heavy', {
    body: <>
      <path d="M5 12h43v18H5Z" fill="#a6bd70" />
      <path d="M48 17h10l7 8v7H7v-2h41Z" fill="#7fa258" />
      <path d="M51 20h6l5 5H51Z" fill="#ebf3dc" />
      <path d="M12 15v12m9-12v12m9-12v12m9-12v12" stroke="#6c894e" />
    </>,
    wheels: [13, 21, 29, 56],
  }],
  ['hopper', {
    body: <>
      <path d="M6 12h39v5L34 29H17L6 17Z" fill="#dbbc72" />
      <path d="m14 16 9 13m14-13-9 13M9 12V9h33v3" stroke="#9b7e47" />
      <path d="M45 17h12l8 8v7H8v-3h37Z" fill="#82a65b" />
      <path d="M49 20h7l5 5H49Z" fill="#ebf3dc" />
    </>,
    wheels: [15, 23, 55],
  }],
  ['semi', {
    body: <>
      <path d="M4 10h43v20H4Z" fill="#b5c889" />
      <path d="M8 15h35m-35 6h35m-35 4h35" stroke="#82985e" />
      <path d="M9 30h38m2-13h11l7 8v7H42v-3h7Z" fill="#7ca15b" />
      <path d="M52 20h7l5 5H52Z" fill="#ebf3dc" />
    </>,
    wheels: [12, 20, 28, 45, 59],
  }],
]);

export function VehicleIllustration({ vehicleId }: { vehicleId: string }) {
  const drawing = drawings.get(vehicleId);
  if (!drawing) return null;
  return <svg className="transport-vehicle-art" viewBox="0 4 72 38" fill="none" stroke="#354d34"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {drawing.body}
    {drawing.wheels.map(x => <circle key={x} cx={x} cy="33" r="3.7" fill="#39503a" stroke="#eef4de" strokeWidth=".9" />)}
  </svg>;
}

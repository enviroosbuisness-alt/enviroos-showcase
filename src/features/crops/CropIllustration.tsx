import type { ReactNode } from 'react';
import type { Crop } from './catalog';

const illustrations: Record<Crop['id'], ReactNode> = {
  bajra: <>
    <path d="M23 43V26m0 13c-4-6-8-7-12-7 2 5 6 8 12 9m1-4c4-6 8-7 12-7-2 5-6 8-12 9" fill="#7aa350" />
    <path d="M23 5c-5 2-7 7-7 12 0 7 3 10 7 10s7-3 7-10c0-5-2-10-7-12Z" fill="#ac8150" />
    <path d="M20 13h.1m5-2h.1m1 6h.1m-6 3h.1m4 3h.1" stroke="#ead3a5" strokeWidth="3" />
  </>,
  wheat: <>
    <path d="M24 43V10m0 28-9-5m9 8 10-7" />
    <path d="M24 6c-5 3-5 7 0 10 5-3 5-7 0-10Zm-1 16c-7 0-11-4-11-8 6 0 10 3 11 8Zm2 5c7 0 11-4 11-8-6 0-10 3-11 8Zm-2 5c-7 0-11-4-11-8 6 0 10 3 11 8Z" fill="#e5b75b" />
  </>,
  rice: <>
    <path d="M12 42c1-17 8-30 22-35M16 42c4-8 9-11 15-11" />
    <path d="M19 25c-1-5-4-7-7-8-1 6 2 9 7 8Zm4-8c0-5-2-8-5-10-2 5 0 9 5 10Zm0 7c6 0 9-2 10-6-5-1-8 1-10 6Zm6-10c5 1 9-1 11-5-5-2-9 0-11 5Z" fill="#d6b555" />
  </>,
  maize: <>
    <path d="M16 29V16a8 8 0 0 1 16 0v13l-8 13Z" fill="#f0c55e" />
    <path d="M20 13v15m8-15v15m-10-9h12m-12 6h12" stroke="#b18339" strokeWidth="1" />
    <path d="M24 43C13 40 8 32 8 21c7 4 13 9 16 17 3-8 9-13 16-17 0 11-5 19-16 22Z" fill="#76a74f" />
  </>,
  cotton: <>
    <path d="M24 42V29m0 10c-5 0-8-2-11-5m11 5c5 0 8-2 11-5" />
    <path d="M24 32c-3 0-13-4-13-11a7 7 0 0 1 6-7 7 7 0 0 1 14 0 7 7 0 0 1 6 7c0 7-10 11-13 11Z" fill="#fffdf4" />
    <path d="m17 28 7 6 7-6" fill="#82a853" />
  </>,
  tomato: <>
    <path d="M24 15c-8-5-17 2-17 12a17 14 0 0 0 34 0c0-10-9-17-17-12Z" fill="#de7257" />
    <path d="m24 13 1-6m-1 6 9 1-6 3 2 4-5-3-6 3 2-5-6-2Z" fill="#80a655" />
  </>,
  onion: <>
    <path d="M23 16 19 7m6 9 4-10" />
    <path d="M24 12c-2 7-14 9-14 19 0 7 6 11 14 11s14-4 14-11c0-10-12-12-14-19Z" fill="#ce8ba9" />
    <path d="M24 17c-9 12-9 20 0 24m0-24c9 12 9 20 0 24" stroke="#9f587d" strokeWidth="1.2" />
  </>,
  chilli: <>
    <path d="M35 13c0-5-3-7-7-8" />
    <path d="M30 13c-6 2-6 9-10 14-4 7-9 12-16 14 12 1 25-6 33-19 4-7-1-12-7-9Z" fill="#d66550" />
    <path d="m29 13 5-3 5 4-2 6Z" fill="#80a655" />
  </>,
  soybean: <>
    <path d="M39 9c1 19-9 29-25 30-7 0-8-6-4-10 6-5 6-11 13-11 6 0 10-5 16-9Z" fill="#8eb864" />
    <path d="M34 14c-4 13-11 19-22 22" stroke="#4f783e" />
    <path d="M17 27h.1m8-4h.1m7-5h.1" stroke="#dce9b3" strokeWidth="3.5" />
  </>,
  potato: <>
    <path d="M8 29C5 18 15 9 27 10c8 0 15 5 14 13-1 10-6 15-18 17-7 1-13-3-15-11Z" fill="#d7ad7a" />
    <path d="M16 23h.1m10-6h.1m6 10h.1m-13 7h.1" stroke="#926139" strokeWidth="2.7" />
  </>,
  grapes: <>
    <path d="M24 14c0-4 2-7 6-9m-7 7c-4-5-8-6-12-4 2 5 7 7 12 4Z" fill="#84a75b" />
    <g fill="#a992c1">
      <circle cx="16" cy="19" r="6" /><circle cx="26" cy="19" r="6" /><circle cx="33" cy="24" r="6" />
      <circle cx="14" cy="28" r="6" /><circle cx="24" cy="28" r="6" /><circle cx="27" cy="36" r="6" /><circle cx="20" cy="39" r="5" />
    </g>
  </>,
  olives: <>
    <path d="M11 39c8-15 16-22 27-29" />
    <path d="M23 23c-1-10 2-15 9-19 1 9-2 14-9 19Zm1-1c7-7 13-8 19-5-5 6-11 8-19 5Z" fill="#87a95c" />
    <ellipse cx="15" cy="29" rx="6" ry="9" transform="rotate(30 15 29)" fill="#648b47" />
    <ellipse cx="28" cy="32" rx="6" ry="9" transform="rotate(35 28 32)" fill="#9abb68" />
  </>,
};

export function CropIllustration({ crop }: { crop: Crop['id'] }) {
  return <svg className="crop-illustration" viewBox="0 0 48 48" fill="none" stroke="#365338"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {illustrations[crop]}
  </svg>;
}

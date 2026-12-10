import type { ReactNode } from 'react';
import { Icon } from '../../components/ui';
import { findCrop } from '../crops/catalog';
import { CropIllustration } from '../crops/CropIllustration';
import { productCategory, type Product } from './marketTypes';

const equipment = new Map<string, ReactNode>([
  ['g_mini', <>
    <path d="M32 51V28m-9 23h18m-9 0-6 7" />
    <path d="M24 27v-5h16v5l-8 4Z" fill="#8ac5ae" />
    <path d="M25 18c-6-5-13-4-18 2m32-2c6-5 13-4 18 2m-39 3-6 5m34-5 6 5" stroke="#4a8e88" />
  </>],
  ['g_micro', <>
    <path d="M18 33v16h29V33m-30 16h-7m37 0h7" />
    <path d="M13 32h10v-6H13Zm29 0h10v-6H42Z" fill="#8ac5ae" />
    <path d="M9 18h.1m9-4h.1m9 4h.1m10 0h.1m10-4h.1m9 4h.1m-51 6h.1m26 0h.1m26 0h.1" stroke="#4a8e88" strokeWidth="2.7" />
  </>],
  ['g_drip', <>
    <path d="M11 17h42v24H11V17Zm0 12h42m-29-12v24m16-24v24" strokeWidth="2.5" />
    <path d="M24 44c-1 3-4 5-4 8a4 4 0 0 0 8 0c0-3-3-5-4-8Zm16 0c-1 3-4 5-4 8a4 4 0 0 0 8 0c0-3-3-5-4-8Z" fill="#8ac5ae" />
  </>],
  ['g_raingun', <>
    <path d="M29 34v12L17 56m12-10 12 10m-12-10v10" />
    <path d="m22 33 9-9 12-4 3 5-12 6-6 6Z" fill="#d7bc79" />
    <path d="M44 17c6-7 12-7 16-3m-11 9c5-3 8-2 11 0m-25-1-2-7" stroke="#4a8e88" />
  </>],
  ['g_popup', <>
    <path d="M17 34h30v9H17Z" fill="#8ac5ae" />
    <path d="M22 43h20v10H22Zm5-20h10v11H27Z" fill="#b6dbcb" />
    <path d="M25 23h14m-15-7c-7-5-13-5-18 2m34-2c7-5 13-5 18 2m-9 3 6 4m-40-4-6 4" stroke="#4a8e88" />
  </>],
  ['g_peristaltic', <>
    <path d="M16 13h32v36H16Z" fill="#cfbd8c" />
    <circle cx="32" cy="30" r="11" fill="#f5edcf" />
    <path d="M22 30a10 10 0 0 1 20 0c0 5-4 7-4 13v12m-16 0V43c0-3 1-4 4-6" />
    <circle cx="32" cy="24" r="2" /><circle cx="27" cy="33" r="2" /><circle cx="37" cy="33" r="2" />
  </>],
  ['g_smart', <>
    <rect x="15" y="15" width="34" height="35" rx="4" fill="#cbb989" />
    <rect x="21" y="21" width="22" height="12" rx="2" fill="#f5edcf" />
    <path d="M24 27h5l3-3 2 5 3-2h3m-18 23v6m20-6v6M23 11a13 13 0 0 1 18 0m-14 2a7 7 0 0 1 10 0" />
    <path d="M24 41h.1m8 0h.1m8 0h.1" strokeWidth="3" />
  </>],
  ['g_venturi', <>
    <path d="M8 24h14l10 5 10-5h14v14H42l-10-5-10 5H8Z" fill="#cfbd8c" />
    <path d="M13 24v14m38-14v14m-19-5v14c0 6-5 8-11 8" />
    <path d="M27 10h10v11H27Z" fill="#f5edcf" />
    <path d="M32 21v8" />
  </>],
  ['g_diaphragm', <>
    <rect x="10" y="22" width="29" height="24" rx="4" fill="#cbb989" />
    <path d="M39 18h12l6 5v22l-6 5H39Z" fill="#e5d5aa" />
    <path d="M39 24h-6m-19 4h13m-13 6h13m-13 6h13m22-22v-5m0 37v6" />
    <circle cx="48" cy="34" r="5" fill="#f5edcf" />
  </>],
  ['g_sprayer', <>
    <rect x="15" y="17" width="28" height="36" rx="7" fill="#d4be85" />
    <path d="M22 17v-5h13v5m8 28h5c5 0 7-4 7-8V20m0 0 4-8m-4 8-3-4" />
    <path d="M22 26h14v13H22Z" fill="#f5edcf" />
    <path d="M23 47h12m-9-15h6m-3-3v6" />
  </>],
]);

export function ProductIllustration({ product }: { product: Product }) {
  const crop = product.kind === 'seeds' ? findCrop(product.id.slice(2)) : undefined;
  if (crop) return <CropIllustration crop={crop.id} />;
  const drawing = equipment.get(product.id);
  if (!drawing) return <Icon name={productCategory(product).icon} />;
  return <svg className="market-equipment-illustration" viewBox="0 0 64 64" fill="none" stroke="currentColor"
    strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{drawing}</svg>;
}

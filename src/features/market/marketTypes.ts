import type { products } from './catalog';
import type { IconName } from '../../components/ui';

export type Product = typeof products[number];
export type Order = {
  id: string;
  total: number;
  items: [string, number, number][];
  status: string;
  at: number;
  payment: string;
  name?: string;
  phone?: string;
  address?: string;
  pincode?: string;
};
export type Cart = Record<string, number>;

export const categories = {
  seeds: { en: 'Seeds', hi: 'बीज', icon: 'grass' },
  sprinklers: { en: 'Sprinklers', hi: 'स्प्रिंकलर', icon: 'water_drop' },
  dosing: { en: 'Dosing pumps', hi: 'डोज़िंग पंप', icon: 'tune' },
} as const satisfies Record<string, { en: string; hi: string; icon: IconName }>;
export type Category = keyof typeof categories;
export const categoryEntries = Object.entries(categories) as [Category, typeof categories[Category]][];
export const productCategory = (product: Product) => categories[product.kind as Category] ?? categories.seeds;

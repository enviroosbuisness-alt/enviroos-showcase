import { localeFor } from '../../app/languages';
import { useState } from 'react';
import { translate, type Language } from '../../app/preferences';
import { Button, Icon, Status } from '../../components/ui';
import { products } from './catalog';
import type { Order } from './marketTypes';

export function Orders({ orders, language, money, onCancel, onBrowse }: {
  orders: Order[]; language: Language; money: (value: number) => string; onCancel: (id: string) => boolean; onBrowse: () => void;
}) {
  const t = translate(language);
  const [confirm, setConfirm] = useState<string | null>(null);
  const date = new Intl.DateTimeFormat(localeFor(language), { dateStyle: 'medium' });
  if (!orders.length) return <div className="market-empty"><Icon name="receipt_long" />
    <h2>{t('No saved orders', 'कोई सेव किया ऑर्डर नहीं')}</h2>
    <Button icon="storefront" onClick={onBrowse}>{t('Browse products', 'सामान देखें')}</Button></div>;
  return <section className="market-orders" aria-labelledby="market-orders-title">
    <h2 id="market-orders-title">{t('Saved order requests', 'सेव किए गए ऑर्डर')}</h2>
    {orders.map(order => <article className="market-sheet" key={order.id}>
      <div className="market-order-header">
        <div><h3>{order.id}</h3><p>{Number.isFinite(order.at) ? date.format(order.at) : '—'}</p></div>
        <Status tone="neutral">{t('Saved on this device', 'इस डिवाइस पर सेव')}</Status>
        <strong>{money(order.total)}</strong>
      </div>
      <ul className="market-order-items">{order.items.map(([id, quantity, price], index) => {
        const product = products.find(item => item.id === id);
        return <li key={`${id}-${index}`}><span>{quantity} × {product ? t(product.en, product.hi) : id}</span><span>{money(price * quantity)}</span></li>;
      })}</ul>
      <div className="actions">
        {confirm === order.id ? <>
          <span>{t('Remove this saved request?', 'इस सेव किए अनुरोध को हटाएँ?')}</span>
          <Button icon="delete_outline" onClick={() => { if (onCancel(order.id)) setConfirm(null); }}>{t('Remove request', 'अनुरोध हटाएँ')}</Button>
          <Button icon="close" onClick={() => setConfirm(null)}>{t('Keep request', 'अनुरोध रखें')}</Button>
        </> : <Button icon="cancel" onClick={() => setConfirm(order.id)}>{t('Cancel request', 'अनुरोध रद्द करें')}</Button>}
      </div>
    </article>)}
  </section>;
}

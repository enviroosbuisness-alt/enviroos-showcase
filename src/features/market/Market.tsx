import { localeFor } from '../../app/languages';
import { useState, type FormEvent } from 'react';
import { translate, type Profile } from '../../app/preferences';
import { readStored, writeStored } from '../../app/storage';
import { Button, Icon } from '../../components/ui';
import { products } from './catalog';
import { ProductCatalog } from './ProductCatalog';
import { CartView } from './CartView';
import { Orders } from './Orders';
import type { Cart, Order } from './marketTypes';

const cartKey = 'enviroos.cart';
const orderKey = 'enviroos.orders';

export function Market({ profile }: { profile: Profile }) {
  const t = translate(profile.language);
  const [view, setView] = useState<'catalog' | 'cart' | 'orders'>('catalog');
  const [cart, setCart] = useState(() => readStored<Cart>(cartKey, {}));
  const [orders, setOrders] = useState(() => readStored<Order[]>(orderKey, []));
  const [message, setMessage] = useState('');
  const format = new Intl.NumberFormat(localeFor(profile.language), { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
  const money = (value: number) => format.format(value);
  const lines = products.filter(product => cart[product.id] > 0);
  const count = lines.reduce((sum, product) => sum + cart[product.id], 0);
  const subtotal = lines.reduce((sum, product) => sum + product.price * cart[product.id], 0);
  const delivery = subtotal > 0 && subtotal < 2000 ? 99 : 0;

  function show(next: typeof view) { setView(next); setMessage(''); }

  function quantity(id: string, amount: number) {
    const next = { ...cart };
    if (amount > 0) next[id] = Math.min(99, amount);
    else delete next[id];
    if (writeStored(cartKey, next)) { setCart(next); setMessage(''); }
    else setMessage(t('Cart could not be saved.', 'कार्ट सेव नहीं हुआ।'));
  }

  function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!lines.length) return;
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) ?? '').trim();
    if (!value('name') || !value('address') || !/^\d{6}$/.test(value('pincode')) || value('phone').replace(/\D/g, '').length < 10) {
      setMessage(t('Check the name, address, PIN code, and phone number.', 'नाम, पता, पिन कोड और फ़ोन नंबर जाँचें।'));
      return;
    }
    const id = crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8, '0').toUpperCase();
    const order: Order = { id: 'EO-' + id, total: subtotal + delivery, at: Date.now(), status: 'requested',
      payment: value('payment'), name: value('name'), phone: value('phone'), address: value('address'), pincode: value('pincode'),
      items: lines.map(product => [product.id, cart[product.id], product.price]) };
    const next = [order, ...orders].slice(0, 30);
    if (!writeStored(orderKey, next)) { setMessage(t('Order could not be saved.', 'ऑर्डर सेव नहीं हुआ।')); return; }
    setOrders(next);
    show('orders');
    if (writeStored(cartKey, {})) setCart({});
    else setMessage(t('Request saved. The cart could not be cleared.', 'अनुरोध सेव हो गया। कार्ट खाली नहीं हो सका।'));
  }

  function cancel(id: string) {
    const next = orders.filter(order => order.id !== id);
    if (!writeStored(orderKey, next)) {
      setMessage(t('The request could not be removed.', 'अनुरोध हटाया नहीं जा सका।'));
      return false;
    }
    setOrders(next);
    setMessage('');
    return true;
  }

  return <div className="market-page">
    <header className="market-heading"><h1><span><Icon name="storefront" /></span>{t('Agri Market', 'कृषि बाज़ार')}</h1></header>
    <div className="market-views" role="group" aria-label={t('Market sections', 'बाज़ार के भाग')}>
      <Button icon="storefront" aria-pressed={view === 'catalog'} onClick={() => show('catalog')}>{t('Products', 'सामान')}</Button>
      <Button icon="shopping_cart" aria-pressed={view === 'cart'} onClick={() => show('cart')}>
        {t('Cart', 'कार्ट')}{count > 0 && <span className="market-count">{count}</span>}
      </Button>
      <Button icon="receipt_long" aria-pressed={view === 'orders'} onClick={() => show('orders')}>{t('Orders', 'ऑर्डर')}</Button>
    </div>
    {message && <p className="market-feedback" role="alert">{message}</p>}
    <div hidden={view !== 'catalog'}><ProductCatalog language={profile.language} cart={cart} money={money} onQuantity={quantity} /></div>
    {view === 'cart' && <CartView profile={profile} cart={cart} lines={lines} subtotal={subtotal} delivery={delivery}
      money={money} onQuantity={quantity} onCheckout={checkout} onBrowse={() => show('catalog')} />}
    {view === 'orders' && <Orders orders={orders} language={profile.language} money={money} onCancel={cancel} onBrowse={() => show('catalog')} />}
  </div>;
}

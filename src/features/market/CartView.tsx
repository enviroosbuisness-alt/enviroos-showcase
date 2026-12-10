import type { FormEvent } from 'react';
import { translate, type Profile } from '../../app/preferences';
import { Button, Icon } from '../../components/ui';
import type { Cart, Product } from './marketTypes';
import { ProductIllustration } from './ProductIllustration';

export function CartView({ profile, cart, lines, subtotal, delivery, money, onQuantity, onCheckout, onBrowse }: {
  profile: Profile; cart: Cart; lines: Product[]; subtotal: number; delivery: number; money: (value: number) => string;
  onQuantity: (id: string, amount: number) => void; onCheckout: (event: FormEvent<HTMLFormElement>) => void; onBrowse: () => void;
}) {
  const t = translate(profile.language);
  if (!lines.length) return <div className="market-empty"><Icon name="shopping_cart" /><h2>{t('Your cart is empty', 'कार्ट खाली है')}</h2>
    <Button icon="storefront" onClick={onBrowse}>{t('Browse products', 'सामान देखें')}</Button></div>;
  return <div className="market-cart-layout">
    <section className="market-sheet" aria-labelledby="market-cart-title">
      <h2 id="market-cart-title">{t('Your cart', 'आपका कार्ट')}</h2>
      <ul className="market-cart-lines">{lines.map(product => {
        const name = t(product.en, product.hi);
        return <li key={product.id}>
          <span className="market-line-icon" data-kind={product.kind}><ProductIllustration product={product} /></span>
          <div><strong>{name}</strong><small>{money(product.price)} · {t(product.pack, product.pack)}</small></div>
          <div className="market-qty">
            <Button icon="remove" aria-label={t("Remove one {0}", "{0} एक कम करें", [name])} onClick={() => onQuantity(product.id, cart[product.id] - 1)} />
            <span>{cart[product.id]}</span>
            <Button icon="add" disabled={cart[product.id] >= 99} aria-label={t("Add one {0}", "{0} एक बढ़ाएँ", [name])} onClick={() => onQuantity(product.id, cart[product.id] + 1)} />
          </div>
          <strong className="market-line-total">{money(product.price * cart[product.id])}</strong>
        </li>;
      })}</ul>
    </section>
    <section className="market-sheet market-checkout" aria-labelledby="market-checkout-title">
      <h2 id="market-checkout-title">{t('Order request', 'ऑर्डर अनुरोध')}</h2>
      <dl className="market-totals">
        <div><dt>{t('Items', 'सामान')}</dt><dd>{money(subtotal)}</dd></div>
        <div><dt>{t('Delivery estimate', 'डिलीवरी का अनुमान')}</dt><dd>{money(delivery)}</dd></div>
        <div><dt>{t('Estimated total', 'अनुमानित कुल')}</dt><dd>{money(subtotal + delivery)}</dd></div>
      </dl>
      <form onSubmit={onCheckout} className="market-checkout-form">
        <label>{t('Name', 'नाम')}<input name="name" autoComplete="name" required /></label>
        <label>{t('Phone', 'फ़ोन')}<input name="phone" type="tel" autoComplete="tel" pattern="[+]?[0-9 ]{10,20}" required /></label>
        <label>{t('Delivery address', 'डिलीवरी का पता')}<input name="address" autoComplete="street-address" required /></label>
        <label>{t('PIN code', 'पिन कोड')}<input name="pincode" autoComplete="postal-code" inputMode="numeric" pattern="[0-9]{6}" defaultValue={profile.pincode} required /></label>
        <label>{t('Payment preference', 'भुगतान का तरीका')}<select name="payment"><option value="cod">{t('Cash on delivery', 'डिलीवरी पर नकद')}</option><option value="upi">UPI</option></select></label>
        <p>{t('The request stays on this device. No payment is collected.', 'अनुरोध इसी डिवाइस पर रहेगा। कोई भुगतान नहीं लिया जाएगा।')}</p>
        <Button icon="save" type="submit" className="primary">{t('Save order request', 'ऑर्डर अनुरोध सेव करें')}</Button>
      </form>
    </section>
  </div>;
}

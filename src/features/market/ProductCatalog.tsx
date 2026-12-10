import { localeFor } from '../../app/languages';
import { useState } from 'react';
import { translate, type Language } from '../../app/preferences';
import { Button, Icon } from '../../components/ui';
import { products } from './catalog';
import { categoryEntries, productCategory, type Cart, type Category } from './marketTypes';
import { ProductIllustration } from './ProductIllustration';

const normalize = (value: string) => value.trim().normalize('NFC').toLowerCase();

export function ProductCatalog({ language, cart, money, onQuantity }: {
  language: Language; cart: Cart; money: (value: number) => string; onQuantity: (id: string, amount: number) => void;
}) {
  const t = translate(language);
  const [filter, setFilter] = useState<Category | ''>('');
  const [search, setSearch] = useState('');
  const query = normalize(search);
  const visible = products.filter(product =>
    (!filter || product.kind === filter) && [t(product.en, product.hi), product.en, product.hi, product.pack, t(product.pack, product.pack)]
      .some(value => normalize(value).includes(query)));
  const count = new Intl.NumberFormat(localeFor(language)).format(visible.length);
  return <section className="market-catalog" aria-labelledby="market-catalog-title">
    <div className="market-catalog-heading">
      <div><h2 id="market-catalog-title">{t('Browse products', 'सामान देखें')}</h2>
        <p role="status">{visible.length === 1 ? t('{0} product', '{0} सामान', [count]) : t('{0} products', '{0} सामान', [count])}</p></div>
      <label className="market-search"><Icon name="search" />
        <input type="search" aria-label={t('Find products', 'सामान खोजें')} placeholder={t('Search products', 'सामान खोजें')}
          value={search} onChange={event => setSearch(event.target.value)} />
      </label>
    </div>
    <div className="market-category-list" role="group" aria-label={t('Product category', 'सामान की श्रेणी')}>
      <Button icon="storefront" aria-pressed={filter === ''} onClick={() => setFilter('')}>{t('All', 'सभी')}</Button>
      {categoryEntries.map(([id, category]) => <Button key={id} icon={category.icon} aria-pressed={filter === id}
        onClick={() => setFilter(id)}>{t(category.en, category.hi)}</Button>)}
    </div>
    {visible.length ? <div className="market-product-grid">
      {visible.map(product => {
        const category = productCategory(product);
        const name = t(product.en, product.hi);
        const amount = cart[product.id] || 0;
        return <article className="market-product" key={product.id}>
          <div className="market-product-art" data-kind={product.kind}><ProductIllustration product={product} /></div>
          <div className="market-product-body">
            <p className="market-product-category">{t(category.en, category.hi)}</p>
            <h3>{name}</h3>
            <p className="market-pack">{t(product.pack, product.pack)}</p>
            <div className="market-product-footer">
              <strong>{money(product.price)}</strong>
              <Button icon="add_shopping_cart" aria-label={t("Add {0} to cart", "{0} कार्ट में डालें", [name])}
                disabled={amount >= 99} onClick={() => onQuantity(product.id, amount + 1)}>
                {amount ? t("Add · {0} in cart", "जोड़ें · कार्ट में {0}", [amount]) : t('Add to cart', 'कार्ट में डालें')}
              </Button>
            </div>
          </div>
        </article>;
      })}
    </div> : <div className="market-empty"><Icon name="search" /><p>{t('No matching products.', 'कोई सामान नहीं मिला।')}</p>
      <Button icon="close" onClick={() => { setFilter(''); setSearch(''); }}>{t('Clear filters', 'खोज हटाएँ')}</Button></div>}
  </section>;
}

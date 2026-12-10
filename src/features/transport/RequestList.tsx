import { localeFor } from '../../app/languages';
import { useState } from 'react';
import { translate, type Language } from '../../app/preferences';
import { Button, Icon, Status } from '../../components/ui';
import { trucks } from './catalog';
import { truckNames, unitNames, type TransportRequest } from './request';
import { VehicleIllustration } from './VehicleIllustration';

export function RequestList({ requests, language, onCancel, onPlan }: {
  requests: TransportRequest[]; language: Language; onCancel: (id: string) => boolean; onPlan: () => void;
}) {
  const t = translate(language);
  const [confirm, setConfirm] = useState<string | null>(null);
  const locale = localeFor(language);
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' });
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  if (!requests.length) return <section className="transport-sheet transport-empty">
    <Icon name="local_shipping" /><h2>{t('No saved requests', 'कोई अनुरोध सेव नहीं है')}</h2>
    <Button icon="add" onClick={onPlan}>{t('Plan a pickup', 'फसल उठाने की योजना बनाएँ')}</Button>
  </section>;
  return <div className="transport-requests">{requests.map(item => {
    const vehicle = trucks.find(truck => truck.id === item.truckId);
    const cancelled = item.status === 'cancelled';
    const timestamp = Date.parse(item.date);
    return <article className="transport-sheet transport-request" key={item.id}>
      <div className="transport-request-heading">
        <h2><Icon name="route" />{item.pickup} <span aria-hidden="true">→</span> {item.destination}</h2>
        <Status tone="neutral">{cancelled ? t('Cancelled', 'रद्द') : t('Saved on this device', 'इस डिवाइस पर सेव')}</Status>
      </div>
      <dl>
        <div><dt>{t('Pickup date', 'उठाने की तारीख')}</dt><dd>{Number.isFinite(timestamp) ? date.format(timestamp) : item.date}</dd></div>
        <div><dt>{t('Crop and load', 'फसल और मात्रा')}</dt><dd>{item.crop} · {number.format(item.quantity)} {t(...unitNames(item.kind))}</dd></div>
        <div><dt>{t('Vehicle', 'गाड़ी')}</dt><dd className="transport-request-vehicle">
          {vehicle && <span className="transport-vehicle-tile"><VehicleIllustration vehicleId={vehicle.id} /></span>}
          {vehicle ? t(...truckNames(vehicle)) : item.truckId}
        </dd></div>
      </dl>
      <div className="actions">
        <a className="button" download={item.id + '.json'} href={'data:application/json,' + encodeURIComponent(JSON.stringify(item, null, 2))}>
          <Icon name="download" />{t('Download request', 'अनुरोध डाउनलोड करें')}
        </a>
        {!cancelled && (confirm === item.id ? <>
          <Button icon="check" onClick={() => { if (onCancel(item.id)) setConfirm(null); }}>{t('Confirm cancellation', 'रद्द करने की पुष्टि करें')}</Button>
          <Button icon="close" onClick={() => setConfirm(null)}>{t('Keep request', 'अनुरोध रखें')}</Button>
        </> : <Button icon="cancel" onClick={() => setConfirm(item.id)}>{t('Cancel request', 'अनुरोध रद्द करें')}</Button>)}
      </div>
    </article>;
  })}</div>;
}

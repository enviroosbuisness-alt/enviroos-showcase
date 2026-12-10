import { localeFor } from '../../app/languages';
import { useState, type FormEvent } from 'react';
import { translate, type Profile } from '../../app/preferences';
import { Button, Icon } from '../../components/ui';
import { loadKinds, trucks } from './catalog';
import { capacityFor, today, truckNames, unitNames, wholeUnits, type Kind, type TransportRequest } from './request';
import { VehicleIllustration } from './VehicleIllustration';

export function PickupForm({ profile, onSave }: { profile: Profile; onSave: (request: TransportRequest) => boolean }) {
  const t = translate(profile.language);
  const [kind, setKind] = useState<Kind>('loose');
  const [load, setLoad] = useState('');
  const [truckId, setTruckId] = useState(trucks[0].id);
  const [error, setError] = useState('');
  const number = new Intl.NumberFormat(localeFor(profile.language), { maximumFractionDigits: 2 });
  const supported = trucks.filter(truck => capacityFor(truck, kind) > 0);
  const truck = supported.find(item => item.id === truckId) ?? supported[0];
  const capacity = capacityFor(truck, kind);
  const amount = Number(load);
  const whole = wholeUnits(kind);
  const unit = t(...unitNames(kind));
  const maxReached = amount > capacity;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const field = (name: string) => String(form.get(name) ?? '').trim();
    if (!Number.isFinite(amount) || amount <= 0 || maxReached || (whole && !Number.isInteger(amount))) {
      setError(t('Enter a valid quantity that fits your selected vehicle.', 'चुनी हुई गाड़ी की क्षमता के अंदर सही मात्रा डालें।'));
      return;
    }
    if (field('date') < today() || !/^[+]?[0-9 ]{7,20}$/.test(field('phone')) ||
        ['pickup', 'destination', 'crop', 'contactName'].some(name => !field(name))) {
      setError(t('Check the pickup date, phone number, and required details.', 'तारीख, फ़ोन नंबर और ज़रूरी जानकारी जाँचें।'));
      return;
    }
    const id = Array.from(crypto.getRandomValues(new Uint32Array(3)), value => value.toString(16).padStart(8, '0')).join('');
    const request: TransportRequest = { id: 'TR-' + id, truckId: truck.id, kind, quantity: amount, pickup: field('pickup'),
      destination: field('destination'), crop: field('crop'), date: field('date'), contactName: field('contactName'),
      phone: field('phone'), status: 'awaiting_carrier', createdAt: Date.now() };
    if (onSave(request)) {
      event.currentTarget.reset();
      setLoad('');
    }
  }

  return <form className="transport-plan" onSubmit={submit} onChange={() => setError('')}>
    <section className="transport-sheet" aria-labelledby="transport-load-title">
      <h2 id="transport-load-title"><Icon name="local_shipping" />{t('Load and vehicle', 'लोड और गाड़ी')}</h2>
      <div className="fields transport-fields">
        <label>{t('Load format', 'लोड का प्रकार')}<select value={kind} onChange={event => { setKind(event.target.value as Kind); setLoad(''); }}>
          {(Object.keys(loadKinds) as Kind[]).map(id => <option key={id} value={id}>{t(loadKinds[id].name, loadKinds[id].hi)}</option>)}
        </select></label>
        <label>{t('Quantity', 'मात्रा')} ({unit})<input name="quantity" type="number" min={whole ? 1 : .01} step={whole ? 1 : .01}
          value={load} onChange={event => setLoad(event.target.value)} required /></label>
      </div>
      <fieldset className="transport-vehicles">
        <legend>{t('Choose a vehicle', 'गाड़ी चुनें')}</legend>
        {supported.map(vehicle => {
          const maximum = capacityFor(vehicle, kind);
          const fits = amount > 0 && amount <= maximum;
          return <label key={vehicle.id} className="transport-vehicle" data-selected={vehicle.id === truck.id}>
            <input type="radio" name="truck" value={vehicle.id} checked={vehicle.id === truck.id} onChange={() => setTruckId(vehicle.id)} />
            <span className="transport-vehicle-tile"><VehicleIllustration vehicleId={vehicle.id} /></span>
            <span className="transport-vehicle-copy">
              <span><strong>{t(...truckNames(vehicle))}</strong><small>{t('Up to', 'अधिकतम')} {number.format(maximum)} {unit}</small></span>
              {amount > 0 && <span className={fits ? 'transport-fit' : 'transport-over'}>{fits ? t('Fits', 'फिट है') : t('Too much', 'लोड ज़्यादा है')}</span>}
            </span>
          </label>;
        })}
      </fieldset>
      {maxReached && <p className="transport-error" role="status">{t('Choose a larger vehicle or split the load.', 'बड़ी गाड़ी चुनें या लोड बाँटें।')}</p>}
      <p className="transport-note">{t('Capacity is a planning estimate. Confirm the actual limit with the carrier.', 'क्षमता सिर्फ़ योजना का अनुमान है। असली सीमा ट्रांसपोर्टर से पूछें।')}</p>
    </section>
    <section className="transport-sheet" aria-labelledby="transport-pickup-title">
      <h2 id="transport-pickup-title"><Icon name="pin" />{t('Pickup details', 'फसल उठाने की जानकारी')}</h2>
      <div className="fields transport-fields">
        <label>{t('Pickup village or address', 'फसल उठाने का गाँव या पता')}<input name="pickup" required /></label>
        <label>{t('Destination or market', 'मंज़िल या मंडी')}<input name="destination" required /></label>
        <label>{t('Crop', 'फसल')}<input name="crop" defaultValue={profile.crop} required /></label>
        <label>{t('Pickup date', 'उठाने की तारीख')}<input name="date" type="date" min={today()} required /></label>
        <label>{t('Contact name', 'संपर्क का नाम')}<input name="contactName" autoComplete="name" required /></label>
        <label>{t('Contact phone', 'फ़ोन नंबर')}<input name="phone" type="tel" autoComplete="tel" pattern="[+]?[0-9 ]{7,20}" required /></label>
      </div>
      <p className="transport-note">{t('Saving keeps the plan on this device. Share the downloaded request with your carrier.', 'सेव करने पर योजना इसी डिवाइस पर रहेगी। डाउनलोड किया अनुरोध ट्रांसपोर्टर को भेजें।')}</p>
      {error && <p className="transport-error" role="alert">{error}</p>}
      <Button icon="save" type="submit" className="primary" disabled={maxReached}>{t('Save pickup request', 'फसल उठाने का अनुरोध सेव करें')}</Button>
    </section>
  </form>;
}

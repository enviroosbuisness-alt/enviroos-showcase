import { localeFor } from '../../app/languages';
import { useEffect, useState, type FormEvent } from 'react';
import { translate, type Profile } from '../../app/preferences';
import { Button, Icon } from '../../components/ui';
import { loadForecast, type Forecast } from './forecast';
import { weatherCondition } from './conditions';

type Result = { pin: string; attempt: number; forecast: Forecast | null };

export function Weather({ profile, onPinChange, demo = false }: { profile: Profile; onPinChange: (pin: string) => void; demo?: boolean }) {
  const t = translate(profile.language);
  const locale = localeFor(profile.language);
  const [result, setResult] = useState<Result | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [editing, setEditing] = useState(false);
  const pin = profile.pincode;
  const current = result?.pin === pin && result.attempt === attempt ? result : null;
  const forecast = current?.forecast;
  const today = forecast?.days[0];
  const outlook = weatherCondition(today?.code ?? null);
  const date = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const metric = (value: number | null, unit: string) => value === null ? '—' : `${number.format(value)}${unit}`;

  useEffect(() => {
    if (!pin) return;
    if (demo) {
      setResult({ pin, attempt, forecast: { location: 'Sample forecast', state: '', days: [1, 2, 61, 3, 0].map((code, index) => ({
        date: new Date(Date.now() + index * 86400000).toISOString().slice(0, 10), high: 30 - index, low: 20 - index,
        rain: [5, 15, 70, 25, 0][index], code,
      })) } });
      return;
    }
    const request = new AbortController();
    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(15_000)]);
    void loadForecast(pin, signal).then(forecast => {
      if (!request.signal.aborted) setResult({ pin, attempt, forecast });
    }).catch(() => {
      if (!request.signal.aborted) setResult({ pin, attempt, forecast: null });
    });
    return () => request.abort();
  }, [pin, attempt, demo]);

  function savePin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = String(new FormData(event.currentTarget).get('pincode') ?? '').trim();
    if (!/^[1-9][0-9]{5}$/.test(next)) return;
    if (next === pin) setAttempt(value => value + 1);
    else onPinChange(next);
    setEditing(false);
  }

  return <div className="weather-page">
    <header className="weather-heading">
      <div>
        <h1>{t('Weather', 'मौसम')}</h1>
        {pin && <p><Icon name="pin" />{forecast ? `${forecast.location}${forecast.state && forecast.state !== forecast.location ? ', ' + forecast.state : ''} · ${pin}` : pin}</p>}
      </div>
      {pin && !editing && <Button icon="edit" onClick={() => setEditing(true)}>{t('Change PIN', 'पिन बदलें')}</Button>}
    </header>

    {(!pin || editing) && <section className="weather-notice weather-pin">
      <span className="weather-notice-icon"><Icon name="pin" /></span>
      <div><h2>{t('Forecast for your area', 'आपके इलाके का मौसम')}</h2>
        <p>{t('Enter your farm’s six-digit PIN code to see the forecast for its district.', 'अपने जिले का मौसम देखने के लिए खेत का छह अंकों वाला पिन कोड डालें।')}</p></div>
      <form onSubmit={savePin}>
        <label>{t('PIN code', 'पिन कोड')}<input name="pincode" inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength={6} defaultValue={pin} required /></label>
        <Button type="submit" icon="check" className="primary">{t('Show forecast', 'मौसम देखें')}</Button>
        {editing && <Button icon="close" onClick={() => setEditing(false)}>{t('Cancel', 'रद्द करें')}</Button>}
      </form>
    </section>}

    {pin && !current && <section className="weather-notice" role="status">
      <span className="weather-notice-icon"><Icon name="partly_cloudy_day" /></span>
      <p>{t('Loading the forecast…', 'मौसम की जानकारी आ रही है…')}</p>
    </section>}
    {pin && current && !forecast && <section className="weather-notice" role="status">
      <span className="weather-notice-icon"><Icon name="cloud" /></span>
      <div><h2>{t('Forecast unavailable', 'मौसम की जानकारी नहीं मिली')}</h2>
        <p>{t('Check your internet connection and PIN code.', 'अपना इंटरनेट और पिन कोड जाँचें।')}</p></div>
      <Button icon="restart_alt" onClick={() => setAttempt(value => value + 1)}>{t('Try again', 'फिर कोशिश करें')}</Button>
    </section>}
    {forecast && today && <>
      <div className="weather-today">
        <section className="weather-outlook">
          <p className="weather-day-label">{t('Today', 'आज')} · {date.format(new Date(today.date))}</p>
          <h2><Icon name={outlook.icon} />{t(outlook.en, outlook.hi)}</h2>
          <dl className="weather-temperatures">
            <div><dt>{t('High', 'अधिकतम')}</dt><dd>{metric(today.high, '°C')}</dd></div>
            <div><dt>{t('Low', 'न्यूनतम')}</dt><dd>{metric(today.low, '°C')}</dd></div>
          </dl>
        </section>
        <section className="weather-rain">
          <h2><Icon name="water_drop" />{t('Rain chance today', 'आज बारिश की संभावना')}</h2>
          <p className="weather-rain-value">{metric(today.rain, '%')}</p>
          {today.rain !== null && <meter min={0} max={100} value={today.rain} aria-label={t('Highest rain chance', 'बारिश की सबसे ज़्यादा संभावना')} />}
          <p>{today.rain === null ? t('Rain forecast unavailable.', 'बारिश की जानकारी उपलब्ध नहीं।') : t('Highest chance forecast for the day.', 'आज के लिए बारिश की सबसे ज़्यादा संभावना।')}</p>
        </section>
      </div>
      {forecast.days.length > 1 && <section aria-labelledby="weather-days">
        <h2 id="weather-days" className="weather-section-title">{t('Coming days', 'आने वाले दिन')}</h2>
        <ul className="weather-days">
          {forecast.days.slice(1).map(day => {
            const sky = weatherCondition(day.code);
            return <li key={day.date}>
              <div className="weather-day-name">
                <Icon name={sky.icon} />
                <span><strong>{date.format(new Date(day.date))}</strong><small>{t(sky.en, sky.hi)}</small></span>
              </div>
              <span className="weather-day-temp"><strong aria-label={`${t('High', 'अधिकतम')} ${metric(day.high, '°C')}`}>{metric(day.high, '°')}</strong> <span aria-label={`${t('Low', 'न्यूनतम')} ${metric(day.low, '°C')}`}>{metric(day.low, '°')}</span></span>
              <span className="weather-day-rain"><Icon name="water_drop" /><span aria-label={`${t('Rain chance', 'बारिश की संभावना')} ${metric(day.rain, '%')}`}>{metric(day.rain, '%')}</span></span>
            </li>;
          })}
        </ul>
      </section>}
      <p className="weather-source">{t('District forecast', 'जिले का मौसम पूर्वानुमान')} · <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a></p>
    </>}
  </div>;
}

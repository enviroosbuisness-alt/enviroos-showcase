import { localeFor } from '../../app/languages';
import { translate, type Profile } from '../../app/preferences';
import { Icon, Status } from '../../components/ui';
import type { Reading } from '../../domain/readings';
import { NodePicker, type NodeSelection } from '../devices/NodePicker';
import { findCrop } from '../crops/catalog';

type Props = {
  profile: Profile;
  reading: Reading | null;
  statusLabel: string;
  statusTone: 'good' | 'neutral' | 'warn';
  node: NodeSelection;
  onNodeChange: (node: NodeSelection) => void;
};

export function Dashboard({ profile, reading, statusLabel, statusTone, node, onNodeChange }: Props) {
  const t = translate(profile.language);
  const locale = localeFor(profile.language);
  const date = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const value = (number: number | null | undefined) => number == null ? '—' : format.format(number);
  const moisture = reading?.moisture;
  const crop = findCrop(profile.crop);
  const description = reading === null || moisture == null
    ? t('Check the sensor connection to see a fresh reading.', 'नई रीडिंग के लिए सेंसर का कनेक्शन जाँचें।')
    : profile.source === 'demo'
      ? t('Sample reading for a demo field.', 'यह डेमो खेत की उदाहरण रीडिंग है।')
      : t('Last reading at', 'आख़िरी रीडिंग') + ' ' + new Intl.DateTimeFormat(locale, { timeStyle: 'short' }).format(reading.timestamp);
  return <div className="farm-home">
    <header className="farm-intro">
      <div><p className="farm-date">{date}</p><h1>{profile.farm || t('My farm', 'मेरा खेत')}</h1>
      {profile.crop && <p className="farm-crop"><Icon name="eco" />{crop ? t(crop.name_en, crop.name_hi) : profile.crop}</p>}</div>
      <Status tone={statusTone}>{statusLabel}</Status>
    </header>
    {profile.secondDevice && profile.source === 'live' && <NodePicker language={profile.language} value={node} onChange={onNodeChange} />}
    <div className="farm-focus">
      <section className="moisture-card">
        <h2><Icon name="water_drop" />{t('Soil moisture', 'मिट्टी की नमी')}</h2>
        <p className="moisture-value">{value(moisture)}{moisture != null && <span>%</span>}</p>
        <p className="moisture-detail">{description}</p>
        <a href={moisture == null ? '#settings' : '#soil'}>{moisture == null ? t('Sensor settings', 'सेंसर की सेटिंग') : t('View soil readings', 'मिट्टी की रीडिंग देखें')}<Icon name="arrow_forward" /></a>
      </section>
      <a className="ask-card" href="#agri">
        <span className="ask-card-icon"><Icon name="mic" /></span>
        <span><strong>{t('Ask Agri', 'एग्री से पूछें')}</strong><small>{t('Talk or type about your field', 'अपने खेत के बारे में बोलें या लिखें')}</small></span>
        <Icon name="arrow_forward" />
      </a>
    </div>
    <section className="farm-conditions">
      <h2>{t('Field conditions', 'खेत का हाल')}</h2>
      <div className="farm-metrics">
        <div><Icon name="thermometer" /><h3>{t('Temperature', 'तापमान')}</h3><p>{value(reading?.temp)} {reading?.temp != null && <small>°C</small>}</p></div>
        <div><Icon name="light_mode" /><h3>{t('Light', 'रोशनी')}</h3><p>{value(reading?.lux)} {reading?.lux != null && <small>lx</small>}</p></div>
        <a href="#weather"><Icon name="partly_cloudy_day" /><h3>{t('Weather', 'मौसम')}</h3><p>{t('Forecast', 'पूर्वानुमान')} <Icon name="arrow_forward" /></p></a>
      </div>
    </section>
  </div>;
}

import { localeFor } from '../../app/languages';
import { translate, type Profile } from '../../app/preferences';
import { Icon, Status, type IconName } from '../../components/ui';
import type { Reading } from '../../domain/readings';
import { findCrop } from '../crops/catalog';
import { NodePicker, type NodeSelection } from '../devices/NodePicker';

type Props = {
  profile: Profile;
  reading: Reading | null;
  statusLabel: string;
  statusTone: 'good' | 'neutral' | 'warn';
  node: NodeSelection;
  onNodeChange: (node: NodeSelection) => void;
};

const nutrients = [
  ['n', 'Nitrogen', 'नाइट्रोजन'],
  ['p', 'Phosphorus', 'फॉस्फोरस'],
  ['k', 'Potassium', 'पोटैशियम'],
] as const;

const conditions = [
  ['temp', 'Temperature', 'तापमान', '°C', 'thermometer'],
  ['lux', 'Light', 'रोशनी', 'lx', 'light_mode'],
  ['pressure', 'Air pressure', 'हवा का दबाव', 'hPa', 'air'],
] as const satisfies readonly (readonly [keyof Reading, string, string, string, IconName])[];

function bounded(value: number | null | undefined, maximum: number) {
  return value != null && Number.isFinite(value) && value >= 0 && value <= maximum ? value : null;
}

export function Soil({ profile, reading, statusLabel, statusTone, node, onNodeChange }: Props) {
  const t = translate(profile.language);
  const locale = localeFor(profile.language);
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const moisture = bounded(reading?.moisture, 100);
  const ph = bounded(reading?.ph, 14);
  const crop = findCrop(profile.crop);
  const value = (number: number | null | undefined) => number == null ? '—' : format.format(number);
  const hasNutrients = nutrients.some(([key]) => reading?.[key] != null);
  const update = reading && profile.source === 'live'
    ? new Intl.DateTimeFormat(locale, { timeStyle: 'short' }).format(reading.timestamp)
    : null;

  return <div className="soil-page">
    <header className="soil-heading">
      <div><h1>{t('Soil', 'मिट्टी')}</h1>
        {update && <p>{t('Last reading', 'आख़िरी रीडिंग')} · {update}</p>}
      </div>
      <Status tone={statusTone}>{statusLabel}</Status>
    </header>
    {profile.source === 'live' && profile.secondDevice && <NodePicker language={profile.language} value={node} onChange={onNodeChange} />}
    {!reading && <div className="soil-notice" role="status">
      <Icon name="tune" />
      <p>{t('No fresh sensor readings. Check your node connection in Farm Settings.', 'सेंसर की नई रीडिंग नहीं है। खेत की सेटिंग में नोड का कनेक्शन जाँचें।')}</p>
      <a href="#settings">{t('Farm settings', 'खेत की सेटिंग')} <Icon name="arrow_forward" /></a>
    </div>}
    <div className="soil-lead">
      <section className="moisture-card soil-moisture">
        <h2><Icon name="water_drop" />{t('Soil moisture', 'मिट्टी की नमी')}</h2>
        <p className="moisture-value">{value(moisture)}{moisture !== null && <span>%</span>}</p>
        {moisture !== null && <meter className="soil-moisture-meter" min={0} max={100} value={moisture} aria-label={t('Soil moisture percentage', 'मिट्टी की नमी का प्रतिशत')} />}
        <p className="moisture-detail">{moisture === null ? t('Reading unavailable', 'रीडिंग उपलब्ध नहीं') : crop
          ? `${t(crop.name_en, crop.name_hi)} · ${t('Crop reference', 'फसल का संदर्भ')} ${format.format(crop.moistureLow)}–${format.format(crop.moistureGood)}%`
          : t('Measured water content', 'मिट्टी में पानी की माप')}</p>
      </section>
      <section className="soil-ph">
        <h2><Icon name="science" />{t('Soil pH', 'मिट्टी का pH')}</h2>
        <p className="soil-ph-value">{value(ph)}</p>
        <p>{ph === null ? t('Reading unavailable', 'रीडिंग उपलब्ध नहीं') : ph < 7 ? t('Acidic', 'अम्लीय') : ph > 7 ? t('Alkaline', 'क्षारीय') : t('Neutral', 'उदासीन')}</p>
        {ph !== null && <div className="soil-ph-scale" aria-hidden="true">
          <div className="soil-ph-track"><span style={{ left: `${ph / 14 * 100}%` }} /></div>
          <div className="soil-ph-ticks"><span>0</span><span>7</span><span>14</span></div>
        </div>}
        {crop && ph !== null && <small>{t(crop.name_en, crop.name_hi)} · {t('Crop reference', 'फसल का संदर्भ')} {value(crop.phMin)}–{value(crop.phMax)}</small>}
      </section>
    </div>
    <section aria-labelledby="soil-nutrients">
      <h2 className="soil-section-title" id="soil-nutrients">{t('Soil nutrients', 'मिट्टी के पोषक तत्व')}</h2>
      {!hasNutrients && reading && <p className="soil-section-note">{t('Your node has not sent any nutrient readings.', 'आपके नोड से पोषक तत्वों की रीडिंग नहीं मिली।')}</p>}
      <dl className="soil-nutrient-grid">
        {nutrients.map(([key, en, hi]) => <div key={key}>
          <dt><span className={`soil-symbol soil-symbol-${key}`} aria-hidden="true">{key.toUpperCase()}</span>{t(en, hi)}</dt>
          <dd>{value(reading?.[key])}{reading?.[key] != null && <small> mg/kg</small>}</dd>
        </div>)}
      </dl>
    </section>
    <section aria-labelledby="soil-conditions">
      <h2 className="soil-section-title" id="soil-conditions">{t('Other sensor readings', 'सेंसर की बाकी रीडिंग')}</h2>
      <dl className="soil-condition-list">
        {conditions.map(([key, en, hi, unit, icon]) => <div key={key}>
          <dt><Icon name={icon} />{t(en, hi)}</dt>
          <dd>{value(reading?.[key])}{reading?.[key] != null && <small> {unit}</small>}</dd>
        </div>)}
      </dl>
    </section>
  </div>;
}

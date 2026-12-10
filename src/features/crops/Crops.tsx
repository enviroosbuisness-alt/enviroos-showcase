import { localeFor } from '../../app/languages';
import { useState } from 'react';
import { translate, type Language, type Profile } from '../../app/preferences';
import { Button, Icon, type IconName } from '../../components/ui';
import { crops, findCrop, type Crop } from './catalog';
import { CropIllustration } from './CropIllustration';

function CropRanges({ crop, language }: { crop: Crop; language: Language }) {
  const t = translate(language);
  const format = new Intl.NumberFormat(localeFor(language), { maximumFractionDigits: 1 });
  const range = (low: number, high: number) => `${format.format(low)}–${format.format(high)}`;
  const readings = [
    ['water_drop', t('Soil moisture', 'मिट्टी की नमी'), `${range(crop.moistureLow, crop.moistureGood)}%`],
    ['science', t('Soil pH', 'मिट्टी का pH'), range(crop.phMin, crop.phMax)],
    ['thermometer', t('Heat watch', 'गर्मी पर नज़र'), `${format.format(crop.heatWatch)}°C`],
  ] as const satisfies readonly (readonly [IconName, string, string])[];
  return <dl className="crop-ranges">{readings.map(([icon, label, value]) => <div key={icon}>
    <dt><Icon name={icon} />{label}</dt><dd>{value}</dd>
  </div>)}</dl>;
}

export function Crops({ profile, onCropChange }: { profile: Profile; onCropChange: (crop: string) => void }) {
  const t = translate(profile.language);
  const [search, setSearch] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const selected = findCrop(profile.crop);
  const name = selected ? t(selected.name_en, selected.name_hi) : profile.crop.trim();
  const query = search.trim().normalize('NFC').toLowerCase();
  const matches = crops.filter(crop => [t(crop.name_en, crop.name_hi), crop.name_en, crop.name_hi, crop.id]
    .some(label => label.normalize('NFC').toLowerCase().includes(query)));

  return <div className="crops-page">
    <header className="crops-heading"><h1>{t('Crops', 'फसलें')}</h1></header>
    <section className="crop-current" aria-labelledby="crop-current-title">
      <div className="crop-current-header">
        <span className="crop-current-icon">{selected ? <CropIllustration crop={selected.id} /> : <Icon name="grass" />}</span>
        <div>
          <p>{t('Your farm’s crop', 'आपके खेत की फसल')}</p>
          <h2 id="crop-current-title">{name || t('Choose your crop', 'अपनी फसल चुनें')}</h2>
        </div>
      </div>
      {selected ? <>
        <CropRanges crop={selected} language={profile.language} />
        <a href="#soil">{t('Compare with soil readings', 'मिट्टी की रीडिंग से तुलना करें')} <Icon name="arrow_forward" /></a>
      </> : <p className="crop-current-description">{name
        ? t('This crop has no reference ranges in the catalog.', 'इस फसल के संदर्भ मान सूची में नहीं हैं।')
        : t('Select a crop below to show its reference ranges in the Soil tab.', 'मिट्टी टैब में संदर्भ मान देखने के लिए नीचे से फसल चुनें।')}</p>}
    </section>
    <section aria-labelledby="crop-library-title">
      <div className="crop-library-heading">
        <h2 id="crop-library-title">{t('Crop library', 'फसलों की सूची')}</h2>
        <label className="crop-search"><Icon name="search" />
          <input value={search} type="search" aria-label={t('Search crops', 'फसल खोजें')} placeholder={t('Search crops', 'फसल खोजें')}
            onChange={event => setSearch(event.target.value)} />
        </label>
      </div>
      <p className="crop-library-note">{t('Use these ranges as a field reference. Conditions vary by variety and growth stage.', 'इन मानों को खेत के लिए संदर्भ मानें। किस्म और बढ़वार के चरण के हिसाब से ज़रूरतें बदलती हैं।')}</p>
      <p className="sr-only" role="status">{announcement ? t("{0} selected for your farm.", "आपके खेत के लिए {0} चुनी गई।", [announcement]) : ''}</p>
      <div className="crop-library">
        {matches.map(crop => {
          const active = crop.id === selected?.id;
          const label = t(crop.name_en, crop.name_hi);
          return <article key={crop.id} className="crop-card" data-selected={active}>
            <div className="crop-card-heading">
              <span className="crop-card-icon"><CropIllustration crop={crop.id} /></span>
              <h3>{label}</h3>
            </div>
            <Button icon={active ? 'check' : 'add'} className={active ? 'crop-selected' : ''}
              aria-disabled={active} aria-label={active ? t("{0} selected", "{0} चुनी गई", [label]) : t("Select {0}", "{0} चुनें", [label])}
              onClick={() => {
                if (active) return;
                onCropChange(crop.name_en);
                setAnnouncement(label);
              }}>{active ? t('Selected crop', 'चुनी गई फसल') : t('Select crop', 'फसल चुनें')}</Button>
            <details className="crop-card-reference">
              <summary><span>{t('Crop reference', 'फसल का संदर्भ')}</span><Icon name="expand_more" /></summary>
              <CropRanges crop={crop} language={profile.language} />
            </details>
          </article>;
        })}
      </div>
      {!matches.length && <div className="crop-empty">
        <p>{t('No crops match your search.', 'इस नाम की कोई फसल नहीं मिली।')}</p>
        <Button icon="close" onClick={() => setSearch('')}>{t('Clear search', 'खोज हटाएँ')}</Button>
      </div>}
    </section>
  </div>;
}

import { Button, Icon } from '../components/ui';
import { translate, type Language, type Profile } from './preferences';
import { findCrop } from '../features/crops/catalog';
import { LanguagePicker } from './LanguagePicker';

type Props = {
  profile: Profile;
  demo?: boolean;
  onLanguageChange: (language: Language) => void;
  onThemeChange: (theme: Profile['theme']) => void;
};

export function Header({ profile, demo, onLanguageChange, onThemeChange }: Props) {
  const t = translate(profile.language);
  const dark = profile.theme === 'dark';
  const crop = findCrop(profile.crop);
  const details = [crop ? t(crop.name_en, crop.name_hi) : profile.crop, profile.pincode].filter(Boolean).join(' · ');
  return <header className="app-header">
    <div className="app-header-inner">
      <a className="mobile-brand" href="#home">
        <img src={`${import.meta.env.BASE_URL}icons/icon.svg`} alt="" />
        EnviroOS
      </a>
      <a className="header-farm" href={demo ? '#home' : '#settings'} aria-label={demo ? t('Home', 'होम') : t('Open farm settings', 'खेत की सेटिंग खोलें')}>
        <span className="header-farm-icon"><Icon name="grass" /></span>
        <span className="header-farm-copy">
          <strong>{profile.farm || t('My farm', 'मेरा खेत')}</strong>
          {details && <small>{details}</small>}
        </span>
      </a>
      <div className="header-preferences" role="group" aria-label={t('Display preferences', 'स्क्रीन की सेटिंग')}>
        <LanguagePicker selected={profile.language} onChange={onLanguageChange} />
        <Button className="header-theme" icon={dark ? 'light_mode' : 'dark_mode'}
          aria-label={dark ? t('Switch to light mode', 'लाइट मोड चालू करें') : t('Switch to dark mode', 'डार्क मोड चालू करें')}
          onClick={() => onThemeChange(dark ? 'light' : 'dark')} />
      </div>
    </div>
  </header>;
}

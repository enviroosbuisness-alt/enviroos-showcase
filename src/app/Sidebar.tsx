import { Icon } from '../components/ui';
import { translate, type Language } from './preferences';
import type { NavRoute, Route } from './navigation';

const sections = [
  { id: 'field', en: 'Field', hi: 'खेत', links: ['home', 'soil', 'weather', 'crops', 'history'] },
  { id: 'tools', en: 'Tools', hi: 'उपकरण', links: ['agri', 'irrigation', 'rover'] },
  { id: 'services', en: 'Services', hi: 'सेवाएँ', links: ['market', 'transport'] },
] as const;

export function Sidebar({ available, active, language }: { available: readonly NavRoute[]; active: Route; language: Language }) {
  const t = translate(language);
  const byId = new Map(available.map(route => [route[0], route]));

  function link(id: Route) {
    const entry = byId.get(id);
    if (!entry) return null;
    const [, icon, en, hi] = entry;
    return <a key={id} className="sidebar-link" href={`#${id}`} aria-current={active === id ? 'page' : undefined}>
      <Icon name={icon} /><span>{t(en, hi)}</span>
    </a>;
  }

  return <aside className="sidebar">
    <a className="brand" href="#home">
      <img src={`${import.meta.env.BASE_URL}icons/icon.svg`} alt="" />
      <span>EnviroOS<small>{t('Farm workspace', 'खेती का कार्यक्षेत्र')}</small></span>
    </a>
    <nav className="sidebar-nav" aria-label={t('Main navigation', 'मुख्य मेनू')}>
      <div className="sidebar-sections">
        {sections.map(section => <section key={section.id} className="sidebar-group" aria-labelledby={`sidebar-${section.id}`}>
          <h2 id={`sidebar-${section.id}`}>{t(section.en, section.hi)}</h2>
          {section.links.map(link)}
        </section>)}
      </div>
      <div className="sidebar-settings">{link('settings')}</div>
    </nav>
  </aside>;
}

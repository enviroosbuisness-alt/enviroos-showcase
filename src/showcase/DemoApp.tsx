import { useEffect, useState } from 'react';
import { Header } from '../app/Header';
import { agriLiveHash, primaryRoutes, readRoute, routes, type Route } from '../app/navigation';
import { Sidebar } from '../app/Sidebar';
import { readStored, writeStored } from '../app/storage';
import { isLanguage, translate } from '../app/languages';
import type { Profile } from '../app/preferences';
import { Button, Icon } from '../components/ui';
import { demoReading } from '../domain/readings';
import { Agri } from '../features/agri/Agri';
import { agriOrigin } from '../features/agri/service';
import { Crops } from '../features/crops/Crops';
import { Dashboard } from '../features/dashboard/Dashboard';
import { History } from '../features/history/History';
import { Irrigation } from '../features/irrigation/Irrigation';
import { Market } from '../features/market/Market';
import { Soil } from '../features/soil/Soil';
import { Transport } from '../features/transport/Transport';
import { Weather } from '../features/weather/Weather';
import './demo.css';

const demoRoutes = routes.filter(([id]) => id !== 'settings' && id !== 'rover');
const profileKey = 'enviroos.showcase.demo';
const readings = [39, 36, 32, 29, 28].map((moisture, i, series) => ({
  ...demoReading(Date.now() - (series.length - i - 1) * 3600000),
  moisture, temp: 24 + i * 1.75,
}));
const reading = readings.at(-1) ?? null;

function demoProfile(): Profile {
  const saved = readStored<Partial<Profile>>(profileKey, {});
  return {
    language: isLanguage(saved.language) ? saved.language : 'en', theme: saved.theme === 'dark' ? 'dark' : 'light',
    farm: '', crop: typeof saved.crop === 'string' ? saved.crop : 'Rice', pincode: '411001',
    model: 'basic', source: 'demo', wakePhrase: false, device: '', secondDevice: '',
  };
}

function demoRoute(): Route {
  const route = readRoute();
  return route === 'settings' || route === 'rover' ? 'home' : route;
}

export function DemoApp() {
  const [profile, setProfile] = useState(demoProfile);
  const [route, setRoute] = useState(demoRoute);
  const [live, setLive] = useState(() => location.hash === agriLiveHash);
  const [agriReady, setAgriReady] = useState(false);
  const [menu, setMenu] = useState(false);
  const t = translate(profile.language);
  const status = t('Demo data', 'डेमो डेटा');

  useEffect(() => {
    function navigate() {
      setRoute(demoRoute());
      setLive(location.hash === agriLiveHash);
      setMenu(false);
      window.scrollTo(0, 0);
    }
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  useEffect(() => {
    document.documentElement.lang = profile.language;
    document.documentElement.dataset.theme = profile.theme;
    writeStored(profileKey, { language: profile.language, theme: profile.theme, crop: profile.crop });
  }, [profile]);
  useEffect(() => {
    if (route !== 'agri') return;
    const controller = new AbortController();
    void fetch(new URL('/health', agriOrigin), { signal: controller.signal }).then(response => response.json())
      .then(result => { if (!controller.signal.aborted) setAgriReady(result.ready === true); }).catch(() => {});
    return () => controller.abort();
  }, [route]);

  return <div className="shell">
    <Sidebar available={demoRoutes} active={route} language={profile.language} />
    <div className="workspace">
      <Header profile={profile} demo
        onLanguageChange={language => setProfile(current => ({ ...current, language }))}
        onThemeChange={theme => setProfile(current => ({ ...current, theme }))} />
      <main id="main" className={route === 'home' ? 'home-main' : undefined}>
        {route === 'home' && <Dashboard profile={profile} reading={reading} statusLabel={status}
          statusTone="neutral" node="main" onNodeChange={() => {}} />}
        {route === 'soil' && <Soil profile={profile} reading={reading} statusLabel={status}
          statusTone="neutral" node="main" onNodeChange={() => {}} />}
        {route === 'history' && <History readings={readings} language={profile.language} device="" cloudStatus="idle" demo />}
        {route === 'weather' && <Weather profile={profile} demo onPinChange={pincode => setProfile(current => ({ ...current, pincode }))} />}
        {route === 'agri' && <Agri profile={profile} reading={reading} mode={live && agriReady ? 'live' : 'text'} demo={!agriReady} />}
        {route === 'crops' && <Crops profile={profile} onCropChange={crop => setProfile(current => ({ ...current, crop }))} />}
        {route === 'irrigation' && <Irrigation profile={profile} reading={reading} />}
        {route === 'market' && <Market profile={profile} />}
        {route === 'transport' && <Transport profile={profile} />}
      </main>
      <footer>EnviroOS · {status}</footer>
    </div>
    <nav className="mobile-nav" aria-label={t('Main navigation', 'मुख्य मेनू')}>
      {demoRoutes.filter(([id]) => primaryRoutes.includes(id)).map(([id, icon, en, hi]) =>
        <a key={id} href={`#${id}`} onClick={() => setMenu(false)} aria-current={route === id ? 'page' : undefined}>
          <Icon name={icon} /><span>{id === 'home' ? t('Home', 'होम') : t(en, hi)}</span>
        </a>)}
      <button type="button" aria-expanded={menu} aria-controls="demo-more" onClick={() => setMenu(open => !open)}>
        <Icon name="menu" /><span>{t('More', 'और')}</span>
      </button>
    </nav>
    {menu && <nav id="demo-more" className="demo-more" aria-label={t('More tools', 'और सेवाएँ')}>
      <Button icon="close" onClick={() => setMenu(false)} aria-label={t('Close menu', 'मेनू बंद करें')} />
      {demoRoutes.filter(([id]) => !primaryRoutes.includes(id)).map(([id, icon, en, hi]) =>
        <a key={id} href={`#${id}`} onClick={() => setMenu(false)}><Icon name={icon} />{t(en, hi)}</a>)}
    </nav>}
  </div>;
}

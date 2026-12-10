import { localeFor } from '../../app/languages';
import { useEffect, useRef, useState } from 'react';
import { cloudSettings, loadCloudHistory } from './cloud';
import { translate, type Language } from '../../app/preferences';
import { Button, Icon, Status } from '../../components/ui';
import type { Reading } from '../../domain/readings';
import { Trend, type Metric } from './Trend';

export function History({ readings, language, device, cloudStatus, demo }: {
  readings: Reading[]; language: Language; device: string; cloudStatus: string; demo: boolean;
}) {
  const t = translate(language);
  const locale = localeFor(language);
  const time = new Intl.DateTimeFormat(locale, { dateStyle: 'short', timeStyle: 'short' });
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const format = (value: number | null, unit: string) => value == null || !Number.isFinite(value) ? '—' : number.format(value) + unit;
  const [cloud, setCloud] = useState<Reading[] | null>(null);
  const [source, setSource] = useState<'session' | 'cloud'>('session');
  const [load, setLoad] = useState<'idle' | 'loading' | 'error'>('idle');
  const [metric, setMetric] = useState<Metric>('moisture');
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  async function refresh() {
    request.current?.abort();
    const current = new AbortController();
    request.current = current;
    setSource('cloud');
    setLoad('loading');
    setCloud(null);
    try {
      const result = await loadCloudHistory(cloudSettings(), device, AbortSignal.any([current.signal, AbortSignal.timeout(12000)]));
      if (!current.signal.aborted) { setCloud(result); setLoad('idle'); }
    } catch {
      if (!current.signal.aborted) setLoad('error');
    }
  }
  const displayed = [...(source === 'cloud' ? cloud ?? [] : readings)]
    .filter(reading => Number.isFinite(reading.timestamp))
    .sort((a, b) => a.timestamp - b.timestamp);
  const config = cloudSettings();
  const canLoadCloud = Boolean(device && config.url && config.anonKey);
  const newest = displayed.at(-1);
  return <div className="history-page">
    <header className="history-heading">
      <h1>{t('History', 'पुरानी रीडिंग')}</h1>
      {demo && source === 'session' && <Status tone="neutral">{t('Demo data', 'डेमो डेटा')}</Status>}
    </header>
    <div className="history-source">
      <div className="history-switch" role="group" aria-label={t('History source', 'रीडिंग का स्रोत')}>
        <Button icon="history" aria-pressed={source === 'session'} onClick={() => setSource('session')}>{t('This session', 'इस बार की रीडिंग')}</Button>
        {!demo && <Button icon="cloud_download" aria-pressed={source === 'cloud'} disabled={load === 'loading'}
          onClick={() => { if (canLoadCloud && !cloud) void refresh(); else setSource('cloud'); }}>{t('Cloud history', 'क्लाउड रीडिंग')}</Button>}
      </div>
      {source === 'cloud' && canLoadCloud && cloud && <Button icon="restart_alt" onClick={() => void refresh()}>{t('Refresh', 'फिर देखें')}</Button>}
    </div>
    {cloudStatus === 'error' && <p className="history-note" role="status">{t('The latest reading could not be saved to the cloud.', 'आख़िरी रीडिंग क्लाउड में सेव नहीं हुई।')}</p>}
    {source === 'cloud' && !canLoadCloud ? <div className="history-empty">
      <Icon name="cloud" /><div><h2>{t('Connect cloud history', 'क्लाउड रीडिंग जोड़ें')}</h2>
      <p>{t('Add your sensor node and Supabase details in Farm Settings.', 'खेत की सेटिंग में सेंसर नोड और Supabase की जानकारी डालें।')}</p></div>
      <a className="button" href="#settings">{t('Farm settings', 'खेत की सेटिंग')}</a>
    </div> : source === 'cloud' && load === 'loading' ? <p className="history-note" role="status">{t('Loading cloud history…', 'क्लाउड रीडिंग आ रही है…')}</p>
    : source === 'cloud' && load === 'error' ? <div className="history-empty">
      <Icon name="cloud" /><h2>{t('Cloud history unavailable', 'क्लाउड रीडिंग उपलब्ध नहीं')}</h2>
      <Button icon="restart_alt" onClick={() => void refresh()}>{t('Try again', 'फिर कोशिश करें')}</Button>
    </div> : !newest ? <div className="history-empty">
      <Icon name="history" /><div><h2>{t('No readings yet', 'अभी कोई रीडिंग नहीं')}</h2>
      <p>{source === 'cloud' ? t('No cloud readings for this node.', 'इस नोड की कोई क्लाउड रीडिंग नहीं है।') :
        t('Readings will appear here when your node sends data.', 'नोड से डेटा आने पर रीडिंग यहाँ दिखेंगी।')}</p></div>
    </div> : <>
      <div className="history-latest">
        <div><p>{t('Latest reading', 'आख़िरी रीडिंग')}</p><strong>{time.format(newest.timestamp)}</strong></div>
        <div><p>{t('Soil moisture', 'मिट्टी की नमी')}</p><strong>{format(newest.moisture, '%')}</strong></div>
        <div><p>{t('Temperature', 'तापमान')}</p><strong>{format(newest.temp, ' °C')}</strong></div>
      </div>
      <Trend readings={displayed} language={language} metric={metric} onMetricChange={setMetric} />
      <section aria-labelledby="history-recent">
        <h2 id="history-recent">{t('Recent readings', 'हाल की रीडिंग')}</h2>
        <div className="history-table-wrap">
          <table className="history-table" aria-labelledby="history-recent">
            <thead><tr><th scope="col">{t('Date and time', 'तारीख और समय')}</th>
              <th scope="col">{t('Moisture', 'नमी')}</th><th scope="col">{t('Temperature', 'तापमान')}</th></tr></thead>
            <tbody>{[...displayed].reverse().map((reading, index) => <tr key={`${reading.timestamp}-${index}`}>
              <td><time dateTime={new Date(reading.timestamp).toISOString()}>{time.format(reading.timestamp)}</time></td>
              <td>{format(reading.moisture, '%')}</td><td>{format(reading.temp, ' °C')}</td>
            </tr>)}</tbody>
          </table>
        </div>
      </section>
    </>}
  </div>;
}



import { localeFor } from '../../app/languages';
import { useEffect, useState } from 'react';
import { translate, type Profile } from '../../app/preferences';
import { readStored, writeStored } from '../../app/storage';
import { Button, Icon, Status } from '../../components/ui';
import { PumpSettings } from './PumpSettings';
import { defaultRules, pumpDecision, validRules, type Decision, type PumpReadings, type PumpRules, type Reason, type Run } from './pumpRules';

const key = 'enviroos.pump';
type Activity = { at: number; reason: Reason };
type Pump = { run: Run | null; fault: boolean; pausedUntil: number; activity: Activity[] };
const idle: Pump = { run: null, fault: false, pausedUntil: 0, activity: [] };
const reasons: Record<Reason, [string, string]> = {
  'manual-start': ['Started manually', 'हाथ से चालू किया'],
  'manual-stop': ['Stopped manually', 'हाथ से बंद किया'],
  'dry-soil': ['Started at the low moisture threshold', 'नमी कम होने पर चालू हुआ'],
  heat: ['Started at the temperature threshold', 'तापमान की सीमा पर चालू हुआ'],
  light: ['Started at the light threshold', 'रोशनी की सीमा पर चालू हुआ'],
  target: ['Stopped at the target moisture level', 'नमी तय स्तर पर पहुँचने पर बंद हुआ'],
  runtime: ['Stopped at the maximum run time', 'चलने की अधिकतम अवधि पूरी होने पर बंद हुआ'],
  'no-rise': ['Stopped because moisture did not rise', 'नमी नहीं बढ़ी, इसलिए बंद हुआ'],
  'no-reading': ['Stopped because the moisture reading is unavailable', 'नमी की रीडिंग नहीं मिली, इसलिए बंद हुआ'],
};

function applyDecision(pump: Pump, decision: NonNullable<Decision>, now: number, moisture: number | null): Pump {
  return {
    ...pump,
    run: decision.action === 'start' && moisture !== null ? { startedAt: now, moisture } : null,
    fault: ['runtime', 'no-rise', 'no-reading'].includes(decision.reason),
    activity: [{ at: now, reason: decision.reason }, ...pump.activity].slice(0, 8),
  };
}

export function Irrigation({ profile, reading }: { profile: Profile; reading: PumpReadings | null }) {
  const t = translate(profile.language);
  const [rules, setRules] = useState(() => {
    const saved = { ...defaultRules, ...readStored<Partial<PumpRules>>(key, {}) };
    return validRules(saved) ? saved : defaultRules;
  });
  const [pump, setPump] = useState<Pump>(idle);
  const [now, setNow] = useState(Date.now);
  const demo = profile.source === 'demo' && profile.model !== 'rover';
  const moisture = reading?.moisture ?? null;
  const temp = reading?.temp ?? null;
  const lux = reading?.lux ?? null;
  const paused = now < pump.pausedUntil;
  const canToggle = demo && (pump.run || moisture !== null);
  const operating = demo && pump.run;
  const locale = localeFor(profile.language);
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const time = new Intl.DateTimeFormat(locale, { timeStyle: 'short' });

  useEffect(() => {
    if (!demo) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [demo]);
  useEffect(() => {
    if (!demo) return;
    setPump(previous => {
      const automatic = rules.mode === 'auto' && !previous.fault && now >= previous.pausedUntil;
      const decision = pumpDecision({ moisture, temp, lux }, previous.run, rules, now, automatic);
      return decision ? applyDecision(previous, decision, now, moisture) : previous;
    });
  }, [demo, moisture, temp, lux, rules, now]);

  function save(next: PumpRules) {
    if (!writeStored(key, { ...readStored(key, {}), ...next })) return false;
    setRules(next);
    return true;
  }

  function toggle() {
    if (!demo) return;
    const at = Date.now();
    setPump(previous => {
      if (!previous.run && moisture === null) return previous;
      const decision = previous.run ? { action: 'stop', reason: 'manual-stop' } as const : { action: 'start', reason: 'manual-start' } as const;
      return { ...applyDecision(previous, decision, at, moisture), pausedUntil: at + 30 * 60_000 };
    });
    setNow(at);
  }

  const pumpTitle = !demo ? t('Pump control unavailable here', 'यहाँ पंप का नियंत्रण उपलब्ध नहीं') :
    operating ? t('Pump running', 'पंप चालू है') : t('Pump stopped', 'पंप बंद है');
  const reason = pump.activity[0]?.reason;
  return <div className="irrigation-page">
    <header className="irrigation-heading">
      <h1>{t('Irrigation', 'सिंचाई')}</h1>
      <Status tone={demo ? 'neutral' : 'warn'}>{demo ? t('Demo pump', 'डेमो पंप') : t('Demo controls unavailable', 'डेमो नियंत्रण उपलब्ध नहीं')}</Status>
    </header>
    <div className="irrigation-overview">
      <section className="irrigation-pump">
        <span className="irrigation-mark"><Icon name="water_drop" /></span>
        <div><h2>{pumpTitle}</h2>
          {!demo ? <p>{profile.model === 'rover'
            ? t('Use the Rover planner for supported live pump controls.', 'समर्थित पंप चलाने के लिए रोवर प्लानर खोलें।')
            : t('This device has no pump controls on this screen.', 'इस स्क्रीन पर इस डिवाइस के पंप का नियंत्रण नहीं है।')}</p>
          : <p role="status">{reason ? t(...reasons[reason]) : t('Waiting for the start rule or a manual start.', 'चालू करने का नियम पूरा होने या हाथ से चालू करने का इंतज़ार है।')}</p>}
        </div>
        {demo && <div className="irrigation-pump-actions">
          <Button icon={operating ? 'stop_circle' : 'play_arrow'} className={operating ? 'irrigation-stop' : 'irrigation-start'}
            disabled={!canToggle} onClick={toggle}>{operating ? t('Stop demo pump', 'डेमो पंप रोकें') : t('Start demo pump', 'डेमो पंप चलाएँ')}</Button>
          {pump.fault && <Button icon="restart_alt" onClick={() => setPump(previous => ({ ...previous, fault: false }))}>
            {t('Clear stop alert', 'बंद होने की चेतावनी हटाएँ')}
          </Button>}
        </div>}
        {!demo && profile.model === 'rover' && <a className="button" href="#rover"><Icon name="smart_toy" />{t('Open Rover', 'रोवर खोलें')}</a>}
        {demo && rules.mode === 'auto' && paused && <div className="irrigation-pause">
          <p>{t('Automatic mode paused after manual control.', 'हाथ से चलाने के बाद अपने आप वाला मोड रुका है।')}</p>
          <Button icon="restart_alt" onClick={() => setPump(previous => ({ ...previous, pausedUntil: 0 }))}>{t('Resume automatic mode', 'अपने आप वाला मोड फिर चालू करें')}</Button>
        </div>}
      </section>
      <section className="irrigation-moisture">
        <h2><Icon name="water_drop" />{t('Soil moisture', 'मिट्टी की नमी')}</h2>
        <p className="irrigation-value">{moisture === null ? '—' : number.format(moisture) + '%'}</p>
        {moisture !== null && <meter min={0} max={100} value={moisture} aria-label={t('Current soil moisture', 'अभी की मिट्टी की नमी')} />}
        <dl><div><dt>{t('Start at or below', 'इतनी या इससे कम पर चालू')}</dt><dd>{number.format(rules.startBelow)}%</dd></div>
          <div><dt>{t('Stop at or above', 'इतनी या इससे ज़्यादा पर बंद')}</dt><dd>{number.format(rules.stopAbove)}%</dd></div></dl>
      </section>
    </div>
    {demo && <PumpSettings rules={rules} language={profile.language} onSave={save} />}
    {!!pump.activity.length && <section className="irrigation-activity">
      <h2><Icon name="history" />{t('Activity this session', 'इस बार की गतिविधि')}</h2>
      <ul>{pump.activity.map((event, index) => <li key={`${event.at}-${index}`}>
        <span>{t(...reasons[event.reason])}</span><time dateTime={new Date(event.at).toISOString()}>{time.format(event.at)}</time>
      </li>)}</ul>
    </section>}
  </div>;
}

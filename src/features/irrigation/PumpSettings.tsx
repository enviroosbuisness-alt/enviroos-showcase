import { useState, type FormEvent } from 'react';
import { translate, type Language } from '../../app/preferences';
import { Button, Icon } from '../../components/ui';
import { ruleLimits, validRules, type PumpRules } from './pumpRules';

type Key = Exclude<keyof PumpRules, 'mode'>;
const fields = [
  ['startBelow', 'Start at or below (%)', 'इतनी नमी या इससे कम पर चालू (%)'],
  ['stopAbove', 'Stop at or above (%)', 'इतनी नमी या इससे ज़्यादा पर बंद (%)'],
  ['tempAbove', 'Temperature trigger (°C)', 'तापमान से चालू (°C)'],
  ['luxAbove', 'Light trigger (lx)', 'रोशनी से चालू (lx)'],
  ['maxRunMin', 'Maximum run (minutes)', 'चलने की अधिकतम अवधि (मिनट)'],
  ['dryWaitSec', 'Check for a rise after (seconds)', 'इतने सेकंड बाद नमी में बढ़त जाँचें'],
] as const satisfies readonly (readonly [Key, string, string])[];

export function PumpSettings({ rules, language, onSave }: { rules: PumpRules; language: Language; onSave: (rules: PumpRules) => boolean }) {
  const t = translate(language);
  const [message, setMessage] = useState<{ error: boolean; text: string } | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: Key) => String(data.get(name) ?? '').trim();
    const optional = (name: Key) => value(name) === '' ? null : Number(value(name));
    const next: PumpRules = {
      mode: data.get('mode') === 'manual' ? 'manual' : 'auto',
      startBelow: Number(value('startBelow')), stopAbove: Number(value('stopAbove')),
      tempAbove: optional('tempAbove'), luxAbove: optional('luxAbove'),
      maxRunMin: Number(value('maxRunMin')), dryWaitSec: Number(value('dryWaitSec')),
    };
    if (!validRules(next)) {
      setMessage({ error: true, text: t('Start moisture must be lower than stop moisture. Check the settings.', 'चालू करने की नमी, रोकने की नमी से कम होनी चाहिए। सेटिंग जाँचें।') });
      return;
    }
    const saved = onSave(next);
    setMessage(saved ? { error: false, text: t('Rules saved', 'नियम सेव हो गए') } :
      { error: true, text: t('Settings could not be saved.', 'सेटिंग सेव नहीं हुई।') });
  }

  function input([name, en, hi]: typeof fields[number]) {
    const optional = name === 'tempAbove' || name === 'luxAbove';
    return <label key={name}>{t(en, hi)}
      <input name={name} type="number" min={ruleLimits[name][0]} max={ruleLimits[name][1]}
        step={name === 'dryWaitSec' || name === 'luxAbove' ? '1' : 'any'}
        defaultValue={rules[name] ?? ''} required={!optional} placeholder={optional ? t('Off', 'बंद') : undefined} />
    </label>;
  }

  return <section className="irrigation-settings">
    <h2><Icon name="tune" />{t('Pump rules', 'पंप के नियम')}</h2>
    <form noValidate onSubmit={submit} onChange={() => setMessage(null)}>
      <div className="fields">
        <label className="irrigation-mode">{t('Mode', 'मोड')}<select name="mode" defaultValue={rules.mode}>
          <option value="auto">{t('Automatic', 'अपने आप')}</option>
          <option value="manual">{t('Manual', 'हाथ से')}</option>
        </select></label>
        {fields.slice(0, 2).map(input)}
      </div>
      <details className="irrigation-advanced">
        <summary>{t('Advanced rules & safeguards', 'अतिरिक्त नियम और सुरक्षा')}</summary>
        <p>{t('Heat or light can start the demo pump in automatic mode while moisture is below the stop level. Leave a trigger blank to turn it off.', 'अपने आप वाले मोड में, नमी रोकने के स्तर से कम हो तो गर्मी या रोशनी से डेमो पंप चालू हो सकता है। नियम बंद रखने के लिए जगह खाली छोड़ें।')}</p>
        <div className="fields">{fields.slice(2).map(input)}</div>
      </details>
      <div className="actions">
        <Button type="submit" className="primary" icon="save">{t('Save rules', 'नियम सेव करें')}</Button>
        {message && <p role={message.error ? 'alert' : 'status'}>{message.text}</p>}
      </div>
    </form>
  </section>;
}

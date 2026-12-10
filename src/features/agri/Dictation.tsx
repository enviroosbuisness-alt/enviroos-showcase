import { languages } from '../../app/languages';
import { useEffect, useRef, useState } from 'react';
import { translate, type Language } from '../../app/preferences';
import { Button } from '../../components/ui';
import { RecognitionAPI } from './voice';

export function Dictation({ language, onText, disabled }: { language: Language; onText: (text: string) => void; disabled: boolean }) {
  const t = translate(language);
  const recognition = useRef<InstanceType<NonNullable<typeof RecognitionAPI>> | null>(null);
  const [active, setActive] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => () => recognition.current?.abort(), []);
  if (!RecognitionAPI) return null;
  function start() {
    if (!RecognitionAPI) return;
    if (recognition.current) { recognition.current.abort(); return; }
    setError(false);
    const session = new RecognitionAPI();
    session.lang = languages[language].locale;
    session.onresult = event => onText(event.results[0]?.[0]?.transcript ?? '');
    session.onerror = () => setError(true);
    session.onend = () => { recognition.current = null; setActive(false); };
    try { session.start(); recognition.current = session; setActive(true); }
    catch { setError(true); }
  }
  const label = active ? t('Stop listening', 'सुनना बंद करें') : t('Speak a question', 'बोलकर पूछें');
  return <div className="actions">
    <Button icon={active ? 'mic_off' : 'mic'} title={label} disabled={disabled} aria-pressed={active} onClick={start}>
      <span className="agri-tool-label">{label}</span>
    </Button>
    {error && <span role="alert">{t('Microphone unavailable.', 'माइक उपलब्ध नहीं है।')}</span>}
  </div>;
}

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { translate, type Language } from '../../app/preferences';
import { languages } from '../../app/languages';
import { agriLiveHash } from '../../app/navigation';
import { Button, Icon } from '../../components/ui';
import { startLiveSession } from './liveSession';
import { RecognitionAPI } from './voice';
import { VoiceOrb } from './VoiceOrb';

type Turn = { question: string; answer: string };
type Props = {
  apiKey?: string; instruction: string; language: Language; busy: boolean; wakeEnabled: boolean;
  showPanel: boolean; showPill: boolean; onTurn: (turn: Turn) => void; onActive: (active: boolean) => void;
};
const empty = { question: '', answer: '' };
const wakePhrase = /^(?:(?:hey|hay|ok(?:ay)?)[\s,]+(?:agri|agree|agry|agreee|jaggery)\b|he[\s,]+agree\b|(?:हे|हेय|ओके)\s*(?:एग्री|ऐग्री|अग्री|एगरी))/iu;
const standaloneWakePhrase = /^(?:jaggery|i\s+agree)[.!?…]*$/iu;
const nativeWakePhrase = /^(?:హే[\s,]*అగ్రి|ಹೇ[\s,]*ಅಗ್ರಿ|হে[\s,]*এগ্রি|ஹே[\s,]*அக்ரி|હે[\s,]*એગ્રી)/u;

export function LiveControls({ apiKey, instruction, language, busy, wakeEnabled, showPanel, showPill, onTurn, onActive }: Props) {
  const t = translate(language);
  const [state, setState] = useState<'idle' | 'connecting' | 'live'>('idle');
  const [error, setError] = useState('');
  const [callError, setCallError] = useState('');
  const [turn, setTurn] = useState(empty);
  const [standby, setStandby] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [speechLocale, setSpeechLocale] = useState('');
  const [heardPhrase, setHeardPhrase] = useState('');
  const [visible, setVisible] = useState(() => !document.hidden);
  const [phase, setPhase] = useState<'listening' | 'thinking' | 'speaking'>('listening');
  const stage = useRef<HTMLElement>(null);
  const connection = useRef<AbortController | null>(null);
  const wakeSession = useRef<InstanceType<NonNullable<typeof RecognitionAPI>> | null>(null);
  const generation = useRef(0);
  const launch = useRef(start);
  const arm = useRef(wake);

  useEffect(() => { launch.current = start; arm.current = wake; });

  useEffect(() => {
    if (!wakeEnabled || !apiKey || !visible || busy || state !== 'idle') return;
    void arm.current();
    return () => {
      generation.current++;
      const listener = wakeSession.current;
      wakeSession.current = null;
      listener?.abort();
      setPreparing(false);
      setStandby(false);
    };
  }, [wakeEnabled, apiKey, visible, busy, state, language]);

  useEffect(() => {
    const visibility = () => {
      setVisible(!document.hidden);
      if (document.hidden) {
        connection.current?.abort();
      }
    };
    document.addEventListener('visibilitychange', visibility);
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      generation.current++;
      wakeSession.current?.abort();
      connection.current?.abort();
    };
  }, []);

  function start(fromWakePhrase = false) {
    if (!apiKey || busy || connection.current || document.hidden) return;
    generation.current++;
    wakeSession.current?.abort();
    wakeSession.current = null;
    setPreparing(false);
    setStandby(false);
    setError('');
    setCallError('');
    setTurn(empty);
    setPhase('listening');
    setState('connecting');
    onActive(true);
    const controller = new AbortController();
    connection.current = controller;
    function end(reason: 'closed' | 'connection' | 'microphone') {
      if (connection.current !== controller) return;
      connection.current = null;
      setState('idle');
      onActive(false);
      setTurn(empty);
      setPhase('listening');
      if (reason === 'microphone') setCallError(t('Could not open the microphone.', 'माइक चालू नहीं हुआ।'));
      if (reason === 'connection') setCallError(t('Call disconnected. Check your connection and try again.', 'कॉल कट गई। इंटरनेट जाँचें और फिर कोशिश करें।'));
    }
    void startLiveSession({
      key: apiKey, instruction, signal: controller.signal,
      onReady: () => { if (connection.current === controller) setState('live'); },
      greeting: fromWakePhrase ? t(
        'Greet the farmer now. Say only: Hello, I’m Agri. How can I help?',
        'किसान का अभी स्वागत करें। सिर्फ़ कहें: नमस्ते, मैं एग्री हूँ। मैं आपकी क्या मदद करूँ?',
      ) : undefined,
      onEnd: end,
      onPartial: next => { if (connection.current === controller) setTurn(next); },
      onTurn: next => { if (connection.current === controller) onTurn(next); },
      onPhase: next => { if (connection.current === controller) setPhase(next); },
      onLevels: (mic, reply) => {
        if (connection.current !== controller || !stage.current) return;
        stage.current.style.setProperty('--mic-level', mic.toFixed(3));
        stage.current.style.setProperty('--reply-level', reply.toFixed(3));
      },
    }).catch(() => end('connection'));
  }

  async function wake() {
    const Recognition = RecognitionAPI;
    if (!apiKey || busy || connection.current || document.hidden) return;
    const token = ++generation.current;
    const active = () => token === generation.current && !document.hidden;
    setPreparing(true);
    setError('');
    setHeardPhrase('');
    try {
      if (!Recognition?.available) throw new Error('Local recognition unsupported');
      const locales = new Set([languages[language].locale, ...(language === 'mwr' ? ['hi-IN'] : []), 'en-IN', 'en-US']);
      const packs = [];
      for (const locale of locales) {
        const options = { langs: [locale], processLocally: true };
        const status = await Recognition.available(options).catch(() => 'unavailable');
        if (!active()) return;
        packs.push({ locale, options, status });
      }
      const installed = packs.find(pack => pack.status === 'available');
      const downloadable = packs.find(pack => pack.status === 'downloadable' || pack.status === 'downloading');
      let locale = installed?.locale;
      if (!locale && downloadable && Recognition.install) {
        if (await Recognition.install(downloadable.options)) locale = downloadable.locale;
      }
      if (!active()) return;
      const listener = new Recognition();
      if (!locale || !('processLocally' in listener)) throw new Error('Local speech unavailable');
      listener.processLocally = true;
      listener.lang = locale;
      listener.continuous = true;
      listener.interimResults = true;
      listener.maxAlternatives = 3;
      let detected = false;
      let retry = true;
      listener.onresult = event => {
        if (!active() || detected) return;
        const result = event.results[event.results.length - 1];
        const alternatives = Array.from(result ?? [], entry => entry.transcript.trim());
        if (alternatives[0]) setHeardPhrase(alternatives[0]);
        if (!alternatives.some(text => wakePhrase.test(text) || nativeWakePhrase.test(text) || standaloneWakePhrase.test(text))) return;
        detected = true;
        listener.abort();
      };
      listener.onend = () => {
        if (wakeSession.current !== listener) return;
        if (active() && retry && !detected) {
          window.setTimeout(() => {
            if (!active() || wakeSession.current !== listener) return;
            try { listener.start(); } catch {
              wakeSession.current = null;
              setStandby(false);
              setError(t('Could not restart standby.', 'स्टैंडबाय फिर चालू नहीं हुआ।'));
            }
          }, 300);
          return;
        }
        wakeSession.current = null;
        setStandby(false);
        if (active() && detected) launch.current(true);
      };
      listener.onerror = event => {
        if (!active() || detected || event.error === 'no-speech') return;
        retry = false;
        setError(event.error === 'not-allowed'
          ? t('Allow microphone access to use standby.', 'स्टैंडबाय के लिए माइक की अनुमति दें।')
          : t('Standby stopped. Try starting it again.', 'स्टैंडबाय बंद हो गया। फिर चालू करें।'));
      };
      wakeSession.current = listener;
      listener.start();
      setSpeechLocale(locale);
      setStandby(true);
    } catch {
      if (active()) {
        wakeSession.current = null;
        setError(t('Offline speech is unavailable on this browser. You can still start live voice.', 'इस ब्राउज़र में ऑफ़लाइन बोलने की सुविधा नहीं है। लाइव आवाज़ फिर भी चालू कर सकते हैं।'));
      }
    } finally {
      if (active()) setPreparing(false);
    }
  }

  const phaseLabel = {
    listening: t('Listening', 'सुन रहा है'),
    thinking: t('Thinking', 'सोच रहा है'),
    speaking: t('Speaking', 'बोल रहा है'),
  }[phase];
  const pillStatus = state === 'connecting' ? t('Connecting', 'जुड़ रहा है') : state === 'live' ? phaseLabel
    : preparing ? t('Preparing', 'तैयार हो रहा है') : standby ? t('Listening', 'सुन रहा है')
    : error || !apiKey ? t('Unavailable', 'उपलब्ध नहीं') : t('Paused', 'रुका हुआ है');
  if (!showPanel) return showPill && (wakeEnabled || state !== 'idle') ? createPortal(
    <aside className="agri-status-pill" aria-label={t('Agri AI voice', 'एग्री एआई की आवाज़')}>
      <a href={agriLiveHash} title={callError || error || undefined}>
        <Icon name="graphic_eq" />
        <span role="status">{t('Agri', 'एग्री')} · {pillStatus}</span>
      </a>
      {state !== 'idle' && <Button icon="call_end" aria-label={t('End call', 'कॉल बंद करें')} onClick={() => connection.current?.abort()} />}
    </aside>, document.body,
  ) : null;

  return <section className="agri-live" ref={stage} aria-labelledby="agri-live-heading"
    data-phase={state === 'live' ? phase : state === 'idle' && standby ? 'standby' : state}>
    <header className="agri-live-heading">
      <a href="#settings" className="agri-voice-settings" aria-label={t('“Hey Agri” settings', '“हे एग्री” की सेटिंग')}><Icon name="settings" /></a>
    </header>
    <div className="agri-live-stage">
      <VoiceOrb />
      <div className="agri-live-readout">
        <h2 id="agri-live-heading">{t('Agri AI Live', 'एग्री एआई लाइव')}</h2>
        <p className="agri-live-status" role="status">{!apiKey ? t('Live voice needs a Gemini connection.', 'लाइव आवाज़ के लिए Gemini कनेक्शन चाहिए।') :
          state === 'connecting' ? t('Connecting…', 'कनेक्शन हो रहा है…') :
          state === 'live' ? phaseLabel :
          preparing ? t('Preparing offline speech…', 'ऑफ़लाइन बोलने की सुविधा तैयार हो रही है…') :
          standby ? t('Say “Hey Agri” to start a call.', 'कॉल शुरू करने के लिए “हे एग्री” बोलें।') :
          t('Ready to start a call.', 'कॉल शुरू करने के लिए तैयार।')}</p>
      </div>
      {apiKey && <div className="agri-voice-actions">
        <Button icon={state === 'idle' ? 'mic' : 'call_end'} className={state === 'idle' ? 'agri-call-start' : 'agri-call-end'}
          disabled={busy && state === 'idle'} onClick={() => state === 'idle' ? start() : connection.current?.abort()}>
          {state === 'idle' ? t('Start live voice', 'लाइव आवाज़ चालू करें') : t('End call', 'कॉल बंद करें')}
        </Button>
      </div>}
    </div>
    {(callError || (wakeEnabled && error)) && <div className="agri-live-notice">
      <p role="alert">{callError || error}</p>
      <Button icon="close" aria-label={t('Dismiss message', 'संदेश बंद करें')} onClick={() => { setCallError(''); setError(''); }} />
    </div>}
    {state === 'live' && (turn.question || turn.answer) && <div className="agri-live-transcript">
      {turn.question && <p><strong>{t('You', 'आप')}</strong>{turn.question}</p>}
      {turn.answer && <p><strong>{t('Agri', 'एग्री')}</strong>{turn.answer}</p>}
    </div>}
    {standby && <details className="agri-voice-details">
      <summary>{t('Wake phrase details', 'वेक फ़्रेज़ की जानकारी')}</summary>
      <p>{t("Offline speech: {0}", "ऑफ़लाइन बोलने की भाषा: {0}", [speechLocale])}</p>
      {heardPhrase && <p>{t("Last heard: “{0}”", "आखिरी बार सुना: “{0}”", [heardPhrase])}</p>}
    </details>}
  </section>;
}

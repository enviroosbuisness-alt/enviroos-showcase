import { languages } from '../../app/languages';
import { Composer } from './Composer';
import { ChatPicker } from './ChatPicker';
import { useChatTitle } from './chatTitle';
import { useAgriChats, type Message } from './chats';
import { LiveControls } from './LiveControls';
import { ReplyMarkdown } from './ReplyMarkdown';
import { readPhoto } from './photo';
import { ReplyActions } from './ReplyActions';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { translate, type Profile } from '../../app/preferences';
import { agriLiveHash } from '../../app/navigation';
import { Button, Icon, Status } from '../../components/ui';
import type { Reading } from '../../domain/readings';

const key = import.meta.env.VITE_GEMINI_API_KEY;
const model = import.meta.env.VITE_GEMINI_TEXT_MODEL || 'gemini-3.1-flash-lite-preview';
const prompts = [
  ['water_drop', 'How wet is my soil?', 'मेरी मिट्टी में कितनी नमी है?'],
  ['grass', 'What do my readings mean?', 'मेरे खेत की रीडिंग का क्या मतलब है?'],
] as const;

export function Agri({ profile, reading, mode, demo = false }: { profile: Profile; reading: Reading | null; mode: 'text' | 'live' | null; demo?: boolean }) {
  const t = translate(profile.language);
  const { active, conversations, messages, setMessages, openConversation, newConversation, deleteConversation, saveTitle, saved } = useAgriChats();
  useChatTitle(active, demo ? undefined : key, model, profile.language, saveTitle);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState(false);
  const [live, setLive] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [error, setError] = useState('');
  const instruction = `You are Agri, a farm assistant. Reply briefly in ${languages[profile.language].name}. Do not invent readings or claim to operate equipment. Crop: ${profile.crop || 'unknown'}. Sensor source: ${profile.source}. Current readings: ${JSON.stringify(reading)}.`;
  const activeRequest = useRef<AbortController | null>(null);
  const chat = useRef<HTMLDivElement>(null);
  useEffect(() => () => activeRequest.current?.abort(), []);
  useEffect(() => {
    if (chat.current) chat.current.scrollTop = chat.current.scrollHeight;
  }, [messages, mode]);
  function changeConversation(action: () => void) {
    if (pending || live || activeRequest.current) return;
    setDraft('');
    setPhoto(null);
    setError('');
    action();
  }
  async function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (live || activeRequest.current) return;
    const form = event.currentTarget;
    const question = String(new FormData(form).get('question') ?? '').trim();
    if (!question) return;
    const request = new AbortController();
    activeRequest.current = request;
    const attachment = photo;
    const next: Message[] = [...messages, { role: 'user', text: question, photo: Boolean(attachment) }];
    setMessages(next);
    setPending(true);
    setError('');
    setDraft('');
    setPhoto(null);
    try {
      if (demo || !key || !navigator.onLine) {
        if (attachment) {
          setError(t('Photo questions need an internet connection.', 'तस्वीर पर सवाल के लिए इंटरनेट चाहिए।'));
          return;
        }
        const value = reading?.moisture;
        const readingText = value === null || value === undefined
          ? t('There is no current soil moisture reading.', 'मिट्टी की नमी की ताज़ा रीडिंग नहीं है।')
          : t("Soil moisture: {0}% ({1}).", "मिट्टी की नमी: {0}%।", [value, profile.source]);
        setMessages([...next, { role: 'model', text: t('Offline farm summary. ', 'ऑफ़लाइन खेत की जानकारी। ') + readingText }]);
        return;
      }
      const image = attachment ? await readPhoto(attachment) : null;
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        signal: request.signal, method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: instruction }] },
          contents: next.slice(-12).map((message, index, list) => ({
            role: message.role,
            parts: [{ text: message.text }, ...(image && index === list.length - 1 ? [{ inlineData: { mimeType: 'image/jpeg', data: image } }] : [])],
          })),
        }),
      });
      if (!response.ok) throw new Error(String(response.status));
      const data = await response.json();
      const reply: string | undefined = data.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || '').join('');
      if (!reply) throw new Error('Empty answer');
      setMessages([...next, { role: 'model', text: reply }]);
    } catch {
      if (!request.signal.aborted) setError(t('Agri could not reply. Check the connection and retry.', 'एग्री जवाब नहीं दे सका। इंटरनेट जाँचें और फिर कोशिश करें।'));
    } finally {
      activeRequest.current = null;
      if (!request.signal.aborted) setPending(false);
    }
  }

  return <div className="agri-page">
    {mode && <header className="agri-heading">
      <div><div className="agri-mark"><Icon name="eco" /></div><h1>{t('Agri AI', 'एग्री एआई')}</h1></div>
      {!demo && <nav className="agri-modes" aria-label={t('Agri AI mode', 'एग्री एआई का मोड')}>
        <a href="#agri" aria-current={mode === 'text' ? 'page' : undefined}><Icon name="chat_bubble" />{t('Text chat', 'लिखकर बात करें')}</a>
        <a href={agriLiveHash} aria-current={mode === 'live' ? 'page' : undefined}><Icon name="graphic_eq" />{t('Live voice', 'लाइव आवाज़')}</a>
      </nav>}
    </header>}
    {mode === 'text' &&
      <section className="agri-conversation" aria-label={t('Conversation', 'बातचीत')}>
        <ChatPicker active={active} conversations={conversations} language={profile.language} disabled={pending || live}
          onOpen={id => changeConversation(() => openConversation(id))} onNew={() => changeConversation(newConversation)}
          onDelete={id => id === active?.id ? changeConversation(() => deleteConversation(id)) : deleteConversation(id)} />
        <div className="agri-text-body">
          {!saved && <p className="agri-feedback" role="status">{t('This browser could not save your chats.', 'यह ब्राउज़र आपकी बातचीत सेव नहीं कर सका।')}</p>}
          {!messages.length && <div className="agri-welcome">
            <div className="agri-welcome-mark"><Icon name="auto_awesome" /></div>
            <h2>{t('What would you like to check?', 'आप क्या जानना चाहते हैं?')}</h2>
            {!key && <Status tone="neutral">{t('Local answers', 'डिवाइस पर जवाब')}</Status>}
            <div className="agri-prompts">{(key ? prompts : prompts.slice(0, 1)).map(([icon, en, hi]) => <Button key={en} icon={icon} disabled={pending || live} onClick={() => setDraft(t(en, hi))}>{t(en, hi)}</Button>)}</div>
          </div>}
          <div className="chat" ref={chat} role="log" aria-live="polite">{messages.map((message, index) => <div className={`message ${message.role}`} key={index}>
            <strong>{message.role === 'user' ? t('You', 'आप') : <><Icon name="eco" />{t('Agri', 'एग्री')}</>}</strong>
            {message.role === 'model' ? <ReplyMarkdown text={message.text} /> : <p>{message.text}</p>}
            {message.photo && <small className="agri-photo-label"><Icon name="image" />{t('Photo attached', 'तस्वीर जोड़ी गई')}</small>}
            {message.role === 'model' && <ReplyActions key={message.text} text={message.text} language={profile.language} />}
          </div>)}</div>
          {pending && <p className="agri-feedback" role="status">{t('Agri is preparing a reply…', 'एग्री जवाब तैयार कर रहा है…')}</p>}
          {error && <p className="agri-feedback" role="alert">{error}</p>}
          {live && <p className="agri-feedback" role="status">{t('A live call is in progress.', 'लाइव कॉल चल रही है।')} <a href={agriLiveHash}>{t('Live voice', 'लाइव आवाज़')}</a></p>}
          <Composer key={active?.id} language={profile.language} draft={draft} photo={photo} canAttach={!demo && Boolean(key)} canDictate={!demo} pending={pending} live={live}
            onDraft={setDraft} onPhoto={setPhoto} onSubmit={ask} />
        </div>
      </section>}
      {!demo && <LiveControls apiKey={key} instruction={instruction} language={profile.language} busy={pending} onActive={setLive}
      wakeEnabled={profile.wakePhrase} showPanel={mode === 'live'} showPill={mode === null}
      onTurn={({ question, answer }) => {
        setMessages(previous => [...previous,
          ...(question.trim() ? [{ role: 'user' as const, text: question.trim() }] : []),
          ...(answer.trim() ? [{ role: 'model' as const, text: answer.trim() }] : []),
        ].slice(-50));
      }} />}
  </div>;
}



import { useRef, type FormEvent } from 'react';
import { translate, type Language } from '../../app/preferences';
import { Button, Icon } from '../../components/ui';
import { Dictation } from './Dictation';

type Props = {
  language: Language;
  draft: string;
  photo: File | null;
  canAttach: boolean;
  canDictate?: boolean;
  pending: boolean;
  live: boolean;
  onDraft: (text: string) => void;
  onPhoto: (file: File | null) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function Composer({ language, draft, photo, canAttach, canDictate = true, pending, live, onDraft, onPhoto, onSubmit }: Props) {
  const t = translate(language);
  const fileInput = useRef<HTMLInputElement>(null);
  return <form className="agri-composer" onSubmit={onSubmit}>
    {photo && <div className="agri-attachment">
      <Icon name="image" /><span>{photo.name}</span>
      <Button icon="close" aria-label={t('Remove photo', 'तस्वीर हटाएँ')} onClick={() => onPhoto(null)} />
    </div>}
    <textarea name="question" value={draft} onChange={event => onDraft(event.target.value)}
      aria-label={t('Your question', 'आपका सवाल')} placeholder={t('Ask about your field…', 'अपने खेत के बारे में पूछें…')}
      rows={1} enterKeyHint="send" maxLength={1000} required disabled={pending || live}
      onKeyDown={event => {
        if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
        event.preventDefault();
        if (draft.trim()) event.currentTarget.form?.requestSubmit();
      }} />
    <div className="agri-composer-tools">
      {!live && canDictate && <Dictation language={language} disabled={pending} onText={onDraft} />}
      {canAttach && <>
        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" hidden
          onChange={event => {
            onPhoto(event.currentTarget.files?.[0] ?? null);
            event.currentTarget.value = '';
          }} />
        <Button icon="photo_camera" title={t('Add photo', 'तस्वीर जोड़ें')} disabled={pending || live} onClick={() => fileInput.current?.click()}>
          <span className="agri-tool-label">{t('Add photo', 'तस्वीर जोड़ें')}</span>
        </Button>
      </>}
      <Button className="primary agri-send" type="submit" icon="arrow_upward"
        aria-label={pending ? t('Sending…', 'भेज रहे हैं…') : t('Send question', 'सवाल भेजें')}
        disabled={pending || live || !draft.trim()} />
    </div>
  </form>;
}

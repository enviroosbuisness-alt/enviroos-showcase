import { useState } from 'react';
import { languages, translate, type Language } from '../../app/languages';
import { Button } from '../../components/ui';
import { speak } from './voice';

export function ReplyActions({ text, language }: { text: string; language: Language }) {
  const t = translate(language);
  const [copied, setCopied] = useState<'done' | 'failed' | null>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied('done');
    } catch {
      setCopied('failed');
    }
  }
  return <div className="agri-reply-actions">
    <Button icon="volume_up" onClick={() => speak(text, languages[language].locale)}>{t('Listen', 'सुनें')}</Button>
    <Button icon={copied === 'done' ? 'check' : 'copy'} onClick={() => void copy()}>{t('Copy reply', 'जवाब कॉपी करें')}</Button>
    <span role="status">{copied === 'done' ? t('Copied', 'कॉपी हो गया') : copied === 'failed' ? t('Could not copy the reply.', 'जवाब कॉपी नहीं हुआ।') : ''}</span>
  </div>;
}

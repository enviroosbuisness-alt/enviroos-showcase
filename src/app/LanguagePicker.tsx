import { useId, useRef } from 'react';
import { Button, Icon } from '../components/ui';
import { languages, translate, type Language } from './languages';

const choices = Object.keys(languages) as Language[];
const scriptMarks: Record<Language, string> = {
  en: 'E', hi: 'ह', mr: 'म', te: 'అ', kn: 'ಅ', bn: 'অ',
  ta: 'அ', gu: 'અ', mwr: 'मा', it: 'I', de: 'D', fr: 'F',
};

export function LanguagePicker({ selected, onChange }: {
  selected: Language;
  onChange: (language: Language) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const t = translate(selected);
  const label = t('Language', 'भाषा');

  return <>
    <Button className="header-language" icon="language" aria-haspopup="dialog"
      aria-label={`${label} · ${languages[selected].label}`} onClick={() => dialog.current?.showModal()}>
      <span lang={selected}>{languages[selected].label}</span>
      <Icon name="expand_more" />
    </Button>
    <dialog className="language-dialog" ref={dialog} aria-labelledby={title}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="language-dialog-heading">
        <h2 id={title}><Icon name="language" />{label}</h2>
        <Button icon="close" aria-label={t('Close menu', 'मेनू बंद करें')} onClick={() => dialog.current?.close()} />
      </div>
      <ul className="language-options">
        {choices.map(code => {
          const language = languages[code];
          return <li key={code}>
            <button type="button" aria-current={selected === code ? 'true' : undefined}
              onClick={() => {
                onChange(code);
                dialog.current?.close();
              }}>
              <svg className="language-script" lang={code} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
                <rect width="32" height="32" rx="8" />
                <text x="16" y="17" textAnchor="middle" dominantBaseline="middle">{scriptMarks[code]}</text>
              </svg>
              <span className="language-option-name">
                <strong lang={code}>{language.label}</strong>
                {language.name !== language.label && <small lang="en">{language.name}</small>}
              </span>
              {selected === code && <Icon name="check" />}
            </button>
          </li>;
        })}
      </ul>
    </dialog>
  </>;
}

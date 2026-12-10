import { localeFor } from '../../app/languages';
import { useRef } from 'react';
import { translate, type Language } from '../../app/preferences';
import { Button, Icon } from '../../components/ui';
import type { Conversation } from './chats';

export function ChatPicker({ active, conversations, language, disabled, onOpen, onNew, onDelete }: {
  active: Conversation | undefined;
  conversations: Conversation[];
  language: Language;
  disabled: boolean;
  onOpen: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const t = translate(language);
  const date = new Intl.DateTimeFormat(localeFor(language), { dateStyle: 'medium' });
  const title = (conversation?: Conversation) => conversation?.title || t('New conversation', 'नई बातचीत');
  const list = conversations.filter(conversation => conversation.messages.length)
    .sort((first, second) => second.updatedAt - first.updatedAt);

  return <div className="agri-chat-picker">
    <p className="agri-chat-title" title={title(active)}>{title(active)}</p>
    <div className="agri-chat-actions">
      <Button icon="history" aria-haspopup="dialog" disabled={disabled} onClick={() => dialog.current?.showModal()}>{t('Chats', 'बातचीत')}</Button>
      <Button icon="add" className="agri-new-chat" disabled={disabled} onClick={onNew}>{t('New chat', 'नई चैट')}</Button>
    </div>
    <dialog className="agri-chat-dialog" ref={dialog} aria-labelledby="agri-chat-dialog-title">
      <header>
        <div className="agri-chat-dialog-heading">
          <span><Icon name="history" /></span>
          <h2 id="agri-chat-dialog-title">{t('Saved chats', 'सेव की गई बातचीत')}</h2>
        </div>
        <Button icon="close" aria-label={t('Close saved chats', 'सेव की गई बातचीत बंद करें')} onClick={() => dialog.current?.close()} />
      </header>
      <div className="agri-chat-dialog-body">
      {list.length ? <ul>{list.map(conversation => <li key={conversation.id}>
        <button className="agri-chat-open" type="button" aria-current={conversation.id === active?.id ? 'true' : undefined}
          disabled={disabled} onClick={() => { onOpen(conversation.id); dialog.current?.close(); }}>
          <span><strong>{title(conversation)}</strong><small>{date.format(conversation.updatedAt)}</small></span>
          {conversation.id === active?.id && <Icon name="check" />}
        </button>
        <Button icon="delete_outline" className="agri-chat-delete" disabled={disabled}
          aria-label={t("Delete chat: {0}", "बातचीत हटाएँ: {0}", [title(conversation)])}
          onClick={() => {
            if (window.confirm(t("Delete “{0}”? This can’t be undone.", "“{0}” हटाएँ? इसे वापस नहीं लाया जा सकता।", [title(conversation)]))) {
              onDelete(conversation.id);
              dialog.current?.querySelector<HTMLButtonElement>('header button')?.focus();
            }
          }} />
      </li>)}</ul> : <p className="agri-chat-empty">{t('Your conversations will appear here after you send a message.', 'मैसेज भेजने के बाद आपकी बातचीत यहाँ दिखेगी।')}</p>}
      </div>
      <footer>
        <Button icon="add" className="primary" disabled={disabled} onClick={() => { dialog.current?.close(); onNew(); }}>
          {t('New chat', 'नई बातचीत')}
        </Button>
      </footer>
    </dialog>
  </div>;
}

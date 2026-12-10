import { useCallback, useEffect, useState, type SetStateAction } from 'react';
import { readStored, writeStored } from '../../app/storage';

export type Message = { role: 'user' | 'model'; text: string; photo?: boolean };
export type Conversation = { id: string; title: string; aiTitle?: boolean; updatedAt: number; messages: Message[] };
type ChatState = { activeId: string; conversations: Conversation[] };

const chatKey = 'enviroos.react.agri.chats';
const currentChatKey = 'enviroos.react.agri';
const emptyMessages: Message[] = [];

function createConversation(messages: Message[] = []) {
  return {
    id: Array.from(crypto.getRandomValues(new Uint32Array(4)), value => value.toString(16).padStart(8, '0')).join(''),
    title: messages.find(message => message.role === 'user')?.text ?? '',
    updatedAt: Date.now(),
    messages: messages.slice(-50),
  } satisfies Conversation;
}

function loadChats(): ChatState {
  const saved = readStored<ChatState | null>(chatKey, null);
  if (saved && Array.isArray(saved.conversations) && saved.conversations.length) {
    const active = saved.conversations.find(conversation => conversation.id === saved.activeId);
    return { conversations: saved.conversations, activeId: active?.id ?? saved.conversations[0].id };
  }
  const current = readStored<Message[]>(currentChatKey, []);
  const conversation = createConversation(Array.isArray(current) ? current : []);
  return { activeId: conversation.id, conversations: [conversation] };
}

export function useAgriChats() {
  const [state, setState] = useState(loadChats);
  const [saved, setSaved] = useState(true);
  useEffect(() => { setSaved(writeStored(chatKey, state)); }, [state]);

  const active = state.conversations.find(conversation => conversation.id === state.activeId);

  function setMessages(update: SetStateAction<Message[]>) {
    const id = state.activeId;
    const updatedAt = Date.now();
    setState(previous => ({
      ...previous,
      conversations: previous.conversations.map(conversation => {
        if (conversation.id !== id) return conversation;
        const messages = typeof update === 'function' ? update(conversation.messages) : update;
        return {
          ...conversation,
          title: conversation.title || messages.find(message => message.role === 'user')?.text || '',
          updatedAt,
          messages: messages.slice(-50),
        };
      }),
    }));
  }

  function openConversation(id: string) {
    setState(previous => ({ ...previous, activeId: id }));
  }

  const saveTitle = useCallback((id: string, title: string) => {
    setState(previous => ({
      ...previous,
      conversations: previous.conversations.map(conversation =>
        conversation.id === id && !conversation.aiTitle ? { ...conversation, title, aiTitle: true } : conversation),
    }));
  }, []);

  function newConversation() {
    const next = createConversation();
    setState(previous => {
      const drafts = previous.conversations.filter(conversation => !conversation.messages.length);
      const draft = drafts.find(conversation => conversation.id === previous.activeId) ?? drafts[0];
      if (draft) return { ...previous, activeId: draft.id };
      return { activeId: next.id, conversations: [next, ...previous.conversations] };
    });
  }

  function deleteConversation(id: string) {
    const draft = createConversation();
    setState(previous => {
      const conversations = previous.conversations.filter(conversation => conversation.id !== id);
      if (previous.activeId !== id) return { ...previous, conversations };
      const next = [...conversations].sort((first, second) => second.updatedAt - first.updatedAt)[0];
      return next ? { activeId: next.id, conversations } : { activeId: draft.id, conversations: [draft] };
    });
  }

  return { active, conversations: state.conversations, messages: active?.messages ?? emptyMessages,
    setMessages, openConversation, newConversation, deleteConversation, saveTitle, saved };
}

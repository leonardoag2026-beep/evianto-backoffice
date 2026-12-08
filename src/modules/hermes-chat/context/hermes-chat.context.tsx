import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { Dispatch, ReactNode, SetStateAction } from 'react';

export type HermesMessageRole = 'user' | 'assistant' | 'system';

export interface HermesMessage {
  id: string;
  role: HermesMessageRole;
  content: string;
  createdAt: Date;
}

interface HermesChatContextValue {
  isOpen: boolean;
  messages: HermesMessage[];
  isLoading: boolean;
  unreadCount: number;
  openChat: () => void;
  closeChat: () => void;
  toggleChat: () => void;
  addMessage: (message: Omit<HermesMessage, 'id' | 'createdAt'>) => void;
  setMessages: Dispatch<SetStateAction<HermesMessage[]>>;
  setIsLoading: Dispatch<SetStateAction<boolean>>;
  resetUnread: () => void;
  incrementUnread: () => void;
}

const HermesChatContext = createContext<HermesChatContextValue | undefined>(undefined);

export function useHermesChatContext(): HermesChatContextValue {
  const context = useContext(HermesChatContext);
  if (context === undefined) {
    throw new Error('useHermesChatContext must be used within a HermesChatProvider');
  }
  return context;
}

interface HermesChatProviderProps {
  children: ReactNode;
}

function generateMessageId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export function HermesChatProvider({ children }: HermesChatProviderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<HermesMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const openChat = useCallback(() => {
    setIsOpen(true);
    setUnreadCount(0);
  }, []);

  const closeChat = useCallback(() => {
    setIsOpen(false);
  }, []);

  const toggleChat = useCallback(() => {
    setIsOpen((prev) => {
      if (!prev) {
        setUnreadCount(0);
      }
      return !prev;
    });
  }, []);

  const resetUnread = useCallback(() => {
    setUnreadCount(0);
  }, []);

  const incrementUnread = useCallback(() => {
    setUnreadCount((count) => count + 1);
  }, []);

  const addMessage = useCallback((message: Omit<HermesMessage, 'id' | 'createdAt'>) => {
    setMessages((prev) => [
      ...prev,
      {
        ...message,
        id: generateMessageId(),
        createdAt: new Date(),
      },
    ]);
  }, []);

  const value = useMemo(
    () => ({
      isOpen,
      messages,
      isLoading,
      unreadCount,
      openChat,
      closeChat,
      toggleChat,
      addMessage,
      setMessages,
      setIsLoading,
      resetUnread,
      incrementUnread,
    }),
    [
      isOpen,
      messages,
      isLoading,
      unreadCount,
      openChat,
      closeChat,
      toggleChat,
      addMessage,
      setMessages,
      setIsLoading,
      resetUnread,
      incrementUnread,
    ]
  );

  return <HermesChatContext.Provider value={value}>{children}</HermesChatContext.Provider>;
}

export default HermesChatContext;

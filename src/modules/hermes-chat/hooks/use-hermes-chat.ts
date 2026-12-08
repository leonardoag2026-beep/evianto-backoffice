import { useCallback } from 'react';
import { hermesChatService } from '../../../api/services/hermes.service';
import { useHermesChatContext } from '../context/hermes-chat.context';

export function useHermesChat() {
  const {
    isOpen,
    messages,
    addMessage,
    setIsLoading,
    incrementUnread,
    openChat,
    closeChat,
    toggleChat,
    unreadCount,
    isLoading,
  } = useHermesChatContext();

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmedContent = content.trim();
      if (!trimmedContent) return;

      addMessage({ role: 'user', content: trimmedContent });
      setIsLoading(true);

      try {
        const reply = await hermesChatService.sendMessage(trimmedContent);

        addMessage({ role: 'assistant', content: reply });

        if (!isOpen) {
          incrementUnread();
        }
      } catch (error) {
        console.error('Hermes chat error:', error);
        addMessage({
          role: 'assistant',
          content: 'Erro ao comunicar com o Hermes. Tente novamente mais tarde.',
        });

        if (!isOpen) {
          incrementUnread();
        }
      } finally {
        setIsLoading(false);
      }
    },
    [addMessage, setIsLoading, incrementUnread, isOpen]
  );

  return {
    isOpen,
    messages,
    isLoading,
    unreadCount,
    openChat,
    closeChat,
    toggleChat,
    sendMessage,
  };
}

export default useHermesChat;

import { useEffect, useRef, useState } from 'react';
import { css, cx } from '@emotion/css';
import { motion, AnimatePresence } from 'framer-motion';
import { MdSend, MdClose } from 'react-icons/md';
import type { HermesMessage } from '../context/hermes-chat.context';

interface HermesChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
  messages: HermesMessage[];
  onSend: (content: string) => void;
  isLoading: boolean;
  userEmail?: string;
}

const styles = {
  overlay: css`
    position: fixed;
    inset: 0;
    z-index: 9998;
    background-color: transparent;
  `,

  panel: css`
    position: fixed;
    bottom: calc(5rem + env(safe-area-inset-bottom, 0px));
    right: 1.5rem;
    z-index: 9999;
    width: 380px;
    max-width: calc(100vw - 3rem);
    max-height: 600px;
    height: calc(100vh - 8rem);
    display: flex;
    flex-direction: column;
    background-color: #ffffff;
    border-radius: 1rem;
    box-shadow: 0 1rem 3rem rgba(0, 0, 0, 0.15);
    overflow: hidden;
    border: 1px solid var(--neutral-200);

    @media (max-width: 768px) {
      inset: 0;
      width: 100vw;
      max-width: 100vw;
      height: 100dvh;
      max-height: 100dvh;
      border-radius: 0;
      border: none;
      bottom: 0;
      right: 0;
    }
  `,

  header: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.875rem 1rem;
    background: linear-gradient(135deg, var(--primary-600), var(--primary-700));
    color: #ffffff;
  `,

  headerTitle: css`
    font-size: 0.9375rem;
    font-weight: 600;
    margin: 0;
  `,

  headerSubtitle: css`
    font-size: 0.75rem;
    opacity: 0.85;
    margin: 0.125rem 0 0;
  `,

  closeButton: css`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    border: none;
    border-radius: 50%;
    background-color: rgba(255, 255, 255, 0.15);
    color: #ffffff;
    cursor: pointer;
    transition: background-color 0.2s ease;

    &:hover {
      background-color: rgba(255, 255, 255, 0.25);
    }

    &:focus-visible {
      outline: 2px solid var(--primary-200);
      outline-offset: 2px;
    }
  `,

  messages: css`
    flex: 1;
    overflow-y: auto;
    padding: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    background-color: var(--neutral-50);
  `,

  messageRow: css`
    display: flex;
    width: 100%;
  `,

  messageRowUser: css`
    justify-content: flex-end;
  `,

  messageRowAssistant: css`
    justify-content: flex-start;
  `,

  messageBubble: css`
    max-width: 80%;
    padding: 0.625rem 0.875rem;
    border-radius: 0.875rem;
    font-size: 0.875rem;
    line-height: 1.5;
    word-break: break-word;
    white-space: pre-wrap;
  `,

  messageBubbleUser: css`
    background-color: var(--primary-600);
    color: #ffffff;
    border-bottom-right-radius: 0.25rem;
  `,

  messageBubbleAssistant: css`
    background-color: #ffffff;
    color: var(--neutral-900);
    border: 1px solid var(--neutral-200);
    border-bottom-left-radius: 0.25rem;
  `,

  timestamp: css`
    font-size: 0.6875rem;
    opacity: 0.65;
    margin-top: 0.25rem;
    text-align: right;
  `,

  welcome: css`
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 2rem;
    color: var(--neutral-600);
  `,

  welcomeTitle: css`
    font-size: 1rem;
    font-weight: 600;
    color: var(--neutral-900);
    margin: 0 0 0.5rem;
  `,

  welcomeText: css`
    font-size: 0.875rem;
    line-height: 1.5;
    margin: 0;
  `,

  typing: css`
    display: flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.625rem 0.875rem;
    background-color: #ffffff;
    border: 1px solid var(--neutral-200);
    border-radius: 0.875rem;
    border-bottom-left-radius: 0.25rem;
    width: fit-content;
  `,

  typingDot: css`
    width: 0.375rem;
    height: 0.375rem;
    border-radius: 50%;
    background-color: var(--neutral-500);
    animation: hermes-typing-bounce 1.4s infinite ease-in-out both;

    &:nth-child(1) {
      animation-delay: -0.32s;
    }

    &:nth-child(2) {
      animation-delay: -0.16s;
    }

    @keyframes hermes-typing-bounce {
      0%,
      80%,
      100% {
        transform: scale(0);
      }
      40% {
        transform: scale(1);
      }
    }
  `,

  inputBar: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1rem;
    background-color: #ffffff;
    border-top: 1px solid var(--neutral-200);
  `,

  input: css`
    flex: 1;
    min-width: 0;
    padding: 0.625rem 0.875rem;
    border: 1px solid var(--neutral-300);
    border-radius: 9999px;
    background-color: #ffffff;
    color: var(--neutral-900);
    font-size: 0.875rem;
    outline: none;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;

    &::placeholder {
      color: var(--neutral-500);
    }

    &:focus {
      border-color: var(--primary-500);
      box-shadow: 0 0 0 3px rgba(0, 111, 111, 0.1);
    }
  `,

  sendButton: css`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    flex-shrink: 0;
    border: none;
    border-radius: 50%;
    background-color: var(--primary-600);
    color: #ffffff;
    cursor: pointer;
    transition: background-color 0.2s ease;

    &:hover:not(:disabled) {
      background-color: var(--primary-700);
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    &:focus-visible {
      outline: 2px solid var(--primary-200);
      outline-offset: 2px;
    }
  `,
};

function formatTime(date: Date): string {
  return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function TypingIndicator() {
  return (
    <div className={cx(styles.messageRow, styles.messageRowAssistant)}>
      <div className={styles.typing}>
        <span className={styles.typingDot} />
        <span className={styles.typingDot} />
        <span className={styles.typingDot} />
      </div>
    </div>
  );
}

export function HermesChatPanel({
  isOpen,
  onClose,
  messages,
  onSend,
  isLoading,
  userEmail,
}: HermesChatPanelProps) {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed || isLoading) return;

    onSend(trimmed);
    setInputValue('');
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSubmit(event);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className={styles.overlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            className={styles.panel}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            role="dialog"
            aria-modal="true"
            aria-label="Fale com o Hermes"
          >
            <header className={styles.header}>
              <div>
                <h2 className={styles.headerTitle}>Fale com o Hermes</h2>
                {userEmail && <p className={styles.headerSubtitle}>{userEmail}</p>}
              </div>
              <button
                type="button"
                className={styles.closeButton}
                onClick={onClose}
                aria-label="Fechar chat"
              >
                <MdClose size={20} />
              </button>
            </header>

            <div className={styles.messages}>
              {messages.length === 0 ? (
                <div className={styles.welcome}>
                  <h3 className={styles.welcomeTitle}>Olá! Como posso ajudar?</h3>
                  <p className={styles.welcomeText}>
                    Envie uma mensagem para conversar com o Hermes, seu assistente virtual do
                    Evianto Backoffice.
                  </p>
                </div>
              ) : (
                messages.map((message) => {
                  const isUser = message.role === 'user';
                  return (
                    <div
                      key={message.id}
                      className={cx(
                        styles.messageRow,
                        isUser ? styles.messageRowUser : styles.messageRowAssistant
                      )}
                    >
                      <div
                        className={cx(
                          styles.messageBubble,
                          isUser ? styles.messageBubbleUser : styles.messageBubbleAssistant
                        )}
                      >
                        {message.content}
                        <div className={styles.timestamp}>{formatTime(message.createdAt)}</div>
                      </div>
                    </div>
                  );
                })
              )}
              {isLoading && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>

            <form className={styles.inputBar} onSubmit={handleSubmit}>
              <input
                type="text"
                className={styles.input}
                placeholder="Digite sua mensagem..."
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                aria-label="Mensagem"
              />
              <button
                type="submit"
                className={styles.sendButton}
                disabled={isLoading || !inputValue.trim()}
                aria-label="Enviar mensagem"
              >
                <MdSend size={18} />
              </button>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default HermesChatPanel;

import { css, cx } from '@emotion/css';
import { motion } from 'framer-motion';
import symbolUrl from '../../../assets/evianto-brand/evianto-symbol.svg';
import { useHermesChat } from '../hooks/use-hermes-chat';
import { useAuth } from '../../auth/hooks/auth.hooks';
import { useHermesBubble } from '../../../shared/context/hermes-bubble.context';
import HermesChatPanel from './hermes-chat-panel';

const styles = {
  bubble: css`
    position: fixed;
    bottom: calc(1.5rem + env(safe-area-inset-bottom, 0px));
    right: 1.5rem;
    z-index: 10000;
    width: 3.5rem;
    height: 3.5rem;
    border: none;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--primary-600), var(--primary-700));
    box-shadow: 0 0.5rem 1.25rem rgba(0, 0, 0, 0.2);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    overflow: hidden;
    transition: box-shadow 0.2s ease;

    &:hover {
      box-shadow: 0 0.75rem 1.5rem rgba(0, 0, 0, 0.25);
    }

    &:focus-visible {
      outline: 2px solid var(--primary-200);
      outline-offset: 2px;
    }
  `,

  pulse: css`
    &::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: 50%;
      box-shadow: 0 0 0 0 rgba(0, 111, 111, 0.5);
      animation: hermes-pulse 2s infinite;
      pointer-events: none;
    }

    @keyframes hermes-pulse {
      0% {
        box-shadow: 0 0 0 0 rgba(0, 111, 111, 0.5);
      }
      70% {
        box-shadow: 0 0 0 1rem rgba(0, 111, 111, 0);
      }
      100% {
        box-shadow: 0 0 0 0 rgba(0, 111, 111, 0);
      }
    }
  `,

  symbol: css`
    width: 1.75rem;
    height: 1.75rem;
    object-fit: contain;
    filter: brightness(0) invert(1);
    position: relative;
    z-index: 1;
  `,

  badge: css`
    position: absolute;
    top: -0.25rem;
    right: -0.25rem;
    z-index: 2;
    min-width: 1.25rem;
    height: 1.25rem;
    padding: 0 0.35rem;
    border-radius: 9999px;
    background-color: var(--primary-800);
    color: #ffffff;
    font-size: 0.75rem;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 0.125rem 0.5rem rgba(0, 0, 0, 0.2);
  `,
};

export function HermesChatBubble() {
  const { isOpen, toggleChat, closeChat, messages, sendMessage, isLoading, unreadCount } = useHermesChat();
  const { user } = useAuth();
  const { hidden } = useHermesBubble();

  const bubbleHidden = isOpen || hidden;

  return (
    <>
      <HermesChatPanel
        isOpen={isOpen}
        onClose={closeChat}
        messages={messages}
        onSend={sendMessage}
        isLoading={isLoading}
        userEmail={user?.email}
      />
      <motion.button
        type="button"
        className={cx(styles.bubble, !bubbleHidden && styles.pulse)}
        onClick={toggleChat}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label={isOpen ? 'Fechar chat com o Hermes' : 'Abrir chat com o Hermes'}
        style={{ display: bubbleHidden ? 'none' : undefined }}
      >
        <img src={symbolUrl} alt="" className={styles.symbol} />
        {unreadCount > 0 && (
          <span className={styles.badge}>{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </motion.button>
    </>
  );
}

export default HermesChatBubble;
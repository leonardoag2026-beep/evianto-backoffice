import { useRef, useEffect, useCallback } from 'react';
import { css } from '@emotion/css';
import type { Interaction } from '../../../api/services/customer-service.service';
import ChatMessage from './chat-message';
import ChatInput from './chat-input';
import { MdChatBubbleOutline } from 'react-icons/md';

const styles = {
    window: css`
        display: flex;
        flex-direction: column;
        flex: 1;
        min-height: 0;
        background-color: var(--primary-50);
    `,
    messages: css`
        flex: 1;
        overflow-y: auto;
        padding: 1rem 1.5rem;
        display: flex;
        flex-direction: column;

        @media (max-width: 768px) {
            padding: 0.75rem 1rem;
        }

        @media (max-width: 480px) {
            padding: 0.5rem 0.75rem;
        }
    `,
    empty: css`
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        height: 100%;
        color: var(--neutral-300);
        font-size: 0.9rem;
    `,
    loading: css`
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1rem;
        color: var(--neutral-300);
        font-size: 0.8rem;
    `,
    loadMore: css`
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0.5rem;
        color: var(--primary-500);
        font-size: 0.75rem;
        cursor: pointer;
        font-weight: 500;
    `,
};

interface ChatWindowProps {
    interactions: Interaction[];
    status: string;
    isLoading: boolean;
    isLoadingMore: boolean;
    hasNextPage: boolean;
    onLoadMore: () => void;
    onSendMessage: (content: string) => void;
    isSending: boolean;
}

const ChatWindow: React.FC<ChatWindowProps> = ({
    interactions,
    status,
    isLoading,
    isLoadingMore,
    hasNextPage,
    onLoadMore,
    onSendMessage,
    isSending,
}) => {
    const isClosed = status === 'resolved' || status === 'closed';
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const prevInteractionsLength = useRef(interactions.length);
    const prevIsSending = useRef(isSending);

    // Scroll to bottom on first load or when new messages arrive
    useEffect(() => {
        const container = messagesContainerRef.current;
        const isNewMessage = interactions.length > prevInteractionsLength.current;
        const justFinishedSending = prevIsSending.current && !isSending;
        const isNearBottom = container ? 
            container.scrollHeight - container.scrollTop - container.clientHeight < 150 : 
            true;

        if ((isNewMessage || justFinishedSending) && isNearBottom) {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }

        prevInteractionsLength.current = interactions.length;
        prevIsSending.current = isSending;
    }, [interactions, isSending]);

    const handleScroll = useCallback(() => {
        const container = messagesContainerRef.current;
        if (!container) return;

        if (container.scrollTop < 50 && hasNextPage && !isLoadingMore) {
            onLoadMore();
        }
    }, [hasNextPage, isLoadingMore, onLoadMore]);

    return (
        <div className={styles.window}>
            <div 
                className={styles.messages} 
                ref={messagesContainerRef}
                onScroll={handleScroll}
            >
                {hasNextPage && (
                    <div className={styles.loadMore} onClick={onLoadMore}>
                        {isLoadingMore ? 'Carregando...' : 'Carregar mensagens anteriores'}
                    </div>
                )}
                {isLoading && (
                    <div className={styles.loading}>Carregando mensagens...</div>
                )}
                {!isLoading && interactions.length === 0 && (
                    <div className={styles.empty}>
                        <MdChatBubbleOutline size={48} />
                        <span>Nenhuma mensagem ainda</span>
                    </div>
                )}
                {interactions.map((interaction) => (
                    <ChatMessage key={interaction.id} interaction={interaction} />
                ))}
                <div ref={messagesEndRef} />
            </div>
            <ChatInput 
                onSend={onSendMessage} 
                disabled={isSending || isClosed} 
                placeholder={isClosed ? 'Atendimento encerrado' : 'Digite sua mensagem...'}
            />
        </div>
    );
};

export default ChatWindow;

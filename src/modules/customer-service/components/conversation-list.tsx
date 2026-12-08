import { css } from '@emotion/css';
import type { Conversation } from '../../../api/services/customer-service.service';
import StatusBadge from './status-badge';
import { FaWhatsapp, FaInstagram, FaFacebook } from 'react-icons/fa';
import { MdWeb, MdPerson } from 'react-icons/md';
import { BiMessageDetail } from 'react-icons/bi';

const styles = {
    list: css`
        display: flex;
        flex-direction: column;
        overflow-y: auto;
        flex: 1;
        min-height: 0;
    `,
    item: css`
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 1rem 1.25rem;
        border-bottom: 1px solid var(--neutral-100);
        cursor: pointer;
        transition: background-color 0.15s ease;

        &:hover {
            background-color: var(--primary-50);
        }

        @media (max-width: 768px) {
            padding: 0.75rem 1rem;
            gap: 0.6rem;
        }

        @media (max-width: 480px) {
            padding: 0.6rem 0.75rem;
            gap: 0.5rem;
        }
    `,
    itemActive: css`
        background-color: var(--primary-100);
        border-left: 3px solid var(--primary-500);

        &:hover {
            background-color: var(--primary-100);
        }
    `,
    avatar: css`
        width: 2.75rem;
        height: 2.75rem;
        border-radius: 50%;
        background-color: var(--primary-200);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--primary-700);
        flex-shrink: 0;
        font-weight: 600;
        font-size: 0.85rem;

        @media (max-width: 768px) {
            width: 2.25rem;
            height: 2.25rem;
            font-size: 0.75rem;
        }

        @media (max-width: 480px) {
            width: 2rem;
            height: 2rem;
            font-size: 0.7rem;
        }
    `,
    content: css`
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 0.2rem;
    `,
    topRow: css`
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
    `,
    name: css`
        font-size: 0.9rem;
        font-weight: 600;
        color: var(--neutral-700);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;

        @media (max-width: 768px) {
            font-size: 0.85rem;
        }
    `,
    time: css`
        font-size: 0.7rem;
        color: var(--neutral-300);
        white-space: nowrap;
        flex-shrink: 0;
    `,
    preview: css`
        font-size: 0.8rem;
        color: var(--neutral-300);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;

        @media (max-width: 768px) {
            font-size: 0.75rem;
        }
    `,
    bottomRow: css`
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
    `,
    sourceIcon: css`
        flex-shrink: 0;
    `,
    loading: css`
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 2rem;
        color: var(--neutral-300);
        font-size: 0.9rem;
    `,
    empty: css`
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        padding: 2rem;
        color: var(--neutral-300);
        font-size: 0.85rem;
    `,
    unread: css`
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background-color: var(--primary-500);
        flex-shrink: 0;
    `,
};

const sourceIcons: Record<string, React.ReactNode> = {
    whatsapp: <FaWhatsapp size={16} color="#25D366" />,
    instagram: <FaInstagram size={16} color="#E4405F" />,
    facebook: <FaFacebook size={16} color="#1877F2" />,
    webchat: <MdWeb size={16} />,
};

interface ConversationListProps {
    conversations: Conversation[];
    selectedId: string | null;
    onSelect: (conversation: Conversation) => void;
    isLoading: boolean;
}

const ConversationList: React.FC<ConversationListProps> = ({
    conversations,
    selectedId,
    onSelect,
    isLoading,
}) => {
    if (isLoading) {
        return (
            <div className={styles.list}>
                <div className={styles.loading}>Carregando conversas...</div>
            </div>
        );
    }

    if (conversations.length === 0) {
        return (
            <div className={styles.list}>
                <div className={styles.empty}>
                    <BiMessageDetail size={32} />
                    <span>Nenhuma conversa</span>
                </div>
            </div>
        );
    }

    const getInitials = (name: string | null, fallback: string) => {
        if (name) {
            const parts = name.trim().split(/\s+/);
            return parts.length > 1
                ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
                : parts[0].substring(0, 2).toUpperCase();
        }
        return fallback.substring(0, 2).toUpperCase();
    };

    const formatTime = (date: string | null) => {
        if (!date) return '';
        const d = new Date(date);
        const now = new Date();
        const diffMs = now.getTime() - d.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        }
        if (diffDays === 1) return 'Ontem';
        if (diffDays < 7) {
            return d.toLocaleDateString('pt-BR', { weekday: 'short' });
        }
        return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    };

    return (
        <div className={styles.list}>
            {conversations.map((conv) => {
                const isActive = conv.id === selectedId;
                const initials = getInitials(conv.customerName, conv.externalId);
                const sourceIcon = sourceIcons[conv.source];

                return (
                    <div
                        key={conv.id}
                        className={`${styles.item} ${isActive ? styles.itemActive : ''}`}
                        onClick={() => onSelect(conv)}
                    >
                        <div className={styles.avatar}>
                            {initials}
                        </div>
                        <div className={styles.content}>
                            <div className={styles.topRow}>
                                <span className={styles.name}>
                                    {conv.customerName || conv.externalId}
                                </span>
                                <span className={styles.time}>
                                    {formatTime(conv.lastMessageAt)}
                                </span>
                            </div>
                            <div className={styles.bottomRow}>
                                <span className={styles.preview}>
                                    {conv.lastMessagePreview || 'Sem mensagens'}
                                </span>
                                <div className={styles.sourceIcon}>
                                    {sourceIcon}
                                </div>
                            </div>
                        </div>
                        {conv.status === 'pending_human' && (
                            <div className={styles.unread} />
                        )}
                    </div>
                );
            })}
        </div>
    );
};

export default ConversationList;

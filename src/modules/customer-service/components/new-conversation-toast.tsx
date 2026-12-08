import { css } from '@emotion/css';
import { FaWhatsapp, FaTimes } from 'react-icons/fa';
import { useState } from 'react';
import type { Conversation } from '../../../api/services/customer-service.service';
import { playNotificationSound } from '../hooks/use-notifications';

const styles = {
    wrapper: css`
        position: fixed;
        bottom: 1.5rem;
        right: 1.5rem;
        z-index: 9999;
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        pointer-events: none;
    `,
    toast: css`
        background: white;
        border: 1px solid var(--neutral-100);
        border-radius: 0.75rem;
        padding: 1rem;
        width: 340px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        pointer-events: all;
        animation: slideIn 0.3s ease;
        position: relative;

        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateY(16px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
    `,
    header: css`
        display: flex;
        align-items: center;
        justify-content: space-between;
    `,
    title: css`
        font-size: 0.8rem;
        font-weight: 600;
        color: var(--primary-600);
        text-transform: uppercase;
        letter-spacing: 0.05em;
    `,
    closeBtn: css`
        border: none;
        background: none;
        cursor: pointer;
        color: var(--neutral-300);
        padding: 2px;
        display: flex;
        align-items: center;

        &:hover {
            color: var(--neutral-500);
        }
    `,
    customerRow: css`
        display: flex;
        align-items: center;
        gap: 0.5rem;
    `,
    avatar: css`
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: var(--primary-100);
        color: var(--primary-600);
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 600;
        font-size: 0.8rem;
        flex-shrink: 0;
    `,
    customerInfo: css`
        display: flex;
        flex-direction: column;
        min-width: 0;
    `,
    customerName: css`
        font-size: 0.85rem;
        font-weight: 600;
        color: var(--neutral-700);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    `,
    customerSource: css`
        font-size: 0.7rem;
        color: var(--neutral-400);
        display: flex;
        align-items: center;
        gap: 0.25rem;
    `,
    preview: css`
        font-size: 0.78rem;
        color: var(--neutral-400);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    `,
    acceptBtn: css`
        width: 100%;
        padding: 0.55rem;
        border: none;
        border-radius: 0.5rem;
        background: var(--primary-500);
        color: white;
        font-family: "Montserrat", sans-serif;
        font-size: 0.8rem;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.15s ease;

        &:hover {
            background: var(--primary-600);
        }

        &:disabled {
            background: var(--neutral-200);
            cursor: not-allowed;
        }
    `,
    accepted: css`
        font-size: 0.75rem;
        color: var(--neutral-400);
        text-align: center;
    `,
    errorText: css`
        font-size: 0.75rem;
        color: var(--error-500, #ef4444);
        text-align: center;
    `,
};

interface Props {
    conversation: Conversation;
    onDismiss: (id: string) => void;
    onAccept: (conversationId: string) => Promise<void>;
}

const NewConversationToast: React.FC<Props> = ({ conversation, onDismiss, onAccept }) => {
    const [accepting, setAccepting] = useState(false);
    const [accepted, setAccepted] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const name = conversation.customerName || conversation.externalId || 'Cliente';
    const initials = name
        .split(' ')
        .map(n => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    const handleAccept = async () => {
        setAccepting(true);
        setError(null);
        try {
            await onAccept(conversation.id);
            setAccepted(true);
            playNotificationSound();
            setTimeout(() => onDismiss(conversation.id), 2000);
        } catch {
            setAccepting(false);
            setError('Já foi aceito por outro agente');
            setTimeout(() => onDismiss(conversation.id), 2500);
        }
    };

    return (
        <div className={styles.toast}>
            <div className={styles.header}>
                <span className={styles.title}>Novo Atendimento</span>
                <button className={styles.closeBtn} onClick={() => onDismiss(conversation.id)}>
                    <FaTimes size={12} />
                </button>
            </div>

            <div className={styles.customerRow}>
                <div className={styles.avatar}>{initials}</div>
                <div className={styles.customerInfo}>
                    <span className={styles.customerName}>{name}</span>
                    <span className={styles.customerSource}>
                        <FaWhatsapp size={10} />
                        {conversation.externalId}
                    </span>
                </div>
            </div>

            {conversation.lastMessagePreview && (
                <div className={styles.preview}>{conversation.lastMessagePreview}</div>
            )}

            {error ? (
                <div className={styles.errorText}>{error}</div>
            ) : accepted ? (
                <div className={styles.accepted}>Atendimento aceito!</div>
            ) : (
                <button
                    className={styles.acceptBtn}
                    onClick={handleAccept}
                    disabled={accepting}
                >
                    {accepting ? 'Aceitando...' : 'Aceitar'}
                </button>
            )}
        </div>
    );
};

export default NewConversationToast;

import { css } from '@emotion/css';
import type { Conversation } from '../../../api/services/customer-service.service';
import StatusBadge from './status-badge';
import { MdPerson, MdPhone } from 'react-icons/md';
import { FaWhatsapp, FaInstagram, FaFacebook } from 'react-icons/fa';
import { MdWeb } from 'react-icons/md';

const styles = {
    header: css`
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex: 1;
        min-width: 0;
        padding: 1rem 1.5rem;
        background-color: white;
        min-height: 4rem;
        gap: 0.75rem;

        @media (max-width: 768px) {
            padding: 0.75rem 1rem;
            min-height: 3.5rem;
            flex-wrap: wrap;
            gap: 0.5rem;
        }

        @media (max-width: 480px) {
            padding: 0.5rem 0.75rem;
            min-height: 3rem;
        }
    `,
    customerInfo: css`
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        min-width: 0;
        flex: 1;
    `,
    customerName: css`
        display: flex;
        align-items: center;
        gap: 0.5rem;
        min-width: 0;
        font-size: 1rem;
        font-weight: 600;
        color: var(--neutral-800);
    `,
    customerNameText: css`
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    `,
    customerDetail: css`
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.8rem;
        color: var(--neutral-300);
    `,
    actions: css`
        display: flex;
        align-items: center;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: 0.5rem;
        min-width: 0;

        @media (max-width: 480px) {
            width: 100%;
            justify-content: flex-start;
        }
    `,
    actionButton: css`
        padding: 0.4rem 0.75rem;
        border: 1px solid var(--neutral-100);
        border-radius: 0.5rem;
        background-color: white;
        font-family: "Montserrat", sans-serif;
        font-size: 0.8rem;
        font-weight: 500;
        color: var(--neutral-600);
        cursor: pointer;
        transition: all 0.2s ease;
        white-space: nowrap;

        &:hover {
            border-color: var(--primary-400);
            color: var(--primary-500);
        }

        @media (max-width: 480px) {
            padding: 0.35rem 0.6rem;
            font-size: 0.75rem;
        }
    `,
    dangerButton: css`
        composes: global(actionButton);
        &:hover {
            border-color: #dc3545;
            color: #dc3545;
        }
    `,
};

const sourceIcons: Record<string, React.ReactNode> = {
    whatsapp: <FaWhatsapp size={14} color="#25D366" />,
    instagram: <FaInstagram size={14} color="#E4405F" />,
    facebook: <FaFacebook size={14} color="#1877F2" />,
    webchat: <MdWeb size={14} />,
};

interface ConversationHeaderProps {
    conversation: Conversation;
    onStatusChange: (status: string) => void;
}

const ConversationHeader: React.FC<ConversationHeaderProps> = ({
    conversation,
    onStatusChange,
}) => {
    const sourceIcon = sourceIcons[conversation.source];

    return (
        <div className={styles.header}>
            <div className={styles.customerInfo}>
                <div className={styles.customerName}>
                    {sourceIcon}
                    <span className={styles.customerNameText}>
                        {conversation.customerName || conversation.externalId}
                    </span>
                    <StatusBadge status={conversation.status} />
                </div>
                <div className={styles.customerDetail}>
                    {conversation.customerPhone && (
                        <>
                            <MdPhone size={12} />
                            <span>{conversation.customerPhone}</span>
                        </>
                    )}
                </div>
            </div>
            <div className={styles.actions}>
                {conversation.status === 'pending_human' && (
                    <button
                        className={styles.actionButton}
                        onClick={() => onStatusChange('human_assigned')}
                    >
                        Assumir
                    </button>
                )}
                {conversation.status === 'human_assigned' && (
                    <>
                        <button
                            className={styles.actionButton}
                            onClick={() => onStatusChange('resolved')}
                        >
                            Encerrar Atendimento
                        </button>
                        <button
                            className={styles.dangerButton}
                            onClick={() => onStatusChange('closed')}
                            style={{ borderColor: '#dc3545', color: '#dc3545' }}
                        >
                            Fechar
                        </button>
                    </>
                )}
                {(conversation.status === 'resolved' || conversation.status === 'active') && (
                    <button
                        className={styles.actionButton}
                        onClick={() => onStatusChange('closed')}
                    >
                        Fechar
                    </button>
                )}
                {conversation.status === 'closed' && (
                    <button
                        className={styles.actionButton}
                        onClick={() => onStatusChange('pending_human')}
                    >
                        Reabrir
                    </button>
                )}

            </div>
        </div>
    );
};

export default ConversationHeader;

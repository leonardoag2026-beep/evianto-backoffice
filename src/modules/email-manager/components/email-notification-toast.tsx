import { css } from '@emotion/css';
import { MdMail, MdClose } from 'react-icons/md';
import type { EmailMessage } from '../../../api/services/email.service';

const styles = {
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
        cursor: pointer;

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
        display: flex;
        align-items: center;
        gap: 0.35rem;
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
    senderRow: css`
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
    senderInfo: css`
        display: flex;
        flex-direction: column;
        min-width: 0;
    `,
    senderName: css`
        font-size: 0.85rem;
        font-weight: 600;
        color: var(--neutral-700);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    `,
    senderAddress: css`
        font-size: 0.7rem;
        color: var(--neutral-400);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    `,
    subject: css`
        font-size: 0.78rem;
        color: var(--neutral-500);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        font-weight: 500;
    `,
};

interface Props {
    email: EmailMessage;
    onDismiss: (uid: string) => void;
    onClick: (uid: string) => void;
}

function getSenderDisplay(from: EmailMessage['from']): { name: string; address: string } {
    if (!from) return { name: 'Desconhecido', address: '' };
    if (typeof from === 'string') {
        return { name: from, address: from };
    }
    return {
        name: from.name || from.address || 'Desconhecido',
        address: from.address || '',
    };
}

const EmailNotificationToast: React.FC<Props> = ({ email, onDismiss, onClick }) => {
    const sender = getSenderDisplay(email.from);
    const initials = sender.name
        ? sender.name
            .split(' ')
            .map(n => n[0])
            .join('')
            .slice(0, 2)
            .toUpperCase()
        : '??';

    const handleClose = (e: React.MouseEvent) => {
        e.stopPropagation();
        onDismiss(email.uid);
    };

    return (
        <div className={styles.toast} onClick={() => onClick(email.uid)}>
            <div className={styles.header}>
                <span className={styles.title}>
                    <MdMail size={12} />
                    Novo Email
                </span>
                <button className={styles.closeBtn} onClick={handleClose}>
                    <MdClose size={14} />
                </button>
            </div>

            <div className={styles.senderRow}>
                <div className={styles.avatar}>{initials}</div>
                <div className={styles.senderInfo}>
                    <span className={styles.senderName}>{sender.name}</span>
                    <span className={styles.senderAddress}>{sender.address}</span>
                </div>
            </div>

            {email.subject && (
                <div className={styles.subject}>{email.subject}</div>
            )}
        </div>
    );
};

export default EmailNotificationToast;

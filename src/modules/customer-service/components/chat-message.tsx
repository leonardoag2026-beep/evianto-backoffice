import { css } from '@emotion/css';
import type { Interaction } from '../../../api/services/customer-service.service';
import { MdPerson, MdSmartToy, MdSupportAgent } from 'react-icons/md';

const styles = {
    messageRow: css`
        display: flex;
        flex-direction: column;
        margin-bottom: 0.75rem;
    `,
    outbound: css`
        align-items: flex-end;
    `,
    inbound: css`
        align-items: flex-start;
    `,
    bubble: css`
        max-width: 70%;
        padding: 0.75rem 1rem;
        border-radius: 1rem;
        font-size: 0.9rem;
        line-height: 1.4;
        word-break: break-word;

        @media (max-width: 768px) {
            max-width: 85%;
            padding: 0.6rem 0.85rem;
            font-size: 0.85rem;
        }

        @media (max-width: 480px) {
            max-width: 90%;
            padding: 0.5rem 0.75rem;
            font-size: 0.8rem;
        }
    `,
    bubbleCustomer: css`
        background-color: var(--primary-100);
        color: var(--neutral-800);
        border-bottom-left-radius: 0.25rem;
    `,
    bubbleBot: css`
        background-color: var(--neutral-100);
        color: var(--neutral-700);
        border-bottom-left-radius: 0.25rem;
    `,
    bubbleAgent: css`
        background-color: var(--primary-500);
        color: white;
        border-bottom-right-radius: 0.25rem;
    `,
    senderInfo: css`
        display: flex;
        align-items: center;
        gap: 0.25rem;
        font-size: 0.7rem;
        color: var(--neutral-300);
        margin-bottom: 0.25rem;
    `,
    time: css`
        font-size: 0.65rem;
        color: var(--neutral-200);
        margin-top: 0.15rem;
    `,
    mediaImg: css`
        max-width: 100%;
        height: auto;
        border-radius: 0.5rem;
        margin-bottom: 0.25rem;
    `,
};

const senderLabels: Record<string, string> = {
    bot: 'Bot',
    customer: 'Cliente',
    human_agent: 'Agente',
};

const senderIcons: Record<string, React.ReactNode> = {
    bot: <MdSmartToy size={14} />,
    customer: <MdPerson size={14} />,
    human_agent: <MdSupportAgent size={14} />,
};

interface ChatMessageProps {
    interaction: Interaction;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ interaction }) => {
    const isOutbound = interaction.direction === 'outbound';
    const isAgent = interaction.senderType === 'human_agent';
    const isCustomer = interaction.senderType === 'customer';
    const isBot = interaction.senderType === 'bot';

    let bubbleClass = styles.bubbleCustomer;
    if (isBot) bubbleClass = styles.bubbleBot;
    if (isAgent) bubbleClass = styles.bubbleAgent;

    const time = new Date(interaction.createdAt).toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
    });

    const showMedia = interaction.mediaUrl && ['image', 'video', 'sticker'].includes(interaction.contentType);

    return (
        <div className={`${styles.messageRow} ${isOutbound ? styles.outbound : styles.inbound}`}>
            <div className={styles.senderInfo}>
                {senderIcons[interaction.senderType]}
                <span>{senderLabels[interaction.senderType]}</span>
            </div>
            <div className={`${styles.bubble} ${bubbleClass}`}>
                {showMedia && (
                    <img
                        src={interaction.mediaUrl!}
                        alt="media"
                        className={styles.mediaImg}
                    />
                )}
                {interaction.contentType === 'audio' && interaction.mediaUrl && (
                    <audio controls style={{ maxWidth: '100%', marginBottom: 4 }}>
                        <source src={interaction.mediaUrl} type={interaction.mediaMimeType || 'audio/ogg'} />
                    </audio>
                )}
                <span>{interaction.content}</span>
            </div>
            <span className={styles.time}>{time}</span>
        </div>
    );
};

export default ChatMessage;

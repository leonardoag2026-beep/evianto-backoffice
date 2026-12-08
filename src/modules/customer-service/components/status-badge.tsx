import { css } from '@emotion/css';

const styles = {
    badge: css`
        display: inline-flex;
        align-items: center;
        padding: 0.25rem 0.75rem;
        border-radius: 9999px;
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        white-space: nowrap;
    `,
};

const statusConfig: Record<string, { label: string; background: string; color: string }> = {
    active: { label: 'Ativo', background: '#e6f7fb', color: 'var(--primary-600)' },
    pending_human: { label: 'Aguardando', background: '#fff3cd', color: '#856404' },
    human_assigned: { label: 'Em Atendimento', background: '#d4edda', color: '#155724' },
    resolved: { label: 'Resolvido', background: '#cce5ff', color: '#004085' },
    closed: { label: 'Fechado', background: '#e2e3e5', color: '#383d41' },
};

interface StatusBadgeProps {
    status: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
    const config = statusConfig[status] || statusConfig.active;

    return (
        <span
            className={styles.badge}
            style={{ backgroundColor: config.background, color: config.color }}
        >
            {config.label}
        </span>
    );
};

export default StatusBadge;

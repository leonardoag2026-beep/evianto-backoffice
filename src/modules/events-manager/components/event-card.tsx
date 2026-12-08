import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { css, cx } from '@emotion/css';

/* Assets */
import {
    FaMapMarkerAlt,
    FaPencilAlt,
    FaTrash,
    FaMask,
    FaCircle,
    FaCalendarAlt,
} from 'react-icons/fa';

/* Utils */
import { getImageUrlFromObject } from '../../../shared/utils';

const styles = {
    eventCard: css`
        position: relative;
        background: white;
        border-radius: 8px;
        overflow: hidden;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        transition: transform 0.2s ease, box-shadow 0.2s ease;

        &:hover {
            transform: translateY(-4px);
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
        }

        &:hover ul {
            opacity: 1;
        }
    `,

    eventCardImgWrapper: css`
        position: relative;
        width: 100%;
        height: 200px;
        overflow: hidden;
        cursor: pointer;

        @media (max-width: 640px) {
            height: 180px;
        }
    `,

    eventCardImg: css`
        width: 100%;
        height: 100%;
        object-fit: cover;
    `,

    eventCardImgPlaceholder: css`
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: var(--neutral-100);
        color: var(--neutral-400);
    `,

    eventCardStatus: css`
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        font-size: 0.875rem;
        font-weight: 500;

        svg {
            width: 1rem;
            height: 1rem;
        }
    `,

    eventCardTheater: css`
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 1rem;
        background-color: var(--primary-50);
        color: var(--primary-600);
        font-size: 0.875rem;

        svg {
            width: 1rem;
            height: 1rem;
        }

        p {
            margin: 0;
        }
    `,

    eventTitle: css`
        padding: 1rem;
        margin: 0;
        font-size: 1.125rem;
        font-weight: 600;
        color: var(--neutral-800);
    `,

    eventClosestDate: css`
        padding: 0 1rem;
        color: var(--neutral-500);
        font-size: 0.875rem;

        p {
            margin: 0;
        }
    `,

    eventDescription: css`
        padding: 1rem;
        color: var(--neutral-600);
        font-size: 0.875rem;
        line-height: 1.4;
        border-top: 1px solid var(--neutral-100);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        text-overflow: ellipsis;

        p {
            margin: 0;
        }
    `,

    eventCardOptions: css`
        position: absolute;
        top: 0.5rem;
        right: 0.5rem;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        z-index: 10;
        opacity: 0;
        transition: opacity 0.2s ease;
        list-style: none;
        margin: 0;
        padding: 0;

        @media (max-width: 768px) {
            opacity: 1;
        }
    `,

    eventCardOption: css`
        list-style: none;
    `,

    eventCardOptionBtn: css`
        display: flex;
        align-items: center;
        background-color: white;
        border-radius: 4px;
        cursor: pointer;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        overflow: hidden;

        &:hover {
            background-color: var(--neutral-50);
        }

        svg {
            width: 1.25rem;
            height: 1.25rem;
            color: var(--neutral-600);
        }
    `,

    eventCardOptionBtnNameAccordion: css`
        overflow: hidden;
        white-space: nowrap;

        p {
            color: var(--neutral-600);
            font-size: 0.875rem;
            margin: 0;
        }
    `,
};

interface IEventCardOptions {
    icon: React.ReactNode;
    name: string;
    action(): void;
}

const EventCardOptions = ({ icon, name, action }: IEventCardOptions) => {
    const [isOpen, setOpen] = useState(false);

    return (
        <li
            className={styles.eventCardOption}
            onMouseEnter={() => {
                setOpen(true);
            }}
            onMouseLeave={() => {
                setOpen(false);
            }}
            onClick={action}
        >
            <motion.div
                className={styles.eventCardOptionBtn}
                animate={{
                    gap: isOpen ? '0.5rem' : '0rem',
                    padding: isOpen ? '0.5rem 1rem' : '0.5rem 0.5rem',
                }}
                transition={{
                    duration: 0.1,
                }}
            >
                {icon}
                <motion.div
                    className={styles.eventCardOptionBtnNameAccordion}
                    initial={{
                        width: '0px',
                    }}
                    animate={{
                        width: isOpen ? '130px' : '0',
                    }}
                >
                    <p>{name}</p>
                </motion.div>
            </motion.div>
        </li>
    );
};

interface EventCardProps {
    id: string;
    title: string;
    posterImage?: {
        id: string;
        name: string;
        extension: string;
    };
    schedules?: Array<{
        id: string;
        date: string;
        location: {
            name: string;
            city: string;
        };
    }>;
    status?: 'draft' | 'published' | 'archived';
    shortDescription?: string;
    onDelete: (id: string) => void;
    className?: string;
    style?: React.CSSProperties;
}

const EventCard = ({
    id,
    posterImage,
    title,
    schedules,
    status,
    shortDescription,
    onDelete,
    className,
    style,
}: EventCardProps) => {
    const navigate = useNavigate();

    const eventCardOptionsList = [
        {
            icon: <FaCalendarAlt />,
            name: 'Ver Sessões',
            action: () => navigate(`/events/${id}/reservations`),
        },
        {
            icon: <FaPencilAlt />,
            name: 'Editar Evento',
            action: () => navigate(`/events/edit/${id}`),
        },
        {
            icon: <FaTrash />,
            name: 'Deletar Evento',
            action: () => onDelete(id),
        },
    ];

    const getStatusColor = () => {
        if (!status) return '#9E9E9E';

        switch (status.toUpperCase()) {
            case 'PUBLISHED':
                return '#4CAF50';
            case 'DRAFT':
                return '#FFC107';
            case 'ARCHIVED':
                return '#F44336';
            default:
                return '#9E9E9E';
        }
    };

    const getStatusText = () => {
        if (!status) return 'Status desconhecido';

        switch (status.toUpperCase()) {
            case 'PUBLISHED':
                return 'Publicado';
            case 'DRAFT':
                return 'Rascunho';
            case 'ARCHIVED':
                return 'Arquivado';
            default:
                return status;
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const months = [
            'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
            'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
        ];
        
        return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
    };

    return (
        <motion.div
            className={cx(styles.eventCard, className, 'event-card')}
            style={style}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            layout
        >
            <ul className={styles.eventCardOptions}>
                {eventCardOptionsList.map((option, index) => (
                    <EventCardOptions
                        key={index}
                        name={option.name}
                        icon={option.icon}
                        action={option.action}
                    />
                ))}
            </ul>
            <div
                className={styles.eventCardImgWrapper}
                onClick={() => {
                    navigate(`/events/edit/${id}`);
                }}
            >
                {posterImage ? (
                    <img
                        className={styles.eventCardImg}
                        src={getImageUrlFromObject(posterImage)}
                        alt={title}
                    />
                ) : (
                    <div className={styles.eventCardImgPlaceholder}>
                        <FaMask size={48} />
                    </div>
                )}
            </div>
            {status && (
                <div className={styles.eventCardStatus}>
                    <FaCircle size={16} color={getStatusColor()} />
                    <span style={{ color: getStatusColor() }}>
                        {getStatusText()}
                    </span>
                </div>
            )}
            <div className={styles.eventCardTheater}>
                <FaMapMarkerAlt />
                <p>{schedules?.[0]?.location?.name || 'Local não definido'}</p>
            </div>
            <h3 className={styles.eventTitle}>
                {title || 'Evento não nomeado'}
            </h3>
            <div className={styles.eventClosestDate}>
                {schedules?.[0]?.date ? (
                    <p>{formatDate(schedules[0].date)}</p>
                ) : (
                    <p>A definir</p>
                )}
            </div>
            {shortDescription && (
                <div className={styles.eventDescription}>
                    <p>{shortDescription}</p>
                </div>
            )}
        </motion.div>
    );
};

export default EventCard;

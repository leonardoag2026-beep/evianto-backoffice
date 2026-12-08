import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { css, cx } from '@emotion/css';

/* Assets */
import {
    FaMapMarkerAlt,
    FaPencilAlt,
    FaTrash,
    FaBuilding,
    FaUsers,
    FaCity,
} from 'react-icons/fa';

/* Utils */
import { getImageUrlFromObject } from '../../../shared/utils';

const styles = {
    locationCard: css`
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

    locationCardHeader: css`
        position: relative;
        background: linear-gradient(135deg, var(--primary-500) 0%, var(--primary-600) 100%);
        cursor: pointer;
        height: 180px;
        overflow: hidden;

        @media (max-width: 640px) {
            height: 150px;
        }
    `,

    locationCardImage: css`
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
    `,

    locationCardIcon: css`
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        display: flex;
        align-items: center;
        justify-content: center;
        width: 60px;
        height: 60px;
        background-color: rgba(255, 255, 255, 0.2);
        border-radius: 50%;
        z-index: 1;

        svg {
            width: 30px;
            height: 30px;
            color: white;
        }
    `,

    locationName: css`
        display: flex;
        align-items: center;
        gap: 0.75rem;
        font-size: 1.25rem;
        font-weight: 600;
        margin: 0 0 1rem 0;
        padding-bottom: 1rem;
        border-bottom: 2px solid var(--primary-500);
        color: var(--neutral-800);

        svg {
            width: 1.5rem;
            height: 1.5rem;
            color: var(--primary-500);
            flex-shrink: 0;
        }
    `,

    locationInfo: css`
        padding: 1rem;
    `,

    infoRow: css`
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.75rem 0;
        border-bottom: 1px solid var(--neutral-100);
        font-size: 0.875rem;
        color: var(--neutral-600);

        &:last-child {
            border-bottom: none;
        }

        svg {
            width: 1rem;
            height: 1rem;
            color: var(--primary-500);
            flex-shrink: 0;
        }

        strong {
            color: var(--neutral-700);
            margin-right: 0.25rem;
        }
    `,

    infoText: css`
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    `,

    locationCardOptions: css`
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

    locationCardOption: css`
        list-style: none;
    `,

    locationCardOptionBtn: css`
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

    locationCardOptionBtnNameAccordion: css`
        overflow: hidden;
        white-space: nowrap;

        p {
            color: var(--neutral-600);
            font-size: 0.875rem;
            margin: 0;
        }
    `,

    description: css`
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
};

interface ILocationCardOptions {
    icon: React.ReactNode;
    name: string;
    action(): void;
}

const LocationCardOptions = ({ icon, name, action }: ILocationCardOptions) => {
    const [isOpen, setOpen] = useState(false);

    return (
        <li
            className={styles.locationCardOption}
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
            onClick={action}
        >
            <motion.div
                className={styles.locationCardOptionBtn}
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
                    className={styles.locationCardOptionBtnNameAccordion}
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

interface LocationCardProps {
    id: string;
    name: string;
    street: string;
    neighborhood: string;
    city: string;
    state: string;
    country: string;
    image?: {
        id: string;
        name: string;
        extension: string;
    };
    seatingPlan?: {
        capacity: number;
    };
    shortDescription?: string; // retained for future use but not displayed
    onDelete: (id: string) => void;
    className?: string;
    style?: React.CSSProperties;
}

const LocationCard = ({
    id,
    name,
    street,
    neighborhood,
    city,
    state,
    country,
    image,
    seatingPlan,
    // shortDescription intentionally unused (hidden)
    onDelete,
    className,
    style,
}: LocationCardProps) => {
    const navigate = useNavigate();

    const locationCardOptionsList = [
        {
            icon: <FaPencilAlt />,
            name: 'Editar Local',
            action: () => navigate(`/locations/edit/${id}`),
        },
        {
            icon: <FaTrash />,
            name: 'Deletar Local',
            action: () => onDelete(id),
        },
    ];

    return (
        <motion.div
            className={cx(styles.locationCard, className, 'location-card')}
            style={style}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            layout
        >
            <ul className={styles.locationCardOptions}>
                {locationCardOptionsList.map((option, index) => (
                    <LocationCardOptions
                        key={index}
                        name={option.name}
                        icon={option.icon}
                        action={option.action}
                    />
                ))}
            </ul>
            <div
                className={styles.locationCardHeader}
                onClick={() => navigate(`/locations/edit/${id}`)}
            >
                {image ? (
                    <img 
                        src={getImageUrlFromObject(image)} 
                        alt={name}
                        className={styles.locationCardImage}
                    />
                ) : (
                    <div className={styles.locationCardIcon}>
                        <FaBuilding />
                    </div>
                )}
            </div>
            <div className={styles.locationInfo}>
                <h3 className={styles.locationName}>
                    <FaBuilding />
                    {name || 'Local não nomeado'}
                </h3>
                <div className={styles.infoRow}>
                    <FaMapMarkerAlt />
                    <div className={styles.infoText}>
                        <strong>Endereço:</strong> {street && neighborhood ? `${street}, ${neighborhood}` : street || neighborhood || 'Não informado'}
                    </div>
                </div>
                <div className={styles.infoRow}>
                    <FaCity />
                    <div className={styles.infoText}>
                        <strong>Cidade:</strong> {city}, {state} - {country}
                    </div>
                </div>
                {seatingPlan?.capacity && (
                    <div className={styles.infoRow}>
                        <FaUsers />
                        <div className={styles.infoText}>
                            <strong>Capacidade:</strong> {seatingPlan.capacity} pessoas
                        </div>
                    </div>
                )}
            </div>
            {/* Description hidden per requirement */}
        </motion.div>
    );
};

export default LocationCard;

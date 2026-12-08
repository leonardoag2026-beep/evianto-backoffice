import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { css, cx } from '@emotion/css';
import { FaPencilAlt, FaTrash, FaUser, FaUsers, FaBuilding } from 'react-icons/fa';
import { getImageUrlFromObject } from '../../../shared/utils';
import type { PerformerType } from '../../../api/services/events.service';

const styles = {
    card: css`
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
        &:hover ul { opacity: 1; }
    `,
    imageWrapper: css`
        position: relative;
        width: 100%;
        height: 200px;
        background: linear-gradient(135deg, var(--primary-500) 0%, var(--primary-600) 100%);
        cursor: pointer;
        overflow: hidden;

        @media (max-width: 640px) {
            height: 160px;
        }
    `,
    image: css`
        width: 100%;
        height: 100%;
        object-fit: cover;
    `,
    iconPlaceholder: css`
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        color: rgba(255, 255, 255, 0.5);
    `,
    content: css`
        padding: 1rem;
    `,
    name: css`
        font-size: 1.125rem;
        font-weight: 600;
        color: var(--neutral-800);
        margin: 0 0 0.5rem 0;
    `,
    typeBadge: css`
        display: inline-flex;
        align-items: center;
        gap: 0.375rem;
        padding: 0.25rem 0.75rem;
        border-radius: 9999px;
        font-size: 0.75rem;
        font-weight: 500;
        background: var(--primary-50);
        color: var(--primary-600);
        margin-bottom: 0.75rem;
    `,
    description: css`
        color: var(--neutral-600);
        font-size: 0.875rem;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    `,
    optionsList: css`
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
    optionBtn: css`
        display: flex;
        align-items: center;
        background-color: white;
        border-radius: 4px;
        cursor: pointer;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        padding: 0.5rem;
        color: var(--neutral-600);
        &:hover { background-color: var(--neutral-50); }

        @media (max-width: 768px) {
            padding: 0.35rem;
            svg { width: 1rem; height: 1rem; }
        }
    `,
};

interface PerformerCardProps {
    id: string;
    name: string;
    type: PerformerType;
    description?: string;
    profileImage?: any;
    onDelete: (id: string) => void;
    className?: string;
}

const getTypeIcon = (type: PerformerType) => {
    switch (type) {
        case 'person': return <FaUser />;
        case 'group': return <FaUsers />;
        case 'company': return <FaBuilding />;
        default: return <FaUser />;
    }
};

const getTypeLabel = (type: PerformerType) => {
    switch (type) {
        case 'person': return 'Pessoa';
        case 'group': return 'Grupo';
        case 'company': return 'Companhia';
        default: return type;
    }
};

const PerformerCard = ({ id, name, type, description, profileImage, onDelete, className }: PerformerCardProps) => {
    const navigate = useNavigate();

    return (
        <motion.div
            className={cx(styles.card, className)}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            layout
        >
            <ul className={styles.optionsList}>
                <li onClick={() => navigate(`/performers/edit/${id}`)} className={styles.optionBtn}>
                    <FaPencilAlt title="Editar" />
                </li>
                <li onClick={() => onDelete(id)} className={styles.optionBtn}>
                    <FaTrash title="Deletar" />
                </li>
            </ul>

            <div className={styles.imageWrapper} onClick={() => navigate(`/performers/edit/${id}`)}>
                {profileImage ? (
                    <img src={getImageUrlFromObject(profileImage)} alt={name} className={styles.image} />
                ) : (
                    <div className={styles.iconPlaceholder}>
                        {getTypeIcon(type)}
                    </div>
                )}
            </div>

            <div className={styles.content}>
                <h3 className={styles.name}>{name}</h3>
                <span className={styles.typeBadge}>
                    {getTypeIcon(type)} {getTypeLabel(type)}
                </span>
                {description && (
                    <div className={styles.description}>{description}</div>
                )}
            </div>
        </motion.div>
    );
};

export default PerformerCard;
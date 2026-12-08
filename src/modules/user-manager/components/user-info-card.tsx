import { useState } from 'react';
import { css } from '@emotion/css';
import { motion } from 'framer-motion';

/* Icons */
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaIdCard,
  FaPencilAlt,
  FaSave,
  FaTimes,
  FaCheckCircle,
  FaTimesCircle,
} from 'react-icons/fa';

/* Types */
import type { CustomerProfile } from '../../../api/services/customers-profiles.service';

interface UserInfoCardProps {
  user: CustomerProfile;
  onSave?: (data: { name: string; cpf: string; phone: string }) => Promise<void>;
  editable?: boolean;
}

const styles = {
  card: css`
    background: white;
    border-radius: 12px;
    padding: 2rem;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    display: flex;
    gap: 2rem;
    align-items: flex-start;

    @media (max-width: 768px) {
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 1.5rem;
      gap: 1.5rem;
    }

    @media (max-width: 480px) {
      padding: 1.25rem;
      gap: 1rem;
    }
  `,

  avatar: css`
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100px;
    height: 100px;
    background: linear-gradient(135deg, var(--primary-400) 0%, var(--primary-600) 100%);
    border-radius: 50%;
    color: white;
    flex-shrink: 0;

    @media (max-width: 768px) {
      width: 80px;
      height: 80px;
    }

    @media (max-width: 480px) {
      width: 64px;
      height: 64px;
    }
  `,

  userInfo: css`
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  `,

  header: css`
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;

    @media (max-width: 768px) {
      flex-direction: column;
      align-items: center;
    }
  `,

  userName: css`
    font-size: 1.5rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0;

    @media (max-width: 768px) {
      font-size: 1.25rem;
    }
  `,

  editButton: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: transparent;
    color: var(--primary-500);
    border: 1px solid var(--primary-200);
    padding: 0.5rem 0.75rem;
    border-radius: 6px;
    font-weight: 500;
    font-size: 0.8rem;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background: var(--primary-50);
      border-color: var(--primary-400);
    }
  `,

  details: css`
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  `,

  detailItem: css`
    display: flex;
    align-items: center;
    gap: 0.75rem;
    color: var(--neutral-500);
    font-size: 0.9rem;

    svg {
      color: var(--neutral-400);
      flex-shrink: 0;
      width: 16px;
    }

    @media (max-width: 768px) {
      justify-content: center;
    }
  `,

  badge: css`
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    font-size: 0.75rem;
    font-weight: 500;
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
  `,

  verifiedBadge: css`
    background: #dcfce7;
    color: #16a34a;
  `,

  unverifiedBadge: css`
    background: #fee2e2;
    color: #dc2626;
  `,

  meta: css`
    padding-top: 1rem;
    border-top: 1px solid var(--neutral-100);
    font-size: 0.8rem;
    color: var(--neutral-400);

    p {
      margin: 0.25rem 0;
    }

    @media (max-width: 768px) {
      text-align: center;
    }
  `,

  /* Edit Form */
  editForm: css`
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  `,

  formGroup: css`
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  `,

  formLabel: css`
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--neutral-600);
  `,

  formInput: css`
    padding: 0.75rem 1rem;
    border: 1px solid var(--neutral-200);
    border-radius: 8px;
    font-size: 0.9rem;
    color: var(--neutral-700);
    transition: border-color 0.2s ease, box-shadow 0.2s ease;

    &:focus {
      outline: none;
      border-color: var(--primary-400);
      box-shadow: 0 0 0 3px rgba(var(--primary-rgb-400), 0.1);
    }
  `,

  editActions: css`
    display: flex;
    gap: 0.75rem;
    margin-top: 0.5rem;

    @media (max-width: 480px) {
      flex-direction: column;

      > button {
        justify-content: center;
      }
    }
  `,

  saveButton: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: var(--primary-500);
    color: white;
    border: none;
    padding: 0.75rem 1.25rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.875rem;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background: var(--primary-600);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,

  cancelButton: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: white;
    color: var(--neutral-600);
    border: 1px solid var(--neutral-200);
    padding: 0.75rem 1.25rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.875rem;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background: var(--neutral-50);
    }
  `,
};

export const UserInfoCard = ({ user, onSave, editable = true }: UserInfoCardProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: user.name || '',
    cpf: user.cpf || '',
    phone: user.phone || '',
  });
  const [saving, setSaving] = useState(false);

  const handleEdit = () => {
    setEditForm({
      name: user.name || '',
      cpf: user.cpf || '',
      phone: user.phone || '',
    });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setEditForm({
      name: user.name || '',
      cpf: user.cpf || '',
      phone: user.phone || '',
    });
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (!onSave) return;

    try {
      setSaving(true);
      await onSave(editForm);
      setIsEditing(false);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Erro ao salvar');
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const isVerified = user.customerAuth?.isVerified ?? false;

  return (
    <motion.div
      className={styles.card}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className={styles.avatar}>
        <FaUser size={40} />
      </div>

      {isEditing ? (
        <div className={styles.editForm}>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Nome</label>
            <input
              type="text"
              className={styles.formInput}
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              placeholder="Nome do cliente"
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.formLabel}>CPF</label>
            <input
              type="text"
              className={styles.formInput}
              value={editForm.cpf}
              onChange={(e) => setEditForm({ ...editForm, cpf: e.target.value })}
              placeholder="000.000.000-00"
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Telefone</label>
            <input
              type="text"
              className={styles.formInput}
              value={editForm.phone}
              onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              placeholder="(00) 00000-0000"
            />
          </div>

          <div className={styles.editActions}>
            <button className={styles.saveButton} onClick={handleSave} disabled={saving}>
              <FaSave size={14} />
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
            <button className={styles.cancelButton} onClick={handleCancel}>
              <FaTimes size={14} />
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.userInfo}>
          <div className={styles.header}>
            <h2 className={styles.userName}>{user.name || 'Sem nome'}</h2>
            {editable && onSave && (
              <button className={styles.editButton} onClick={handleEdit}>
                <FaPencilAlt size={12} />
                Editar
              </button>
            )}
          </div>

          <div className={styles.details}>
            <div className={styles.detailItem}>
              <FaEnvelope />
              <span>{user.email}</span>
              {isVerified ? (
                <span className={`${styles.badge} ${styles.verifiedBadge}`}>
                  <FaCheckCircle size={10} />
                  Verificado
                </span>
              ) : (
                <span className={`${styles.badge} ${styles.unverifiedBadge}`}>
                  <FaTimesCircle size={10} />
                  Não verificado
                </span>
              )}
            </div>

            {user.cpf && (
              <div className={styles.detailItem}>
                <FaIdCard />
                <span>{user.cpf}</span>
              </div>
            )}

            {user.phone && (
              <div className={styles.detailItem}>
                <FaPhone />
                <span>{user.phone}</span>
              </div>
            )}
          </div>

          <div className={styles.meta}>
            <p>Criado em {formatDate(user.createdAt)}</p>
            {user.updatedAt !== user.createdAt && (
              <p>Atualizado em {formatDate(user.updatedAt)}</p>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default UserInfoCard;

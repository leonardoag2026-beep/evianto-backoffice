import type { FunctionComponent } from 'react';
import { css } from '@emotion/css';
import {
  FaUser,
  FaEnvelope,
  FaUserShield,
  FaCalendarAlt,
  FaClock,
  FaSignInAlt,
} from 'react-icons/fa';
import type { BackofficeUser } from '../../../api/services/auth.service';

const styles = {
  card: css`
    background: white;
    border-radius: 12px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    overflow: hidden;
  `,

  header: css`
    background: linear-gradient(135deg, var(--primary-500), var(--primary-700));
    padding: 2rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;

    @media (max-width: 480px) {
      padding: 1.25rem;
    }
  `,

  avatar: css`
    width: 80px;
    height: 80px;
    border-radius: 50%;
    background: white;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--primary-500);
    font-size: 2rem;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    flex-shrink: 0;

    @media (max-width: 480px) {
      width: 60px;
      height: 60px;
      font-size: 1.5rem;
    }
  `,

  email: css`
    font-size: 1.125rem;
    font-weight: 600;
    color: white;
    margin: 0;
    word-break: break-word;
    text-align: center;

    @media (max-width: 480px) {
      font-size: 1rem;
    }
  `,

  roleBadge: css`
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.375rem 0.75rem;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 500;
    color: white;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  `,

  content: css`
    padding: 1.5rem;

    @media (max-width: 480px) {
      padding: 1rem;
    }
  `,

  infoList: css`
    display: flex;
    flex-direction: column;
    gap: 1rem;
  `,

  infoItem: css`
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.75rem;
    background: var(--neutral-50);
    border-radius: 8px;
    min-width: 0;
  `,

  infoIcon: css`
    width: 36px;
    height: 36px;
    border-radius: 8px;
    background: var(--primary-100);
    color: var(--primary-600);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;

    @media (max-width: 480px) {
      width: 32px;
      height: 32px;
    }
  `,

  infoContent: css`
    flex: 1;
    min-width: 0;
    overflow: hidden;
  `,

  infoLabel: css`
    font-size: 0.75rem;
    color: var(--neutral-500);
    margin-bottom: 0.125rem;
  `,

  infoValue: css`
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--neutral-800);
    word-break: break-word;

    @media (max-width: 480px) {
      font-size: 0.8rem;
    }
  `,

  statusBadge: css`
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.25rem 0.5rem;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 500;
  `,

  statusActive: css`
    background: #dcfce7;
    color: #166534;
  `,

  statusInactive: css`
    background: #fee2e2;
    color: #991b1b;
  `,

  loading: css`
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 3rem;
    color: var(--neutral-500);
  `,

  error: css`
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 3rem;
    color: #dc2626;
  `,
};

interface ProfileCardProps {
  user: BackofficeUser | undefined;
  isLoading?: boolean;
  error?: Error | null;
}

export const ProfileCard: FunctionComponent<ProfileCardProps> = ({
  user,
  isLoading,
  error,
}) => {
  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Nunca';
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatShortDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className={styles.card}>
        <div className={styles.loading}>Carregando perfil...</div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className={styles.card}>
        <div className={styles.error}>Erro ao carregar perfil</div>
      </div>
    );
  }

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.avatar}>
          <FaUser />
        </div>
        <p className={styles.email}>{user.email}</p>
        <span className={styles.roleBadge}>
          <FaUserShield size={12} />
          {user.role === 'admin' ? 'Administrador' : 'Worker'}
        </span>
      </div>

      <div className={styles.content}>
        <div className={styles.infoList}>
          <div className={styles.infoItem}>
            <div className={styles.infoIcon}>
              <FaEnvelope size={16} />
            </div>
            <div className={styles.infoContent}>
              <div className={styles.infoLabel}>Email</div>
              <div className={styles.infoValue}>{user.email}</div>
            </div>
          </div>

          <div className={styles.infoItem}>
            <div className={styles.infoIcon}>
              <FaUserShield size={16} />
            </div>
            <div className={styles.infoContent}>
              <div className={styles.infoLabel}>Status da conta</div>
              <div className={styles.infoValue}>
                <span
                  className={`${styles.statusBadge} ${
                    user.isActive ? styles.statusActive : styles.statusInactive
                  }`}
                >
                  {user.isActive ? 'Ativo' : 'Inativo'}
                </span>
              </div>
            </div>
          </div>

          <div className={styles.infoItem}>
            <div className={styles.infoIcon}>
              <FaClock size={16} />
            </div>
            <div className={styles.infoContent}>
              <div className={styles.infoLabel}>Último login</div>
              <div className={styles.infoValue}>{formatDate(user.lastLoginAt)}</div>
            </div>
          </div>

          <div className={styles.infoItem}>
            <div className={styles.infoIcon}>
              <FaSignInAlt size={16} />
            </div>
            <div className={styles.infoContent}>
              <div className={styles.infoLabel}>Total de logins</div>
              <div className={styles.infoValue}>{user.loginCount}</div>
            </div>
          </div>

          <div className={styles.infoItem}>
            <div className={styles.infoIcon}>
              <FaCalendarAlt size={16} />
            </div>
            <div className={styles.infoContent}>
              <div className={styles.infoLabel}>Conta criada em</div>
              <div className={styles.infoValue}>{formatShortDate(user.createdAt)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileCard;

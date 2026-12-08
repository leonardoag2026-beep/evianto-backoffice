import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { css } from '@emotion/css';
import { motion } from 'framer-motion';

/* Icons */
import {
  FaArrowLeft,
  FaUser,
  FaEnvelope,
  FaSave,
  FaExclamationTriangle,
} from 'react-icons/fa';

/* Services */
import { customersAuthService } from '../../../api/services/customers-auth.service';

/* Components */
import { Modal } from '../../../shared/components/modal';

const styles = {
  container: css`
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  `,

  header: css`
    display: flex;
    align-items: center;
    gap: 1rem;
  `,

  backButton: css`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 8px;
    background: white;
    border: 1px solid var(--neutral-200);
    color: var(--neutral-600);
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background: var(--neutral-50);
      color: var(--neutral-800);
    }
  `,

  title: css`
    font-size: 1.5rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0;

    @media (max-width: 640px) {
      font-size: 1.25rem;
    }
  `,

  card: css`
    background: white;
    border-radius: 12px;
    padding: 2rem;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);

    @media (max-width: 640px) {
      padding: 1.25rem;
    }
  `,

  form: css`
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  `,

  description: css`
    color: var(--neutral-500);
    font-size: 0.9rem;
    line-height: 1.6;
    margin: 0;
  `,

  field: css`
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  `,

  label: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--neutral-600);

    svg {
      color: var(--neutral-400);
    }
  `,

  input: css`
    padding: 0.75rem 1rem;
    border: 1px solid var(--neutral-200);
    border-radius: 8px;
    font-size: 0.95rem;
    color: var(--neutral-800);
    transition: all 0.2s ease;
    max-width: 400px;

    &:focus {
      outline: none;
      border-color: var(--primary-400);
      box-shadow: 0 0 0 3px var(--primary-100);
    }

    &::placeholder {
      color: var(--neutral-400);
    }
  `,

  inputError: css`
    border-color: #ef4444;

    &:focus {
      border-color: #ef4444;
      box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
    }
  `,

  errorText: css`
    font-size: 0.8rem;
    color: #ef4444;
  `,

  actions: css`
    display: flex;
    gap: 1rem;
    padding-top: 1rem;
    border-top: 1px solid var(--neutral-100);

    @media (max-width: 480px) {
      flex-direction: column;

      > button {
        justify-content: center;
      }
    }
  `,

  cancelButton: css`
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.9rem;
    cursor: pointer;
    background: white;
    color: var(--neutral-600);
    border: 1px solid var(--neutral-200);
    transition: all 0.2s ease;

    &:hover {
      background: var(--neutral-50);
    }
  `,

  saveButton: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.9rem;
    cursor: pointer;
    background: var(--primary-500);
    color: white;
    border: none;
    transition: all 0.2s ease;

    &:hover:not(:disabled) {
      background: var(--primary-600);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,

  /* Modal Styles */
  modalContent: css`
    padding: 1.5rem;
    text-align: center;
  `,

  modalIcon: css`
    display: flex;
    justify-content: center;
    align-items: center;
    width: 64px;
    height: 64px;
    margin: 0 auto 1rem;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--primary-400) 0%, var(--primary-600) 100%);
    color: white;
  `,

  modalTitle: css`
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0 0 0.5rem 0;
  `,

  modalText: css`
    color: var(--neutral-600);
    font-size: 0.95rem;
    margin: 0 0 1.5rem 0;
    line-height: 1.5;
  `,

  modalActions: css`
    display: flex;
    justify-content: center;
    gap: 0.75rem;
  `,

  modalButtonSecondary: css`
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.9rem;
    cursor: pointer;
    background: white;
    color: var(--neutral-600);
    border: 1px solid var(--neutral-200);
    transition: all 0.2s ease;

    &:hover {
      background: var(--neutral-50);
    }
  `,

  modalButtonPrimary: css`
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.9rem;
    cursor: pointer;
    background: var(--primary-500);
    color: white;
    border: none;
    transition: all 0.2s ease;

    &:hover {
      background: var(--primary-600);
    }
  `,

  errorModalIcon: css`
    display: flex;
    justify-content: center;
    align-items: center;
    width: 64px;
    height: 64px;
    margin: 0 auto 1rem;
    border-radius: 50%;
    background: linear-gradient(135deg, #f87171 0%, #dc2626 100%);
    color: white;
  `,

  errorModalButton: css`
    padding: 0.75rem 2rem;
    border-radius: 8px;
    font-weight: 500;
    font-size: 0.9rem;
    cursor: pointer;
    background: #ef4444;
    color: white;
    border: none;
    transition: all 0.2s ease;

    &:hover {
      background: #dc2626;
    }
  `,
};

export default function UserCreate() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [saving, setSaving] = useState(false);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [createdUserId, setCreatedUserId] = useState<string | null>(null);
  const [createdEmail, setCreatedEmail] = useState('');

  const validateEmail = (): boolean => {
    if (!email.trim()) {
      setEmailError('E-mail é obrigatório');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError('E-mail inválido');
      return false;
    }
    setEmailError('');
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateEmail()) return;

    try {
      setSaving(true);

      const created = await customersAuthService.create({
        email: email.trim(),
        isVerified: false,
      });

      setCreatedUserId(created.uuid);
      setCreatedEmail(email.trim());
      setSuccessModalOpen(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao criar usuário';
      setErrorMessage(message);
      setErrorModalOpen(true);
    } finally {
      setSaving(false);
    }
  };

  const handleGoToList = () => {
    setSuccessModalOpen(false);
    navigate('/users');
  };

  const handleEditProfile = () => {
    setSuccessModalOpen(false);
    if (createdUserId) {
      navigate(`/users/${createdUserId}`);
    } else {
      navigate('/users');
    }
  };

  return (
    <motion.div
      className={styles.container}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div className={styles.header}>
        <button
          onClick={() => navigate('/users')}
          className={styles.backButton}
          title="Voltar"
        >
          <FaArrowLeft size={16} />
        </button>
        <h1 className={styles.title}>Criar Novo Usuário</h1>
      </div>

      {/* Form Card */}
      <div className={styles.card}>
        <form className={styles.form} onSubmit={handleSubmit}>
          <p className={styles.description}>
            Informe o e-mail do novo usuário. Um perfil será criado automaticamente
            e você poderá completar os dados em seguida.
          </p>

          <div className={styles.field}>
            <label className={styles.label}>
              <FaEnvelope size={14} />
              E-mail *
            </label>
            <input
              type="email"
              className={`${styles.input} ${emailError ? styles.inputError : ''}`}
              placeholder="usuario@exemplo.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) setEmailError('');
              }}
            />
            {emailError && <span className={styles.errorText}>{emailError}</span>}
          </div>

          {/* Actions */}
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => navigate('/users')}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={styles.saveButton}
              disabled={saving}
            >
              <FaSave size={14} />
              {saving ? 'Criando...' : 'Criar Usuário'}
            </button>
          </div>
        </form>
      </div>

      {/* Success Modal */}
      <Modal
        isOpen={successModalOpen}
        onClose={handleGoToList}
        size="sm"
        closeOnOverlayClick={false}
        closeOnEscape={false}
      >
        <div className={styles.modalContent}>
          <div className={styles.modalIcon}>
            <FaUser size={28} />
          </div>
          <h3 className={styles.modalTitle}>Usuário Criado!</h3>
          <p className={styles.modalText}>
            O usuário <strong>{createdEmail}</strong> foi criado com sucesso.
            <br />
            Deseja completar o perfil agora?
          </p>
          <div className={styles.modalActions}>
            <button
              className={styles.modalButtonSecondary}
              onClick={handleGoToList}
            >
              Voltar à Lista
            </button>
            <button
              className={styles.modalButtonPrimary}
              onClick={handleEditProfile}
            >
              Completar Perfil
            </button>
          </div>
        </div>
      </Modal>

      {/* Error Modal */}
      <Modal
        isOpen={errorModalOpen}
        onClose={() => setErrorModalOpen(false)}
        size="sm"
      >
        <div className={styles.modalContent}>
          <div className={styles.errorModalIcon}>
            <FaExclamationTriangle size={28} />
          </div>
          <h3 className={styles.modalTitle}>Erro</h3>
          <p className={styles.modalText}>{errorMessage}</p>
          <button
            className={styles.errorModalButton}
            onClick={() => setErrorModalOpen(false)}
          >
            Fechar
          </button>
        </div>
      </Modal>
    </motion.div>
  );
}

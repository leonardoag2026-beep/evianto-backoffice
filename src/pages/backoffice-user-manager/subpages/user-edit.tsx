import { useState, useMemo } from 'react';
import type { FunctionComponent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { css } from '@emotion/css';
import { useQuery } from '@tanstack/react-query';
import { BackofficeUserForm } from '../../../modules/backoffice-user-manager/components/backoffice-user-form';
import {
  useBackofficeUser,
  useUpdateBackofficeUser,
  useEmailAccounts,
  useUnassignedMailboxes,
  useAssignMailbox,
  useDeleteEmailAccount,
  EMAIL_KEYS,
} from '../../../modules/backoffice-user-manager/hooks/backoffice-user-manager.hooks';
import emailService from '../../../api/services/email.service';
import { Modal } from '../../../shared/components/modal';
import type { UserRole } from '../../../api/services/backoffice-users.service';

const styles = {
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

  mailboxCard: css`
    margin-top: 1.5rem;
    background: white;
    padding: 1.5rem;
    border-radius: 12px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  `,

  mailboxCardTitle: css`
    font-size: 1rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0 0 1rem 0;
  `,

  mailboxInfo: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
  `,

  mailboxLabel: css`
    font-size: 0.875rem;
    color: var(--neutral-600);
  `,

  mailboxValue: css`
    font-size: 0.95rem;
    font-weight: 500;
    color: var(--neutral-800);
  `,

  mailboxEmpty: css`
    font-size: 0.95rem;
    color: var(--neutral-500);
  `,

  manageButton: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.625rem 1rem;
    background: var(--primary-500);
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 0.875rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover:not(:disabled) {
      background: var(--primary-600);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,

  modalContent: css`
    padding: 1.5rem;
    max-width: 480px;
  `,

  modalTitle: css`
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0 0 0.5rem 0;
  `,

  modalDescription: css`
    font-size: 0.875rem;
    color: var(--neutral-600);
    margin-bottom: 1.25rem;
  `,

  section: css`
    margin-bottom: 1.25rem;
  `,

  sectionLabel: css`
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--neutral-700);
    text-transform: uppercase;
    letter-spacing: 0.03em;
    margin-bottom: 0.5rem;
  `,

  fieldGroup: css`
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin-bottom: 1rem;
  `,

  label: css`
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--neutral-700);
  `,

  required: css`
    color: #dc2626;
    margin-left: 0.25rem;
  `,

  input: css`
    padding: 0.75rem;
    border: 1px solid var(--neutral-300);
    border-radius: 8px;
    font-size: 0.875rem;
    transition: all 0.2s ease;

    &:focus {
      outline: none;
      border-color: var(--primary-400);
      box-shadow: 0 0 0 3px var(--primary-100);
    }

    &::placeholder {
      color: var(--neutral-400);
    }

    &:disabled {
      background: var(--neutral-100);
      cursor: not-allowed;
    }
  `,

  select: css`
    padding: 0.75rem;
    border: 1px solid var(--neutral-300);
    border-radius: 8px;
    font-size: 0.875rem;
    background: white;
    cursor: pointer;
    transition: all 0.2s ease;

    &:focus {
      outline: none;
      border-color: var(--primary-400);
      box-shadow: 0 0 0 3px var(--primary-100);
    }

    &:disabled {
      background: var(--neutral-100);
      cursor: not-allowed;
    }
  `,

  actions: css`
    display: flex;
    gap: 0.75rem;
    justify-content: flex-end;
    padding-top: 1rem;
    border-top: 1px solid var(--neutral-200);
    flex-wrap: wrap;
  `,

  button: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.625rem 1rem;
    border-radius: 8px;
    font-size: 0.875rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
    border: none;

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,

  cancelButton: css`
    background: var(--neutral-100);
    border: 1px solid var(--neutral-300);
    color: var(--neutral-700);

    &:hover:not(:disabled) {
      background: var(--neutral-200);
    }
  `,

  primaryButton: css`
    background: var(--primary-500);
    color: white;

    &:hover:not(:disabled) {
      background: var(--primary-600);
    }
  `,

  dangerButton: css`
    background: #fee2e2;
    color: #dc2626;

    &:hover:not(:disabled) {
      background: #fecaca;
    }
  `,

  hint: css`
    font-size: 0.75rem;
    color: var(--neutral-500);
  `,

  errorText: css`
    font-size: 0.875rem;
    color: #dc2626;
    margin-bottom: 1rem;
  `,
};

type ManageAction = 'current' | 'link' | 'create';

export const BackofficeUserEdit: FunctionComponent = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();

  const { data: user, isLoading, error } = useBackofficeUser(userId);
  const updateUserMutation = useUpdateBackofficeUser();

  const { data: emailAccounts = [], refetch: refetchAccounts } = useEmailAccounts();
  const { data: unassignedMailboxes = [], refetch: refetchUnassigned } = useUnassignedMailboxes();
  const { data: domains = [], isLoading: isLoadingDomains } = useQuery({
    queryKey: EMAIL_KEYS.domains(),
    queryFn: () => emailService.getDomains(),
  });

  const assignMailboxMutation = useAssignMailbox();
  const deleteEmailAccountMutation = useDeleteEmailAccount();

  const [manageModalOpen, setManageModalOpen] = useState(false);
  const [manageAction, setManageAction] = useState<ManageAction>('current');
  const [selectedEmail, setSelectedEmail] = useState('');
  const [localPart, setLocalPart] = useState('');
  const [domain, setDomain] = useState('');
  const [mailboxName, setMailboxName] = useState('');
  const [modalError, setModalError] = useState('');

  const linkedAccount = useMemo(
    () => emailAccounts.find((account) => account.backofficeUserUuid === userId),
    [emailAccounts, userId]
  );

  const handleSubmit = async (data: {
    email: string;
    password?: string;
    role: UserRole;
    isActive: boolean;
  }) => {
    if (!userId) return;

    await updateUserMutation.mutateAsync({
      userId,
      data: {
        email: data.email,
        password: data.password || undefined,
        role: data.role,
        isActive: data.isActive,
      },
    });

    navigate('/backoffice-users');
  };

  const resetModalState = () => {
    setManageAction(linkedAccount ? 'current' : 'link');
    setSelectedEmail('');
    setLocalPart('');
    setDomain('');
    setMailboxName('');
    setModalError('');
  };

  const openManageModal = () => {
    resetModalState();
    setManageModalOpen(true);
  };

  const closeManageModal = () => {
    setManageModalOpen(false);
  };

  const handleUnlink = async () => {
    if (!linkedAccount) return;

    try {
      setModalError('');
      await deleteEmailAccountMutation.mutateAsync(linkedAccount.email);
      await refetchAccounts();
      await refetchUnassigned();
      setManageAction('link');
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Erro ao desvincular caixa de email');
    }
  };

  const handleLinkExisting = async () => {
    if (!userId) return;
    if (!selectedEmail) {
      setModalError('Selecione uma caixa de email disponível');
      return;
    }

    try {
      setModalError('');
      await assignMailboxMutation.mutateAsync({
        backofficeUserUuid: userId,
        existingEmail: selectedEmail,
      });
      await refetchAccounts();
      await refetchUnassigned();
      closeManageModal();
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Erro ao vincular caixa de email');
    }
  };

  const handleCreateAndLink = async () => {
    if (!userId) return;

    if (!localPart.trim() || !domain) {
      setModalError('Preencha o endereço e domínio da nova caixa');
      return;
    }

    try {
      setModalError('');
      await assignMailboxMutation.mutateAsync({
        backofficeUserUuid: userId,
        createMailbox: {
          local_part: localPart.trim(),
          domain,
          name: mailboxName.trim() || localPart.trim(),
        },
      });
      await refetchAccounts();
      await refetchUnassigned();
      closeManageModal();
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Erro ao criar caixa de email');
    }
  };

  const renderManageContent = () => {
    if (manageAction === 'current') {
      return (
        <>
          <div className={styles.section}>
            <div className={styles.sectionLabel}>Caixa vinculada</div>
            <div className={styles.mailboxValue}>{linkedAccount?.email}</div>
          </div>
          <div className={styles.actions}>
            <button className={`${styles.button} ${styles.cancelButton}`} onClick={closeManageModal}>
              Fechar
            </button>
            <button
              className={`${styles.button} ${styles.dangerButton}`}
              onClick={handleUnlink}
              disabled={deleteEmailAccountMutation.isPending}
            >
              {deleteEmailAccountMutation.isPending ? 'Desvinculando...' : 'Desvincular'}
            </button>
          </div>
        </>
      );
    }

    if (manageAction === 'link') {
      return (
        <>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>
              Caixa de email disponível
              <span className={styles.required}>*</span>
            </label>
            <select
              className={styles.select}
              value={selectedEmail}
              onChange={(e) => setSelectedEmail(e.target.value)}
              disabled={assignMailboxMutation.isPending || unassignedMailboxes.length === 0}
            >
              <option value="">
                {unassignedMailboxes.length === 0 ? 'Nenhuma caixa disponível' : 'Selecione'}
              </option>
              {unassignedMailboxes.map((mailbox) => (
                <option key={mailbox.email} value={mailbox.email}>
                  {mailbox.email}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.actions}>
            <button className={`${styles.button} ${styles.cancelButton}`} onClick={closeManageModal}>
              Cancelar
            </button>
            <button
              className={`${styles.button} ${styles.primaryButton}`}
              onClick={handleLinkExisting}
              disabled={assignMailboxMutation.isPending || unassignedMailboxes.length === 0}
            >
              {assignMailboxMutation.isPending ? 'Vinculando...' : 'Vincular'}
            </button>
          </div>
        </>
      );
    }

    return (
      <>
        <div className={styles.fieldGroup}>
          <label className={styles.label}>
            Endereço
            <span className={styles.required}>*</span>
          </label>
          <input
            type="text"
            className={styles.input}
            placeholder="ex: contato"
            value={localPart}
            onChange={(e) => setLocalPart(e.target.value)}
            disabled={assignMailboxMutation.isPending}
          />
        </div>
        <div className={styles.fieldGroup}>
          <label className={styles.label}>
            Domínio
            <span className={styles.required}>*</span>
          </label>
          <select
            className={styles.select}
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            disabled={assignMailboxMutation.isPending || isLoadingDomains || domains.length === 0}
          >
            <option value="">
              {isLoadingDomains ? 'Carregando...' : domains.length === 0 ? 'Nenhum domínio' : 'Selecione'}
            </option>
            {domains.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.fieldGroup}>
          <label className={styles.label}>Nome de exibição</label>
          <input
            type="text"
            className={styles.input}
            placeholder="Nome de exibição da caixa"
            value={mailboxName}
            onChange={(e) => setMailboxName(e.target.value)}
            disabled={assignMailboxMutation.isPending}
          />
        </div>
        <div className={styles.actions}>
          <button className={`${styles.button} ${styles.cancelButton}`} onClick={closeManageModal}>
            Cancelar
          </button>
          <button
            className={`${styles.button} ${styles.primaryButton}`}
            onClick={handleCreateAndLink}
            disabled={assignMailboxMutation.isPending}
          >
            {assignMailboxMutation.isPending ? 'Criando...' : 'Criar e vincular'}
          </button>
        </div>
      </>
    );
  };

  if (isLoading) {
    return <div className={styles.loading}>Carregando usuário...</div>;
  }

  if (error || !user) {
    return <div className={styles.error}>Erro ao carregar usuário</div>;
  }

  return (
    <>
      <BackofficeUserForm
        user={user}
        onSubmit={handleSubmit}
        isLoading={updateUserMutation.isPending}
        isEdit={true}
      />

      <div className={styles.mailboxCard}>
        <h3 className={styles.mailboxCardTitle}>Caixa de Email</h3>
        <div className={styles.mailboxInfo}>
          <div>
            <div className={styles.mailboxLabel}>Email vinculado</div>
            {linkedAccount ? (
              <div className={styles.mailboxValue}>{linkedAccount.email}</div>
            ) : (
              <div className={styles.mailboxEmpty}>Nenhuma caixa vinculada</div>
            )}
          </div>
          <button className={styles.manageButton} onClick={openManageModal}>
            Gerenciar caixa de email
          </button>
        </div>
      </div>

      <Modal isOpen={manageModalOpen} onClose={closeManageModal}>
        <div className={styles.modalContent}>
          <h3 className={styles.modalTitle}>Gerenciar Caixa de Email</h3>
          <p className={styles.modalDescription}>
            {linkedAccount
              ? 'Você pode desvincular a caixa atual, vincular outra existente ou criar uma nova.'
              : 'Vincule uma caixa de email existente ou crie uma nova para este usuário.'}
          </p>

          {!linkedAccount && (
            <div className={styles.section}>
              <div className={styles.sectionLabel}>Ação</div>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  className={`${styles.button} ${manageAction === 'link' ? styles.primaryButton : styles.cancelButton}`}
                  onClick={() => setManageAction('link')}
                >
                  Vincular existente
                </button>
                <button
                  className={`${styles.button} ${manageAction === 'create' ? styles.primaryButton : styles.cancelButton}`}
                  onClick={() => setManageAction('create')}
                >
                  Criar nova
                </button>
              </div>
            </div>
          )}

          {linkedAccount && manageAction !== 'current' && (
            <div className={styles.section}>
              <div className={styles.sectionLabel}>Ação</div>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  className={`${styles.button} ${manageAction === 'link' ? styles.primaryButton : styles.cancelButton}`}
                  onClick={() => setManageAction('link')}
                >
                  Vincular outra
                </button>
                <button
                  className={`${styles.button} ${manageAction === 'create' ? styles.primaryButton : styles.cancelButton}`}
                  onClick={() => setManageAction('create')}
                >
                  Criar nova
                </button>
              </div>
            </div>
          )}

          {modalError && <div className={styles.errorText}>{modalError}</div>}

          {renderManageContent()}
        </div>
      </Modal>
    </>
  );
};

export default BackofficeUserEdit;

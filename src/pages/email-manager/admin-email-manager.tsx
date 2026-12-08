import { useState, useCallback } from 'react';
import { css, cx } from '@emotion/css';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  MdAdd,
  MdDomain,
  MdEmail,
  MdMail,
  MdPerson,
  MdRefresh,
  MdLink,
  MdLinkOff,
} from 'react-icons/md';

import emailService, {
  type CreateMailboxRequest,
} from '../../api/services/email.service';
import { Modal } from '../../shared/components/modal';
import {
  useBackofficeUsers,
  useEmailAccounts,
  useUnassignedMailboxes,
  useAssignMailbox,
  useDeleteEmailAccount,
} from '../../modules/backoffice-user-manager/hooks/backoffice-user-manager.hooks';

const bp = {
  small: '400px',
  xsmall: '300px',
};

const styles = {
  page: css`
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    min-width: 0;
  `,

  header: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    background: white;
    padding: 1.25rem 1.5rem;
    border: 1px solid var(--neutral-100);
    border-radius: 1rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);

    @media (max-width: ${bp.small}) {
      padding: 0.75rem;
      gap: 0.5rem;
    }
  `,

  headerTitle: css`
    font-size: 1.25rem;
    font-weight: 700;
    color: var(--neutral-800);
    margin: 0;
    display: flex;
    align-items: center;
    gap: 0.5rem;

    @media (max-width: ${bp.xsmall}) {
      font-size: 1rem;
    }
  `,

  headerSubtitle: css`
    font-size: 0.875rem;
    color: var(--neutral-500);
    margin-top: 0.25rem;
  `,

  grid: css`
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.5rem;

    @media (max-width: 900px) {
      grid-template-columns: 1fr;
    }
  `,

  card: css`
    background: white;
    border: 1px solid var(--neutral-100);
    border-radius: 1rem;
    padding: 1.5rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);

    @media (max-width: ${bp.xsmall}) {
      padding: 0.75rem;
    }
  `,

  cardTitle: css`
    font-size: 1.1rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0 0 1.25rem 0;
    display: flex;
    align-items: center;
    gap: 0.5rem;

    @media (max-width: ${bp.xsmall}) {
      font-size: 0.95rem;
      margin-bottom: 0.75rem;
    }
  `,

  form: css`
    display: flex;
    flex-direction: column;
    gap: 1rem;

    @media (max-width: ${bp.xsmall}) {
      gap: 0.75rem;
    }
  `,

  field: css`
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  `,

  label: css`
    font-size: 0.8rem;
    font-weight: 500;
    color: var(--neutral-600);
  `,

  required: css`
    color: #dc2626;
    margin-left: 0.25rem;
  `,

  input: css`
    padding: 0.75rem;
    border: 1px solid var(--neutral-300);
    border-radius: 0.5rem;
    font-size: 0.9rem;
    color: var(--neutral-800);
    transition: all 0.2s ease;
    min-width: 0;
    width: 100%;
    box-sizing: border-box;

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

    @media (max-width: ${bp.xsmall}) {
      padding: 0.5rem;
      font-size: 0.85rem;
    }
  `,

  select: css`
    padding: 0.75rem;
    border: 1px solid var(--neutral-300);
    border-radius: 0.5rem;
    font-size: 0.9rem;
    color: var(--neutral-800);
    background: white;
    transition: all 0.2s ease;
    min-width: 0;
    width: 100%;
    box-sizing: border-box;

    &:focus {
      outline: none;
      border-color: var(--primary-400);
      box-shadow: 0 0 0 3px var(--primary-100);
    }

    &:disabled {
      background: var(--neutral-100);
      cursor: not-allowed;
    }

    @media (max-width: ${bp.xsmall}) {
      padding: 0.5rem;
      font-size: 0.85rem;
    }
  `,

  passwordContainer: css`
    position: relative;
  `,

  passwordInput: css`
    width: 100%;
    box-sizing: border-box;
    padding-right: 1.75rem;

    @media (max-width: ${bp.xsmall}) {
      padding-right: 1.5rem;
    }
  `,

  passwordToggle: css`
    position: absolute;
    right: 0.5rem;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    color: var(--neutral-500);
    cursor: pointer;
    padding: 0.25rem;
    display: flex;
    align-items: center;
    justify-content: center;

    &:hover {
      color: var(--neutral-700);
    }
  `,

  actions: css`
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
    padding-top: 0.5rem;
  `,

  button: css`
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.75rem 1.25rem;
    border: none;
    border-radius: 0.5rem;
    font-size: 0.9rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    @media (max-width: ${bp.xsmall}) {
      padding: 0.5rem 0.75rem;
      font-size: 0.8rem;
      width: 100%;
    }
  `,

  primaryButton: css`
    background: var(--primary-500);
    color: white;

    &:hover:not(:disabled) {
      background: var(--primary-600);
    }
  `,

  /* -------- Accounts Section -------- */
  accountsCard: css`
    background: white;
    border: 1px solid var(--neutral-100);
    border-radius: 1rem;
    padding: 1.5rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);

    @media (max-width: ${bp.xsmall}) {
      padding: 0.75rem;
    }
  `,

  accountsHeader: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1.25rem;
    flex-wrap: wrap;

    @media (max-width: ${bp.small}) {
      gap: 0.5rem;
    }
  `,

  /* Desktop table */
  desktopView: css`
    display: block;
    min-width: 0;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;

    @media (max-width: 768px) {
      display: none;
    }
  `,

  table: css`
    width: 100%;
    border-collapse: collapse;
    font-size: 0.9rem;
  `,

  tableHead: css`
    text-align: left;
    padding: 0.75rem;
    border-bottom: 1px solid var(--neutral-200);
    color: var(--neutral-600);
    font-weight: 600;
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.03em;
  `,

  tableCell: css`
    padding: 0.75rem;
    border-bottom: 1px solid var(--neutral-100);
    color: var(--neutral-700);
    word-break: break-all;
  `,

  actionButtons: css`
    display: flex;
    gap: 0.5rem;
  `,

  linkButton: css`
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.375rem 0.75rem;
    border: none;
    border-radius: 0.375rem;
    font-size: 0.8rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,

  linkBtnActive: css`
    background: var(--primary-100);
    color: var(--primary-700);

    &:hover:not(:disabled) {
      background: var(--primary-200);
    }
  `,

  linkBtnDanger: css`
    background: #fee2e2;
    color: #dc2626;

    &:hover:not(:disabled) {
      background: #fecaca;
    }
  `,

  /* Mobile cards */
  mobileView: css`
    display: none;
    min-width: 0;

    @media (max-width: 768px) {
      display: flex;
      flex-direction: column;
    }
  `,

  mobileCards: css`
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    width: 100%;
    min-width: 0;
  `,

  mobileCard: css`
    background: white;
    border: 1px solid var(--neutral-100);
    border-radius: 12px;
    padding: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    box-sizing: border-box;
    overflow: hidden;
  `,

  mobileCardHeader: css`
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    align-items: flex-start;
    min-width: 0;
  `,

  mobileCardUserEmail: css`
    font-weight: 600;
    font-size: 0.95rem;
    color: var(--neutral-800);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
    word-break: break-word;
    min-width: 0;
  `,

  mobileLinkedEmail: css`
    font-size: 0.875rem;
    color: var(--neutral-600);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
    word-break: break-word;
    min-width: 0;
  `,

  mobileCardMeta: css`
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
    min-width: 0;
  `,

  mobileCardActions: css`
    display: flex;
    gap: 0.5rem;
    padding-top: 0.5rem;
    border-top: 1px solid var(--neutral-100);

    > button {
      flex: 1;
      justify-content: center;
    }
  `,

  roleBadge: css`
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.25rem 0.75rem;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 500;
  `,

  roleAdmin: css`
    background: var(--primary-100);
    color: var(--primary-700);
  `,

  roleWorker: css`
    background: var(--neutral-100);
    color: var(--neutral-700);
  `,

  statusBadge: css`
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.25rem 0.75rem;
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

  /* -------- States -------- */
  emptyState: css`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    padding: 2rem;
    color: var(--neutral-400);
    font-size: 0.9rem;
    text-align: center;
  `,

  loadingState: css`
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2rem;
    color: var(--neutral-400);
    font-size: 0.9rem;
  `,

  errorBanner: css`
    background: #fef2f2;
    color: #b91c1c;
    border: 1px solid #fecaca;
    border-radius: 0.75rem;
    padding: 0.75rem 1rem;
    font-size: 0.85rem;
  `,

  hint: css`
    font-size: 0.75rem;
    color: var(--neutral-500);
    margin-top: 0.25rem;
  `,

  buttonText: css`
    @media (max-width: ${bp.small}) {
      display: none;
    }
  `,

  /* -------- Modal -------- */
  modalContent: css`
    padding: 1.5rem;
    min-width: 0;
  `,

  modalTitle: css`
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0 0 0.25rem 0;
  `,

  modalDescription: css`
    font-size: 0.875rem;
    color: var(--neutral-600);
    margin-bottom: 1.25rem;
  `,

  modalSelect: css`
    width: 100%;
    padding: 0.75rem;
    border: 1px solid var(--neutral-300);
    border-radius: 0.5rem;
    font-size: 0.9rem;
    background: white;
    color: var(--neutral-800);
    margin-bottom: 1.25rem;

    &:focus {
      outline: none;
      border-color: var(--primary-400);
      box-shadow: 0 0 0 3px var(--primary-100);
    }
  `,

  modalActions: css`
    display: flex;
    gap: 0.75rem;
    justify-content: flex-end;

    @media (max-width: 480px) {
      flex-direction: column;
      > button {
        justify-content: center;
      }
    }
  `,

  cancelButton: css`
    background: var(--neutral-100);
    border: 1px solid var(--neutral-300);
    color: var(--neutral-700);
    padding: 0.625rem 1.25rem;
    border-radius: 0.5rem;
    font-size: 0.875rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background: var(--neutral-200);
    }
  `,

  confirmButton: css`
    background: var(--primary-500);
    border: none;
    color: white;
    padding: 0.625rem 1.25rem;
    border-radius: 0.5rem;
    font-size: 0.875rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    gap: 0.5rem;

    &:hover:not(:disabled) {
      background: var(--primary-600);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,

  notAssigned: css`
    color: var(--neutral-400);
    font-style: italic;
  `,
};

export default function AdminEmailManager() {
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Mailbox creation form
  const [mailboxForm, setMailboxForm] = useState<CreateMailboxRequest>({
    local_part: '',
    domain: '',
    name: '',
  });

  // Link modal state
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [selectedUserUuid, setSelectedUserUuid] = useState<string | null>(null);
  const [selectedUserEmail, setSelectedUserEmail] = useState<string>('');
  const [selectedMailboxEmail, setSelectedMailboxEmail] = useState<string>('');

  // Queries
  const { data: domains = [], isLoading: isLoadingDomains } = useQuery({
    queryKey: ['emailDomains'],
    queryFn: () => emailService.getDomains(),
  });

  const { data: backofficeUsersData, isLoading: isLoadingUsers } = useBackofficeUsers({ limit: 100 });
  const backofficeUsers = backofficeUsersData?.users || [];

  const { data: accounts = [], isLoading: isLoadingAccounts, refetch: refetchAccounts } = useEmailAccounts();
  const { data: unassignedMailboxes = [], isLoading: isLoadingUnassigned } = useUnassignedMailboxes();

  // Build map: backofficeUserUuid -> linked mailbox email
  const linkedEmailByUuid = accounts.reduce<Record<string, string>>((acc, accnt) => {
    if (accnt.backofficeUserUuid) {
      acc[accnt.backofficeUserUuid] = accnt.email;
    }
    return acc;
  }, {});

  // Mutations
  const createMailboxMutation = useMutation({
    mutationFn: (data: CreateMailboxRequest) => emailService.createMailbox(data),
    onSuccess: () => {
      setMailboxForm({ local_part: '', domain: domains[0] || '', name: '' });
      void queryClient.invalidateQueries({ queryKey: ['emailAccounts'] });
    },
    onError: (err: Error) => {
      setErrorMessage(err.message || 'Erro ao criar caixa de email');
    },
  });

  const assignMailboxMutation = useAssignMailbox();
  const deleteAccountMutation = useDeleteEmailAccount();

  // Handlers
  const handleMailboxChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value } = e.target;
      setMailboxForm((prev) => ({ ...prev, [name]: value }));
    },
    []
  );

  const handleCreateMailbox = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setErrorMessage(null);

      if (!mailboxForm.local_part.trim() || !mailboxForm.domain) {
        setErrorMessage('Preencha os campos obrigatórios para criar a caixa de email.');
        return;
      }

      await createMailboxMutation.mutateAsync({
        local_part: mailboxForm.local_part.trim(),
        domain: mailboxForm.domain,
        name: mailboxForm.name.trim(),
      });
    },
    [mailboxForm, createMailboxMutation]
  );

  const handleOpenLinkModal = (uuid: string, email: string) => {
    setSelectedUserUuid(uuid);
    setSelectedUserEmail(email);
    setSelectedMailboxEmail('');
    setLinkModalOpen(true);
  };

  const handleConfirmLink = async () => {
    if (!selectedUserUuid || !selectedMailboxEmail) return;
    setErrorMessage(null);
    try {
      await assignMailboxMutation.mutateAsync({
        backofficeUserUuid: selectedUserUuid,
        existingEmail: selectedMailboxEmail,
      });
      setLinkModalOpen(false);
      setSelectedUserUuid(null);
      setSelectedUserEmail('');
      setSelectedMailboxEmail('');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao vincular caixa de email');
    }
  };

  const handleUnlink = async (email: string) => {
    setErrorMessage(null);
    try {
      await deleteAccountMutation.mutateAsync(email);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao desvincular caixa de email');
    }
  };

  const linkedMailboxes = backofficeUsers.filter((u) => linkedEmailByUuid[u.uuid]);
  const unlinkedUsers = backofficeUsers.filter((u) => !linkedEmailByUuid[u.uuid]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.headerTitle}>
            <MdMail size={24} />
            Administração de Email
          </h1>
          <p className={styles.headerSubtitle}>Gerencie caixas de email e vínculos de contas</p>
        </div>
      </header>

      {errorMessage && <div className={styles.errorBanner}>{errorMessage}</div>}

      <div className={styles.grid}>
        {/* Mailbox Creation Card */}
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>
            <MdDomain size={20} />
            Nova Caixa de Email
          </h2>
          <form className={styles.form} onSubmit={handleCreateMailbox}>
            <div className={styles.field}>
              <label className={styles.label}>
                Local Part
                <span className={styles.required}>*</span>
              </label>
              <input
                type="text"
                name="local_part"
                className={styles.input}
                placeholder="ex: contato"
                value={mailboxForm.local_part}
                onChange={handleMailboxChange}
                disabled={createMailboxMutation.isPending}
                required
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>
                Domínio
                <span className={styles.required}>*</span>
              </label>
              <select
                name="domain"
                className={styles.select}
                value={mailboxForm.domain}
                onChange={handleMailboxChange}
                disabled={createMailboxMutation.isPending || isLoadingDomains || domains.length === 0}
                required
              >
                <option value="">
                  {isLoadingDomains ? 'Carregando...' : domains.length === 0 ? 'Nenhum domínio' : 'Selecione'}
                </option>
                {domains.map((domain) => (
                  <option key={domain} value={domain}>
                    {domain}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Nome</label>
              <input
                type="text"
                name="name"
                className={styles.input}
                placeholder="Nome de exibição"
                value={mailboxForm.name}
                onChange={handleMailboxChange}
                disabled={createMailboxMutation.isPending}
              />
            </div>
            <div className={styles.actions}>
              <button
                type="submit"
                className={cx(styles.button, styles.primaryButton)}
                disabled={createMailboxMutation.isPending}
              >
                <MdAdd size={18} />
                {createMailboxMutation.isPending ? 'Criando...' : 'Criar Caixa'}
              </button>
            </div>
          </form>
        </div>

        {/* Users not yet linked */}
        {unlinkedUsers.length > 0 && (
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>
              <MdPerson size={20} />
              Usuários sem Caixa de Email
              <span style={{ fontSize: '0.8rem', fontWeight: 400, color: 'var(--neutral-400)' }}>
                ({unlinkedUsers.length})
              </span>
            </h2>
            <div className={styles.desktopView}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.tableHead}>Email</th>
                    <th className={styles.tableHead}>Cargo</th>
                    <th className={styles.tableHead}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {unlinkedUsers.map((user) => (
                    <tr key={user.uuid}>
                      <td className={styles.tableCell}>{user.email}</td>
                      <td className={styles.tableCell}>
                        <span
                          className={cx(styles.roleBadge, user.role === 'admin' ? styles.roleAdmin : styles.roleWorker)}
                        >
                          {user.role === 'admin' ? 'Admin' : 'Worker'}
                        </span>
                      </td>
                      <td className={styles.tableCell}>
                        <button
                          className={cx(styles.linkButton, styles.linkBtnActive)}
                          onClick={() => handleOpenLinkModal(user.uuid, user.email)}
                        >
                          <MdLink size={14} />
                          Vincular
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className={styles.mobileView}>
              <div className={styles.mobileCards}>
                {unlinkedUsers.map((user) => (
                  <div key={user.uuid} className={styles.mobileCard}>
                    <div className={styles.mobileCardHeader}>
                      <span className={styles.mobileCardUserEmail}>{user.email}</span>
                    </div>
                    <div className={styles.mobileCardMeta}>
                      <span
                        className={cx(styles.roleBadge, user.role === 'admin' ? styles.roleAdmin : styles.roleWorker)}
                      >
                        {user.role === 'admin' ? 'Admin' : 'Worker'}
                      </span>
                    </div>
                    <div className={styles.mobileCardActions}>
                      <button
                        className={cx(styles.linkButton, styles.linkBtnActive)}
                        onClick={() => handleOpenLinkModal(user.uuid, user.email)}
                        style={{ flex: 1, justifyContent: 'center' }}
                      >
                        <MdLink size={14} />
                        Vincular
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Linked Accounts List */}
      <div className={styles.accountsCard}>
        <div className={styles.accountsHeader}>
          <h2 className={styles.cardTitle} style={{ margin: 0 }}>
            <MdEmail size={20} />
            Contas Vinculadas
            <span style={{ fontSize: '0.8rem', fontWeight: 400, color: 'var(--neutral-400)' }}>
              ({linkedMailboxes.length})
            </span>
          </h2>
          <button
            className={cx(styles.button, styles.primaryButton)}
            onClick={() => refetchAccounts()}
            disabled={isLoadingAccounts}
            title="Atualizar lista"
          >
            <MdRefresh size={18} />
            <span className={styles.buttonText}>Atualizar</span>
          </button>
        </div>

        {isLoadingAccounts || isLoadingUsers ? (
          <div className={styles.loadingState}>Carregando...</div>
        ) : linkedMailboxes.length === 0 ? (
          <div className={styles.emptyState}>
            <MdMail size={32} />
            <span>Nenhuma conta vinculada</span>
          </div>
        ) : (
          <>
            {/* Desktop */}
            <div className={styles.desktopView}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.tableHead}>Usuário Backoffice</th>
                    <th className={styles.tableHead}>Email Vinculado</th>
                    <th className={styles.tableHead}>Cargo</th>
                    <th className={styles.tableHead}>Criado em</th>
                    <th className={styles.tableHead}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {linkedMailboxes.map((user) => {
                    const account = accounts.find((a) => a.backofficeUserUuid === user.uuid);
                    return (
                      <tr key={user.uuid}>
                        <td className={styles.tableCell}>{user.email}</td>
                        <td className={styles.tableCell}>{linkedEmailByUuid[user.uuid]}</td>
                        <td className={styles.tableCell}>
                          <span
                            className={cx(styles.roleBadge, user.role === 'admin' ? styles.roleAdmin : styles.roleWorker)}
                          >
                            {user.role === 'admin' ? 'Admin' : 'Worker'}
                          </span>
                        </td>
                        <td className={styles.tableCell}>
                          {account?.createdAt
                            ? new Date(account.createdAt).toLocaleString('pt-BR')
                            : '-'}
                        </td>
                        <td className={styles.tableCell}>
                          <div className={styles.actionButtons}>
                            <button
                              className={cx(styles.linkButton, styles.linkBtnDanger)}
                              onClick={() => handleUnlink(linkedEmailByUuid[user.uuid])}
                              disabled={deleteAccountMutation.isPending}
                            >
                              <MdLinkOff size={14} />
                              Desvincular
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile */}
            <div className={styles.mobileView}>
              <div className={styles.mobileCards}>
                {linkedMailboxes.map((user) => (
                  <div key={user.uuid} className={styles.mobileCard}>
                    <div className={styles.mobileCardHeader}>
                      <span className={styles.mobileCardUserEmail}>{user.email}</span>
                      <span className={styles.mobileLinkedEmail}>
                        {linkedEmailByUuid[user.uuid]}
                      </span>
                    </div>
                    <div className={styles.mobileCardMeta}>
                      <span
                        className={cx(styles.roleBadge, user.role === 'admin' ? styles.roleAdmin : styles.roleWorker)}
                      >
                        {user.role === 'admin' ? 'Admin' : 'Worker'}
                      </span>
                    </div>
                    <div className={styles.mobileCardActions}>
                      <button
                        className={cx(styles.linkButton, styles.linkBtnDanger)}
                        onClick={() => handleUnlink(linkedEmailByUuid[user.uuid])}
                        disabled={deleteAccountMutation.isPending}
                        style={{ flex: 1, justifyContent: 'center' }}
                      >
                        <MdLinkOff size={14} />
                        Desvincular
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Vincular Modal */}
      <Modal isOpen={linkModalOpen} onClose={() => setLinkModalOpen(false)} size="sm">
        <div className={styles.modalContent}>
          <h3 className={styles.modalTitle}>Vincular Caixa de Email</h3>
          <p className={styles.modalDescription}>
            Selecione uma caixa de email para vincular a <strong>{selectedUserEmail}</strong>
          </p>

          {isLoadingUnassigned ? (
            <div className={styles.loadingState}>Carregando caixas disponíveis...</div>
          ) : unassignedMailboxes.length === 0 ? (
            <div className={styles.emptyState}>
              <MdMail size={28} />
              <span>Nenhuma caixa de email disponível para vincular.</span>
            </div>
          ) : (
            <select
              className={styles.modalSelect}
              value={selectedMailboxEmail}
              onChange={(e) => setSelectedMailboxEmail(e.target.value)}
            >
              <option value="">Selecione uma caixa de email</option>
              {unassignedMailboxes.map((mb) => (
                <option key={mb.email} value={mb.email}>
                  {mb.email}{mb.name ? ` (${mb.name})` : ''}
                </option>
              ))}
            </select>
          )}

          <div className={styles.modalActions}>
            <button
              className={styles.cancelButton}
              onClick={() => setLinkModalOpen(false)}
            >
              Cancelar
            </button>
            <button
              className={styles.confirmButton}
              onClick={handleConfirmLink}
              disabled={!selectedMailboxEmail || assignMailboxMutation.isPending}
            >
              <MdLink size={16} />
              {assignMailboxMutation.isPending ? 'Vinculando...' : 'Vincular'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

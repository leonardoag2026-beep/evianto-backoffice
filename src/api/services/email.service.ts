import axios from 'axios';
import axiosInstance from '../axiosInstance';

export interface EmailMailbox {
  path: string;
  localPart?: string;
  domain?: string;
  name?: string;
}

export interface EmailAccount {
  id: string;
  email: string;
  backofficeUserUuid: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface EmailUserAccount {
  email: string;
  displayName?: string;
  signature?: string;
}

export interface EmailSender {
  address: string;
  name?: string;
}

export interface EmailMessage {
  uid: string;
  subject: string;
  from: EmailSender | string;
  to?: EmailSender[] | string[];
  date: string;
  seen?: boolean;
  text?: string;
  html?: string;
}

export interface CreateMailboxRequest {
  local_part: string;
  domain: string;
  name: string;
  userPassword?: string;
  backofficeUserUuid?: string;
}

export interface CreateAccountRequest {
  email: string;
  backofficeUserUuid: string;
}

export interface UnassignedMailbox {
  email: string;
  localPart?: string;
  domain?: string;
  name?: string;
}

export interface AssignMailboxRequest {
  backofficeUserUuid: string;
  existingEmail?: string;
  createMailbox?: {
    local_part: string;
    domain: string;
    name: string;
  };
}

export interface AssignMailboxResponse {
  id: string;
  email: string;
  backofficeUserUuid: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateMyAccountRequest {
  displayName?: string;
  signature?: string;
}

export interface SendEmailRequest {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

export interface GetEmailsParams {
  mailboxPath?: string;
  limit?: number;
  page?: number;
  q?: string;
  unreadOnly?: boolean;
}

export interface PaginatedEmailsResponse {
  messages: EmailMessage[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const handleError = (error: unknown, context: string) => {
  if (axios.isAxiosError(error)) {
    console.error(`${context}:`, error.response?.status, error.response?.data);
  } else {
    console.error(`${context}:`, error);
  }
  throw error;
};

const wrap = <T>(response: { data: { ok: boolean; data: T } }): T => response.data.data;

export const emailService = {
  getDomains: async (): Promise<string[]> => {
    try {
      const response = await axiosInstance.get<{ ok: boolean; data: { domain_name: string }[] }>('/backoffice/email/domains');
      return response.data.data.map((d) => d.domain_name);
    } catch (error) {
      return handleError(error, 'Erro ao buscar domínios');
    }
  },

  getMailboxes: async (): Promise<EmailMailbox[]> => {
    try {
      const response = await axiosInstance.get<{ ok: boolean; data: EmailMailbox[] }>('/backoffice/email/mailboxes');
      return wrap(response);
    } catch (error) {
      return handleError(error, 'Erro ao buscar caixas de email');
    }
  },

  getUnassignedMailboxes: async (): Promise<UnassignedMailbox[]> => {
    try {
      const response = await axiosInstance.get<{ ok: boolean; data: any[] }>('/backoffice/email/unassigned');
      return response.data.data.map((mb) => ({
        email: mb.username || '',
        localPart: mb.local_part,
        domain: mb.domain,
        name: mb.name,
      }));
    } catch (error) {
      return handleError(error, 'Erro ao buscar caixas de email disponíveis');
    }
  },

  assignMailbox: async (data: AssignMailboxRequest): Promise<AssignMailboxResponse> => {
    try {
      const response = await axiosInstance.post<{ ok: boolean; data: AssignMailboxResponse }>('/backoffice/email/accounts/assign', data);
      return wrap(response);
    } catch (error) {
      return handleError(error, 'Erro ao vincular caixa de email');
    }
  },

  deleteAccount: async (email: string): Promise<{ message: string }> => {
    try {
      const response = await axiosInstance.delete<{ ok: boolean; data: { message: string } }>(`/backoffice/email/accounts/${encodeURIComponent(email)}`);
      return wrap(response);
    } catch (error) {
      return handleError(error, 'Erro ao desvincular caixa de email');
    }
  },

  createMailbox: async (data: CreateMailboxRequest): Promise<EmailMailbox> => {
    try {
      const response = await axiosInstance.post<{ ok: boolean; data: EmailMailbox }>('/backoffice/email/mailboxes', data);
      return wrap(response);
    } catch (error) {
      return handleError(error, 'Erro ao criar caixa de email');
    }
  },

  deleteMailbox: async (mailboxes: string[]): Promise<{ ok: boolean; data: { message: string }[] }> => {
    try {
      const response = await axiosInstance.delete<{ ok: boolean; data: { message: string }[] }>('/backoffice/email/mailboxes', {
        data: { mailboxes },
      });
      return response.data;
    } catch (error) {
      return handleError(error, 'Erro ao remover caixas de email');
    }
  },

  getAccounts: async (): Promise<EmailAccount[]> => {
    try {
      const response = await axiosInstance.get<{ ok: boolean; data: EmailAccount[] }>('/backoffice/email/accounts');
      return wrap(response);
    } catch (error) {
      return handleError(error, 'Erro ao buscar contas de email');
    }
  },

  createAccount: async (data: CreateAccountRequest): Promise<EmailAccount> => {
    try {
      const response = await axiosInstance.post<{ ok: boolean; data: EmailAccount }>('/backoffice/email/accounts', data);
      return wrap(response);
    } catch (error) {
      return handleError(error, 'Erro ao criar vínculo de conta');
    }
  },

  getMyAccount: async (): Promise<EmailUserAccount> => {
    try {
      const response = await axiosInstance.get<{ ok: boolean; data: EmailUserAccount }>('/backoffice/email/me');
      return wrap(response);
    } catch (error) {
      return handleError(error, 'Erro ao buscar dados da conta de email');
    }
  },

  updateMyAccount: async (data: UpdateMyAccountRequest): Promise<EmailUserAccount> => {
    try {
      const response = await axiosInstance.patch<{ ok: boolean; data: EmailUserAccount }>('/backoffice/email/me', data);
      return wrap(response);
    } catch (error) {
      return handleError(error, 'Erro ao atualizar dados da conta de email');
    }
  },

  getEmails: async (params?: GetEmailsParams): Promise<PaginatedEmailsResponse> => {
    try {
      const response = await axiosInstance.get<{ ok: boolean; data: PaginatedEmailsResponse }>('/backoffice/email/emails', { params });
      return wrap(response);
    } catch (error) {
      return handleError(error, 'Erro ao buscar emails');
    }
  },

  getEmailsWithContent: async (params?: GetEmailsParams): Promise<PaginatedEmailsResponse> => {
    try {
      const response = await axiosInstance.get<{ ok: boolean; data: PaginatedEmailsResponse }>('/backoffice/email/emails-with-content', { params });
      return wrap(response);
    } catch (error) {
      return handleError(error, 'Erro ao buscar emails com conteúdo');
    }
  },

  getEmail: async (uid: string): Promise<EmailMessage> => {
    try {
      const response = await axiosInstance.get<{ ok: boolean; data: EmailMessage }>(`/backoffice/email/emails/${uid}`);
      return wrap(response);
    } catch (error) {
      return handleError(error, 'Erro ao buscar email');
    }
  },

  sendEmail: async (data: SendEmailRequest): Promise<{ message: string }> => {
    try {
      const response = await axiosInstance.post<{ ok: boolean; data: { message: string } }>('/backoffice/email/send', data);
      return wrap(response);
    } catch (error) {
      return handleError(error, 'Erro ao enviar email');
    }
  },

  deleteEmail: async (uid: string): Promise<{ message: string }> => {
    try {
      const response = await axiosInstance.delete<{ ok: boolean; data: { message: string } }>(`/backoffice/email/emails/${uid}`);
      return wrap(response);
    } catch (error) {
      return handleError(error, 'Erro ao remover email');
    }
  },

  markAsRead: async (uid: string): Promise<{ message: string }> => {
    try {
      const response = await axiosInstance.post<{ ok: boolean; data: { message: string } }>(`/backoffice/email/emails/${uid}/mark-read`);
      return wrap(response);
    } catch (error) {
      return handleError(error, 'Erro ao marcar email como lido');
    }
  },

  // ── Shared ajuda inbox ──

  getAjudaInbox: async (params?: GetEmailsParams): Promise<PaginatedEmailsResponse> => {
    try {
      const response = await axiosInstance.get<{ ok: boolean; data: PaginatedEmailsResponse }>('/backoffice/email/ajuda-inbox', { params });
      return wrap(response);
    } catch (error) {
      return handleError(error, 'Erro ao buscar caixa de entrada compartilhada');
    }
  },

  getAjudaEmail: async (uid: string): Promise<EmailMessage> => {
    try {
      const response = await axiosInstance.get<{ ok: boolean; data: EmailMessage }>(`/backoffice/email/ajuda-inbox/${uid}`);
      return wrap(response);
    } catch (error) {
      return handleError(error, 'Erro ao buscar email');
    }
  },

  markAjudaInboxAsRead: async (uid: string): Promise<{ message: string }> => {
    try {
      const response = await axiosInstance.post<{ ok: boolean; data: { message: string } }>(`/backoffice/email/ajuda-inbox/${uid}/mark-read`);
      return wrap(response);
    } catch (error) {
      return handleError(error, 'Erro ao marcar email como lido');
    }
  },

  deleteAjudaEmail: async (uid: string): Promise<{ message: string }> => {
    try {
      const response = await axiosInstance.delete<{ ok: boolean; data: { message: string } }>(`/backoffice/email/ajuda-inbox/${uid}`);
      return wrap(response);
    } catch (error) {
      return handleError(error, 'Erro ao remover email');
    }
  },
};

export default emailService;

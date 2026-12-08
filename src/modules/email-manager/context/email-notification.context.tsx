import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNewEmailNotifications } from '../hooks/use-email-notifications';
import emailService, { type EmailMessage } from '../../../api/services/email.service';

export interface EmailNotificationContextType {
    unreadCount: number;
    notifications: { email: EmailMessage; dismissed: boolean }[];
    dismissNotification: (uid: string) => void;
    refetchEmails: () => void;
}

const EMAIL_NOTIFICATIONS_KEY = ['email-notifications', 'emails'] as const;

const EmailNotificationContext = createContext<EmailNotificationContextType | undefined>(undefined);

export function useEmailNotifications(): EmailNotificationContextType {
    const ctx = useContext(EmailNotificationContext);
    if (!ctx) throw new Error('useEmailNotifications must be used within EmailNotificationProvider');
    return ctx;
}

interface Props {
    children: ReactNode;
}

export function EmailNotificationProvider({ children }: Props) {
    const { data: response, refetch: refetchEmails } = useQuery({
        queryKey: EMAIL_NOTIFICATIONS_KEY,
        queryFn: () => emailService.getEmails({ limit: 30 }),
        select: (data) => data.messages,
        refetchInterval: 30000,
        refetchOnWindowFocus: false,
    });

    const emails = response ?? [];
    const unreadCount = emails.filter(e => !e.seen).length;
    const { notifications, dismissNotification } = useNewEmailNotifications(emails);

    const value: EmailNotificationContextType = {
        unreadCount,
        notifications,
        dismissNotification,
        refetchEmails,
    };

    return (
        <EmailNotificationContext.Provider value={value}>
            {children}
        </EmailNotificationContext.Provider>
    );
}

export default EmailNotificationContext;

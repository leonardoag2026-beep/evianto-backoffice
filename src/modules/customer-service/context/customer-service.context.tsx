import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { usePendingConversations } from '../hooks/customer-service.hooks';
import { useNewConversationNotifications } from '../hooks/use-notifications';
import type { Conversation } from '../../../api/services/customer-service.service';

export interface CustomerServiceContextType {
    pendingCount: number;
    notifications: { conversation: Conversation; dismissed: boolean }[];
    dismissNotification: (conversationId: string) => void;
    refetchPending: () => void;
}

const CustomerServiceContext = createContext<CustomerServiceContextType | undefined>(undefined);

export function useCustomerServiceNotifications(): CustomerServiceContextType {
    const ctx = useContext(CustomerServiceContext);
    if (!ctx) throw new Error('useCustomerServiceNotifications must be used within CustomerServiceProvider');
    return ctx;
}

interface Props {
    children: ReactNode;
}

export function CustomerServiceProvider({ children }: Props) {
    const { data: pendingData, refetch: refetchPending } = usePendingConversations();
    const pendingConversations = pendingData?.conversations || [];
    const { notifications, dismissNotification } = useNewConversationNotifications(pendingConversations);

    const pendingCount = pendingConversations.length;

    const value: CustomerServiceContextType = {
        pendingCount,
        notifications,
        dismissNotification,
        refetchPending,
    };

    return (
        <CustomerServiceContext.Provider value={value}>
            {children}
        </CustomerServiceContext.Provider>
    );
}

export default CustomerServiceContext;

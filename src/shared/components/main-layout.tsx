import { css } from '@emotion/css';
import SidebarMenu from '../components/sidebar-menu';
import { CustomerServiceProvider, useCustomerServiceNotifications } from '../../modules/customer-service/context/customer-service.context';
import NewConversationToast from '../../modules/customer-service/components/new-conversation-toast';
import { useAssignConversation } from '../../modules/customer-service/hooks/customer-service.hooks';
import { EmailNotificationProvider, useEmailNotifications } from '../../modules/email-manager/context/email-notification.context';
import EmailNotificationToast from '../../modules/email-manager/components/email-notification-toast';
import { useNavigate } from 'react-router-dom';
import { HermesChatProvider } from '../../modules/hermes-chat/context/hermes-chat.context';
import HermesChatBubble from '../../modules/hermes-chat/components/hermes-chat-bubble';
import { HermesBubbleProvider } from '../../shared/context/hermes-bubble.context';

const styles = {
  layoutContainer: css`
    display: flex;
    min-height: 100vh;
    background-color: var(--primary-50);
  `,

  mainContent: css`
    margin-left: 80px;
    flex: 1;
    padding: 2rem;
    transition: margin-left 0.3s ease;
    min-width: 0;

    @media (max-width: 768px) {
      margin-left: 0;
      padding: 1rem;
    }
  `,
};

function GlobalNotifications() {
  const { notifications, dismissNotification, pendingCount } = useCustomerServiceNotifications();
  const assignMutation = useAssignConversation();
  const navigate = useNavigate();

  const handleAccept = async (conversationId: string) => {
    try {
      await assignMutation.mutateAsync({
        conversationId,
        assignedToId: 'self',
      });
      dismissNotification(conversationId);
      navigate(`/customer-service`);
    } catch (error) {
      console.error('Failed to accept conversation:', error);
    }
  };

  const activeNotifications = notifications.filter(n => !n.dismissed);
  if (activeNotifications.length === 0) return null;

  return (
    <div style={{ position: 'fixed', top: '1rem', right: '1rem', zIndex: 9999, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      {activeNotifications.map(n => (
        <NewConversationToast
          key={n.conversation.id}
          conversation={n.conversation}
          onAccept={(id) => handleAccept(id)}
          onDismiss={() => dismissNotification(n.conversation.id)}
        />
      ))}
    </div>
  );
}

function GlobalEmailNotifications() {
  const { notifications, dismissNotification } = useEmailNotifications();
  const navigate = useNavigate();

  const handleClick = (uid: string) => {
    dismissNotification(uid);
    navigate('/email');
  };

  const activeNotifications = notifications.filter(n => !n.dismissed);
  if (activeNotifications.length === 0) return null;

  return (
    <div style={{ position: 'fixed', bottom: '6rem', right: '1rem', zIndex: 9999, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      {activeNotifications.map(n => (
        <EmailNotificationToast
          key={n.email.uid}
          email={n.email}
          onDismiss={dismissNotification}
          onClick={handleClick}
        />
      ))}
    </div>
  );
}

interface MainLayoutProps {
  children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <EmailNotificationProvider>
      <CustomerServiceProvider>
        <HermesChatProvider>
          <HermesBubbleProvider>
            <div className={styles.layoutContainer}>
              <SidebarMenu />
              <main className={styles.mainContent}>
                {children}
              </main>
              <GlobalNotifications />
              <GlobalEmailNotifications />
              <HermesChatBubble />
            </div>
          </HermesBubbleProvider>
        </HermesChatProvider>
      </CustomerServiceProvider>
    </EmailNotificationProvider>
  );
}
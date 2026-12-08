import { css } from '@emotion/css';
import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../modules/auth/hooks/auth.hooks';
import { ReceivedTasksTable } from '../../../modules/task-manager/components/received-tasks-table';
import { SentTasksTable } from '../../../modules/task-manager/components/sent-tasks-table';

const styles = {
  header: css`
    margin-bottom: 24px;
  `,
  title: css`
    font-size: 1.75rem;
    font-weight: 700;
    color: var(--neutral-800);
    margin: 0;

    @media (max-width: 768px) {
      font-size: 1.4rem;
    }
  `,
  tabs: css`
    display: flex;
    gap: 8px;
    margin-bottom: 24px;
    flex-wrap: wrap;
    min-width: 0;
  `,
  tab: css`
    padding: 10px 20px;
    border: none;
    border-radius: 8px;
    font-size: 0.9rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
    background: var(--neutral-100);
    color: var(--neutral-600);

    &:hover {
      background: var(--neutral-200);
    }

    @media (max-width: 480px) {
      flex: 1 1 auto;
      min-width: 0;
      text-align: center;
      padding: 10px 12px;
      font-size: 0.8rem;
      overflow-wrap: break-word;
    }
  `,
  tabActive: css`
    background: var(--primary-600);
    color: white;

    &:hover {
      background: var(--primary-700);
    }
  `,
};

type TabType = 'received' | 'all' | 'sent';

interface TabConfig {
  id: TabType;
  label: string;
}

export default function TaskManagerIndex() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';
  const canCreate = user?.role === 'admin' || user?.role === 'worker';
  const [activeTab, setActiveTab] = useState<TabType>('received');

  const tabs = useMemo<TabConfig[]>(() => {
    if (isAdmin) {
      return [
        { id: 'received', label: 'Minhas Tarefas' },
        { id: 'all', label: 'Todas Tarefas' },
        { id: 'sent', label: 'Criadas por mim' },
      ];
    }

    if (canCreate) {
      return [
        { id: 'received', label: 'Minhas Tarefas' },
        { id: 'sent', label: 'Criadas por mim' },
      ];
    }

    return [{ id: 'received', label: 'Minhas Tarefas' }];
  }, [isAdmin, canCreate]);

  const handleCreateTask = () => {
    navigate('/tasks/create');
  };

  const renderContent = () => {
    if (activeTab === 'received') {
      return <ReceivedTasksTable assignedToId={user?.id} />;
    }

    if (activeTab === 'all') {
      return <ReceivedTasksTable />;
    }

    return <SentTasksTable onCreateTask={handleCreateTask} createdById={user?.id} />;
  };

  return (
    <>
      <div className={styles.header}>
        <h1 className={styles.title}>Tarefas</h1>
      </div>

      {tabs.length > 1 && (
        <div className={styles.tabs}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`${styles.tab} ${activeTab === tab.id ? styles.tabActive : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {renderContent()}
    </>
  );
}

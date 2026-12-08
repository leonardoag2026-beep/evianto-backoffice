import { css } from '@emotion/css';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import { TaskCreationForm } from '../../../modules/task-manager/components/task-creation-form';
import { useCreateTask } from '../../../modules/task-manager/hooks/task-manager.hooks';
import type { CreateTaskRequest } from '../../../api/services/tasks.service';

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
  `,

  card: css`
    background: white;
    border-radius: 12px;
    padding: 2rem;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  `,
};

export default function TaskCreate() {
  const navigate = useNavigate();
  const { createTask, loading } = useCreateTask();

  const handleSubmit = async (data: CreateTaskRequest) => {
    await createTask(data);
  };

  const handleCancel = () => {
    navigate('/tasks');
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <button className={styles.backButton} onClick={() => navigate('/tasks')}>
          <FaArrowLeft size={16} />
        </button>
        <h1 className={styles.title}>Nova Tarefa</h1>
      </div>

      <div className={styles.card}>
        <TaskCreationForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={loading}
        />
      </div>
    </div>
  );
}

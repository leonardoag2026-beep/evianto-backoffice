import { Routes, Route } from 'react-router-dom';
import { css } from '@emotion/css';
import TaskManagerIndex from './subpages/index';
import TaskCreate from './subpages/task-create';

const styles = {
  container: css`
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
    overflow-x: hidden;
    padding: var(--spacing-lg);

    @media (max-width: 768px) {
      padding: var(--spacing-md);
    }

    @media (max-width: 480px) {
      padding: var(--spacing-sm);
    }
  `,
};

export default function TaskManager() {
  return (
    <div className={styles.container}>
      <Routes>
        <Route index element={<TaskManagerIndex />} />
        <Route path="create" element={<TaskCreate />} />
        {/* Add more routes as needed: :taskId */}
      </Routes>
    </div>
  );
}

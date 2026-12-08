import { Routes, Route } from 'react-router-dom';
import { css } from '@emotion/css';
import UserManagerIndex from './subpages/index';
import UserPage from './subpages/user-page';
import UserCreate from './subpages/user-create';

const styles = {
  container: css`
    padding: var(--spacing-lg);

    @media (max-width: 768px) {
      padding: var(--spacing-md);
    }

    @media (max-width: 480px) {
      padding: var(--spacing-sm);
    }
  `,
};

export default function UserManager() {
  return (
    <div className={styles.container}>
      <Routes>
        <Route index element={<UserManagerIndex />} />
        <Route path="create" element={<UserCreate />} />
        <Route path=":userId" element={<UserPage />} />
      </Routes>
    </div>
  );
}

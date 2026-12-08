import type { FunctionComponent } from 'react';
import { css } from '@emotion/css';
import { Outlet } from 'react-router-dom';

const styles = {
  container: css`
    padding: var(--spacing-lg);

    @media (max-width: 768px) {
      padding: var(--spacing-md);
    }

    @media (max-width: 480px) {
      padding: var(--spacing-sm) 0;
    }
  `,
};

export const BackofficeUserManager: FunctionComponent = () => {
  return (
    <div className={styles.container}>
      <Outlet />
    </div>
  );
};

export default BackofficeUserManager;

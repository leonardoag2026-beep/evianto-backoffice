import type { FunctionComponent } from 'react';
import { css } from '@emotion/css';
import { ProfileCard } from '../../modules/backoffice-profile/components/profile-card';
import { ChangePasswordForm } from '../../modules/backoffice-profile/components/change-password-form';
import { useProfile } from '../../modules/backoffice-profile/hooks/backoffice-profile.hooks';

const styles = {
  container: css`
    padding: 1.5rem;
    max-width: 1000px;

    @media (max-width: 480px) {
      padding: 1rem;
    }
  `,

  title: css`
    font-size: 1.5rem;
    font-weight: 600;
    color: var(--neutral-800);
    margin: 0 0 1.5rem 0;

    @media (max-width: 640px) {
      font-size: var(--fs-500);
    }

    @media (max-width: 400px) {
      font-size: var(--fs-400);
      white-space: normal;
      word-break: break-word;
    }
  `,

  grid: css`
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.5rem;

    @media (max-width: 768px) {
      grid-template-columns: 1fr;
    }
  `,
};

export const BackofficeProfilePage: FunctionComponent = () => {
  const { data: user, isLoading, error } = useProfile();

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Meu Perfil</h1>

      <div className={styles.grid}>
        <ProfileCard user={user} isLoading={isLoading} error={error} />
        <ChangePasswordForm />
      </div>
    </div>
  );
};

export default BackofficeProfilePage;

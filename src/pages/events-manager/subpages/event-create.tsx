import { css } from '@emotion/css';
import { FaLock } from 'react-icons/fa';
import EventsManagerForm from '../../../modules/events-manager/components/events-manager-form';

const styles = {
  container: css`
    width: clamp(0rem, 100%, 90rem);
    margin: 0 auto;
  `,
  schedulesSection: css`
    width: clamp(0rem, 100%, 90rem);
    margin: 2rem auto 0;
    padding: var(--spacing-lg);
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    overflow: hidden;

    @media (max-width: 480px) {
      padding: var(--spacing-md);
    }
  `,
  schedulesTitle: css`
    font-size: 1.25rem;
    font-weight: 600;
    margin-bottom: 1rem;
    color: var(--neutral-800);

    @media (max-width: 400px) {
      font-size: 1rem;
    }
  `,
  lockedBox: css`
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    padding: 1rem 1.25rem;
    border-radius: 6px;
    background: var(--neutral-100);
    color: var(--neutral-700);
    border: 1px dashed var(--neutral-300);
    font-size: 0.95rem;
    word-break: break-word;

    @media (max-width: 400px) {
      font-size: 0.8rem;
    }
  `,
  lockIcon: css`
    color: 'var(--neutral-600)',
  `,
};

const EventCreate = () => {
  return (
    <>
      <EventsManagerForm defaultMode="create" className={styles.container} />

      <section className={styles.schedulesSection}>
        <h3 className={styles.schedulesTitle}>Horários do Evento</h3>
        <div className={styles.lockedBox}>
          <FaLock className={styles.lockIcon} />
          <span>
            Crie e salve o evento primeiro para habilitar o gerenciamento de horários.
          </span>
        </div>
      </section>
    </>
  );
};

export default EventCreate;

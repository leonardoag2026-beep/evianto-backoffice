import { css } from '@emotion/css';
import LocationManagerForm from '../../../modules/location-manager/components/location-manager-form';
import { FaLock } from 'react-icons/fa';

const styles = {
  container: css`
    width: clamp(0rem, 100%, 90rem);
    margin: 0 auto;
  `,
  mapEditorSection: css`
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
  mapEditorTitle: css`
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
    color: var(--neutral-600);
  `,
};

const LocationCreate = () => {
  return (
    <>
      <LocationManagerForm defaultMode="create" className={styles.container} />

      <section className={styles.mapEditorSection}>
        <h3 className={styles.mapEditorTitle}>Mapa de Assentos</h3>
        <div className={styles.lockedBox}>
          <FaLock className={styles.lockIcon} />
          <span>
            Crie e salve o local primeiro para habilitar o editor de mapa de assentos.
          </span>
        </div>
      </section>
    </>
  );
};

export default LocationCreate;

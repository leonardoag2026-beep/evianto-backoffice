import { useParams } from 'react-router-dom';
import { css } from '@emotion/css';
import LocationManagerForm from '../../../modules/location-manager/components/location-manager-form';
import { LocationMapEditorButton } from '../../../modules/location-manager/components/location-map-editor-button';
import { useLocation } from '../../../modules/location-manager/hooks/location-manager.hooks';

const styles = {
  wrapper: css`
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
};

const LocationEdit = () => {
  const { id } = useParams<{ id: string }>();
  const { refetch: refetchLocation } = useLocation(id || "", !!id);

  const handleMapEditorClose = async () => {
    // Refetch location data when map editor closes
    await refetchLocation();
  };

  return (
    <div className={styles.wrapper}>
      <LocationManagerForm id={id} defaultMode="view" />
      
      {id && (
        <div className={styles.mapEditorSection}>
          <h3 className={styles.mapEditorTitle}>Mapa de Assentos</h3>
          <LocationMapEditorButton 
            locationId={id} 
            onClose={handleMapEditorClose}
          />
        </div>
      )}
    </div>
  );
};

export default LocationEdit;

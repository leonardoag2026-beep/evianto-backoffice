import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { css } from '@emotion/css';
import { FaPlus } from 'react-icons/fa';
import { useLocations, useDeleteLocation } from '../../../modules/location-manager/hooks/location-manager.hooks';
import LocationCard from '../../../modules/location-manager/components/location-card';

const styles = {
  container: css`
    padding: var(--spacing-lg);

    @media (max-width: 480px) {
      padding: var(--spacing-md);
    }
  `,
  
  header: css`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--spacing-xl);
    gap: 0.75rem;

    @media (max-width: 640px) {
      flex-direction: column;
      align-items: stretch;
    }
  `,

  headerContent: css`
    flex: 1;
    min-width: 0;
  `,
  
  title: css`
    font-size: var(--fs-700);
    color: var(--neutral-800);
    margin-bottom: var(--spacing-xs);

    @media (max-width: 640px) {
      font-size: var(--fs-500);
      line-height: 1.2;
    }

    @media (max-width: 400px) {
      font-size: var(--fs-350);
      white-space: normal;
      word-break: break-word;
      hyphens: auto;
    }
  `,
  
  subtitle: css`
    font-size: var(--fs-400);
    color: var(--neutral-400);

    @media (max-width: 640px) {
      font-size: var(--fs-350);
    }

    @media (max-width: 400px) {
      display: none;
    }
  `,

  createButton: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    background-color: var(--primary-500);
    color: white;
    border: none;
    border-radius: 4px;
    font-size: 1rem;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.2s ease;
    white-space: nowrap;
    flex-shrink: 0;

    &:hover {
      background-color: var(--primary-600);
    }

    @media (max-width: 640px) {
      width: 100%;
      justify-content: center;
    }

    @media (max-width: 400px) {
      padding: 0.6rem 1rem;
      font-size: 0.85rem;
    }
  `,
  
  grid: css`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(20rem, 1fr));
    gap: var(--spacing-md);

    @media (max-width: 640px) {
      grid-template-columns: 1fr;
    }
  `,

  loading: css`
    text-align: center;
    padding: var(--spacing-xl);
    color: var(--neutral-500);
    font-size: var(--fs-400);
  `,

  error: css`
    text-align: center;
    padding: var(--spacing-xl);
    color: #f44336;
    font-size: var(--fs-400);
  `,

  empty: css`
    text-align: center;
    padding: var(--spacing-xl);
    color: var(--neutral-400);
    font-size: var(--fs-400);
  `,
};

const LocationManagerIndex = () => {
  const navigate = useNavigate();
  const [page] = useState(1);
  const [limit] = useState(20);

  const { data, isLoading, error } = useLocations({ page, limit });
  const deleteLocation = useDeleteLocation();

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja deletar este local?')) {
      try {
        await deleteLocation.mutateAsync(id);
      } catch (err) {
        console.error('Error deleting location:', err);
        alert('Erro ao deletar local. Tente novamente.');
      }
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.title}>Gerenciador de Locais</h1>
          <p className={styles.subtitle}>Gerencie todos os locais do sistema</p>
        </div>
        <button 
          className={styles.createButton}
          onClick={() => navigate('/locations/create')}
        >
          <FaPlus /> Criar Local
        </button>
      </div>
      
      {isLoading && (
        <div className={styles.loading}>Carregando locais...</div>
      )}

      {error && (
        <div className={styles.error}>
          Erro ao carregar locais. Tente novamente.
        </div>
      )}

      {data && data.locations.length === 0 && (
        <div className={styles.empty}>
          Nenhum local encontrado.
        </div>
      )}

      {data && data.locations.length > 0 && (
        <div className={styles.grid}>
          {data.locations.map((location) => (
            <LocationCard
              key={location.id}
              id={location.id}
              name={location.name}
              street={location.street}
              neighborhood={location.neighborhood}
              city={location.city}
              state={location.state}
              country={location.country}
              image={location.image}
              seatingPlan={location.seatingPlan}
              shortDescription={location.shortDescription}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default LocationManagerIndex;

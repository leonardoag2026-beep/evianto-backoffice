import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { css } from '@emotion/css';
import { FaPlus } from 'react-icons/fa';
import { usePerformers, useDeletePerformer } from '../../../modules/performer-manager/hooks/performer-manager.hooks';
import PerformerCard from '../../../modules/performer-manager/components/performer-card';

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

    &:hover { background-color: var(--primary-600); }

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
  loading: css`text-align: center; padding: var(--spacing-xl); color: var(--neutral-500); font-size: var(--fs-400);`,
  empty: css`text-align: center; padding: var(--spacing-xl); color: var(--neutral-400); font-size: var(--fs-400);`,
};

const PerformerManagerIndex = () => {
  const navigate = useNavigate();
  const [page] = useState(1);
  const [limit] = useState(20);
  const { data, isLoading } = usePerformers({ page, limit });
  const deletePerformer = useDeletePerformer();

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja deletar este artista?')) {
      try {
        await deletePerformer.mutateAsync(id);
      } catch (err) {
        console.error('Error deleting performer:', err);
        alert('Erro ao deletar artista.');
      }
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.title}>Gerenciador de Artistas</h1>
          <p className={styles.subtitle}>Gerencie todos os artistas, grupos e companhias</p>
        </div>
        <button className={styles.createButton} onClick={() => navigate('/performers/create')}>
          <FaPlus /> Criar Artista
        </button>
      </div>

      {isLoading && <div className={styles.loading}>Carregando artistas...</div>}
      
      {data && data.performers.length === 0 && (
        <div className={styles.empty}>Nenhum artista encontrado.</div>
      )}

      {data && data.performers.length > 0 && (
        <div className={styles.grid}>
          {data.performers.map((performer) => (
            <PerformerCard
              key={performer.id}
              id={performer.id}
              name={performer.name}
              type={performer.type}
              description={performer.description}
              profileImage={performer.profileImage}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PerformerManagerIndex;
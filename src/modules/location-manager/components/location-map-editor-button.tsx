import React, { useState } from 'react';
import { css, cx } from '@emotion/css';
import { FaMap } from 'react-icons/fa';

interface LocationMapEditorButtonProps {
  locationId: string;
  onClose?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

export const LocationMapEditorButton: React.FC<LocationMapEditorButtonProps> = ({
  locationId,
  onClose,
  className,
  style,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    onClose?.();
  };

  const getSeatingPlanUrl = () => {
    const isDevelopment = import.meta.env.MODE === 'development';
    const baseUrl = isDevelopment
      ? import.meta.env.VITE_BACKEND_URL
      : import.meta.env.VITE_BACKEND_URL;

    return `${baseUrl}/backoffice/events/map-editor?locationId=${locationId}`;
  };

  return (
    <>
      <button type="button" onClick={handleOpenModal} className={cx(styles.button, className)} style={style}>
        <FaMap />
        Criar mapa de assentos
      </button>

      {isModalOpen && (
        <div className={styles.modalOverlay} onClick={handleCloseModal}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>Editor de Mapa de Assentos</h2>
              <button className={styles.closeButton} onClick={handleCloseModal}>
                ×
              </button>
            </div>
            <iframe
              src={getSeatingPlanUrl()}
              className={styles.iframe}
              title="Map Editor"
              sandbox="allow-same-origin allow-downloads allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox"
              allow="fullscreen; clipboard-read; clipboard-write"
            />
          </div>
        </div>
      )}
    </>
  );
};

const styles = {
  // Match the Location form's edit button (modeButton) style
  button: css({
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.5rem',
    backgroundColor: 'var(--primary-500)',
    color: 'white',
    border: 'none',
    borderRadius: 4,
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
    ':hover': {
      backgroundColor: 'var(--primary-600)',
    },
    ':disabled': {
      opacity: 0.6,
      cursor: 'not-allowed',
    },
  }),
  modalOverlay: css({
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
  }),
  modalContent: css({
    backgroundColor: '#fff',
    borderRadius: '8px',
    width: '95vw',
    height: '90vh',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  }),
  modalHeader: css({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 1.5rem',
    borderBottom: '1px solid #e0e0e0',
    h2: {
      margin: 0,
      fontSize: '1.25rem',
      fontWeight: 600,
    },
  }),
  closeButton: css({
    background: 'none',
    border: 'none',
    fontSize: '2rem',
    cursor: 'pointer',
    color: '#666',
    padding: '0',
    width: '2rem',
    height: '2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    '&:hover': {
      color: '#000',
    },
  }),
  iframe: css({
    flex: 1,
    border: 'none',
    width: '100%',
  }),
};

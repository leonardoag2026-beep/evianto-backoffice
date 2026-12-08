import { useParams } from 'react-router-dom';
import { css } from '@emotion/css';
import PerformerManagerForm from '../../../modules/performer-manager/components/performer-manager-form';

const styles = {
  container: css`
    width: clamp(0rem, 100%, 90rem);
    margin: 0 auto;
  `,
};

const PerformerEdit = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <div className={styles.container}>
      <PerformerManagerForm id={id} defaultMode="view" />
    </div>
  );
};

export default PerformerEdit;
import { css } from '@emotion/css';
import PerformerManagerForm from '../../../modules/performer-manager/components/performer-manager-form';

const styles = {
  container: css`
    width: clamp(0rem, 100%, 90rem);
    margin: 0 auto;
  `,
};

const PerformerCreate = () => {
  return (
    <div className={styles.container}>
      <PerformerManagerForm defaultMode="create" />
    </div>
  );
};

export default PerformerCreate;
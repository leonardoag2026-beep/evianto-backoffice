import { Routes, Route } from 'react-router-dom';
import { css } from '@emotion/css';
import OrdersManagerIndex from './subpages/index';
import OrderPage from './subpages/order-page';

const styles = {
  container: css`
    padding: var(--spacing-lg);

    @media (max-width: 768px) {
      padding: var(--spacing-md);
    }

    @media (max-width: 480px) {
      padding: var(--spacing-sm);
    }
  `,
};

export default function OrdersManager() {
  return (
    <div className={styles.container}>
      <Routes>
        <Route index element={<OrdersManagerIndex />} />
        <Route path=":orderId" element={<OrderPage />} />
      </Routes>
    </div>
  );
}

import { css, cx } from '@emotion/css';
import { motion } from 'framer-motion';
import LoginCard from '../../modules/auth/components/login-card';

const styles = {
  page: css`
    position: relative;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--spacing-md);
    overflow: hidden;
    background: linear-gradient(
      135deg,
      var(--neutral-50) 0%,
      var(--primary-50) 50%,
      rgba(var(--primary-rgb-100), 0.6) 100%
    );

    @media (max-width: 480px) {
      padding: var(--spacing-sm);
    }
  `,

  orb: css`
    position: absolute;
    border-radius: 50%;
    filter: blur(10rem);
    pointer-events: none;
    will-change: transform, opacity;

    @media (max-width: 480px) {
      display: none;
    }
  `,

  orbTopRight: css`
    width: 48rem;
    height: 48rem;
    top: -16rem;
    right: -16rem;
    background: radial-gradient(
      circle,
      rgba(var(--primary-rgb-300), 0.55) 0%,
      transparent 70%
    );

    @media (max-width: 768px) {
      width: 28rem;
      height: 28rem;
      top: -10rem;
      right: -10rem;
    }
  `,

  orbBottomLeft: css`
    width: 42rem;
    height: 42rem;
    bottom: -18rem;
    left: -12rem;
    background: radial-gradient(
      circle,
      rgba(var(--primary-rgb-200), 0.5) 0%,
      transparent 70%
    );

    @media (max-width: 768px) {
      width: 24rem;
      height: 24rem;
      bottom: -10rem;
      left: -8rem;
    }
  `,

  cardWrapper: css`
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: 44rem;

    @media (max-width: 768px) {
      max-width: 40rem;
    }

    @media (max-width: 480px) {
      max-width: 100%;
    }
  `,
};

const orbTransition = { duration: 1.6, ease: 'easeOut' };

const Login = () => {
  return (
    <div className={styles.page}>
      <motion.div
        className={cx(styles.orb, styles.orbTopRight)}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ ...orbTransition, delay: 0 }}
      />
      <motion.div
        className={cx(styles.orb, styles.orbBottomLeft)}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ ...orbTransition, delay: 0.2 }}
      />

      <div className={styles.cardWrapper}>
        <LoginCard />
      </div>
    </div>
  );
};

export default Login;

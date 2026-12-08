import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { css } from '@emotion/css';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/auth.hooks';
import Input from '../../../shared/ui/input';
import eviantoSymbol from '../../../assets/evianto-brand/evianto-symbol.svg';

// Validation schemas
const loginSchema = z.object({
  email: z.string().email('Informe um e-mail válido'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
});

type LoginFormData = z.infer<typeof loginSchema>;

const styles = {
  card: css`
    width: 100%;
    background: white;
    border-radius: 2rem;
    padding: var(--spacing-xl) var(--spacing-lg);
    box-shadow: var(--shadow-500);
    display: flex;
    flex-direction: column;
    align-items: center;

    @media (max-width: 768px) {
      padding: var(--spacing-lg) var(--spacing-md);
      border-radius: 1.8rem;
    }

    @media (max-width: 480px) {
      padding: var(--spacing-md) var(--spacing-sm);
      border-radius: 1.6rem;
    }
  `,

  brand: css`
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: var(--spacing-lg);
    text-align: center;
  `,

  symbol: css`
    width: 7.2rem;
    height: 7.2rem;
    margin-bottom: var(--spacing-sm);
    object-fit: contain;

    @media (max-width: 768px) {
      width: 6.4rem;
      height: 6.4rem;
    }

    @media (max-width: 480px) {
      width: 5.2rem;
      height: 5.2rem;
    }
  `,

  brandName: css`
    font-family: 'Minerva Modern', 'Montserrat', sans-serif;
    font-size: var(--fs-650);
    font-weight: 400;
    color: var(--neutral-800);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    line-height: 1;

    @media (max-width: 768px) {
      font-size: var(--fs-600);
    }

    @media (max-width: 480px) {
      font-size: var(--fs-500);
    }
  `,

  subtitle: css`
    font-family: 'Montserrat', sans-serif;
    font-size: var(--fs-350);
    font-weight: 500;
    color: var(--primary-400);
    margin-top: var(--spacing-3xs);
    letter-spacing: 0.18em;
    text-transform: uppercase;

    @media (max-width: 768px) {
      font-size: var(--fs-300);
      letter-spacing: 0.14em;
    }

    @media (max-width: 480px) {
      font-size: var(--fs-250);
      letter-spacing: 0.12em;
    }
  `,

  form: css`
    width: 100%;
  `,

  field: css`
    box-sizing: border-box;

    @media (max-width: 768px) {
      padding: var(--spacing-4xs) var(--spacing-3xs);
      font-size: var(--fs-250);
    }

    @media (max-width: 480px) {
      padding: var(--spacing-4xs) var(--spacing-3xs);
      font-size: var(--fs-250);
      border-radius: 0.7rem;
    }
  `,

  fieldLabel: css`
    @media (max-width: 768px) {
      font-size: var(--fs-250);
    }
  `,

  button: css`
    width: 100%;
    margin-top: var(--spacing-xs);
    padding: var(--spacing-2xs) var(--spacing-sm);
    background-color: var(--primary-400);
    color: white;
    border: none;
    border-radius: 1rem;
    font-family: 'Montserrat', sans-serif;
    font-size: var(--fs-350);
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--spacing-3xs);

    &:hover:not(:disabled) {
      background-color: var(--primary-500);
      transform: translateY(-0.1rem);
      box-shadow: var(--shadow-300);
    }

    &:active:not(:disabled) {
      background-color: var(--primary-600);
      transform: translateY(0);
    }

    &:disabled {
      background-color: var(--neutral-100);
      cursor: not-allowed;
    }

    @media (max-width: 768px) {
      padding: var(--spacing-3xs) var(--spacing-sm);
      font-size: var(--fs-300);
    }

    @media (max-width: 480px) {
      padding: var(--spacing-3xs) var(--spacing-sm);
      font-size: var(--fs-250);
    }
  `,

  errorBox: css`
    width: 100%;
    color: #dc3545;
    margin-bottom: var(--spacing-sm);
    padding: var(--spacing-2xs) var(--spacing-xs);
    background-color: #ffebeb;
    border: 1px solid #ffcdcd;
    border-radius: 0.8rem;
    font-size: var(--fs-300);

    @media (max-width: 480px) {
      padding: var(--spacing-3xs) var(--spacing-2xs);
      font-size: var(--fs-250);
    }
  `,

  hint: css`
    margin-top: var(--spacing-md);
    font-size: var(--fs-250);
    color: var(--neutral-200);
    text-align: center;

    @media (max-width: 480px) {
      margin-top: var(--spacing-sm);
    }
  `,
};

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

const LoginCard = () => {
  const [error, setError] = useState<string | null>(null);
  const { login } = useAuth();

  const methods = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const { handleSubmit, formState: { isSubmitting } } = methods;

  const onSubmit = async (data: LoginFormData) => {
    setError(null);

    try {
      await login(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível entrar. Tente novamente.');
      console.error('Login error:', err);
    }
  };

  return (
    <motion.div
      className={styles.card}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div className={styles.brand} variants={itemVariants}>
        <img
          src={eviantoSymbol}
          alt="Evianto"
          className={styles.symbol}
        />
        <h1 className={styles.brandName}>Evianto</h1>
        <span className={styles.subtitle}>Backoffice</span>
      </motion.div>

      {error && (
        <motion.div
          className={styles.errorBox}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
        >
          {error}
        </motion.div>
      )}

      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
          <motion.div variants={itemVariants}>
            <Input
              name="email"
              label="E-mail"
              type="email"
              placeholder="seu@email.com"
              autoComplete="email"
              autoFocus
              disabled={isSubmitting}
              className={styles.field}
              labelClassName={styles.fieldLabel}
            />
          </motion.div>

          <motion.div variants={itemVariants}>
            <Input
              name="password"
              label="Senha"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              disabled={isSubmitting}
              className={styles.field}
              labelClassName={styles.fieldLabel}
            />
          </motion.div>

          <motion.div variants={itemVariants}>
            <button
              type="submit"
              className={styles.button}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Entrando...' : 'Entrar'}
            </button>
          </motion.div>
        </form>
      </FormProvider>

      <motion.p className={styles.hint} variants={itemVariants}>
        Acesso restrito à equipe Evianto.
      </motion.p>
    </motion.div>
  );
};

export default LoginCard;

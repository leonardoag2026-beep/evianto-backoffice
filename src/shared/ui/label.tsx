import type { LabelHTMLAttributes } from 'react';
import { css, cx } from '@emotion/css';

interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  className?: string;
  required?: boolean;
}

const styles = {
  label: css`
    display: block;
    margin-bottom: var(--spacing-3xs);
    color: var(--neutral-400);
    font-weight: 500;
    font-size: var(--fs-250);
  `,

  required: css`
    color: #dc3545;
    margin-left: var(--spacing-4xs);
  `,
};

/**
 * Base Label component
 * Can be used standalone or with form inputs
 */
const Label = ({ className, required, children, ...props }: LabelProps) => {
  return (
    <label className={cx(styles.label, className)} {...props}>
      {children}
      {required && <span className={styles.required}>*</span>}
    </label>
  );
};

export default Label;

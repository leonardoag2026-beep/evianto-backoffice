import { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';
import { useFormContext } from 'react-hook-form';
import { css, cx } from '@emotion/css';
import Label from './label';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  name: string;
  label?: string;
  className?: string;
  containerClassName?: string;
  labelClassName?: string;
  errorClassName?: string;
}

const styles = {
  container: css`
    margin-bottom: var(--spacing-sm);
    width: 100%;
  `,

  input: css`
    width: 100%;
    padding: var(--spacing-3xs) var(--spacing-2xs);
    border: 1px solid var(--neutral-100);
    border-radius: 0.8rem;
    font-size: var(--fs-300);
    color: var(--neutral-600);
    background-color: #FFFFFF;
    transition: all 0.2s ease;

    &:focus {
      outline: none;
      border-color: var(--primary-300);
      box-shadow: 0 0 0 2px var(--primary-100);
    }

    &:disabled {
      background-color: var(--neutral-50);
      cursor: not-allowed;
    }

    &::placeholder {
      color: var(--neutral-200);
    }

    &.error {
      border-color: #dc3545;
    }
  `,

  error: css`
    color: #dc3545;
    font-size: var(--fs-250);
    margin-top: var(--spacing-4xs);
    display: block;
  `,
};

/**
 * Base Input component that integrates with React Hook Form
 * Must be used within a FormProvider context
 */
const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      name,
      label,
      className,
      containerClassName,
      labelClassName,
      errorClassName,
      ...props
    },
    ref
  ) => {
    const {
      register,
      formState: { errors },
    } = useFormContext();

    const error = errors[name];
    const errorMessage = error?.message as string | undefined;

    const { ref: registerRef, ...registerProps } = register(name);

    return (
      <div className={cx(styles.container, containerClassName)}>
        {label && (
          <Label htmlFor={name} className={labelClassName} required={props.required}>
            {label}
          </Label>
        )}
        <input
          id={name}
          className={cx(styles.input, error && 'error', className)}
          {...registerProps}
          {...props}
          ref={(e) => {
            registerRef(e);
            if (ref) {
              if (typeof ref === 'function') {
                ref(e);
              } else {
                ref.current = e;
              }
            }
          }}
        />
        {errorMessage && (
          <span className={cx(styles.error, errorClassName)}>
            {errorMessage}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;

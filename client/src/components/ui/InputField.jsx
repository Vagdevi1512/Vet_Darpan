import { useId, useState } from 'react';

export function InputField({ label, error, hint, type = 'text', className = '', ...rest }) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`}>
      {label && <label htmlFor={id}>{label}</label>}
      <div className={isPassword ? 'input-with-action' : undefined}>
        <input
          id={id}
          type={isPassword ? (show ? 'text' : 'password') : type}
          aria-invalid={!!error}
          aria-describedby={errorId}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            className="input-action-btn"
            aria-label={show ? 'Hide password' : 'Show password'}
            onClick={() => setShow((s) => !s)}
          >
            {show ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {error && (
        <div className="field-error" id={errorId} role="alert">
          {error}
        </div>
      )}
      {!error && hint && <div className="field-hint">{hint}</div>}
    </div>
  );
}

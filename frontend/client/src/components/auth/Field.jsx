import { Eye, EyeOff } from 'lucide-react';
import { useId, useState } from 'react';
import './auth.css';

/** Floating-label input. Pass type="password" to get a show/hide toggle. Wrap in data-atheme scope (AuthStage / modal). */
export default function Field({ label, type = 'text', value, onChange, error, hint, children, as, ...rest }) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPw = type === 'password';
  const Tag = as === 'select' ? 'select' : 'input';
  return (
    <div className="auth-field">
      <div className={`af-box ${error ? 'has-error' : ''}`}>
        <Tag
          id={id}
          value={value}
          onChange={onChange}
          {...(Tag === 'input' ? { type: isPw && show ? 'text' : type, placeholder: ' ' } : {})}
          aria-invalid={Boolean(error)}
          {...rest}
        >
          {children}
        </Tag>
        <label htmlFor={id}>{label}</label>
        {isPw && (
          <button
            type="button"
            className="af-eye"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? 'Hide password' : 'Show password'}
            tabIndex={-1}
          >
            {show ? <EyeOff /> : <Eye />}
          </button>
        )}
      </div>
      {error ? (
        <p className="af-err" role="alert">{error}</p>
      ) : hint ? (
        <p className="af-hint">{hint}</p>
      ) : null}
    </div>
  );
}
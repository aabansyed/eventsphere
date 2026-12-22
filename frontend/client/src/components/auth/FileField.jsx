import { UploadCloud } from 'lucide-react';
import { useId } from 'react';
import './auth.css';

export default function FileField({ label, file, onChange, error, hint, accept }) {
  const id = useId();
  return (
    <div className="auth-field">
      <label htmlFor={id} className={`af-file ${error ? 'has-error' : ''}`}>
        <UploadCloud />
        <span>
          <b>{label}</b>
          <small>{file ? file.name : hint}</small>
        </span>
        <input id={id} type="file" accept={accept} onChange={onChange} />
      </label>
      {error && <p className="af-err" role="alert">{error}</p>}
    </div>
  );
}
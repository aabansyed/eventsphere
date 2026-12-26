import { UploadCloud } from 'lucide-react';
import { useId } from 'react';
import './auth.css';

export default function FileField({ label, file, onChange, error, hint, accept, multiple }) {
  const id = useId();
  return (
    <div className="auth-field">
      <label htmlFor={id} className={`af-file ${error ? 'has-error' : ''}`}>
        <UploadCloud />
        <span>
          <b>{label}</b>
          <small>{Array.isArray(file) ? (file.length ? file.map((f) => f.name).join(', ') : hint) : file ? file.name : hint}</small>
        </span>
        <input id={id} type="file" accept={accept} multiple={multiple} onChange={onChange} />
      </label>
      {error && <p className="af-err" role="alert">{error}</p>}
    </div>
  );
}
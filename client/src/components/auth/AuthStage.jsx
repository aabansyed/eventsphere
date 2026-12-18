import PublicLayout from '../layout/PublicLayout';
import { useTheme } from '../../context/ThemeContext';
import './auth.css';

/** Full-height auth layout: form on the left, a live access-pass on the right. */
export default function AuthStage({ children, visual, caption = 'Your pass to every hall.' }) {
  const { themeId } = useTheme();
  return (
    <PublicLayout hideFooter>
      <div className="auth-stage" data-atheme={themeId}>
        <div className="auth-form-col">{children}</div>
        <aside className="auth-visual" aria-hidden="true">
          <span className="auth-disc d1" />
          <span className="auth-disc d2" />
          {visual}
          <div className="auth-cap">
            <p>{caption}</p>
            <small>EventSphere · Exhibition platform</small>
          </div>
        </aside>
      </div>
    </PublicLayout>
  );
}
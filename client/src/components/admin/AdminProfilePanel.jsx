import { Link } from 'react-router-dom';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import AccountSections from '../portal/AccountSections';

/** Admin > Profile. */
export default function AdminProfilePanel() {
  const { theme } = useTheme();
  const { user } = useAppState();

  if (!user) {
    return (
      <div className={`rounded-2xl border p-8 text-sm ${theme.cardClass}`}>
        <p className={theme.textMutedClass}>Sign in with your account to view and edit your profile.</p>
        <Link to="/signin" className={`mt-4 inline-block rounded-full px-5 py-2.5 text-sm font-semibold ${theme.primaryBtnClass}`}>
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="portal-card rounded-2xl border">
      <AccountSections />
    </div>
  );
}
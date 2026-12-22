import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, KeyRound, LayoutDashboard, LogOut, Ticket, UserRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import '../auth/auth.css';
import Avatar from '../common/Avatar';
import AccountModal from './AccountModal';

const ROLE_LABEL = { attendee: 'Attendee', exhibitor: 'Exhibitor', admin: 'Organizer' };

/** Avatar button in the navbar. Opens a menu: edit profile, change password, dashboard, sign out. */
export default function ProfileMenu() {
  const { user, signOut } = useAppState();
  const { themeId } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [modal, setModal] = useState(null); // 'profile' | 'password' | null
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!user) return null;

  const dash = user.role === 'admin' ? '/dashboard/admin' : user.role === 'exhibitor' ? '/dashboard/exhibitor' : null;

  const logout = () => {
    setOpen(false);
    signOut();
    if (location.pathname.startsWith('/dashboard')) navigate('/');
  };

  return (
    <div className="pm-wrap" ref={ref} data-atheme={themeId}>
      <button type="button" className="pm-trigger" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Avatar name={user.name} photo={user.photo} className="h-[34px] w-[34px] text-[13px]" />
        <span className="pm-first hidden sm:block">{user.name.split(' ')[0]}</span>
        <ChevronDown className={`hidden sm:block w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="pm-menu"
            role="menu"
            initial={{ opacity: 0, scale: 0.94, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="pm-head">
              <Avatar name={user.name} photo={user.photo} className="h-12 w-12 text-base" />
              <div className="min-w-0">
                <b>{user.name}</b>
                <small>{user.email}</small>
                <span className="pm-role">{ROLE_LABEL[user.role] || user.role}</span>
              </div>
            </div>
            <div className="pm-list">
              <button type="button" className="pm-item" role="menuitem" onClick={() => { setOpen(false); setModal('profile'); }}>
                <UserRound /> Edit profile
              </button>
              <button type="button" className="pm-item" role="menuitem" onClick={() => { setOpen(false); setModal('password'); }}>
                <KeyRound /> Change password
              </button>
              {user.role === 'attendee' && (
                <Link to="/tickets" className="pm-item" role="menuitem" onClick={() => setOpen(false)}>
                  <Ticket /> My tickets
                </Link>
              )}
              {dash && (
                <Link to={dash} className="pm-item" role="menuitem" onClick={() => setOpen(false)}>
                  <LayoutDashboard /> {user.role === 'admin' ? 'Organizer portal' : 'Exhibitor hub'}
                </Link>
              )}
              <div className="pm-sep" />
              <button type="button" className="pm-item danger" role="menuitem" onClick={logout}>
                <LogOut /> Sign out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AccountModal open={Boolean(modal)} initialTab={modal || 'profile'} onClose={() => setModal(null)} />
    </div>
  );
}
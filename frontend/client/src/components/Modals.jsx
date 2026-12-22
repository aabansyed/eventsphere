import { CheckCircle2, Play, X } from 'lucide-react';
import { useState } from 'react';

export function AuthModal({ mode, theme, onClose }) {
  const [submitted, setSubmitted] = useState(false);
  const [email, setEmail] = useState('');
  const isSignUp = mode === 'signup';
  const isLuxe = theme.id === 'midnightLuxe';

  if (!mode) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div
        className={`relative w-full max-w-md rounded-2xl p-6 sm:p-8 border shadow-2xl ${
          isLuxe
            ? 'bg-[#0F0D0A] border-[#E5B85C]/30'
            : 'bg-[#071126] border-[#38BDF8]/30'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        {submitted ? (
          <div className="text-center py-6 space-y-3">
            <CheckCircle2
              className={`w-12 h-12 mx-auto ${isLuxe ? 'text-[#F0C86E]' : 'text-[#38BDF8]'}`}
            />
            <h3 className="text-xl font-bold text-white">Welcome to EventSphere</h3>
            <p className="text-sm text-zinc-400">
              {email ? `Confirmation sent to ${email}.` : 'Your workspace session is ready.'}
            </p>
            <button
              type="button"
              onClick={onClose}
              className={`mt-2 px-6 py-2.5 rounded-full text-sm cursor-pointer ${theme.primaryBtnClass}`}
            >
              Continue
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <h3 className="text-2xl font-bold text-white">
                {isSignUp ? 'Create EventSphere Account' : 'Sign In to EventSphere'}
              </h3>
              <p className="text-sm text-zinc-400 mt-1">
                {isSignUp
                  ? 'Host global events, manage exhibitors, and track live analytics.'
                  : 'Access your organizer dashboard and upcoming event passes.'}
              </p>
            </div>

            {isSignUp && (
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Alex Mercer"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/40"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Work Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/40"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/40"
              />
            </div>

            <button
              type="submit"
              className={`w-full py-3 rounded-full text-sm transition cursor-pointer ${theme.primaryBtnClass}`}
            >
              {isSignUp ? 'Get Started' : 'Sign In'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function DemoModal({ open, theme, onClose }) {
  if (!open) return null;
  const isLuxe = theme.id === 'midnightLuxe';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div
        className={`relative w-full max-w-2xl rounded-2xl p-6 border shadow-2xl ${
          isLuxe
            ? 'bg-[#0F0D0A] border-[#E5B85C]/30'
            : 'bg-[#071126] border-[#38BDF8]/30'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
          aria-label="Close demo"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-xl font-bold text-white mb-1">EventSphere Interactive Walkthrough</h3>
        <p className="text-sm text-zinc-400 mb-5">
          Preview how organizers launch stages, exhibitor booths, and real-time networking in minutes.
        </p>

        <div
          className={`aspect-video rounded-xl border flex flex-col items-center justify-center gap-3 ${
            isLuxe
              ? 'bg-gradient-to-br from-[#1C160C] to-[#080706] border-[#E5B85C]/25'
              : 'bg-gradient-to-br from-[#0B1E42] to-[#040916] border-[#38BDF8]/25'
          }`}
        >
          <div
            className={`w-16 h-16 rounded-full flex items-center justify-center ${theme.primaryBtnClass}`}
          >
            <Play className="w-6 h-6 fill-current ml-0.5" />
          </div>
          <span className="text-sm font-medium text-white">
            Active Theme Preview: {theme.name}
          </span>
          <span className="text-xs text-zinc-400">
            Ready for MERN video stream or interactive product tour embed
          </span>
        </div>
      </div>
    </div>
  );
}

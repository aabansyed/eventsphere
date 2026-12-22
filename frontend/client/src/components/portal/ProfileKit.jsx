import { CheckCircle2 } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

// Admin aur Exhibitor dono ke Profile page isi design se bante hain.

/** Bayen taraf section ka naam, dayen taraf uski fields. */
export function ProfileSection({ title, hint, children }) {
  return (
    <section className="grid gap-6 border-t border-white/10 px-6 py-8 first:border-t-0 sm:px-8 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <h2 className="text-white">{title}</h2>
        {hint && <p className="mt-2 max-w-xs text-xs leading-relaxed text-zinc-400">{hint}</p>}
      </div>
      <div className="min-w-0 lg:col-span-8">{children}</div>
    </section>
  );
}

export function Note({ msg }) {
  if (!msg) return null;
  return (
    <p
      role={msg.ok ? 'status' : 'alert'}
      className={`mb-4 rounded-xl border px-3.5 py-2.5 text-xs ${
        msg.ok ? 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30' : 'text-rose-300 bg-rose-500/10 border-rose-500/30'
      }`}
    >
      {msg.ok && <CheckCircle2 className="inline w-4 h-4 mr-1.5 -mt-0.5" />}
      {msg.text}
    </p>
  );
}

export function useFieldStyles() {
  const { theme } = useTheme();
  return {
    labelCls: 'portal-label mb-2 block',
    inputCls: `w-full rounded-lg border px-4 py-3 text-sm ${theme.inputClass}`,
    btnCls: `rounded-full px-6 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-60 ${theme.primaryBtnClass}`,
  };
}
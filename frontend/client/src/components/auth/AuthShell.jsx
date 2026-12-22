import PublicLayout from '../layout/PublicLayout';

/** Sign In / Get Started ka split-screen dhancha: baen taraf photo panel, dayen taraf form. */
export default function AuthShell({ panel, children }) {
  return (
    <PublicLayout hideFooter>
      <section className="grid min-h-[calc(100vh-82px)] lg:grid-cols-2">
        <aside className="relative hidden overflow-hidden border-r border-white/10 lg:block">{panel}</aside>
        <div className="flex items-center justify-center px-6 py-14 sm:px-12 lg:px-16">{children}</div>
      </section>
    </PublicLayout>
  );
}
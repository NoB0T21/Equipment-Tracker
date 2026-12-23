import Header from '../../../components/Header.tsx';

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <h2 className="text-xl font-semibold tracking-tight">Dashboard</h2>
        <p className="mt-1 text-sm text-slate-400">
          You are logged in to Equipment Tracker.
        </p>
      </main>
    </div>
  );
}

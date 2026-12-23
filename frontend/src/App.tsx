import { Route, Routes } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

interface HealthResponse {
  status: string;
  timestamp: string;
}

function HomePage() {
  const { data, isLoading, isError } = useQuery<HealthResponse>({
    queryKey: ['health'],
    queryFn: async () => {
      const response = await fetch('/api/health');
      if (!response.ok) {
        throw new Error('Failed to reach backend');
      }
      return response.json() as Promise<HealthResponse>;
    },
  });

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <div className="max-w-lg w-full rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
        <h1 className="text-3xl font-bold tracking-tight">Equipment Tracker</h1>
        <p className="mt-2 text-slate-400">
          React, Vite, TypeScript, Tailwind CSS, TanStack Query, and React Router are configured.
        </p>

        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm">
          <p className="font-medium text-slate-300">Backend API Status</p>
          {isLoading && <p className="mt-1 text-slate-400">Checking /api/health...</p>}
          {isError && (
            <p className="mt-1 text-amber-400">
              Could not reach backend. Start the backend server on port 5000.
            </p>
          )}
          {data && (
            <p className="mt-1 text-emerald-400">
              Connected: {data.status} ({new Date(data.timestamp).toLocaleTimeString()})
            </p>
          )}
        </div>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
    </Routes>
  );
}

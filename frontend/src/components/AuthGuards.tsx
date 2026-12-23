import { useQuery } from '@tanstack/react-query';
import { Navigate, Outlet } from 'react-router-dom';
import { api } from '../lib/api.ts';

interface SessionResponse {
  authenticated: boolean;
  user?: {
    id: string;
    username: string;
  };
}

export const AUTH_SESSION_QUERY_KEY = ['auth', 'session'] as const;

export function useAuthSession() {
  return useQuery({
    queryKey: AUTH_SESSION_QUERY_KEY,
    queryFn: async (): Promise<SessionResponse | null> => {
      try {
        const { data } = await api.get<SessionResponse>('/auth/me');
        return data;
      } catch {
        return null;
      }
    },
    retry: false,
    staleTime: 60_000,
  });
}

function AuthLoadingScreen() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center text-sm">
      Checking session...
    </main>
  );
}

export function ProtectedRoute() {
  const { data, isLoading } = useAuthSession();

  if (isLoading) return <AuthLoadingScreen />;
  if (!data?.authenticated) return <Navigate to="/login" replace />;

  return <Outlet />;
}

export function GuestRoute() {
  const { data, isLoading } = useAuthSession();

  if (isLoading) return <AuthLoadingScreen />;
  if (data?.authenticated) return <Navigate to="/dashboard" replace />;

  return <Outlet />;
}

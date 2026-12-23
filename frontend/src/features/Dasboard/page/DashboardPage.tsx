import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import Header from '../../../components/Header.tsx';
import { api } from '../../../lib/api.ts';
import { EQUIPMENT_STATUSES } from '../../equipment/equipment.schema.ts';

interface EquipmentItem {
  id: string;
  name: string;
  category: string;
  serialNumber: string;
  status: (typeof EQUIPMENT_STATUSES)[number];
  location?: string | null;
  assignedToUser?: { id: string; username: string } | null;
  updated_at: string;
}

interface EquipmentListResponse {
  message: string;
  data: EquipmentItem[];
}

interface ToastState {
  type: 'success' | 'error';
  message: string;
}

const statusBadgeStyles: Record<string, string> = {
  available: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  in_use: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  maintenance: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  retired: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
};

export default function DashboardPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (type: ToastState['type'], message: string) => {
    setToast({ type, message });
  };

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['equipment', { search: debouncedSearch, type, status }],
    queryFn: async () => {
      const response = await api.get<EquipmentListResponse>('/equipment', {
        params: {
          search: debouncedSearch,
          type,
          status,
        },
      });
      return response.data.data;
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({
      id,
      nextStatus,
    }: {
      id: string;
      nextStatus: EquipmentItem['status'];
    }) => {
      await api.patch(`/equipment/${id}`, { status: nextStatus });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment'] });
      showToast('success', 'Equipment status updated.');
    },
    onError: (err) => {
      const msg = axios.isAxiosError<{ message?: string }>(err)
        ? err.response?.data?.message || 'Failed to update status'
        : 'Failed to update status';
      showToast('error', msg);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/equipment/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment'] });
      showToast('success', 'Equipment deleted.');
    },
    onError: (err) => {
      const msg = axios.isAxiosError<{ message?: string }>(err)
        ? err.response?.data?.message || 'Failed to delete equipment'
        : 'Failed to delete equipment';
      showToast('error', msg);
    },
  });

  const handleDelete = (item: EquipmentItem) => {
    const confirmed = window.confirm(`Delete "${item.name}" (${item.serialNumber})?`);
    if (!confirmed) return;
    deleteMutation.mutate(item.id);
  };

  const resetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setType('');
    setStatus('');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Header
        filters={{
          search,
          type,
          status,
          onSearchChange: setSearch,
          onTypeChange: setType,
          onStatusChange: setStatus,
          onResetFilters: resetFilters,
        }}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-4 right-4 z-50 rounded-lg border px-4 py-2.5 text-sm font-medium shadow-lg ${
            toast.type === 'success'
              ? 'border-emerald-500/40 bg-emerald-950/90 text-emerald-200'
              : 'border-red-500/40 bg-red-950/90 text-red-200'
          }`}
        >
          {toast.message}
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Equipment Inventory</h2>
            <p className="mt-1 text-sm text-slate-400">
              {data ? `${data.length} item${data.length === 1 ? '' : 's'} shown` : 'Loading...'}
            </p>
          </div>
        </div>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 shadow-xl overflow-hidden">
          {isLoading && (
            <div className="p-8 text-center text-sm text-slate-400">
              Loading equipment list...
            </div>
          )}

          {isError && (
            <div role="alert" className="p-6 text-sm text-red-300">
              {axios.isAxiosError<{ message?: string }>(error)
                ? error.response?.data?.message || 'Failed to load equipment.'
                : 'Failed to load equipment.'}
            </div>
          )}

          {!isLoading && !isError && data && data.length === 0 && (
            <div className="p-10 text-center">
              <p className="text-sm text-slate-300">No equipment found.</p>
              <p className="mt-1 text-xs text-slate-500">
                Try adjusting your search or filters, or add a new item.
              </p>
            </div>
          )}

          {!isLoading && !isError && data && data.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase tracking-wide text-slate-400">
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Type</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Last Updated</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {data.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3">
                        <Link
                          to={`/equipment/${item.id}`}
                          className="font-medium text-slate-100 hover:text-indigo-400 focus:outline-none focus-visible:underline"
                        >
                          {item.name}
                        </Link>
                        <div className="text-xs text-slate-400">
                          {item.serialNumber}
                          {item.location ? ` · ${item.location}` : ''}
                        </div>
                      </td>

                      <td className="px-4 py-3 text-slate-300">{item.category}</td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${
                              statusBadgeStyles[item.status] ?? statusBadgeStyles.retired
                            }`}
                          >
                            {item.status.replace('_', ' ')}
                          </span>
                          <label htmlFor={`status-${item.id}`} className="sr-only">
                            Change status for {item.name}
                          </label>
                          <select
                            id={`status-${item.id}`}
                            value={item.status}
                            disabled={statusMutation.isPending}
                            onChange={(e) =>
                              statusMutation.mutate({
                                id: item.id,
                                nextStatus: e.target.value as EquipmentItem['status'],
                              })
                            }
                            className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                          >
                            {EQUIPMENT_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st.replace('_', ' ')}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>

                      <td className="px-4 py-3 text-xs text-slate-400">
                        {new Date(item.updated_at).toLocaleString()}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/equipment/${item.id}`}
                            className="rounded-md border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                          >
                            View
                          </Link>
                          <Link
                            to={`/equipment/${item.id}/edit`}
                            className="rounded-md border border-indigo-500/40 bg-indigo-500/10 px-2.5 py-1 text-xs font-medium text-indigo-300 transition hover:bg-indigo-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            disabled={deleteMutation.isPending}
                            className="rounded-md border border-red-500/40 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-300 transition hover:bg-red-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

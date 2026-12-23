import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import Header from '../../../components/Header.tsx';
import { api } from '../../../lib/api.ts';

interface EquipmentItem {
  id: string;
  name: string;
  description?: string | null;
  purchaseDate: string;
  warrantyEndDate?: string | null;
  vendor?: string | null;
  category: string;
  serialNumber: string;
  status: string;
  assigned_to?: string | null;
  assignedToUser?: { id: string; username: string } | null;
  location?: string | null;
  lastMaintenanceDate?: string | null;
  nextMaintenanceDate?: string | null;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  updated_by?: string | null;
  updatedByUser?: { id: string; username: string } | null;
}

interface EquipmentResponse {
  message: string;
  data: EquipmentItem;
}

const statusStyles: Record<string, string> = {
  available: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  in_use: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  maintenance: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  retired: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
};

const formatDate = (value?: string | null) => {
  if (!value) return '—';
  return value.slice(0, 10);
};

export default function ViewEquipmentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!id) return;
    const confirmed = window.confirm('Are you sure you want to delete this equipment?');
    if (!confirmed) return;

    setDeleteError(null);
    setIsDeleting(true);
    try {
      await api.delete(`/equipment/${id}`);
      navigate('/dashboard');
    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setDeleteError(error.response?.data?.message || 'Failed to delete equipment');
      } else {
        setDeleteError('Failed to delete equipment');
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: ['equipment', id],
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await api.get<EquipmentResponse>(`/equipment/${id}`);
      return response.data.data;
    },
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold tracking-tight">Equipment Details</h2>
          <div className="flex items-center gap-2">
            {data && !data.deleted_at && (
              <>
                <Link
                  to={`/equipment/${data.id}/edit`}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-sm font-medium text-red-300 transition hover:bg-red-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </button>
              </>
            )}
            {data?.deleted_at && (
              <span className="inline-flex items-center rounded-full border border-red-500/40 bg-red-500/10 px-2.5 py-0.5 text-xs font-medium text-red-300">
                Deleted
              </span>
            )}
            <Link
              to="/dashboard"
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Back
            </Link>
          </div>
        </div>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 shadow-xl">
          {deleteError && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300"
            >
              {deleteError}
            </div>
          )}
          {isLoading && <p className="text-sm text-slate-400">Loading equipment details...</p>}

          {isError && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300"
            >
              Could not load equipment details.
            </div>
          )}

          {data && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-xl font-semibold text-slate-100">{data.name}</h3>
                  <p className="mt-1 text-sm text-slate-400">Serial: {data.serialNumber}</p>
                </div>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${
                    statusStyles[data.status] ?? statusStyles.retired
                  }`}
                >
                  {data.status.replace('_', ' ')}
                </span>
              </div>

              {data.description && (
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Description
                  </p>
                  <p className="mt-1 text-sm text-slate-200">{data.description}</p>
                </div>
              )}

              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Category
                  </dt>
                  <dd className="mt-1 text-sm text-slate-100">{data.category}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Vendor
                  </dt>
                  <dd className="mt-1 text-sm text-slate-100">{data.vendor || '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Assigned To
                  </dt>
                  <dd className="mt-1 text-sm text-slate-100">
                    {data.assignedToUser?.username || data.assigned_to || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Location
                  </dt>
                  <dd className="mt-1 text-sm text-slate-100">{data.location || '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Purchase Date
                  </dt>
                  <dd className="mt-1 text-sm text-slate-100">{formatDate(data.purchaseDate)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Warranty End Date
                  </dt>
                  <dd className="mt-1 text-sm text-slate-100">
                    {formatDate(data.warrantyEndDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Last Maintenance Date
                  </dt>
                  <dd className="mt-1 text-sm text-slate-100">
                    {formatDate(data.lastMaintenanceDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Next Maintenance Date
                  </dt>
                  <dd className="mt-1 text-sm text-slate-100">
                    {formatDate(data.nextMaintenanceDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Updated By
                  </dt>
                  <dd className="mt-1 text-sm text-slate-100">
                    {data.updatedByUser?.username || data.updated_by || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Last Updated
                  </dt>
                  <dd className="mt-1 text-sm text-slate-100">
                    {new Date(data.updated_at).toLocaleString()}
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api.ts';
import {
  EQUIPMENT_CATEGORIES,
  EQUIPMENT_STATUSES,
} from '../features/equipment/equipment.schema.ts';

export interface HeaderFilterProps {
  search: string;
  type: string;
  status: string;
  onSearchChange: (value: string) => void;
  onTypeChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onResetFilters?: () => void;
}

interface HeaderProps {
  filters?: HeaderFilterProps;
}

export default function Header({ filters }: HeaderProps) {
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await api.get('/auth/logout');
    } catch {
      // Clear local session even if the logout request fails
    } finally {
      localStorage.removeItem('token');
      setIsLoggingOut(false);
      navigate('/login');
    }
  };

  const hasActiveFilters =
    Boolean(filters?.search.trim()) || Boolean(filters?.type) || Boolean(filters?.status);

  return (
    <header className="border-b border-slate-800 bg-slate-900">
      <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/dashboard"
            className="text-lg font-bold tracking-tight text-slate-100 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded sm:text-xl"
          >
            Equipment Tracker
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/equipment/new"
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              Add Equipment
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm font-medium text-slate-100 transition hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoggingOut ? 'Logging out...' : 'Logout'}
            </button>
          </div>
        </div>

        {filters && (
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="flex-1">
              <label htmlFor="header-search" className="sr-only">
                Search equipment
              </label>
              <input
                id="header-search"
                type="search"
                value={filters.search}
                onChange={(e) => filters.onSearchChange(e.target.value)}
                placeholder="Search by name, serial, vendor, or location..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div>
                <label htmlFor="header-type-filter" className="sr-only">
                  Filter by type
                </label>
                <select
                  id="header-type-filter"
                  value={filters.type}
                  onChange={(e) => filters.onTypeChange(e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                >
                  <option value="">All Types</option>
                  {EQUIPMENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="header-status-filter" className="sr-only">
                  Filter by status
                </label>
                <select
                  id="header-status-filter"
                  value={filters.status}
                  onChange={(e) => filters.onStatusChange(e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                >
                  <option value="">All Statuses</option>
                  {EQUIPMENT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>

              {hasActiveFilters && filters.onResetFilters && (
                <button
                  type="button"
                  onClick={filters.onResetFilters}
                  className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '../../../components/Header.tsx';
import DateInput from '../../../components/DateInput.tsx';
import { api } from '../../../lib/api.ts';
import {
  EQUIPMENT_CATEGORIES,
  EQUIPMENT_STATUSES,
  createEquipmentSchema,
  type CreateEquipmentFormValues,
} from '../equipment.schema.ts';

interface ApiErrorResponse {
  message?: string;
}

const inputClass =
  'mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40';

export default function AddEquipmentPage() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [warrantyEndDate, setWarrantyEndDate] = useState('');
  const [vendor, setVendor] = useState('');
  const [category, setCategory] = useState<CreateEquipmentFormValues['category']>('ROV');
  const [serialNumber, setSerialNumber] = useState('');
  const [status, setStatus] = useState<CreateEquipmentFormValues['status']>('available');
  const [assignedTo, setAssignedTo] = useState('');
  const [location, setLocation] = useState('');
  const [lastMaintenanceDate, setLastMaintenanceDate] = useState('');
  const [nextMaintenanceDate, setNextMaintenanceDate] = useState('');

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof CreateEquipmentFormValues, string>>
  >({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    const raw = {
      name,
      description: description.trim() || undefined,
      purchaseDate,
      warrantyEndDate: warrantyEndDate || undefined,
      vendor: vendor.trim() || undefined,
      category,
      serialNumber,
      status,
      assigned_to: assignedTo.trim() || undefined,
      location: location.trim() || undefined,
      lastMaintenanceDate: lastMaintenanceDate || undefined,
      nextMaintenanceDate: nextMaintenanceDate || undefined,
    };

    const result = createEquipmentSchema.safeParse(raw);
    if (!result.success) {
      const errors: Partial<Record<keyof CreateEquipmentFormValues, string>> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof CreateEquipmentFormValues;
        if (field && !errors[field]) {
          errors[field] = issue.message;
        }
      }
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await api.post('/equipment', result.data);
      navigate('/dashboard');
    } catch (error) {
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        setSubmitError(error.response?.data?.message || 'Failed to add equipment');
      } else {
        setSubmitError('Failed to add equipment');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Add Equipment</h2>
            <p className="mt-1 text-sm text-slate-400">
              Fill in the details below to register a new piece of equipment.
            </p>
          </div>
          <Link
            to="/dashboard"
            className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Back
          </Link>
        </div>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 shadow-xl">
          {submitError && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300"
            >
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="eq-name" className="block text-sm font-medium text-slate-200">
                  Name *
                </label>
                <input
                  id="eq-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                  placeholder="e.g. Subsea ROV Unit"
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-red-400">{fieldErrors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="eq-serial" className="block text-sm font-medium text-slate-200">
                  Serial Number *
                </label>
                <input
                  id="eq-serial"
                  type="text"
                  value={serialNumber}
                  onChange={(e) => setSerialNumber(e.target.value)}
                  className={inputClass}
                  placeholder="e.g. SN-2026-001"
                />
                {fieldErrors.serialNumber && (
                  <p className="mt-1 text-xs text-red-400">{fieldErrors.serialNumber}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="eq-description" className="block text-sm font-medium text-slate-200">
                Description
              </label>
              <textarea
                id="eq-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={inputClass}
                placeholder="Optional description"
              />
              {fieldErrors.description && (
                <p className="mt-1 text-xs text-red-400">{fieldErrors.description}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="eq-category" className="block text-sm font-medium text-slate-200">
                  Category *
                </label>
                <select
                  id="eq-category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as CreateEquipmentFormValues['category'])
                  }
                  className={inputClass}
                >
                  {EQUIPMENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {fieldErrors.category && (
                  <p className="mt-1 text-xs text-red-400">{fieldErrors.category}</p>
                )}
              </div>

              <div>
                <label htmlFor="eq-status" className="block text-sm font-medium text-slate-200">
                  Status
                </label>
                <select
                  id="eq-status"
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as CreateEquipmentFormValues['status'])
                  }
                  className={inputClass}
                >
                  {EQUIPMENT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st.replace('_', ' ')}
                    </option>
                  ))}
                </select>
                {fieldErrors.status && (
                  <p className="mt-1 text-xs text-red-400">{fieldErrors.status}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="eq-purchase" className="block text-sm font-medium text-slate-200">
                  Purchase Date *
                </label>
                <DateInput
                  id="eq-purchase"
                  value={purchaseDate}
                  onChange={setPurchaseDate}
                  className={inputClass}
                />
                {fieldErrors.purchaseDate && (
                  <p className="mt-1 text-xs text-red-400">{fieldErrors.purchaseDate}</p>
                )}
              </div>

              <div>
                <label htmlFor="eq-warranty" className="block text-sm font-medium text-slate-200">
                  Warranty End Date
                </label>
                <DateInput
                  id="eq-warranty"
                  value={warrantyEndDate}
                  onChange={setWarrantyEndDate}
                  className={inputClass}
                />
                {fieldErrors.warrantyEndDate && (
                  <p className="mt-1 text-xs text-red-400">{fieldErrors.warrantyEndDate}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="eq-vendor" className="block text-sm font-medium text-slate-200">
                  Vendor
                </label>
                <input
                  id="eq-vendor"
                  type="text"
                  value={vendor}
                  onChange={(e) => setVendor(e.target.value)}
                  className={inputClass}
                  placeholder="Optional"
                />
              </div>

              <div>
                <label htmlFor="eq-assigned" className="block text-sm font-medium text-slate-200">
                  Assigned To
                </label>
                <input
                  id="eq-assigned"
                  type="text"
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  className={inputClass}
                  placeholder="Optional"
                />
              </div>

              <div>
                <label htmlFor="eq-location" className="block text-sm font-medium text-slate-200">
                  Location
                </label>
                <input
                  id="eq-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className={inputClass}
                  placeholder="Optional"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="eq-last-maint" className="block text-sm font-medium text-slate-200">
                  Last Maintenance Date
                </label>
                <DateInput
                  id="eq-last-maint"
                  value={lastMaintenanceDate}
                  onChange={setLastMaintenanceDate}
                  className={inputClass}
                />
                {fieldErrors.lastMaintenanceDate && (
                  <p className="mt-1 text-xs text-red-400">{fieldErrors.lastMaintenanceDate}</p>
                )}
              </div>

              <div>
                <label htmlFor="eq-next-maint" className="block text-sm font-medium text-slate-200">
                  Next Maintenance Date
                </label>
                <DateInput
                  id="eq-next-maint"
                  value={nextMaintenanceDate}
                  onChange={setNextMaintenanceDate}
                  className={inputClass}
                />
                {fieldErrors.nextMaintenanceDate && (
                  <p className="mt-1 text-xs text-red-400">{fieldErrors.nextMaintenanceDate}</p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Link
                to="/dashboard"
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? 'Saving...' : 'Save Equipment'}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}

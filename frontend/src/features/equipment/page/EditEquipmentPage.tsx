import { type FormEvent, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import Header from '../../../components/Header.tsx';
import DateInput from '../../../components/DateInput.tsx';
import { api } from '../../../lib/api.ts';
import {
  EQUIPMENT_CATEGORIES,
  EQUIPMENT_STATUSES,
  updateEquipmentSchema,
  type UpdateEquipmentFormValues,
} from '../equipment.schema.ts';

interface ApiErrorResponse {
  message?: string;
}

interface EquipmentRouteState {
  equipment?: Partial<UpdateEquipmentFormValues>;
}

const inputClass =
  'mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40';

export default function EditEquipmentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const routeState = useLocation().state as EquipmentRouteState | null;
  const initial = routeState?.equipment;

  const [name, setName] = useState(initial?.name ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [purchaseDate, setPurchaseDate] = useState(initial?.purchaseDate?.slice(0, 10) ?? '');
  const [warrantyEndDate, setWarrantyEndDate] = useState(
    initial?.warrantyEndDate?.slice(0, 10) ?? '',
  );
  const [vendor, setVendor] = useState(initial?.vendor ?? '');
  const [category, setCategory] = useState<string>(initial?.category ?? '');
  const [serialNumber, setSerialNumber] = useState(initial?.serialNumber ?? '');
  const [status, setStatus] = useState<string>(initial?.status ?? '');
  const [assignedTo, setAssignedTo] = useState(initial?.assigned_to ?? '');
  const [location, setLocation] = useState(initial?.location ?? '');
  const [lastMaintenanceDate, setLastMaintenanceDate] = useState(
    initial?.lastMaintenanceDate?.slice(0, 10) ?? '',
  );
  const [nextMaintenanceDate, setNextMaintenanceDate] = useState(
    initial?.nextMaintenanceDate?.slice(0, 10) ?? '',
  );

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof UpdateEquipmentFormValues, string>>
  >({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: fetchedEquipment, isLoading: isFetching } = useQuery({
    queryKey: ['equipment', id],
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await api.get<{ data: Partial<UpdateEquipmentFormValues> }>(
        `/equipment/${id}`,
      );
      return response.data.data;
    },
  });

  useEffect(() => {
    if (!fetchedEquipment) return;
    setName(fetchedEquipment.name ?? '');
    setDescription(fetchedEquipment.description ?? '');
    setPurchaseDate(fetchedEquipment.purchaseDate?.slice(0, 10) ?? '');
    setWarrantyEndDate(fetchedEquipment.warrantyEndDate?.slice(0, 10) ?? '');
    setVendor(fetchedEquipment.vendor ?? '');
    setCategory(fetchedEquipment.category ?? '');
    setSerialNumber(fetchedEquipment.serialNumber ?? '');
    setStatus(fetchedEquipment.status ?? '');
    setAssignedTo(fetchedEquipment.assigned_to ?? '');
    setLocation(fetchedEquipment.location ?? '');
    setLastMaintenanceDate(fetchedEquipment.lastMaintenanceDate?.slice(0, 10) ?? '');
    setNextMaintenanceDate(fetchedEquipment.nextMaintenanceDate?.slice(0, 10) ?? '');
  }, [fetchedEquipment]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    if (!id) {
      setSubmitError('Missing equipment ID');
      return;
    }

    const raw: Record<string, string | undefined> = {
      name: name.trim() || undefined,
      description: description.trim() || undefined,
      purchaseDate: purchaseDate.trim() || undefined,
      warrantyEndDate: warrantyEndDate.trim() || undefined,
      vendor: vendor.trim() || undefined,
      category: category || undefined,
      serialNumber: serialNumber.trim() || undefined,
      status: status || undefined,
      assigned_to: assignedTo.trim() || undefined,
      location: location.trim() || undefined,
      lastMaintenanceDate: lastMaintenanceDate.trim() || undefined,
      nextMaintenanceDate: nextMaintenanceDate.trim() || undefined,
    };

    const result = updateEquipmentSchema.safeParse(raw);
    if (!result.success) {
      const errors: Partial<Record<keyof UpdateEquipmentFormValues, string>> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof UpdateEquipmentFormValues;
        if (field && !errors[field]) {
          errors[field] = issue.message;
        }
      }
      setFieldErrors(errors);
      return;
    }

    const payload = Object.fromEntries(
      Object.entries(result.data).filter(([, value]) => value !== undefined),
    );

    if (Object.keys(payload).length === 0) {
      setSubmitError('Please fill in at least one field to update.');
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await api.patch(`/equipment/${id}`, payload);
      navigate('/dashboard');
    } catch (error) {
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        setSubmitError(error.response?.data?.message || 'Failed to update equipment');
      } else {
        setSubmitError('Failed to update equipment');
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
            <h2 className="text-2xl font-bold tracking-tight">Edit Equipment</h2>
            <p className="mt-1 text-sm text-slate-400">
              Update only the fields you want to change.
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
          {isFetching && (
            <p className="mb-4 text-sm text-slate-400">Loading equipment data...</p>
          )}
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
                <label htmlFor="edit-name" className="block text-sm font-medium text-slate-200">
                  Name
                </label>
                <input
                  id="edit-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                  placeholder="Leave blank to keep current"
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-red-400">{fieldErrors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="edit-serial" className="block text-sm font-medium text-slate-200">
                  Serial Number
                </label>
                <input
                  id="edit-serial"
                  type="text"
                  value={serialNumber}
                  onChange={(e) => setSerialNumber(e.target.value)}
                  className={inputClass}
                  placeholder="Leave blank to keep current"
                />
                {fieldErrors.serialNumber && (
                  <p className="mt-1 text-xs text-red-400">{fieldErrors.serialNumber}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="edit-description"
                className="block text-sm font-medium text-slate-200"
              >
                Description
              </label>
              <textarea
                id="edit-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={inputClass}
                placeholder="Leave blank to keep current"
              />
              {fieldErrors.description && (
                <p className="mt-1 text-xs text-red-400">{fieldErrors.description}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="edit-category" className="block text-sm font-medium text-slate-200">
                  Category
                </label>
                <select
                  id="edit-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Keep current</option>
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
                <label htmlFor="edit-status" className="block text-sm font-medium text-slate-200">
                  Status
                </label>
                <select
                  id="edit-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Keep current</option>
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
                <label htmlFor="edit-purchase" className="block text-sm font-medium text-slate-200">
                  Purchase Date
                </label>
                <DateInput
                  id="edit-purchase"
                  value={purchaseDate}
                  onChange={setPurchaseDate}
                  className={inputClass}
                />
                {fieldErrors.purchaseDate && (
                  <p className="mt-1 text-xs text-red-400">{fieldErrors.purchaseDate}</p>
                )}
              </div>

              <div>
                <label htmlFor="edit-warranty" className="block text-sm font-medium text-slate-200">
                  Warranty End Date
                </label>
                <DateInput
                  id="edit-warranty"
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
                <label htmlFor="edit-vendor" className="block text-sm font-medium text-slate-200">
                  Vendor
                </label>
                <input
                  id="edit-vendor"
                  type="text"
                  value={vendor}
                  onChange={(e) => setVendor(e.target.value)}
                  className={inputClass}
                  placeholder="Keep current"
                />
              </div>

              <div>
                <label htmlFor="edit-assigned" className="block text-sm font-medium text-slate-200">
                  Assigned To
                </label>
                <input
                  id="edit-assigned"
                  type="text"
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  className={inputClass}
                  placeholder="Keep current"
                />
              </div>

              <div>
                <label htmlFor="edit-location" className="block text-sm font-medium text-slate-200">
                  Location
                </label>
                <input
                  id="edit-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className={inputClass}
                  placeholder="Keep current"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="edit-last-maint"
                  className="block text-sm font-medium text-slate-200"
                >
                  Last Maintenance Date
                </label>
                <DateInput
                  id="edit-last-maint"
                  value={lastMaintenanceDate}
                  onChange={setLastMaintenanceDate}
                  className={inputClass}
                />
                {fieldErrors.lastMaintenanceDate && (
                  <p className="mt-1 text-xs text-red-400">{fieldErrors.lastMaintenanceDate}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="edit-next-maint"
                  className="block text-sm font-medium text-slate-200"
                >
                  Next Maintenance Date
                </label>
                <DateInput
                  id="edit-next-maint"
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
                {isSubmitting ? 'Updating...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}

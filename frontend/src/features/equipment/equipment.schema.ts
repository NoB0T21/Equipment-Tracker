import { z } from 'zod';

export const EQUIPMENT_CATEGORIES = [
  'ROV',
  'THRUSTER',
  'CAMERA',
  'SENSOR',
  'BATTERY',
  'TETHER',
  'CONTROLLER',
  'OTHER',
] as const;

export const EQUIPMENT_STATUSES = [
  'available',
  'in_use',
  'maintenance',
  'retired',
] as const;

const dateFormat = /^\d{4}-\d{2}-\d{2}$/;

export const createEquipmentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(255, 'Name must be at most 255 characters'),
  description: z
    .string()
    .trim()
    .min(2, 'Description must be at least 2 characters')
    .max(1000, 'Description must be at most 1000 characters')
    .optional(),
  purchaseDate: z.string().regex(dateFormat, 'Use YYYY-MM-DD format'),
  warrantyEndDate: z.string().regex(dateFormat, 'Use YYYY-MM-DD format').optional(),
  vendor: z.string().trim().optional(),
  category: z.enum(EQUIPMENT_CATEGORIES),
  serialNumber: z
    .string()
    .trim()
    .min(3, 'Serial Number must be at least 3 characters')
    .max(255, 'Serial Number must be at most 255 characters'),
  status: z.enum(EQUIPMENT_STATUSES).default('available'),
  assigned_to: z.string().trim().optional(),
  location: z.string().trim().optional(),
  lastMaintenanceDate: z.string().regex(dateFormat, 'Use YYYY-MM-DD format').optional(),
  nextMaintenanceDate: z.string().regex(dateFormat, 'Use YYYY-MM-DD format').optional(),
});

export type CreateEquipmentFormValues = z.infer<typeof createEquipmentSchema>;

export const updateEquipmentSchema = createEquipmentSchema
  .extend({
    status: z.enum(EQUIPMENT_STATUSES),
  })
  .partial();

export type UpdateEquipmentFormValues = z.infer<typeof updateEquipmentSchema>;

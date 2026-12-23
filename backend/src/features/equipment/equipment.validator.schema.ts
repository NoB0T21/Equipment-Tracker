import { object, z } from "zod";

export const createEquipmentSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(255, "Name must be at most 255 characters"),
  description: z.string().min(2, "Description must be at least 2 characters").max(1000, "Description must be at most 1000 characters").optional(),
  purchaseDate: z.coerce.date(),
  warrantyEndDate: z.coerce.date().optional(),
  vendor:z.string().optional(),
  category:z.enum(['ROV', 'THRUSTER', 'CAMERA', 'SENSOR', 'BATTERY', 'TETHER', 'CONTROLLER', 'OTHER']),
  serialNumber:z.string().min(3,"Serial Number must be at least 3 characters").max(255,"Serial Number must be at most 255 characters"),
  status:z.enum(['available', 'in_use', 'maintenance', 'retired']).default('available'),
  assigned_to: z.string().optional(),
  location:z.string().optional(),
  lastMaintenanceDate:z.coerce.date().optional(),
  nextMaintenanceDate:z.coerce.date().optional(),
});
export type createEquipmentBody = z.infer<typeof createEquipmentSchema>;

export const updateEquipmentSchema = createEquipmentSchema
  .extend({
    status: z.enum(['available', 'in_use', 'maintenance', 'retired']),
  })
  .partial();
export type updateEquipmentBody = z.infer<typeof updateEquipmentSchema>;
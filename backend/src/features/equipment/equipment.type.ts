export type EquipmentStatus = 'available' | 'in_use' | 'maintenance' | 'retired';

export type Catogry =
  | 'ROV'
  | 'THRUSTER'
  | 'CAMERA'
  | 'SENSOR'
  | 'BATTERY'
  | 'TETHER'
  | 'CONTROLLER'
  | 'OTHER';

export interface IEquipment {
  name: string;
  description?: string;
  purchaseDate: Date;
  warrantyEndDate?: Date;
  vendor?: string;
  category: Catogry;
  serialNumber: string;
  status?: EquipmentStatus;
  assigned_to?: string;
  location?: string;
  lastMaintenanceDate?: Date;
  nextMaintenanceDate?: Date;
  updated_by?: string
}

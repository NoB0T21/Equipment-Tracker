CREATE TYPE EquipmentStatus AS ENUM ('available', 'in_use', 'maintenance', 'retired');
CREATE TYPE Catogry AS ENUM('ROV', 'THRUSTER', 'CAMERA', 'SENSOR', 'BATTERY', 'TETHER', 'CONTROLLER', 'OTHER')

CREATE TABLE IF NOT EXIST equipment(
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  purchaseDate DATE NOT NULL,
  warrantyEndDate DATE,
  vendor TEXT,
  category Catogry NOT NULL,
  serialNumber VARCHAR(255) UNIQUE NOT NULL,
  status EquipmentStatus DEFAULT 'available',
  assigned_to UUID REFERENCES users(id),
  location TEXT,
  lastMaintenanceDate DATE,
  nextMaintenanceDate DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP,
  updated_by UUID REFERENCES users(id)
);

CREATE INDEX idx_equipment_status ON equipment(status);
CREATE INDEX idx_equipment_assigned_to ON equipment(assigned_to);
CREATE INDEX idx_equipment_location ON equipment(location);
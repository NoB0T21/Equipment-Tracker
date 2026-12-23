import { prisma } from '../../lib/prisma.js';
import type { IEquipment } from './equipment.type.js';

export const addEquipment = async (data: IEquipment) => {
  return prisma.equipment.create({
    data:{
      name: data.name,
      description: data?.description,
      purchaseDate: data.purchaseDate,
      warrantyEndDate: data?.warrantyEndDate,
      vendor: data?.vendor,
      category: data.category,
      serialNumber: data.serialNumber,
      status: data?.status,
      assigned_to: data?.assigned_to,
      location: data?.location,
      lastMaintenanceDate: data?.lastMaintenanceDate,
      nextMaintenanceDate: data?.nextMaintenanceDate,
      updated_by: data.updated_by,
    },
    select: {
      id: true,
      name: true,
    },
  });
};

export const getEquipmentById = async (id: string) => {
  return prisma.equipment.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      description: true,
      purchaseDate: true,
      warrantyEndDate: true,
      vendor: true,
      category: true,
      serialNumber: true,
      status: true,
      assigned_to: true,
      assignedToUser: {
        select: {
          id: true,
          username: true,
        },
      },
      location: true,
      lastMaintenanceDate: true,
      nextMaintenanceDate: true,
      created_at: true,
      updated_at: true,
      deleted_at: true,
      updated_by: true,
      updatedByUser: {
        select: {
          id: true,
          username: true,
        },
      },
    },
  });
};

export const updateEquipmentById = async (id: string, data: Partial<IEquipment>) => {
  return prisma.equipment.update({
    where: { id },
    data,
    select: {
      id: true,
      name: true,
      description: true,
      purchaseDate: true,
      warrantyEndDate: true,
      vendor: true,
      category: true,
      serialNumber: true,
      status: true,
      assigned_to: true,
      location: true,
      lastMaintenanceDate: true,
      nextMaintenanceDate: true,
      created_at: true,
      updated_at: true,
    },
  });
};

export const softDeleteEquipmentById = async (id: string, updatedBy?: string) => {
  const now = new Date();
  return prisma.equipment.update({
    where: { id },
    data: {
      deleted_at: now,
      updated_at: now,
      updated_by: updatedBy,
    },
    select: {
      id: true,
      deleted_at: true,
      updated_at: true,
      updated_by: true,
    },
  });
};

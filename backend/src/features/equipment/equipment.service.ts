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
    },
    select: {
      id: true,
      name: true,
    },
  });
};

'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type BookingState = {
  serviceId: string | null;
  interventionType: 'HOME' | 'GARAGE' | null;
  zoneId: string | null;
  garageId: string | null;
  address: string;
  city: string;
  neighborhood: string;
  contactPhone: string;
  guestName: string;
  notes: string;
  timeSlotId: string | null;
  vehicleId: string | null;
  vehicle: {
    brand: string;
    model: string;
    year: string;
    engine: string;
    registration: string;
    mileage: string;
  };
  problemDescription: string;
  price: number | null;
  set: (partial: Partial<BookingState>) => void;
  reset: () => void;
};

const emptyVehicle = {
  brand: '',
  model: '',
  year: '',
  engine: '',
  registration: '',
  mileage: '',
};

export const useBooking = create<BookingState>()(
  persist(
    (set) => ({
      serviceId: null,
      interventionType: null,
      zoneId: null,
      garageId: null,
      address: '',
      city: '',
      neighborhood: '',
      contactPhone: '',
      guestName: '',
      notes: '',
      timeSlotId: null,
      vehicleId: null,
      vehicle: emptyVehicle,
      problemDescription: '',
      price: null,
      set: (partial) => set(partial),
      reset: () =>
        set({
          serviceId: null,
          interventionType: null,
          zoneId: null,
          garageId: null,
          address: '',
          city: '',
          neighborhood: '',
          contactPhone: '',
          guestName: '',
          notes: '',
          timeSlotId: null,
          vehicleId: null,
          vehicle: emptyVehicle,
          problemDescription: '',
          price: null,
        }),
    }),
    { name: 'bm-booking' },
  ),
);

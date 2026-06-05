export interface Apartment {
  id: string;
  name: string;
  description?: string;
}

export interface PricingCategory {
  label: string;
  pricePerNight: number;
}
export const PRICING_CATEGORIES: PricingCategory[] = [];

export type OwnerType = 'Sociétaire' | 'Famille proche' | 'Ami';
export type AgeGroup = 'Adulte' | '+18 ans Étudiant' | '12-17 ans' | '1-11 ans';

export interface GuestEntry {
  id: string;
  firstName: string;
  lastName: string;
  age: number;
  ownerType: OwnerType;
  ageGroup: AgeGroup;
  checkInDate: Date;
  checkOutDate: Date;
}

export interface PricingOption {
  ownerType: OwnerType;
  ageGroup: AgeGroup;
  pricePerNight: number;
}

export const PRICING_OPTIONS: PricingOption[] = [
  { ownerType: 'Sociétaire', ageGroup: 'Adulte', pricePerNight: 13.30 },
  { ownerType: 'Famille proche', ageGroup: 'Adulte', pricePerNight: 16.50 },
  { ownerType: 'Ami', ageGroup: 'Adulte', pricePerNight: 24.80 },

  { ownerType: 'Sociétaire', ageGroup: '+18 ans Étudiant', pricePerNight: 8.90 },
  { ownerType: 'Famille proche', ageGroup: '+18 ans Étudiant', pricePerNight: 12.10 },
  { ownerType: 'Ami', ageGroup: '+18 ans Étudiant', pricePerNight: 18.20 },

  { ownerType: 'Sociétaire', ageGroup: '12-17 ans', pricePerNight: 6.40 },
  { ownerType: 'Famille proche', ageGroup: '12-17 ans', pricePerNight: 8.40 },
  { ownerType: 'Ami', ageGroup: '12-17 ans', pricePerNight: 11.50 },

  { ownerType: 'Sociétaire', ageGroup: '1-11 ans', pricePerNight: 5.00 },
  { ownerType: 'Famille proche', ageGroup: '1-11 ans', pricePerNight: 6.30 },
  { ownerType: 'Ami', ageGroup: '1-11 ans', pricePerNight: 7.70 }
];

export interface Booking {
  id: string;
  apartmentIds: string[];
  // primary contact for the booking
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  isMember?: boolean;
  // detailed guests list with identity, stay dates, owner type and age group
  guests: GuestEntry[];
  checkInDate: Date;
  checkOutDate: Date;
  // when the booking was created
  createdAt?: Date;
  status: 'confirmed' | 'pending' | 'cancelled';
  totalPrice: number;
  notes?: string;
}

export interface TimeSlot {
  id: string;
  apartmentId: string;
  startDate: Date;
  endDate: Date;
  status: 'available' | 'booked' | 'blocked';
  bookingId?: string;
}

export type CalendarView = 'month' | 'week' | 'apartment';

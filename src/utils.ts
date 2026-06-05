import { format, isWithinInterval, differenceInDays, startOfDay, endOfDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Booking, PRICING_OPTIONS, OwnerType, AgeGroup } from './types';

export const formatDate = (date: Date): string => {
  return format(date, 'dd/MM/yyyy', { locale: fr });
};

export const formatDateShort = (date: Date): string => {
  return format(date, 'dd/MM/yyyy', { locale: fr });
};

export const getPriceFor = (ownerType: OwnerType, ageGroup: AgeGroup): number => {
  const opt = PRICING_OPTIONS.find(o => o.ownerType === ownerType && o.ageGroup === ageGroup);
  return opt ? opt.pricePerNight : 0;
};

export const formatPricingLabel = (ownerType: OwnerType, ageGroup: AgeGroup): string => {
  const price = getPriceFor(ownerType, ageGroup);
  return `${ownerType} / ${ageGroup} / ${price.toFixed(2)}€/nuit`;
};

export const formatMonthYear = (date: Date): string => {
  return format(date, 'MMMM yyyy', { locale: fr });
};

export const formatDayName = (date: Date): string => {
  return format(date, 'EEEE', { locale: fr });
};

export const getDayOfMonth = (date: Date): number => {
  return date.getDate();
};

export const calculateNights = (checkIn: Date, checkOut: Date): number => {
  return Math.max(0, differenceInDays(new Date(checkOut), new Date(checkIn)));
};

export const calculateTotalPrice = (pricePerNight: number, checkIn: Date, checkOut: Date): number => {
  const nights = calculateNights(checkIn, checkOut);
  return nights * pricePerNight;
};

export const isDateInRange = (date: Date, startDate: Date, endDate: Date): boolean => {
  const checkDate = startOfDay(new Date(date));
  const start = startOfDay(new Date(startDate));
  const end = endOfDay(new Date(endDate));
  return isWithinInterval(checkDate, { start, end });
};

export const rangesOverlap = (startA: Date, endA: Date, startB: Date, endB: Date): boolean => {
  const aStart = startOfDay(new Date(startA));
  const aEnd = endOfDay(new Date(endA));
  const bStart = startOfDay(new Date(startB));
  const bEnd = endOfDay(new Date(endB));
  return aStart <= bEnd && bStart <= aEnd;
};

export const bookingsAreInConflict = (bookingA: Booking, bookingB: Booking): boolean => {
  return (
    bookingA.id !== bookingB.id &&
    bookingA.status !== 'cancelled' &&
    bookingB.status !== 'cancelled' &&
    bookingA.apartmentIds.some(id => bookingB.apartmentIds.includes(id)) &&
    rangesOverlap(bookingA.checkInDate, bookingA.checkOutDate, bookingB.checkInDate, bookingB.checkOutDate)
  );
};

export const bookingHasConflict = (booking: Booking, allBookings: Booking[]): boolean => {
  return allBookings.some(b => bookingsAreInConflict(booking, b));
};

export const countBookingsOnDate = (apartmentId: string, date: Date, allBookings: Booking[]): number => {
  const target = startOfDay(new Date(date));
  return allBookings.filter(b =>
    b.apartmentIds.includes(apartmentId) &&
    b.status !== 'cancelled' &&
    isWithinInterval(target, { start: startOfDay(new Date(b.checkInDate)), end: endOfDay(new Date(b.checkOutDate)) })
  ).length;
};

export const getDatesInRange = (startDate: Date, endDate: Date): Date[] => {
  const dates: Date[] = [];
  const current = new Date(startDate);
  
  while (current < endDate) {
    dates.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  
  return dates;
};

export const getMonthDays = (date: Date): (number | null)[] => {
  const year = date.getFullYear();
  const month = date.getMonth();
  
  const firstDay = new Date(year, month, 1);
  const startDate = new Date(firstDay);
  startDate.setDate(startDate.getDate() - firstDay.getDay());
  
  const days: (number | null)[] = [];
  
  for (let i = 0; i < 42; i++) {
    const day = new Date(startDate);
    day.setDate(day.getDate() + i);
    
    if (day.getMonth() === month) {
      days.push(day.getDate());
    } else {
      days.push(null);
    }
  }
  
  return days;
};

export const getStatusColor = (status: string): string => {
  switch (status) {
    case 'confirmed':
      return '#10b981';
    case 'pending':
      return '#f59e0b';
    case 'cancelled':
      return '#ef4444';
    default:
      return '#6b7280';
  }
};

export const getStatusLabel = (status: string): string => {
  switch (status) {
    case 'confirmed':
      return 'Confirmée';
    case 'pending':
      return 'En attente';
    case 'cancelled':
      return 'Annulée';
    default:
      return 'Inconnue';
  }
};

export const getAvailableSlots = (bookings: Booking[], apartmentId: string, startDate: Date, endDate: Date): Date[] => {
  const allDates = getDatesInRange(startDate, endDate);
  const bookedDates = new Set<string>();
  
  bookings.forEach(booking => {
    if (booking.apartmentIds.includes(apartmentId) && booking.status !== 'cancelled') {
      const dates = getDatesInRange(booking.checkInDate, booking.checkOutDate);
      dates.forEach(date => {
        bookedDates.add(formatDateShort(date));
      });
    }
  });
  
  return allDates.filter(date => !bookedDates.has(formatDateShort(date)));
};

export const normalizeNameForId = (value: string): string => {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();
};

export const formatRequestDateForId = (date: Date): string => {
  const normalizedDate = new Date(date);
  const day = String(normalizedDate.getDate()).padStart(2, '0');
  const month = String(normalizedDate.getMonth() + 1).padStart(2, '0');
  const year = normalizedDate.getFullYear();

  return `${day}${month}${year}`;
};

export const getBookingIdBase = (booking: Pick<Booking, 'guestName' | 'createdAt' | 'checkInDate'>): string => {
  const requestDate = booking.createdAt ? new Date(booking.createdAt) : new Date(booking.checkInDate);
  const nameSegment = normalizeNameForId(booking.guestName) || 'reservation';

  return `${formatRequestDateForId(requestDate)}_${nameSegment}`;
};

export const createBookingId = (guestName: string, createdAt: Date, existingBookingIds: string[]): string => {
  const nameSegment = normalizeNameForId(guestName) || 'reservation';
  const baseId = `${formatRequestDateForId(createdAt)}_${nameSegment}`;
  const usedNumbers = existingBookingIds
    .map(id => id.match(new RegExp(`^${baseId}_(\\d+)$`))?.[1])
    .filter((value): value is string => Boolean(value))
    .map(Number);
  const nextNumber = usedNumbers.length > 0 ? Math.max(...usedNumbers) + 1 : 1;

  return `${baseId}_${nextNumber}`;
};

export const getDisplayBookingId = (booking: Booking, allBookings: Booking[] = [booking]): string => {
  const baseId = getBookingIdBase(booking);

  if (new RegExp(`^${baseId}_\\d+$`).test(booking.id)) {
    return booking.id;
  }

  const matchingBookings = allBookings
    .filter(candidate => getBookingIdBase(candidate) === baseId)
    .sort((a, b) => {
      const dateDelta = new Date(a.createdAt || a.checkInDate).getTime() - new Date(b.createdAt || b.checkInDate).getTime();
      return dateDelta || a.id.localeCompare(b.id);
    });
  const usedNumbers = new Set<number>();

  for (const candidate of matchingBookings) {
    const match = candidate.id.match(new RegExp(`^${baseId}_(\\d+)$`));

    if (match) {
      usedNumbers.add(Number(match[1]));
      continue;
    }

    let displayNumber = 1;
    while (usedNumbers.has(displayNumber)) {
      displayNumber += 1;
    }

    if (candidate.id === booking.id) {
      return `${baseId}_${displayNumber}`;
    }

    usedNumbers.add(displayNumber);
  }

  return `${baseId}_1`;
};

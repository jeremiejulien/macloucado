import React from 'react';
import { Booking, Apartment } from '../types';
import { ChevronLeft, ChevronRight, PlusCircle } from 'lucide-react';

interface CalendarProps {
  date: Date;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  bookings: Booking[];
  apartments: Apartment[];
  onDateClick?: (date: Date, apartmentId: string) => void;
  onBookingClick?: (booking: Booking) => void;
  onNewBooking?: () => void;
  onTodayClick?: () => void;
}

interface VisibleBooking {
  booking: Booking;
  startIndex: number;
  span: number;
}

const apartmentOrder = ['Mamie', 'Moulin', 'Sud', 'Nord', 'Chambre gars', 'Tour', 'Chalet'];

const monthLabels = [
  'JANVIER',
  'FÉVRIER',
  'MARS',
  'AVRIL',
  'MAI',
  'JUIN',
  'JUILLET',
  'AOÛT',
  'SEPTEMBRE',
  'OCTOBRE',
  'NOVEMBRE',
  'DÉCEMBRE'
];

const dayLabels = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

const normalizeDate = (value: Date) => {
  const date = new Date(value);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
};

const addDays = (date: Date, days: number) => {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
};

const differenceInDays = (startDate: Date, endDate: Date) => {
  const start = normalizeDate(startDate).getTime();
  const end = normalizeDate(endDate).getTime();
  return Math.round((end - start) / 86400000);
};

const formatLongDate = (date: Date) => {
  return `${dayLabels[date.getDay()]} ${date.getDate()} ${monthLabels[date.getMonth()].toLowerCase()} ${date.getFullYear()}`;
};

const formatMonthTitle = (date: Date) => {
  const monthName = monthLabels[date.getMonth()].toLowerCase();
  return `${monthName.charAt(0).toUpperCase()}${monthName.slice(1)} ${date.getFullYear()}`;
};

const formatIsoDate = (date: Date) => {
  const normalizedDate = normalizeDate(date);
  const year = normalizedDate.getFullYear();
  const month = String(normalizedDate.getMonth() + 1).padStart(2, '0');
  const day = String(normalizedDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getApartmentLabel = (apartment: Apartment) => {
  if (apartment.name === 'Chambre gars') return 'Ch. Gars';
  if (apartment.name === 'Chalet') return 'Chalet Plage';
  return apartment.name;
};

const getSortedApartments = (apartments: Apartment[]) => {
  return [...apartments].sort((a, b) => {
    const aIndex = apartmentOrder.indexOf(a.name);
    const bIndex = apartmentOrder.indexOf(b.name);

    if (aIndex === -1 && bIndex === -1) return a.name.localeCompare(b.name);
    if (aIndex === -1) return 1;
    if (bIndex === -1) return -1;
    return aIndex - bIndex;
  });
};

const getBookingStyle = (booking: Booking): React.CSSProperties => {
  const isPending = booking.status === 'pending';
  const baseColor = isPending ? '#fffbeb' : '#ecfdf5';
  const stripeColor = isPending ? 'rgba(245, 158, 11, 0.08)' : 'rgba(16, 185, 129, 0.08)';
  const borderColor = isPending ? '#f59e0b' : '#10b981';
  const textColor = isPending ? '#92400e' : '#065f46';

  return {
    border: `1px solid ${borderColor}`,
    backgroundImage: `repeating-linear-gradient(135deg, ${baseColor} 0, ${baseColor} 3px, ${stripeColor} 3px, ${stripeColor} 6px)`,
    color: textColor,
    fontWeight: 700
  };
};

const Calendar: React.FC<CalendarProps> = ({
  date,
  onPrevMonth,
  onNextMonth,
  bookings,
  apartments,
  onDateClick,
  onBookingClick,
  onNewBooking,
  onTodayClick
}) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const monthStart = new Date(year, month, 1);
  const nextMonthStart = new Date(year, month + 1, 1);
  const monthDays = Array.from(
    { length: differenceInDays(monthStart, nextMonthStart) },
    (_, index) => addDays(monthStart, index)
  );
  const today = normalizeDate(new Date());
  const sortedApartments = getSortedApartments(apartments);

  const getVisibleBookings = (apartmentId: string): VisibleBooking[] => {
    return bookings
      .filter(booking => booking.status === 'confirmed' && booking.apartmentIds.includes(apartmentId))
      .map(booking => {
        const bookingStart = normalizeDate(new Date(booking.checkInDate));
        const bookingEnd = normalizeDate(new Date(booking.checkOutDate));
        const visibleStart = bookingStart > monthStart ? bookingStart : monthStart;
        const visibleEnd = bookingEnd < nextMonthStart ? bookingEnd : nextMonthStart;

        return {
          booking,
          startIndex: differenceInDays(monthStart, visibleStart),
          span: Math.max(0, differenceInDays(visibleStart, visibleEnd))
        };
      })
      .filter(visibleBooking => visibleBooking.span > 0)
      .sort((a, b) => a.startIndex - b.startIndex);
  };

  const visibleBookingsByApartment = new Map(
    sortedApartments.map(apartment => [apartment.id, getVisibleBookings(apartment.id)])
  );

  const getVisibleBookingAt = (apartmentId: string, dayIndex: number) => {
    return visibleBookingsByApartment.get(apartmentId)?.find(visibleBooking => visibleBooking.startIndex === dayIndex);
  };

  const isCoveredByPreviousBooking = (apartmentId: string, dayIndex: number) => {
    return visibleBookingsByApartment.get(apartmentId)?.some(visibleBooking =>
      visibleBooking.startIndex < dayIndex &&
      visibleBooking.startIndex + visibleBooking.span > dayIndex
    );
  };

  return (
    <section className="card" style={{ display: 'grid', gap: '16px', padding: '20px', overflow: 'hidden' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
          {onTodayClick && (
            <button onClick={onTodayClick} className="btn btn-secondary btn-sm">
              Aujourd'hui
            </button>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
          <button onClick={onPrevMonth} className="btn btn-secondary btn-sm" aria-label="Mois précédent">
            <ChevronLeft size={16} />
          </button>
          <h3 style={{ margin: 0, minWidth: '180px', textAlign: 'center', fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
            {formatMonthTitle(date)}
          </h3>
          <button onClick={onNextMonth} className="btn btn-secondary btn-sm" aria-label="Mois suivant">
            <ChevronRight size={16} />
          </button>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          {onNewBooking && (
            <button onClick={onNewBooking} className="btn btn-primary">
              <PlusCircle size={18} />
              Nouvelle réservation
            </button>
          )}
        </div>
      </div>

      <div style={{ overflowX: 'auto', backgroundColor: 'var(--bg-white)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
        <table
          style={{
            width: '100%',
            minWidth: '960px',
            borderCollapse: 'collapse',
            tableLayout: 'fixed',
            fontFamily: 'inherit',
            color: 'var(--text-primary)'
          }}
        >
          <thead>
            <tr>
              <th
                style={{
                  width: '176px',
                  border: '1px solid var(--border-color)',
                  color: 'var(--primary-dark)',
                  fontSize: '13px',
                  fontWeight: 700,
                  padding: '8px',
                  textAlign: 'center',
                  backgroundColor: '#eff6ff'
                }}
              >
                {' '}
              </th>
              {sortedApartments.map(apartment => (
                <th
                  key={apartment.id}
                  style={{
                    border: '1px solid var(--border-color)',
                    padding: '8px 6px',
                    fontSize: '12px',
                    fontWeight: 700,
                    textAlign: 'center',
                    backgroundColor: '#f9fafb',
                    color: 'var(--text-primary)'
                  }}
                >
                  {getApartmentLabel(apartment)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {monthDays.map((day, dayIndex) => {
              const isWeekend = day.getDay() === 0 || day.getDay() === 6;
              const isToday = normalizeDate(day).getTime() === today.getTime();

              return (
              <tr key={day.toISOString()} style={{ height: '30px' }}>
                <td
                  style={{
                    border: '1px solid var(--border-color)',
                    padding: '6px 8px',
                    fontSize: '12px',
                    lineHeight: 1.2,
                    textAlign: 'right',
                    backgroundColor: isToday ? '#dbeafe' : isWeekend ? '#f3f4f6' : '#ffffff',
                    color: isToday ? 'var(--primary-dark)' : 'var(--text-secondary)',
                    whiteSpace: 'nowrap',
                    fontWeight: isToday || isWeekend ? 700 : 400
                  }}
                >
                  {formatLongDate(day)}
                </td>
                {sortedApartments.map(apartment => {
                  if (isCoveredByPreviousBooking(apartment.id, dayIndex)) return null;

                  const visibleBooking = getVisibleBookingAt(apartment.id, dayIndex);

                  if (visibleBooking) {
                    const { booking, span } = visibleBooking;
                    return (
                      <td
                        key={apartment.id}
                        rowSpan={span}
                        onClick={() => onBookingClick?.(booking)}
                        title={`${booking.guestName} - ${getApartmentLabel(apartment)}`}
                        style={{
                          border: '1px solid var(--border-color)',
                          textAlign: 'center',
                          verticalAlign: 'middle',
                          fontSize: '12px',
                          lineHeight: 1.35,
                          cursor: onBookingClick ? 'pointer' : 'default',
                          ...getBookingStyle(booking)
                        }}
                      >
                        <div>{booking.guestName}</div>
                        <div style={{ fontSize: '10px' }}>({formatIsoDate(new Date(booking.createdAt || booking.checkInDate))})</div>
                      </td>
                    );
                  }

                  return (
                    <td
                      key={apartment.id}
                      onClick={() => onDateClick?.(day, apartment.id)}
                      title={`Créer une réservation - ${getApartmentLabel(apartment)} - ${formatLongDate(day)}`}
                      style={{
                        border: '1px solid var(--border-color)',
                        backgroundColor: isToday ? '#eff6ff' : isWeekend ? '#e5e7eb' : '#f3f4f6',
                        cursor: onDateClick ? 'pointer' : 'default'
                      }}
                    />
                  );
                })}
              </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <td
                colSpan={Math.max(1, sortedApartments.length + 1)}
                style={{
                  borderTop: '1px solid var(--border-color)',
                  padding: '10px 12px',
                  fontSize: '12px',
                  fontWeight: 600,
                  backgroundColor: '#f9fafb',
                  color: 'var(--text-secondary)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '24px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <span>Informations non-contractuelles - Vérifier les grilles de réservation auprès du Secrétaire !</span>
                  <span>[Rappel: Arrivée après 14h / Départ avant 12h]</span>
                </div>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
};

export default Calendar;

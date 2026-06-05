import React from 'react';
import { Booking, Apartment } from '../types';
import { formatDate, calculateNights, getStatusColor, getStatusLabel, bookingsAreInConflict } from '../utils';
import { Eye, Trash2, Edit2, CheckCircle } from 'lucide-react';

interface BookingsListProps {
  bookings: Booking[];
  apartments: Apartment[];
  onViewDetail: (booking: Booking) => void;
  onEdit: (booking: Booking) => void;
  onDelete: (bookingId: string) => void;
  onPrioritize?: (booking: Booking, conflictBookings: Booking[]) => void;
  filterApartmentId?: string;
  filterStatus?: 'all' | 'confirmed' | 'pending' | 'cancelled';
}

interface ConflictGroup {
  id: string;
  bookings: Booking[];
  apartmentIds: string[];
  startDate: Date;
  endDate: Date;
}

const sortByStartDate = (a: Booking, b: Booking) => {
  return new Date(a.checkInDate).getTime() - new Date(b.checkInDate).getTime();
};

const BookingsList: React.FC<BookingsListProps> = ({
  bookings,
  apartments,
  onViewDetail,
  onEdit,
  onDelete,
  onPrioritize,
  filterApartmentId,
  filterStatus = 'all'
}) => {
  let filteredBookings = bookings;

  if (filterApartmentId) {
    filteredBookings = filteredBookings.filter(b => b.apartmentIds.includes(filterApartmentId));
  }

  if (filterStatus !== 'all') {
    filteredBookings = filteredBookings.filter(b => b.status === filterStatus);
  }

  const getApartmentName = (apartmentId: string): string => {
    return apartments.find(a => a.id === apartmentId)?.name || 'Inconnu';
  };

  const getApartmentNames = (apartmentIds: string[]): string => {
    return apartmentIds.map(id => getApartmentName(id)).join(', ');
  };

  const getSharedApartmentIds = (groupBookings: Booking[]) => {
    const apartmentIds = new Set<string>();

    groupBookings.forEach((booking, index) => {
      groupBookings.slice(index + 1).forEach(otherBooking => {
        if (bookingsAreInConflict(booking, otherBooking)) {
          booking.apartmentIds
            .filter(id => otherBooking.apartmentIds.includes(id))
            .forEach(id => apartmentIds.add(id));
        }
      });
    });

    return Array.from(apartmentIds);
  };

  const buildConflictGroups = (sourceBookings: Booking[]): ConflictGroup[] => {
    const activeBookings = sourceBookings.filter(booking => booking.status !== 'cancelled');
    const visited = new Set<string>();
    const groups: ConflictGroup[] = [];

    activeBookings.forEach(booking => {
      if (visited.has(booking.id)) return;

      const groupBookings: Booking[] = [];
      const queue = [booking];
      visited.add(booking.id);

      while (queue.length > 0) {
        const currentBooking = queue.shift()!;
        groupBookings.push(currentBooking);

        activeBookings.forEach(candidate => {
          if (!visited.has(candidate.id) && bookingsAreInConflict(currentBooking, candidate)) {
            visited.add(candidate.id);
            queue.push(candidate);
          }
        });
      }

      if (groupBookings.length > 1) {
        const sortedGroupBookings = [...groupBookings].sort(sortByStartDate);
        groups.push({
          id: `conflict-${groups.length + 1}`,
          bookings: sortedGroupBookings,
          apartmentIds: getSharedApartmentIds(sortedGroupBookings),
          startDate: new Date(Math.min(...sortedGroupBookings.map(b => new Date(b.checkInDate).getTime()))),
          endDate: new Date(Math.max(...sortedGroupBookings.map(b => new Date(b.checkOutDate).getTime())))
        });
      }
    });

    return groups.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
  };

  const conflictGroups = buildConflictGroups(bookings);
  const conflictGroupByBookingId = new Map<string, ConflictGroup>();

  conflictGroups.forEach(group => {
    group.bookings.forEach(booking => {
      conflictGroupByBookingId.set(booking.id, group);
    });
  });

  const filteredBookingIds = new Set(filteredBookings.map(booking => booking.id));
  const visibleConflictGroups = conflictGroups
    .map(group => ({
      group,
      bookings: group.bookings.filter(booking => filteredBookingIds.has(booking.id))
    }))
    .filter(groupData => groupData.bookings.length > 0);
  const nonConflictBookings = filteredBookings
    .filter(booking => !conflictGroupByBookingId.has(booking.id))
    .sort(sortByStartDate);

  const renderBookingRow = (booking: Booking, conflictGroup?: ConflictGroup) => {
    const nights = calculateNights(booking.checkInDate, booking.checkOutDate);
    const conflictIndex = conflictGroup ? conflictGroups.findIndex(group => group.id === conflictGroup.id) + 1 : null;
    const firstConflictBookingId = conflictGroup
      ? [...conflictGroup.bookings].sort((a, b) =>
          new Date(a.createdAt || a.checkInDate).getTime() - new Date(b.createdAt || b.checkInDate).getTime()
        )[0]?.id
      : null;
    const isFirstConflictBooking = booking.id === firstConflictBookingId;

    return (
      <tr
        key={booking.id}
        style={{
          borderBottom: '1px solid #e5e7eb',
          backgroundColor: conflictGroup ? '#fff7ed' : 'transparent'
        }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = conflictGroup ? '#ffedd5' : '#f9fafb')}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = conflictGroup ? '#fff7ed' : 'transparent')}
      >
        <td style={{ padding: '12px', borderLeft: conflictGroup ? '4px solid #ef4444' : 'none' }}>
          <div>
            <p style={{ margin: 0, fontWeight: '600', color: '#1f2937' }}>{booking.guestName}</p>
            <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#6b7280' }}>{booking.guestEmail}</p>
            {isFirstConflictBooking && (
              <span
                className="badge"
                style={{
                  marginTop: '6px',
                  backgroundColor: '#dbeafe',
                  color: '#1d4ed8',
                  padding: '4px 8px',
                  fontSize: '11px'
                }}
              >
                premier
              </span>
            )}
          </div>
        </td>
        <td style={{ padding: '12px' }}>
          <span style={{ fontSize: '13px', fontWeight: '500', color: '#1f2937' }}>
            {getApartmentNames(booking.apartmentIds)}
          </span>
        </td>
        <td style={{ padding: '12px' }}>
          <div style={{ fontSize: '13px', color: '#1f2937' }}>
            <p style={{ margin: 0, fontWeight: '500' }}>{formatDate(new Date(booking.checkInDate))}</p>
            <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#6b7280' }}>
              {'-> '}{formatDate(new Date(booking.checkOutDate))}
            </p>
            <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: '#6b7280' }}>
              {nights} nuit{nights > 1 ? 's' : ''}
            </p>
          </div>
        </td>
        <td style={{ padding: '12px' }}>
          <div style={{ fontSize: '13px', color: '#1f2937' }}>
            <p style={{ margin: 0, fontWeight: '500' }}>{booking.createdAt ? formatDate(new Date(booking.createdAt)) : '-'}</p>
          </div>
        </td>
        <td style={{ padding: '12px' }}>
          <span
            className="badge"
            style={{
              backgroundColor: getStatusColor(booking.status) + '20',
              color: getStatusColor(booking.status),
              padding: '6px 12px',
              fontSize: '12px'
            }}
          >
            {getStatusLabel(booking.status)}
          </span>
        </td>
        <td style={{ padding: '12px', textAlign: 'right' }}>
          <span style={{ fontWeight: '700', color: '#3b82f6', fontSize: '15px' }}>
            {booking.totalPrice}€
          </span>
        </td>
        <td style={{ padding: '12px', textAlign: 'center' }}>
          {conflictGroup ? (
            <span className="badge" style={{ backgroundColor: '#ef444420', color: '#ef4444', padding: '6px 10px', fontSize: '12px' }}>
              Conflit {conflictIndex}
            </span>
          ) : (
            <span style={{ fontSize: '12px', color: '#6b7280' }}>-</span>
          )}
        </td>
        <td style={{ padding: '12px', textAlign: 'center' }}>
          <div style={{ display: 'flex', gap: '4px', justifyContent: 'center', alignItems: 'center' }}>
            <button
              onClick={() => onViewDetail(booking)}
              className="btn btn-secondary btn-sm"
              style={{
                padding: '6px',
                border: 'none',
                background: '#f3f4f6',
                cursor: 'pointer'
              }}
              title="Voir les détails"
            >
              <Eye size={16} style={{ color: '#3b82f6' }} />
            </button>
            {conflictGroup && onPrioritize && (
              <button
                onClick={() => onPrioritize(booking, conflictGroup.bookings)}
                className="btn btn-secondary btn-sm"
                style={{
                  padding: '6px 8px',
                  border: 'none',
                  background: '#f3f4f6',
                  cursor: 'pointer',
                  gap: '4px'
                }}
                title="Faire prendre le dessus"
              >
                <CheckCircle size={16} style={{ color: '#10b981' }} />
                <span style={{ fontSize: '12px', color: '#065f46', fontWeight: '600' }}>Prioriser</span>
              </button>
            )}
            <button
              onClick={() => onEdit(booking)}
              className="btn btn-secondary btn-sm"
              style={{
                padding: '6px',
                border: 'none',
                background: '#f3f4f6',
                cursor: 'pointer'
              }}
              title="Modifier"
            >
              <Edit2 size={16} style={{ color: '#f59e0b' }} />
            </button>
            <button
              onClick={() => {
                if (confirm('Êtes-vous sûr de vouloir supprimer cette réservation ?')) {
                  onDelete(booking.id);
                }
              }}
              className="btn btn-secondary btn-sm"
              style={{
                padding: '6px',
                border: 'none',
                background: '#f3f4f6',
                cursor: 'pointer'
              }}
              title="Supprimer"
            >
              <Trash2 size={16} style={{ color: '#ef4444' }} />
            </button>
          </div>
        </td>
      </tr>
    );
  };

  const renderConflictGroupHeader = (group: ConflictGroup) => {
    const conflictIndex = conflictGroups.findIndex(conflictGroup => conflictGroup.id === group.id) + 1;
    const apartmentIds = group.apartmentIds.length > 0
      ? group.apartmentIds
      : Array.from(new Set(group.bookings.flatMap(booking => booking.apartmentIds)));

    return (
      <tr key={`${group.id}-header`}>
        <td colSpan={8} style={{ padding: '12px', backgroundColor: '#fef2f2', borderTop: '2px solid #ef4444', borderBottom: '1px solid #fecaca' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <strong style={{ color: '#991b1b' }}>
              Conflit {conflictIndex} - {getApartmentNames(apartmentIds)}
            </strong>
            <span style={{ color: '#991b1b', fontSize: '13px' }}>
              {formatDate(group.startDate)} {'->'} {formatDate(group.endDate)} - {group.bookings.length} réservations concernées
            </span>
          </div>
        </td>
      </tr>
    );
  };

  if (filteredBookings.length === 0) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
        <p style={{ margin: 0, color: '#6b7280', fontSize: '14px' }}>
          Aucune réservation trouvée
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: 'bold' }}>
        Réservations ({filteredBookings.length})
      </h3>

      <div style={{ overflowX: 'auto' }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '14px'
        }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
              <th style={{ textAlign: 'left', padding: '12px', fontWeight: '600', color: '#6b7280', fontSize: '12px' }}>PARTICIPANT</th>
              <th style={{ textAlign: 'left', padding: '12px', fontWeight: '600', color: '#6b7280', fontSize: '12px' }}>APPARTEMENT</th>
              <th style={{ textAlign: 'left', padding: '12px', fontWeight: '600', color: '#6b7280', fontSize: '12px' }}>DATES</th>
              <th style={{ textAlign: 'left', padding: '12px', fontWeight: '600', color: '#6b7280', fontSize: '12px' }}>RÉSERVÉ LE</th>
              <th style={{ textAlign: 'left', padding: '12px', fontWeight: '600', color: '#6b7280', fontSize: '12px' }}>STATUT</th>
              <th style={{ textAlign: 'right', padding: '12px', fontWeight: '600', color: '#6b7280', fontSize: '12px' }}>PRIX</th>
              <th style={{ textAlign: 'center', padding: '12px', fontWeight: '600', color: '#6b7280', fontSize: '12px' }}>CONFLIT</th>
              <th style={{ textAlign: 'center', padding: '12px', fontWeight: '600', color: '#6b7280', fontSize: '12px' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {visibleConflictGroups.map(({ group, bookings: visibleBookings }) => (
              <React.Fragment key={group.id}>
                {renderConflictGroupHeader(group)}
                {visibleBookings.map(booking => renderBookingRow(booking, group))}
              </React.Fragment>
            ))}
            {visibleConflictGroups.length > 0 && nonConflictBookings.length > 0 && (
              <tr>
                <td colSpan={8} style={{ padding: '12px', backgroundColor: '#f9fafb', borderTop: '1px solid #e5e7eb', borderBottom: '1px solid #e5e7eb' }}>
                  <strong style={{ color: '#6b7280' }}>Autres réservations</strong>
                </td>
              </tr>
            )}
            {nonConflictBookings.map(booking => renderBookingRow(booking))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BookingsList;

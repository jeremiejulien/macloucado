import React from 'react';
import { Booking, Apartment, GuestEntry } from '../types';
import { formatDate, calculateNights, getStatusLabel, getStatusColor, getPriceFor, formatPricingLabel, getDisplayBookingId } from '../utils';
import { X, Mail, Phone, CheckCircle, XCircle, Star } from 'lucide-react';

interface BookingDetailProps {
  booking: Booking;
  bookings?: Booking[];
  apartments: Apartment[];
  onClose: () => void;
  onApprove: () => void;
  onReject: () => void;
  onPrioritize?: () => void;
  hasConflict?: boolean;
}

const BookingDetail: React.FC<BookingDetailProps> = ({
  booking,
  bookings = [booking],
  apartments,
  onClose,
  onApprove,
  onReject,
  onPrioritize,
  hasConflict = false
}) => {
  const nights = calculateNights(booking.checkInDate, booking.checkOutDate);
  const displayBookingId = getDisplayBookingId(booking, bookings);
  const canPrioritize = hasConflict && onPrioritize;

  const getGuestName = (guest: GuestEntry, index: number) => {
    const fullName = [guest.firstName, guest.lastName].filter(Boolean).join(' ');
    return fullName || (index === 0 ? booking.guestName : `Participant ${index + 1}`);
  };

  const getGuestCheckInDate = (guest: GuestEntry) => {
    return new Date(guest.checkInDate || booking.checkInDate);
  };

  const getGuestCheckOutDate = (guest: GuestEntry) => {
    return new Date(guest.checkOutDate || booking.checkOutDate);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ padding: '24px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold' }}>Review de la réservation</h2>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
          >
            <X size={24} />
          </button>
        </div>

        <div style={{ padding: '24px' }}>
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>
                  {booking.apartmentIds.map(id => apartments.find(a => a.id === id)?.name || 'Inconnu').join(', ')}
                </h3>
                <p style={{ margin: '4px 0 0 0', color: '#6b7280', fontSize: '14px' }}>
                  Appartements sélectionnés
                </p>
              </div>
              <span
                className="badge"
                style={{
                  backgroundColor: getStatusColor(booking.status) + '20',
                  color: getStatusColor(booking.status),
                  padding: '6px 12px'
                }}
              >
                {getStatusLabel(booking.status)}
              </span>
            </div>
            <p style={{ margin: 0, color: '#6b7280', fontSize: '14px' }}>
              ID: {displayBookingId}
            </p>
          </div>

          <div style={{ backgroundColor: '#f9fafb', padding: '16px', borderRadius: '8px', marginBottom: '24px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <p style={{ margin: 0, fontSize: '12px', color: '#6b7280', fontWeight: '600' }}>ARRIVÉE</p>
                <p style={{ margin: '4px 0 0 0', fontSize: '16px', fontWeight: 'bold' }}>
                  {formatDate(new Date(booking.checkInDate))}
                </p>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: '12px', color: '#6b7280', fontWeight: '600' }}>DÉPART</p>
                <p style={{ margin: '4px 0 0 0', fontSize: '16px', fontWeight: 'bold' }}>
                  {formatDate(new Date(booking.checkOutDate))}
                </p>
              </div>
            </div>
            <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #e5e7eb' }}>
              <p style={{ margin: 0, color: '#6b7280', fontSize: '14px' }}>
                <strong style={{ color: '#1f2937' }}>{nights}</strong> nuit{nights > 1 ? 's' : ''}
              </p>
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>CONTACT PRINCIPAL</h4>
            <div style={{ display: 'grid', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {booking.isMember && (
                  <span
                    className="badge"
                    style={{
                      backgroundColor: '#dbeafe',
                      color: '#1d4ed8',
                      padding: '4px 8px',
                      fontSize: '11px'
                    }}
                  >
                    Sociétaire
                  </span>
                )}
                <span style={{ fontWeight: 'bold' }}>{booking.guestName}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#6b7280' }}>
                <Mail size={16} />
                <a href={`mailto:${booking.guestEmail}`} style={{ color: '#3b82f6', textDecoration: 'none' }}>
                  {booking.guestEmail}
                </a>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#6b7280' }}>
                <Phone size={16} />
                <a href={`tel:${booking.guestPhone}`} style={{ color: '#3b82f6', textDecoration: 'none' }}>
                  {booking.guestPhone}
                </a>
              </div>
              <p style={{ margin: 0, color: '#6b7280', fontSize: '14px' }}>
                <strong style={{ color: '#1f2937' }}>{booking.guests.length}</strong> participant{booking.guests.length > 1 ? 's' : ''}
              </p>
            </div>
          </div>

          <div style={{ backgroundColor: '#f0f9ff', padding: '16px', borderRadius: '8px', marginBottom: '24px' }}>
            <div style={{ marginBottom: '12px' }}>
              <p style={{ margin: 0, fontSize: '12px', color: '#6b7280', fontWeight: '600' }}>DÉTAILS PARTICIPANTS</p>
            </div>
            <div style={{ display: 'grid', gap: '12px', paddingTop: '8px', borderTop: '1px solid #e0f2fe' }}>
              {booking.guests.map((guest, index) => {
                const guestCheckInDate = getGuestCheckInDate(guest);
                const guestCheckOutDate = getGuestCheckOutDate(guest);
                const guestNights = calculateNights(guestCheckInDate, guestCheckOutDate);
                const perNight = getPriceFor(guest.ownerType, guest.ageGroup);
                const ageLabel = typeof guest.age === 'number' ? `${guest.age} ans` : 'Âge non renseigné';

                return (
                  <div key={guest.id || index} style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', alignItems: 'start' }}>
                    <div style={{ fontSize: '14px', color: '#1f2937' }}>
                      <div style={{ fontWeight: '700' }}>{getGuestName(guest, index)}</div>
                      <div style={{ marginTop: '4px', color: '#6b7280' }}>
                        {ageLabel} - {formatPricingLabel(guest.ownerType, guest.ageGroup)}
                      </div>
                      <div style={{ marginTop: '4px', color: '#6b7280' }}>
                        {formatDate(guestCheckInDate)} {'->'} {formatDate(guestCheckOutDate)} - {guestNights} nuit{guestNights > 1 ? 's' : ''}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', color: '#6b7280', whiteSpace: 'nowrap' }}>
                      <div>{perNight.toFixed(2)}€/nuit</div>
                      <div style={{ fontWeight: '700', color: '#3b82f6' }}>{(perNight * guestNights).toFixed(2)}€</div>
                    </div>
                  </div>
                );
              })}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #e5f6ff' }}>
                <div style={{ fontSize: '14px', color: '#6b7280' }}>TOTAL</div>
                <div style={{ fontWeight: '700', color: '#3b82f6' }}>{booking.totalPrice.toFixed(2)}€</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: canPrioritize ? 'repeat(3, minmax(0, 1fr))' : '1fr 1fr', gap: '12px' }}>
            <button
              className="btn btn-primary"
              onClick={onApprove}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <CheckCircle size={16} />
              Approuver
            </button>
            {canPrioritize && (
              <button
                className="btn btn-secondary"
                onClick={onPrioritize}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                <Star size={16} />
                Prioriser
              </button>
            )}
            <button
              className="btn btn-danger"
              onClick={onReject}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <XCircle size={16} />
              Refuser
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingDetail;

import React from 'react';
import { Apartment, Booking } from '../types';
import { Home } from 'lucide-react';

interface ApartmentCardProps {
  apartment: Apartment;
  bookings: Booking[];
  onSelect: (apartmentId: string) => void;
  onNewBooking: (apartmentId: string) => void;
  isSelected?: boolean;
}

const ApartmentCard: React.FC<ApartmentCardProps> = ({
  apartment,
  bookings,
  onSelect,
  onNewBooking,
  isSelected
}) => {
  const apartmentBookings = bookings.filter(b => b.apartmentIds.includes(apartment.id) && b.status !== 'cancelled');
  const occupancyRate = apartmentBookings.length > 0 ? (apartmentBookings.length / 30 * 100) : 0;

  return (
    <div 
      className="card"
      style={{
        cursor: 'pointer',
        borderWidth: isSelected ? '2px' : '1px',
        borderColor: isSelected ? '#3b82f6' : '#e5e7eb',
        backgroundColor: isSelected ? '#f0f9ff' : '#ffffff'
      }}
      onClick={() => onSelect(apartment.id)}
    >
      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', marginBottom: '8px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#1f2937' }}>
            {apartment.name}
          </h3>
          <Home size={20} style={{ color: '#6b7280' }} />
        </div>
        {apartment.description && (
          <p style={{ margin: 0, fontSize: '12px', color: '#6b7280', lineHeight: '1.4' }}>
            {apartment.description}
          </p>
        )}
      </div>

      <div style={{ marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #e5e7eb' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <span style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
            TAUX D'OCCUPATION
          </span>
          <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#1f2937' }}>
            {Math.round(occupancyRate)}%
          </span>
        </div>
        <div style={{
          width: '100%',
          height: '6px',
          backgroundColor: '#e5e7eb',
          borderRadius: '3px',
          overflow: 'hidden'
        }}>
          <div
            style={{
              height: '100%',
              backgroundColor: occupancyRate > 70 ? '#10b981' : occupancyRate > 40 ? '#f59e0b' : '#3b82f6',
              width: `${occupancyRate}%`,
              transition: 'width 0.3s ease'
            }}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelect(apartment.id);
          }}
          className="btn btn-secondary btn-sm"
          style={{ width: '100%', justifyContent: 'center', fontSize: '13px' }}
        >
          Afficher
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onNewBooking(apartment.id);
          }}
          className="btn btn-primary btn-sm"
          style={{ width: '100%', justifyContent: 'center', fontSize: '13px' }}
        >
          Réserver
        </button>
      </div>
    </div>
  );
};

export default ApartmentCard;

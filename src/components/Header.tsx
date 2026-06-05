import React from 'react';
import { Calendar } from 'lucide-react';

interface HeaderProps {
  currentView: 'bookings' | 'calendar';
  onViewChange: (view: 'bookings' | 'calendar') => void;
  bookingsCount: number;
}

const Header: React.FC<HeaderProps> = ({ currentView, onViewChange, bookingsCount }) => {
  return (
    <header style={{
      backgroundColor: '#ffffff',
      borderBottom: '1px solid #e5e7eb',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div className="container" style={{ padding: '16px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              backgroundColor: '#3b82f6',
              color: 'white',
              padding: '8px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Calendar size={20} />
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold', color: '#1f2937' }}>
                Ma Cloucado
              </h1>
              <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#6b7280' }}>
                Bulletin de réservation
              </p>
            </div>
          </div>

          <nav style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => onViewChange('bookings')}
              className={currentView === 'bookings' ? 'btn btn-primary' : 'btn btn-secondary'}
              style={{
                padding: '10px 16px',
                borderRadius: '6px',
                fontWeight: '500',
                fontSize: '14px',
                position: 'relative'
              }}
            >
              Admin réservations
              {bookingsCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-8px',
                  right: '-8px',
                  backgroundColor: '#ef4444',
                  color: 'white',
                  borderRadius: '50%',
                  width: '24px',
                  height: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  {bookingsCount}
                </span>
              )}
            </button>
            <button
              onClick={() => onViewChange('calendar')}
              className={currentView === 'calendar' ? 'btn btn-primary' : 'btn btn-secondary'}
              style={{
                padding: '10px 16px',
                borderRadius: '6px',
                fontWeight: '500',
                fontSize: '14px'
              }}
            >
              Calendrier visiteurs
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;

import React, { useState, useEffect } from 'react';
import {
  Header,
  Calendar,
  BookingsList,
  BookingForm,
  BookingDetail
} from './components';
import { Apartment, Booking } from './types';
import { INITIAL_APARTMENTS, INITIAL_BOOKINGS } from './data';
import { bookingHasConflict, bookingsAreInConflict } from './utils';
import { PlusCircle } from 'lucide-react';

type ViewType = 'bookings' | 'calendar';
type ModalType = 'booking-form' | 'booking-detail' | null;

interface ModalState {
  type: ModalType;
  bookingId?: string;
  apartmentId?: string;
}

const normalizeConflictingBookingStatuses = (bookings: Booking[]): Booking[] => {
  return bookings.map(booking => (
    booking.status === 'confirmed' && bookingHasConflict(booking, bookings)
      ? { ...booking, status: 'pending' }
      : booking
  ));
};

const mergeMissingInitialBookings = (savedBookings: Booking[]): Booking[] => {
  const savedBookingIds = new Set(savedBookings.map(booking => booking.id));
  return [
    ...savedBookings,
    ...INITIAL_BOOKINGS.filter(booking => !savedBookingIds.has(booking.id))
  ];
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>('calendar');
  const [apartments, setApartments] = useState<Apartment[]>(INITIAL_APARTMENTS);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [modal, setModal] = useState<ModalState>({ type: null });
  const [filterStatus, setFilterStatus] = useState<'all' | 'confirmed' | 'pending' | 'cancelled'>('all');
  const [hasLoadedStorage, setHasLoadedStorage] = useState(false);

  // Sauvegarde dans localStorage
  useEffect(() => {
    if (!hasLoadedStorage) return;
    localStorage.setItem('apartments', JSON.stringify(apartments));
  }, [apartments, hasLoadedStorage]);

  useEffect(() => {
    if (!hasLoadedStorage) return;
    localStorage.setItem('bookings', JSON.stringify(bookings));
  }, [bookings, hasLoadedStorage]);

  // Chargement depuis localStorage
  useEffect(() => {
    const savedApartments = localStorage.getItem('apartments');
    const savedBookings = localStorage.getItem('bookings');

    if (savedApartments) {
      try {
        setApartments(JSON.parse(savedApartments));
      } catch (e) {
        console.error('Erreur chargement appartements:', e);
      }
    }

    if (savedBookings) {
      try {
        setBookings(normalizeConflictingBookingStatuses(mergeMissingInitialBookings(JSON.parse(savedBookings))));
      } catch (e) {
        console.error('Erreur chargement réservations:', e);
      }
    }
    setHasLoadedStorage(true);
  }, []);

  const handleCreateBooking = (booking: Booking) => {
    setBookings(prev => {
      const existing = prev.findIndex(b => b.id === booking.id);
      let updatedBookings: Booking[];

      if (existing >= 0) {
        updatedBookings = [...prev];
        updatedBookings[existing] = booking;
      } else {
        updatedBookings = [...prev, booking];
      }

      return normalizeConflictingBookingStatuses(updatedBookings);
    });
    setModal({ type: null });
  };

  const handleDeleteBooking = (bookingId: string) => {
    setBookings(prev => prev.filter(b => b.id !== bookingId));
    setModal({ type: null });
  };

  const handleReviewBooking = (bookingId: string, status: Booking['status']) => {
    const updatedBookings = bookings.map(booking => (
      booking.id === bookingId ? { ...booking, status } : booking
    ));
    const reviewedBooking = updatedBookings.find(booking => booking.id === bookingId);

    if (status === 'confirmed' && reviewedBooking && bookingHasConflict(reviewedBooking, updatedBookings)) {
      alert('Cette réservation est en conflit. Utilisez l’action Prioriser pour la confirmer et refuser les autres réservations du conflit.');
      return;
    }

    setBookings(normalizeConflictingBookingStatuses(updatedBookings));
    setModal({ type: null });
  };

  const handlePrioritizeBooking = (bookingId: string, conflictBookingIds?: string[]) => {
    const winningBooking = bookings.find(booking => booking.id === bookingId);
    if (!winningBooking) return;

    const losingBookingIds = new Set(
      (conflictBookingIds || bookings
        .filter(booking => bookingsAreInConflict(winningBooking, booking))
        .map(booking => booking.id))
        .filter(id => id !== bookingId)
    );

    if (losingBookingIds.size === 0) {
      handleReviewBooking(bookingId, 'confirmed');
      return;
    }

    if (!confirm('Cette action confirmera cette réservation et refusera les autres réservations du conflit. Continuer ?')) {
      return;
    }

    const updatedBookings = bookings.map(booking => {
      if (booking.id === bookingId) {
        return { ...booking, status: 'confirmed' as const };
      }

      if (losingBookingIds.has(booking.id)) {
        return { ...booking, status: 'cancelled' as const };
      }

      return booking;
    });

    setBookings(normalizeConflictingBookingStatuses(updatedBookings));
    setModal({ type: null });
  };

  const handleOpenBookingForm = (apartmentId?: string) => {
    setModal({ type: 'booking-form', apartmentId });
  };

  const handleOpenBookingDetail = (booking: Booking) => {
    setModal({ type: 'booking-detail', bookingId: booking.id });
  };

  const handleEditBooking = (booking: Booking) => {
    setModal({ type: 'booking-form', bookingId: booking.id });
  };

  const getModalBooking = (): Booking | undefined => {
    if (modal.bookingId) {
      return bookings.find(b => b.id === modal.bookingId);
    }
    return undefined;
  };

  const pendingBookings = bookings.filter(b => b.status === 'pending');

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <Header
        currentView={currentView}
        onViewChange={setCurrentView}
        bookingsCount={pendingBookings.length}
      />

      <main style={{ paddingTop: '24px', paddingBottom: '40px' }}>
        <div className="container">
          {/* RÉSERVATIONS */}
          {currentView === 'bookings' && (
            <div>
              <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold' }}>
                  Administration des réservations
                </h2>
                <button
                  onClick={() => handleOpenBookingForm()}
                  className="btn btn-primary"
                >
                  <PlusCircle size={18} />
                  Nouvelle réservation
                </button>
              </div>

              <div style={{ marginBottom: '20px', display: 'flex', gap: '8px' }}>
                {(['all', 'pending', 'confirmed'] as const).map(status => (
                  <button
                    key={status}
                    onClick={() => setFilterStatus(status)}
                    className={filterStatus === status ? 'btn btn-primary' : 'btn btn-secondary'}
                    style={{ fontSize: '13px' }}
                  >
                    {status === 'all' ? 'Toutes' : status === 'pending' ? 'En attente' : 'Confirmées'}
                  </button>
                ))}
              </div>

              <BookingsList
                bookings={bookings}
                apartments={apartments}
                onViewDetail={handleOpenBookingDetail}
                onEdit={handleEditBooking}
                onDelete={handleDeleteBooking}
                onPrioritize={(booking, conflictBookings) =>
                  handlePrioritizeBooking(booking.id, conflictBookings.map(conflictBooking => conflictBooking.id))
                }
                filterStatus={filterStatus}
              />
            </div>
          )}

          {/* CALENDRIER */}
          {currentView === 'calendar' && (
            <div>
              <Calendar
                date={currentMonth}
                onPrevMonth={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                onNextMonth={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                bookings={bookings}
                apartments={apartments}
                onDateClick={(_date, apartmentId) => {
                  setModal({ type: 'booking-form', apartmentId });
                }}
                onBookingClick={handleOpenBookingDetail}
                onNewBooking={() => handleOpenBookingForm()}
                onTodayClick={() => setCurrentMonth(new Date())}
              />
            </div>
          )}
        </div>
      </main>

      {/* MODALES */}
      {modal.type === 'booking-form' && (
        <BookingForm
          apartments={apartments}
          defaultApartmentId={modal.apartmentId}
          existingBooking={getModalBooking()}
          existingBookingIds={bookings.map(booking => booking.id)}
          onSubmit={handleCreateBooking}
          onCancel={() => setModal({ type: null })}
        />
      )}

      {modal.type === 'booking-detail' && getModalBooking() && (
        <BookingDetail
          booking={getModalBooking()!}
          bookings={bookings}
          apartments={apartments}
          onClose={() => setModal({ type: null })}
          onApprove={() => handleReviewBooking(getModalBooking()!.id, 'confirmed')}
          onReject={() => handleReviewBooking(getModalBooking()!.id, 'cancelled')}
          onPrioritize={() => handlePrioritizeBooking(getModalBooking()!.id)}
          hasConflict={bookingHasConflict(getModalBooking()!, bookings)}
        />
      )}
    </div>
  );
};

export default App;

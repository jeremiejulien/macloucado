import React, { useEffect, useRef, useState } from 'react';
import { Booking, Apartment, GuestEntry, OwnerType, AgeGroup, PRICING_OPTIONS } from '../types';
import { calculateNights, getPriceFor, formatPricingLabel, createBookingId } from '../utils';
import { X } from 'lucide-react';

interface BookingFormProps {
  apartments: Apartment[];
  existingBooking?: Booking;
  existingBookingIds?: string[];
  defaultApartmentId?: string;
  onSubmit: (booking: Booking) => void;
  onCancel: () => void;
  blockedDates?: Date[];
}

type GuestFormEntry = Omit<GuestEntry, 'age' | 'checkInDate' | 'checkOutDate'> & {
  age: string;
  checkInDate: string;
  checkOutDate: string;
};

const createGuestId = () => `g-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const formatDateForInput = (date: Date) => {
  const normalizedDate = new Date(date);
  if (Number.isNaN(normalizedDate.getTime())) return '';

  const year = normalizedDate.getFullYear();
  const month = String(normalizedDate.getMonth() + 1).padStart(2, '0');
  const day = String(normalizedDate.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const parseInputDate = (value: string) => {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const isValidDateInput = (value: string) => {
  if (!value) return false;
  return !Number.isNaN(parseInputDate(value).getTime());
};

const splitFullName = (fullName: string) => {
  const [firstName = '', ...lastNameParts] = fullName.trim().split(/\s+/).filter(Boolean);
  return { firstName, lastName: lastNameParts.join(' ') };
};

const createGuestFormEntry = (
  checkInDate: string,
  checkOutDate: string,
  guest?: Partial<GuestEntry>,
  fallbackFullName = ''
): GuestFormEntry => {
  const fallbackName = splitFullName(fallbackFullName);

  return {
    id: guest?.id || createGuestId(),
    firstName: guest?.firstName || fallbackName.firstName,
    lastName: guest?.lastName || fallbackName.lastName,
    age: typeof guest?.age === 'number' ? String(guest.age) : '',
    ownerType: guest?.ownerType || 'Sociétaire',
    ageGroup: guest?.ageGroup || 'Adulte',
    checkInDate: guest?.checkInDate ? formatDateForInput(new Date(guest.checkInDate)) : checkInDate,
    checkOutDate: guest?.checkOutDate ? formatDateForInput(new Date(guest.checkOutDate)) : checkOutDate
  };
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px',
  border: '1px solid #e5e7eb',
  borderRadius: '6px',
  fontSize: '14px'
};

const compactInputStyle: React.CSSProperties = {
  padding: '8px',
  border: '1px solid #e5e7eb',
  borderRadius: '6px',
  fontSize: '13px',
  minWidth: 0
};

const pricingOwnerTypes = Array.from(new Set(PRICING_OPTIONS.map(option => option.ownerType)));
const pricingAgeGroups = Array.from(new Set(PRICING_OPTIONS.map(option => option.ageGroup)));

const getPricingOption = (ownerType: OwnerType, ageGroup: AgeGroup) => {
  return PRICING_OPTIONS.find(option => option.ownerType === ownerType && option.ageGroup === ageGroup);
};

const getPricingOwnerTypeLabel = (ownerType: OwnerType) => {
  return ownerType === 'Famille proche' ? 'Famille proche*' : ownerType;
};

const BookingForm: React.FC<BookingFormProps> = ({
  apartments,
  existingBooking,
  existingBookingIds = [],
  defaultApartmentId,
  onSubmit,
  onCancel
}) => {
  const initialCheckInDate = existingBooking ? formatDateForInput(new Date(existingBooking.checkInDate)) : '';
  const initialCheckOutDate = existingBooking ? formatDateForInput(new Date(existingBooking.checkOutDate)) : '';
  const todayInputValue = formatDateForInput(new Date());

  const [guestName, setGuestName] = useState(existingBooking?.guestName || '');
  const [guestEmail, setGuestEmail] = useState(existingBooking?.guestEmail || '');
  const [guestPhone, setGuestPhone] = useState(existingBooking?.guestPhone || '');
  const [isMember, setIsMember] = useState(existingBooking?.isMember ?? false);
  const [selectedApartmentIds, setSelectedApartmentIds] = useState<string[]>(
    existingBooking?.apartmentIds || (defaultApartmentId ? [defaultApartmentId] : [])
  );
  const [checkInDate, setCheckInDate] = useState(initialCheckInDate);
  const [checkOutDate, setCheckOutDate] = useState(initialCheckOutDate);
  const [guests, setGuests] = useState<GuestFormEntry[]>(
    existingBooking?.guests?.length
      ? existingBooking.guests.map((guest, index) =>
          createGuestFormEntry(
            initialCheckInDate,
            initialCheckOutDate,
            guest,
            index === 0 ? existingBooking.guestName : ''
          )
        )
      : [createGuestFormEntry(initialCheckInDate, initialCheckOutDate)]
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [totalPrice, setTotalPrice] = useState(0);
  const [showPaymentDetails, setShowPaymentDetails] = useState(false);
  const [showPricingDetails, setShowPricingDetails] = useState(false);
  const [pricingTermsAccepted, setPricingTermsAccepted] = useState(false);
  const [accessTermsAccepted, setAccessTermsAccepted] = useState(false);
  const previousBookingDates = useRef({
    checkInDate: initialCheckInDate,
    checkOutDate: initialCheckOutDate
  });

  const updateGuest = (index: number, changes: Partial<GuestFormEntry>) => {
    setGuests(prev => prev.map((guest, guestIndex) => (
      guestIndex === index ? { ...guest, ...changes } : guest
    )));
  };

  const getGuestNights = (guest: GuestFormEntry) => {
    if (!isValidDateInput(guest.checkInDate) || !isValidDateInput(guest.checkOutDate)) return 0;
    return calculateNights(parseInputDate(guest.checkInDate), parseInputDate(guest.checkOutDate));
  };

  const getGuestTotalPrice = (guest: GuestFormEntry) => {
    return getPriceFor(guest.ownerType, guest.ageGroup) * getGuestNights(guest);
  };

  useEffect(() => {
    if (!checkInDate && !checkOutDate) return;

    const previousDates = previousBookingDates.current;

    setGuests(prev => prev.map(guest => ({
      ...guest,
      checkInDate: !guest.checkInDate || guest.checkInDate === previousDates.checkInDate ? checkInDate : guest.checkInDate,
      checkOutDate: !guest.checkOutDate || guest.checkOutDate === previousDates.checkOutDate ? checkOutDate : guest.checkOutDate
    })));

    previousBookingDates.current = { checkInDate, checkOutDate };
  }, [checkInDate, checkOutDate]);

  useEffect(() => {
    setTotalPrice(guests.reduce((sum, guest) => sum + getGuestTotalPrice(guest), 0));
  }, [guests]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!guestName.trim()) newErrors.guestName = 'Le nom est requis';
    if (!guestEmail.trim()) newErrors.guestEmail = 'L\'email est requis';
    if (!/^\S+@\S+\.\S+$/.test(guestEmail)) newErrors.guestEmail = 'Email invalide';
    if (!guestPhone.trim()) newErrors.guestPhone = 'Le téléphone est requis';
    if (!checkInDate) newErrors.checkInDate = 'La date d\'arrivée est requise';
    if (!checkOutDate) newErrors.checkOutDate = 'La date de départ est requise';
    if (selectedApartmentIds.length === 0) newErrors.apartments = 'Sélectionner au moins un appartement';
    if (guests.length === 0) newErrors.guests = 'Ajouter au moins un participant';

    const checkIn = parseInputDate(checkInDate);
    const checkOut = parseInputDate(checkOutDate);

    if (checkInDate && Number.isNaN(checkIn.getTime())) {
      newErrors.checkInDate = 'Date d\'arrivée invalide';
    }
    if (checkOutDate && Number.isNaN(checkOut.getTime())) {
      newErrors.checkOutDate = 'Date de départ invalide';
    }
    if (!newErrors.checkInDate && !newErrors.checkOutDate && checkIn >= checkOut) {
      newErrors.checkOutDate = 'La date de départ doit être après l\'arrivée';
    }
    if (!pricingTermsAccepted) {
      newErrors.pricingTermsAccepted = 'Veuillez confirmer la prise de connaissance des tarifs et de l’acompte';
    }
    if (!accessTermsAccepted) {
      newErrors.accessTermsAccepted = 'Veuillez confirmer l’organisation des clés et codes d’accès';
    }

    guests.forEach((guest, index) => {
      const guestErrors: string[] = [];
      const guestAge = Number(guest.age);
      const guestCheckIn = parseInputDate(guest.checkInDate);
      const guestCheckOut = parseInputDate(guest.checkOutDate);

      if (!guest.firstName.trim()) guestErrors.push('Prénom requis');
      if (!guest.lastName.trim()) guestErrors.push('Nom requis');
      if (guest.age.trim() === '' || Number.isNaN(guestAge) || guestAge < 0 || guestAge > 120 || !Number.isInteger(guestAge)) {
        guestErrors.push('Âge invalide');
      }
      if (!isValidDateInput(guest.checkInDate)) guestErrors.push('Arrivée invalide');
      if (!isValidDateInput(guest.checkOutDate)) guestErrors.push('Départ invalide');
      if (
        isValidDateInput(guest.checkInDate) &&
        isValidDateInput(guest.checkOutDate) &&
        guestCheckIn >= guestCheckOut
      ) {
        guestErrors.push('Le départ doit être après l\'arrivée');
      }
      if (
        !newErrors.checkInDate &&
        !newErrors.checkOutDate &&
        isValidDateInput(guest.checkInDate) &&
        isValidDateInput(guest.checkOutDate) &&
        (guestCheckIn < checkIn || guestCheckOut > checkOut)
      ) {
        guestErrors.push('Dates hors réservation');
      }

      if (guestErrors.length > 0) {
        newErrors[`guest-${index}`] = guestErrors.join(' - ');
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    const normalizedGuests: GuestEntry[] = guests.map(guest => ({
      id: guest.id,
      firstName: guest.firstName.trim(),
      lastName: guest.lastName.trim(),
      age: Number(guest.age),
      ownerType: guest.ownerType,
      ageGroup: guest.ageGroup,
      checkInDate: parseInputDate(guest.checkInDate),
      checkOutDate: parseInputDate(guest.checkOutDate)
    }));
    const computedTotalPrice = normalizedGuests.reduce((sum, guest) => {
      const nights = calculateNights(guest.checkInDate, guest.checkOutDate);
      return sum + getPriceFor(guest.ownerType, guest.ageGroup) * nights;
    }, 0);
    const createdAt = existingBooking?.createdAt ? new Date(existingBooking.createdAt) : new Date();

    const booking: Booking = {
      id: existingBooking?.id || createBookingId(guestName, createdAt, existingBookingIds),
      apartmentIds: selectedApartmentIds,
      guestName,
      guestEmail,
      guestPhone,
      isMember,
      guests: normalizedGuests,
      checkInDate: parseInputDate(checkInDate),
      checkOutDate: parseInputDate(checkOutDate),
      createdAt,
      status: existingBooking?.status || 'pending',
      totalPrice: parseFloat(computedTotalPrice.toFixed(2)),
      notes: existingBooking?.notes
    };

    onSubmit(booking);
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ padding: '24px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold' }}>
            {existingBooking ? 'Modifier la réservation' : 'Nouvelle réservation'}
          </h2>
          <button
            onClick={onCancel}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
          <div style={{ marginBottom: '24px' }}>
            <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ margin: 0, fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>
                  Appartements
                </p>
                <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#6b7280' }}>
                  Sélectionnez un ou plusieurs appartements pour cette réservation.
                </p>
              </div>
              <span style={{ fontSize: '12px', color: '#6b7280' }}>
                {selectedApartmentIds.length} sélectionné{selectedApartmentIds.length > 1 ? 's' : ''}
              </span>
            </div>
            {errors.apartments && <p style={{ margin: '0 0 12px 0', color: '#ef4444', fontSize: '12px' }}>{errors.apartments}</p>}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
              {apartments.map((apt) => {
                const selected = selectedApartmentIds.includes(apt.id);
                return (
                  <button
                    key={apt.id}
                    type="button"
                    onClick={() => {
                      setSelectedApartmentIds(prev =>
                        prev.includes(apt.id) ? prev.filter(id => id !== apt.id) : [...prev, apt.id]
                      );
                    }}
                    style={{
                      textAlign: 'left',
                      padding: '16px',
                      borderRadius: '12px',
                      border: selected ? '2px solid #3b82f6' : '1px solid #e5e7eb',
                      backgroundColor: selected ? '#eff6ff' : '#ffffff',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px'
                    }}
                  >
                    <span style={{ fontSize: '14px', fontWeight: '700', color: '#1f2937' }}>{apt.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <fieldset style={{ border: 'none', padding: 0, margin: '0 0 24px 0' }}>
            <legend style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', marginBottom: '12px' }}>CONTACT PRINCIPAL</legend>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px' }}>
                Nom complet
              </label>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                style={{
                  ...inputStyle,
                  border: errors.guestName ? '2px solid #ef4444' : '1px solid #e5e7eb'
                }}
              />
              {errors.guestName && <p style={{ margin: '6px 0 0 0', color: '#ef4444', fontSize: '12px' }}>{errors.guestName}</p>}
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px' }}>
                Email
              </label>
              <input
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                style={{
                  ...inputStyle,
                  border: errors.guestEmail ? '2px solid #ef4444' : '1px solid #e5e7eb'
                }}
              />
              {errors.guestEmail && <p style={{ margin: '6px 0 0 0', color: '#ef4444', fontSize: '12px' }}>{errors.guestEmail}</p>}
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px' }}>
                Téléphone
              </label>
              <input
                type="tel"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                style={{
                  ...inputStyle,
                  border: errors.guestPhone ? '2px solid #ef4444' : '1px solid #e5e7eb'
                }}
              />
              {errors.guestPhone && <p style={{ margin: '6px 0 0 0', color: '#ef4444', fontSize: '12px' }}>{errors.guestPhone}</p>}
            </div>

            <div>
              <p style={{ margin: '0 0 6px 0', fontSize: '14px', fontWeight: '500' }}>
                Le contact principal est-il sociétaire ?
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setIsMember(true)}
                  className={isMember ? 'btn btn-primary' : 'btn btn-secondary'}
                  style={{ justifyContent: 'center', padding: '10px 12px' }}
                >
                  Oui, sociétaire
                </button>
                <button
                  type="button"
                  onClick={() => setIsMember(false)}
                  className={!isMember ? 'btn btn-primary' : 'btn btn-secondary'}
                  style={{ justifyContent: 'center', padding: '10px 12px' }}
                >
                  Non
                </button>
              </div>
              <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: '#6b7280' }}>
                Cette information concerne la personne qui fait la réservation.
              </p>
            </div>
          </fieldset>

          <fieldset style={{ border: 'none', padding: 0, margin: '0 0 24px 0' }}>
            <legend style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', marginBottom: '12px' }}>DATES DE RÉSERVATION</legend>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px' }}>
                  Arrivée
                </label>
                <input
                  type="date"
                  min={todayInputValue}
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  style={{
                    ...inputStyle,
                    border: errors.checkInDate ? '2px solid #ef4444' : '1px solid #e5e7eb'
                  }}
                />
                {errors.checkInDate && <p style={{ margin: '6px 0 0 0', color: '#ef4444', fontSize: '12px' }}>{errors.checkInDate}</p>}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px' }}>
                  Départ
                </label>
                <input
                  type="date"
                  min={checkInDate || todayInputValue}
                  value={checkOutDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  style={{
                    ...inputStyle,
                    border: errors.checkOutDate ? '2px solid #ef4444' : '1px solid #e5e7eb'
                  }}
                />
                {errors.checkOutDate && <p style={{ margin: '6px 0 0 0', color: '#ef4444', fontSize: '12px' }}>{errors.checkOutDate}</p>}
              </div>
            </div>
          </fieldset>

          <fieldset style={{ border: 'none', padding: 0, margin: '0 0 24px 0' }}>
            <legend style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', marginBottom: '12px' }}>PARTICIPANTS</legend>

            {errors.guests && <p style={{ margin: '0 0 12px 0', color: '#ef4444', fontSize: '12px' }}>{errors.guests}</p>}
            <div style={{ display: 'grid', gap: '12px' }}>
              {guests.map((guest, index) => {
                const guestNights = getGuestNights(guest);
                const guestTotalPrice = getGuestTotalPrice(guest);

                return (
                  <div
                    key={guest.id}
                    style={{
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      padding: '12px',
                      display: 'grid',
                      gap: '10px',
                      backgroundColor: '#ffffff'
                    }}
                  >
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '8px' }}>
                      <input
                        type="text"
                        placeholder="Prénom"
                        value={guest.firstName}
                        onChange={(e) => updateGuest(index, { firstName: e.target.value })}
                        style={compactInputStyle}
                      />
                      <input
                        type="text"
                        placeholder="Nom"
                        value={guest.lastName}
                        onChange={(e) => updateGuest(index, { lastName: e.target.value })}
                        style={compactInputStyle}
                      />
                      <input
                        type="number"
                        min="0"
                        max="120"
                        step="1"
                        placeholder="Âge"
                        value={guest.age}
                        onChange={(e) => updateGuest(index, { age: e.target.value })}
                        style={compactInputStyle}
                      />
                      <select
                        value={guest.ownerType}
                        onChange={(e) => updateGuest(index, { ownerType: e.target.value as OwnerType })}
                        style={compactInputStyle}
                      >
                        <option value="Sociétaire">Sociétaire</option>
                        <option value="Famille proche">Famille proche</option>
                        <option value="Ami">Ami</option>
                      </select>
                      <select
                        value={guest.ageGroup}
                        onChange={(e) => updateGuest(index, { ageGroup: e.target.value as AgeGroup })}
                        style={compactInputStyle}
                      >
                        <option value="Adulte">Adulte</option>
                        <option value="+18 ans Étudiant">+18 ans Étudiant</option>
                        <option value="12-17 ans">12-17 ans</option>
                        <option value="1-11 ans">1-11 ans</option>
                      </select>
                      <input
                        type="date"
                        min={checkInDate}
                        max={checkOutDate}
                        value={guest.checkInDate}
                        onChange={(e) => updateGuest(index, { checkInDate: e.target.value })}
                        style={compactInputStyle}
                      />
                      <input
                        type="date"
                        min={guest.checkInDate || checkInDate}
                        max={checkOutDate}
                        value={guest.checkOutDate}
                        onChange={(e) => updateGuest(index, { checkOutDate: e.target.value })}
                        style={compactInputStyle}
                      />
                    </div>

                    {errors[`guest-${index}`] && (
                      <p style={{ margin: 0, color: '#ef4444', fontSize: '12px' }}>
                        {errors[`guest-${index}`]}
                      </p>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>
                        {formatPricingLabel(guest.ownerType, guest.ageGroup)} - {guestNights} nuit{guestNights > 1 ? 's' : ''} - {guestTotalPrice.toFixed(2)}€
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const nextGuests = guests.filter((_, guestIndex) => guestIndex !== index);
                          setGuests(nextGuests.length ? nextGuests : [createGuestFormEntry(checkInDate, checkOutDate)]);
                        }}
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '6px 10px', border: 'none', background: '#f3f4f6', cursor: 'pointer' }}
                        title="Supprimer participant"
                      >
                        &times;
                      </button>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => setGuests([...guests, createGuestFormEntry(checkInDate, checkOutDate)])}
                className="btn btn-secondary"
                style={{ marginTop: '4px' }}
              >
                Ajouter un participant
              </button>
            </div>
          </fieldset>

          <div style={{ backgroundColor: '#f0f9ff', padding: '16px', borderRadius: '8px', marginBottom: '24px' }}>
            <div style={{ display: 'grid', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', color: '#6b7280' }}>
                  Prix calculé par présence participant
                </span>
                <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#3b82f6' }}>
                  {totalPrice.toFixed(2)}€
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px', borderTop: '1px solid #dbeafe' }}>
                <span style={{ fontSize: '14px', color: '#6b7280' }}>
                  Acompte
                </span>
                <span style={{ fontSize: '16px', fontWeight: '700', color: '#1f2937' }}>
                  {(totalPrice / 2).toFixed(2)}€
                </span>
              </div>
            </div>
          </div>

          <ul style={{ margin: '-8px 0 24px 18px', padding: 0, color: '#4b5563', fontSize: '12px', lineHeight: 1.5 }}>
            <li>
              Toute réservation non accompagnée de l’acompte correspondant sera considérée comme nulle, sous réserve de régularisation <em>dans les 10 jours</em>.
            </li>
            <li>
              Cet acompte est à verser en même temps que la réservation ci-jointe.{' '}
              <button
                type="button"
                onClick={() => setShowPaymentDetails(true)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: '#2563eb',
                  cursor: 'pointer',
                  padding: 0,
                  font: 'inherit',
                  textDecoration: 'underline'
                }}
              >
                Voir les détails de règlement
              </button>
            </li>
            <li>
              La totalité de cet acompte sera retenue en cas d’annulation en tant qu'avoir. A charge pour la famille empêchée de faire bénéficier une autre famille qui n’aurait pu obtenir satisfaction.
            </li>
          </ul>

          <div style={{ display: 'grid', gap: '10px', margin: '-8px 0 24px 0', color: '#1f2937', fontSize: '13px', lineHeight: 1.45 }}>
            <label style={{ display: 'grid', gridTemplateColumns: '18px 1fr', gap: '10px', alignItems: 'start' }}>
              <input
                type="checkbox"
                checked={pricingTermsAccepted}
                onChange={(e) => setPricingTermsAccepted(e.target.checked)}
                style={{ marginTop: '2px' }}
              />
              <span>
                Je déclare avoir pris connaissance des{' '}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowPricingDetails(true);
                  }}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: '#2563eb',
                    cursor: 'pointer',
                    padding: 0,
                    font: 'inherit',
                    textDecoration: 'underline'
                  }}
                >
                  tarifs fixés
                </button>{' '}
                le 10/12/2025 ; en conséquence de quoi, je verse dès à présent un acompte représentant au moins la moitié du coût total, et m’engage à verser le solde à la fin du séjour.
              </span>
            </label>
            {errors.pricingTermsAccepted && (
              <p style={{ margin: '0 0 0 28px', color: '#ef4444', fontSize: '12px' }}>
                {errors.pricingTermsAccepted}
              </p>
            )}

            <label style={{ display: 'grid', gridTemplateColumns: '18px 1fr', gap: '10px', alignItems: 'start' }}>
              <input
                type="checkbox"
                checked={accessTermsAccepted}
                onChange={(e) => setAccessTermsAccepted(e.target.checked)}
                style={{ marginTop: '2px' }}
              />
              <span>
                IMPORTANT : Aucune possibilité n’étant offerte sur place pour vous ouvrir la propriété, je m’engage à obtenir les clés et codes d’accès à la maison auprès d’un des Sociétaires qui en dispose, avant mon arrivée.
              </span>
            </label>
            {errors.accessTermsAccepted && (
              <p style={{ margin: '0 0 0 28px', color: '#ef4444', fontSize: '12px' }}>
                {errors.accessTermsAccepted}
              </p>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <button
              type="button"
              onClick={onCancel}
              className="btn btn-secondary"
              style={{ width: '100%', justifyContent: 'center' }}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center' }}
            >
              {existingBooking ? 'Modifier' : 'Créer'} la réservation
            </button>
          </div>
        </form>

        {showPricingDetails && (
          <div
            className="modal-overlay"
            style={{ zIndex: 1100 }}
            onClick={() => setShowPricingDetails(false)}
          >
            <div
              className="modal"
              style={{ maxWidth: '720px' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ padding: '20px 24px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>
                  Tarifs des nuitées
                </h3>
                <button
                  type="button"
                  onClick={() => setShowPricingDetails(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                >
                  <X size={22} />
                </button>
              </div>

              <div style={{ padding: '24px' }}>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                        <th style={{ textAlign: 'left', padding: '10px', color: '#6b7280', fontSize: '12px' }}>Catégorie</th>
                        {pricingOwnerTypes.map(ownerType => (
                          <th key={ownerType} style={{ textAlign: 'right', padding: '10px', color: '#6b7280', fontSize: '12px' }}>
                            {getPricingOwnerTypeLabel(ownerType)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {pricingAgeGroups.map(ageGroup => (
                        <tr key={ageGroup} style={{ borderBottom: '1px solid #e5e7eb' }}>
                          <td style={{ padding: '10px', fontWeight: '600', color: '#1f2937' }}>
                            {ageGroup}
                          </td>
                          {pricingOwnerTypes.map(ownerType => {
                            const option = getPricingOption(ownerType, ageGroup);
                            return (
                              <td key={`${ownerType}-${ageGroup}`} style={{ padding: '10px', textAlign: 'right', color: '#1f2937' }}>
                                {option ? `${option.pricePerNight.toFixed(2)}€ / nuit` : '-'}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div style={{ marginTop: '16px', display: 'grid', gap: '10px', color: '#4b5563', fontSize: '12px', lineHeight: 1.5 }}>
                  <p style={{ margin: 0, fontStyle: 'italic' }}>
                    *Il s’agit de ses père, mère, frères et sœurs exclusivement - Les enfants de ces personnes prennent le tarif “AMI”.
                  </p>
                  <ul style={{ margin: 0, paddingLeft: '18px', display: 'grid', gap: '8px' }}>
                    <li>
                      Tarifs (fixées le 10/12/2025, conformément aux résolutions de la 12ème A.G. de la SCI MA CLOUCADO en date du samedi 29 mai 2004 à L’Epine, et de la 33ème A.G. de la SCI MA CLOUCADO du mois de mai 2025)
                    </li>
                    <li>
                      Conformément aux résolutions de l’A.G. du 15/02/2003, une remise de 20% sur ces tarifs sera effectuée par le secrétaire en cas d’utilisation du Chalet de La Plage ou de la Caravane. Cette remise sera déduite du solde du séjour.
                    </li>
                    <li>
                      Toute demande de « privatisation ponctuelle » de Ma Cloucado se fait sous conditions (notamment une priorité absolue données aux demandes de séjours de sociétaires durant congés scolaires, limitation à 20 du nombre d’occupants bénéficiaires, listing des présents avec catégorie…), au tarif de 420€ pour 2 jours + 150€ par journée supplémentaire – Prendre contact avec le Secrétaire avant toute demande.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {showPaymentDetails && (
          <div
            className="modal-overlay"
            style={{ zIndex: 1100 }}
            onClick={() => setShowPaymentDetails(false)}
          >
            <div
              className="modal"
              style={{ maxWidth: '560px' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ padding: '20px 24px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>
                  Détails de règlement
                </h3>
                <button
                  type="button"
                  onClick={() => setShowPaymentDetails(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                >
                  <X size={22} />
                </button>
              </div>

              <div style={{ padding: '24px', display: 'grid', gap: '16px' }}>
                <section style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '16px' }}>
                  <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: '700', color: '#1f2937' }}>
                    Par chèque
                  </h4>
                  <div style={{ display: 'grid', gap: '8px', color: '#4b5563', fontSize: '14px' }}>
                    <p style={{ margin: 0 }}>
                      Ordre du chèque : <strong>À compléter</strong>
                    </p>
                    <p style={{ margin: 0 }}>
                      Adresse postale :
                    </p>
                    <address style={{ fontStyle: 'normal', color: '#1f2937', lineHeight: 1.5 }}>
                      À compléter
                    </address>
                  </div>
                </section>

                <section style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '16px' }}>
                  <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: '700', color: '#1f2937' }}>
                    Par virement
                  </h4>
                  <div style={{ display: 'grid', gap: '8px', color: '#4b5563', fontSize: '14px' }}>
                    <p style={{ margin: 0 }}>
                      Bénéficiaire : <strong>À compléter</strong>
                    </p>
                    <p style={{ margin: 0 }}>
                      IBAN : <strong>À compléter</strong>
                    </p>
                    <p style={{ margin: 0 }}>
                      BIC : <strong>À compléter</strong>
                    </p>
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingForm;

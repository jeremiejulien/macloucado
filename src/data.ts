import { Apartment, Booking } from './types';

export const INITIAL_APARTMENTS: Apartment[] = [
  { id: 'apt-1', name: 'Nord', description: 'Appartement confortable au nord' },
  { id: 'apt-2', name: 'Sud', description: 'Studio chaleureux au sud' },
  { id: 'apt-3', name: 'Mamie', description: 'Grands espaces pour les familles' },
  { id: 'apt-4', name: 'Moulin', description: 'Charme rustique avec confort moderne' },
  { id: 'apt-5', name: 'Chambre gars', description: 'Spacieux et convivial' },
  { id: 'apt-6', name: 'Chalet', description: 'Atmosphère montagnarde authentique' },
  { id: 'apt-7', name: 'Tour', description: 'Vue panoramique depuis la tour' }
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'booking-1',
    apartmentIds: ['apt-1'],
    guestName: 'Jean Dupont',
    guestEmail: 'jean@example.com',
    guestPhone: '+33 6 12 34 56 78',
    isMember: true,
    checkInDate: new Date(2026, 5, 10),
    checkOutDate: new Date(2026, 5, 17),
    createdAt: new Date(2026, 4, 1),
    status: 'pending',
    guests: [
      {
        id: 'g-1',
        firstName: 'Jean',
        lastName: 'Dupont',
        age: 42,
        ownerType: 'Sociétaire',
        ageGroup: 'Adulte',
        checkInDate: new Date(2026, 5, 10),
        checkOutDate: new Date(2026, 5, 17)
      }
    ],
    totalPrice: 93.10,
    notes: 'Client VIP - repérer à l\'arrivée'
  },
  {
    id: 'booking-conflict-demo',
    apartmentIds: ['apt-1'],
    guestName: 'Lucie Bernard',
    guestEmail: 'lucie@example.com',
    guestPhone: '+33 6 22 33 44 55',
    isMember: false,
    checkInDate: new Date(2026, 5, 14),
    checkOutDate: new Date(2026, 5, 18),
    createdAt: new Date(2026, 4, 12),
    status: 'pending',
    guests: [
      {
        id: 'g-conflict-demo',
        firstName: 'Lucie',
        lastName: 'Bernard',
        age: 34,
        ownerType: 'Ami',
        ageGroup: 'Adulte',
        checkInDate: new Date(2026, 5, 14),
        checkOutDate: new Date(2026, 5, 18)
      }
    ],
    totalPrice: 99.20,
    notes: 'Réservation de test en conflit avec Jean Dupont sur Nord'
  },
  {
    id: 'booking-2',
    apartmentIds: ['apt-2','apt-3'],
    guestName: 'Marie Martin',
    guestEmail: 'marie@example.com',
    guestPhone: '+33 6 98 76 54 32',
    isMember: false,
    checkInDate: new Date(2026, 5, 15),
    checkOutDate: new Date(2026, 5, 22),
    createdAt: new Date(2026, 4, 5),
    status: 'confirmed',
    guests: [
      {
        id: 'g-2',
        firstName: 'Marie',
        lastName: 'Martin',
        age: 36,
        ownerType: 'Famille proche',
        ageGroup: 'Adulte',
        checkInDate: new Date(2026, 5, 15),
        checkOutDate: new Date(2026, 5, 22)
      }
    ],
    totalPrice: 115.50
  },
  {
    id: 'booking-3',
    apartmentIds: ['apt-3'],
    guestName: 'Pierre Lefevre',
    guestEmail: 'pierre@example.com',
    guestPhone: '+33 6 11 22 33 44',
    isMember: false,
    checkInDate: new Date(2026, 6, 1),
    checkOutDate: new Date(2026, 6, 8),
    createdAt: new Date(2026, 5, 20),
    status: 'pending',
    guests: [
      {
        id: 'g-3',
        firstName: 'Pierre',
        lastName: 'Lefevre',
        age: 28,
        ownerType: 'Ami',
        ageGroup: 'Adulte',
        checkInDate: new Date(2026, 6, 1),
        checkOutDate: new Date(2026, 6, 8)
      }
    ],
    totalPrice: 173.60
  },
  {
    id: 'booking-conflict-july-camille',
    apartmentIds: ['apt-3'],
    guestName: 'Camille Rousseau',
    guestEmail: 'camille@example.com',
    guestPhone: '+33 6 33 44 55 66',
    isMember: true,
    checkInDate: new Date(2026, 6, 3),
    checkOutDate: new Date(2026, 6, 7),
    createdAt: new Date(2026, 5, 10),
    status: 'pending',
    guests: [
      {
        id: 'g-conflict-july-camille',
        firstName: 'Camille',
        lastName: 'Rousseau',
        age: 31,
        ownerType: 'Famille proche',
        ageGroup: 'Adulte',
        checkInDate: new Date(2026, 6, 3),
        checkOutDate: new Date(2026, 6, 7)
      }
    ],
    totalPrice: 66.00,
    notes: 'Réservation de test en conflit avec Pierre Lefevre sur Mamie'
  },
  {
    id: 'booking-conflict-july-nicolas',
    apartmentIds: ['apt-3'],
    guestName: 'Nicolas Petit',
    guestEmail: 'nicolas@example.com',
    guestPhone: '+33 6 44 55 66 77',
    isMember: false,
    checkInDate: new Date(2026, 6, 5),
    checkOutDate: new Date(2026, 6, 9),
    createdAt: new Date(2026, 5, 12),
    status: 'pending',
    guests: [
      {
        id: 'g-conflict-july-nicolas',
        firstName: 'Nicolas',
        lastName: 'Petit',
        age: 39,
        ownerType: 'Ami',
        ageGroup: 'Adulte',
        checkInDate: new Date(2026, 6, 5),
        checkOutDate: new Date(2026, 6, 9)
      }
    ],
    totalPrice: 99.20,
    notes: 'Réservation de test en conflit avec Pierre Lefevre et Camille Rousseau sur Mamie'
  },
  {
    id: '01062026_clairemoreau_1',
    apartmentIds: ['apt-1'],
    guestName: 'Claire Moreau',
    guestEmail: 'claire.moreau@example.com',
    guestPhone: '+33 6 51 12 34 80',
    isMember: true,
    checkInDate: new Date(2026, 6, 1),
    checkOutDate: new Date(2026, 6, 6),
    createdAt: new Date(2026, 5, 1),
    status: 'confirmed',
    guests: [
      {
        id: 'g-july-claire-moreau',
        firstName: 'Claire',
        lastName: 'Moreau',
        age: 45,
        ownerType: 'Sociétaire',
        ageGroup: 'Adulte',
        checkInDate: new Date(2026, 6, 1),
        checkOutDate: new Date(2026, 6, 6)
      }
    ],
    totalPrice: 66.50
  },
  {
    id: '02062026_alainbertrand_1',
    apartmentIds: ['apt-2'],
    guestName: 'Alain Bertrand',
    guestEmail: 'alain.bertrand@example.com',
    guestPhone: '+33 6 52 23 45 81',
    isMember: false,
    checkInDate: new Date(2026, 6, 2),
    checkOutDate: new Date(2026, 6, 8),
    createdAt: new Date(2026, 5, 2),
    status: 'confirmed',
    guests: [
      {
        id: 'g-july-alain-bertrand',
        firstName: 'Alain',
        lastName: 'Bertrand',
        age: 51,
        ownerType: 'Ami',
        ageGroup: 'Adulte',
        checkInDate: new Date(2026, 6, 2),
        checkOutDate: new Date(2026, 6, 8)
      }
    ],
    totalPrice: 148.80
  },
  {
    id: '03062026_sophiedurand_1',
    apartmentIds: ['apt-4'],
    guestName: 'Sophie Durand',
    guestEmail: 'sophie.durand@example.com',
    guestPhone: '+33 6 53 34 56 82',
    isMember: false,
    checkInDate: new Date(2026, 6, 3),
    checkOutDate: new Date(2026, 6, 10),
    createdAt: new Date(2026, 5, 3),
    status: 'confirmed',
    guests: [
      {
        id: 'g-july-sophie-durand',
        firstName: 'Sophie',
        lastName: 'Durand',
        age: 38,
        ownerType: 'Famille proche',
        ageGroup: 'Adulte',
        checkInDate: new Date(2026, 6, 3),
        checkOutDate: new Date(2026, 6, 10)
      }
    ],
    totalPrice: 115.50
  },
  {
    id: '04062026_hugomercier_1',
    apartmentIds: ['apt-5'],
    guestName: 'Hugo Mercier',
    guestEmail: 'hugo.mercier@example.com',
    guestPhone: '+33 6 54 45 67 83',
    isMember: true,
    checkInDate: new Date(2026, 6, 4),
    checkOutDate: new Date(2026, 6, 7),
    createdAt: new Date(2026, 5, 4),
    status: 'confirmed',
    guests: [
      {
        id: 'g-july-hugo-mercier',
        firstName: 'Hugo',
        lastName: 'Mercier',
        age: 22,
        ownerType: 'Sociétaire',
        ageGroup: '+18 ans Étudiant',
        checkInDate: new Date(2026, 6, 4),
        checkOutDate: new Date(2026, 6, 7)
      }
    ],
    totalPrice: 26.70
  },
  {
    id: '05062026_nathaliegarnier_1',
    apartmentIds: ['apt-6'],
    guestName: 'Nathalie Garnier',
    guestEmail: 'nathalie.garnier@example.com',
    guestPhone: '+33 6 55 56 78 84',
    isMember: false,
    checkInDate: new Date(2026, 6, 5),
    checkOutDate: new Date(2026, 6, 12),
    createdAt: new Date(2026, 5, 5),
    status: 'confirmed',
    guests: [
      {
        id: 'g-july-nathalie-garnier',
        firstName: 'Nathalie',
        lastName: 'Garnier',
        age: 47,
        ownerType: 'Famille proche',
        ageGroup: 'Adulte',
        checkInDate: new Date(2026, 6, 5),
        checkOutDate: new Date(2026, 6, 12)
      }
    ],
    totalPrice: 115.50
  },
  {
    id: '06062026_mathieurobin_1',
    apartmentIds: ['apt-7'],
    guestName: 'Mathieu Robin',
    guestEmail: 'mathieu.robin@example.com',
    guestPhone: '+33 6 56 67 89 85',
    isMember: false,
    checkInDate: new Date(2026, 6, 6),
    checkOutDate: new Date(2026, 6, 13),
    createdAt: new Date(2026, 5, 6),
    status: 'confirmed',
    guests: [
      {
        id: 'g-july-mathieu-robin',
        firstName: 'Mathieu',
        lastName: 'Robin',
        age: 41,
        ownerType: 'Ami',
        ageGroup: 'Adulte',
        checkInDate: new Date(2026, 6, 6),
        checkOutDate: new Date(2026, 6, 13)
      }
    ],
    totalPrice: 173.60
  },
  {
    id: '07062026_elisabethfournier_1',
    apartmentIds: ['apt-3'],
    guestName: 'Elisabeth Fournier',
    guestEmail: 'elisabeth.fournier@example.com',
    guestPhone: '+33 6 57 78 90 86',
    isMember: true,
    checkInDate: new Date(2026, 6, 10),
    checkOutDate: new Date(2026, 6, 17),
    createdAt: new Date(2026, 5, 7),
    status: 'confirmed',
    guests: [
      {
        id: 'g-july-elisabeth-fournier',
        firstName: 'Elisabeth',
        lastName: 'Fournier',
        age: 59,
        ownerType: 'Sociétaire',
        ageGroup: 'Adulte',
        checkInDate: new Date(2026, 6, 10),
        checkOutDate: new Date(2026, 6, 17)
      }
    ],
    totalPrice: 93.10
  },
  {
    id: '08062026_vincentcaron_1',
    apartmentIds: ['apt-1'],
    guestName: 'Vincent Caron',
    guestEmail: 'vincent.caron@example.com',
    guestPhone: '+33 6 58 89 01 87',
    isMember: false,
    checkInDate: new Date(2026, 6, 12),
    checkOutDate: new Date(2026, 6, 19),
    createdAt: new Date(2026, 5, 8),
    status: 'confirmed',
    guests: [
      {
        id: 'g-july-vincent-caron',
        firstName: 'Vincent',
        lastName: 'Caron',
        age: 44,
        ownerType: 'Famille proche',
        ageGroup: 'Adulte',
        checkInDate: new Date(2026, 6, 12),
        checkOutDate: new Date(2026, 6, 19)
      }
    ],
    totalPrice: 115.50
  },
  {
    id: '09062026_laetitiaandre_1',
    apartmentIds: ['apt-2'],
    guestName: 'Laetitia Andre',
    guestEmail: 'laetitia.andre@example.com',
    guestPhone: '+33 6 59 90 12 88',
    isMember: false,
    checkInDate: new Date(2026, 6, 13),
    checkOutDate: new Date(2026, 6, 20),
    createdAt: new Date(2026, 5, 9),
    status: 'confirmed',
    guests: [
      {
        id: 'g-july-laetitia-andre',
        firstName: 'Laetitia',
        lastName: 'Andre',
        age: 35,
        ownerType: 'Ami',
        ageGroup: 'Adulte',
        checkInDate: new Date(2026, 6, 13),
        checkOutDate: new Date(2026, 6, 20)
      }
    ],
    totalPrice: 173.60
  },
  {
    id: '10062026_olivierperrin_1',
    apartmentIds: ['apt-4'],
    guestName: 'Olivier Perrin',
    guestEmail: 'olivier.perrin@example.com',
    guestPhone: '+33 6 60 01 23 89',
    isMember: true,
    checkInDate: new Date(2026, 6, 18),
    checkOutDate: new Date(2026, 6, 25),
    createdAt: new Date(2026, 5, 10),
    status: 'confirmed',
    guests: [
      {
        id: 'g-july-olivier-perrin',
        firstName: 'Olivier',
        lastName: 'Perrin',
        age: 49,
        ownerType: 'Sociétaire',
        ageGroup: 'Adulte',
        checkInDate: new Date(2026, 6, 18),
        checkOutDate: new Date(2026, 6, 25)
      }
    ],
    totalPrice: 93.10
  },
  {
    id: '11062026_sarahchevalier_1',
    apartmentIds: ['apt-6'],
    guestName: 'Sarah Chevalier',
    guestEmail: 'sarah.chevalier@example.com',
    guestPhone: '+33 6 61 12 34 90',
    isMember: false,
    checkInDate: new Date(2026, 6, 20),
    checkOutDate: new Date(2026, 6, 27),
    createdAt: new Date(2026, 5, 11),
    status: 'confirmed',
    guests: [
      {
        id: 'g-july-sarah-chevalier',
        firstName: 'Sarah',
        lastName: 'Chevalier',
        age: 33,
        ownerType: 'Famille proche',
        ageGroup: 'Adulte',
        checkInDate: new Date(2026, 6, 20),
        checkOutDate: new Date(2026, 6, 27)
      }
    ],
    totalPrice: 115.50
  },
  {
    id: '12062026_benoitgirard_1',
    apartmentIds: ['apt-5'],
    guestName: 'Benoit Girard',
    guestEmail: 'benoit.girard@example.com',
    guestPhone: '+33 6 62 23 45 91',
    isMember: false,
    checkInDate: new Date(2026, 6, 22),
    checkOutDate: new Date(2026, 6, 29),
    createdAt: new Date(2026, 5, 12),
    status: 'confirmed',
    guests: [
      {
        id: 'g-july-benoit-girard',
        firstName: 'Benoit',
        lastName: 'Girard',
        age: 40,
        ownerType: 'Ami',
        ageGroup: 'Adulte',
        checkInDate: new Date(2026, 6, 22),
        checkOutDate: new Date(2026, 6, 29)
      }
    ],
    totalPrice: 173.60
  }
];

# 📅 Calendrier de Réservation pour Maison de Vacances

Une application web moderne et complète pour gérer les réservations d'une maison de vacances avec plusieurs appartements.

## 🎯 Fonctionnalités

### 📊 Tableau de Bord
- Vue d'ensemble des réservations (total, en attente, confirmées)
- Calcul du revenu total
- Fiche pour chaque appartement avec taux d'occupation
- Accès rapide aux actions principales

### 📅 Calendrier
- Visualisation mensuelle des réservations
- Vue par appartement ou vue globale
- Code couleur pour les statuts:
  - 🟢 Confirmée (vert)
  - 🟡 En attente (orange)
  - ⚪ Disponible (blanc)
- Clic sur une date pour créer une réservation

### 📋 Gestion des Réservations
- Liste complète de toutes les réservations
- Filtrage par statut (toutes, en attente, confirmées)
- Affichage de tous les détails (dates, prix, invité, notes)
- Modification et suppression faciles

### 🏠 Gestion des Appartements
- 4 appartements pré-configurés avec les détails
- Capacité, prix par nuit, équipements
- Taux d'occupation pour chaque appartement

## 🚀 Installation et Démarrage

### Prérequis
- Node.js 16+ et npm/yarn

### Installation
```bash
# 1. Installer les dépendances
npm install

# 2. Démarrer le serveur de développement
npm run dev

# 3. Ouvrir dans le navigateur
# L'application s'ouvrira automatiquement à http://localhost:5173
```

### Build pour production
```bash
npm run build
```

## 📱 Architecture

### Structure du Projet
```
src/
├── components/          # Composants React
│   ├── Header.tsx      # En-tête avec navigation
│   ├── Calendar.tsx    # Calendrier
│   ├── ApartmentCard.tsx # Fiche appartement
│   ├── BookingsList.tsx # Liste des réservations
│   ├── BookingForm.tsx # Formulaire de réservation
│   └── BookingDetail.tsx # Détails d'une réservation
├── App.tsx             # Composant principal
├── types.ts            # Définitions TypeScript
├── data.ts             # Données initiales
├── utils.ts            # Fonctions utilitaires
└── index.css           # Styles globaux
```

### Technologies Utilisées
- **React 18** - Framework UI
- **TypeScript** - Typage statique
- **Vite** - Build tool rapide
- **date-fns** - Gestion des dates
- **lucide-react** - Icônes
- **CSS3** - Stylisation

## 💾 Données

Les données sont stockées dans le **localStorage** du navigateur:
- Les changements sont sauvegardés automatiquement
- Les données persistent entre les sessions

### Données Initiales
L'application vient avec 4 appartements et 3 réservations d'exemple pour démonstration.

## 📋 Utilisation

### Créer une Réservation
1. Cliquez sur **"Nouvelle réservation"** ou sur un appartement
2. Remplissez les informations de l'invité
3. Sélectionnez les dates d'arrivée et départ
4. Confirmez (le prix total est calculé automatiquement)

### Afficher le Calendrier
1. Allez à l'onglet **"Calendrier"**
2. Sélectionnez un appartement ou visualisez tous
3. Les réservations s'affichent avec code couleur
4. Cliquez sur une date pour créer une nouvelle réservation

### Gérer les Réservations
1. Allez à l'onglet **"Réservations"**
2. Filtrez par statut si nécessaire
3. Cliquez sur une ligne pour voir les détails
4. Utilisez les boutons pour modifier ou supprimer

## 🎨 Personnalisation

### Ajouter des Appartements
Modifiez le fichier `src/data.ts`:
```typescript
export const INITIAL_APARTMENTS: Apartment[] = [
  {
    id: 'apt-5',
    name: 'Nouvel Appartement',
    capacity: 4,
    pricePerNight: 150,
    amenities: ['Wi-Fi', 'Cuisine', ...]
  }
];
```

### Modifier les Couleurs
Les variables CSS sont définies dans `src/index.css`:
```css
:root {
  --primary-color: #3b82f6;
  --secondary-color: #10b981;
  --danger-color: #ef4444;
  /* ... */
}
```

## 📞 Support

Pour toute question ou amélioration, consultez le code source ou modifiez-le selon vos besoins.

## 📄 Licence

Ce projet est fourni tel quel pour usage personnel.

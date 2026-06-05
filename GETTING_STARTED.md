# 🚀 Guide de Démarrage Rapide

## Installation et Lancement

1. **Ouvrir un terminal dans le dossier du projet**

2. **Installer les dépendances:**
```bash
npm install
```

3. **Lancer l'application en développement:**
```bash
npm run dev
```

L'application s'ouvrira automatiquement dans votre navigateur à `http://localhost:5173`

## 📋 Fonctionnalités Principales

### 🏠 Appartements
- **Côte Soleil** - 4 personnes, 150€/nuit, avec balcon et vue
- **Studio Montagne** - 2 personnes, 80€/nuit, petit mais cozy
- **Villa Luxe** - 6 personnes, 250€/nuit, avec piscine
- **Duplex Familial** - 5 personnes, 200€/nuit, jardin et parking

### 📊 Trois Vues Principales

**1. Tableau de Bord**
- Vue d'ensemble des réservations
- Statistiques (total, en attente, confirmées, revenu)
- Fiche de chaque appartement avec taux d'occupation

**2. Réservations**
- Liste complète de toutes les réservations
- Filtrage par statut
- Affichage du nom, email, dates, prix
- Boutons pour afficher, modifier ou supprimer une réservation

**3. Calendrier**
- Visualisation mensuelle
- Sélection par appartement
- Code couleur: Confirmée (vert), En attente (orange), Disponible (blanc)
- Clic sur une date pour créer une réservation

## ✨ Points Clés

✅ **Complètement fonctionnel** - Créez, modifiez, affichez et supprimez des réservations

✅ **Stockage local** - Les données sont sauvegardées automatiquement dans localStorage

✅ **Interface moderne** - Design épuré et responsive avec React + TypeScript

✅ **Calcul automatique** - Le prix total se calcule à partir de la capacité et des dates

✅ **Filtrage avancé** - Filtrez par statut, appartement ou dates

✅ **Données d'exemple** - 4 appartements et 3 réservations pré-configurés

## 🎯 Prochaines Étapes (Optionnelles)

Pour améliorer l'application:
- Ajouter une base de données (MongoDB, PostgreSQL)
- Implémenter un système d'authentification
- Ajouter des paiements en ligne
- Envoyer des emails de confirmation
- Exporter les réservations (PDF, Excel)
- Ajouter des photos des appartements

## 💡 Astuces

- Double-cliquez un prix/date pour l'éditer rapidement
- Utilisez les filtres pour voir seulement les réservations en attente
- Le taux d'occupation vous aide à identifier les périodes creuses
- Les réservations annulées ne bloquent pas les dates

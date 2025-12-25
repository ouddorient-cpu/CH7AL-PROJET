# Hanout Price - Application Web Communautaire

**Hanout Price** est une application web communautaire conçue pour les habitants de Meknès, permettant de partager et comparer les prix des produits dans les commerces de proximité (hanouts).

## 🎯 Objectif

Créer une base de données transparente des prix qui aide la communauté à :
- Trouver les meilleures offres
- Économiser sur les achats quotidiens  
- Contribuer à l'économie locale
- Promouvoir la transparence des prix

## 🚀 Fonctionnalités

### 📸 Gestion des Prix
- **Ajout de prix** avec photo du produit
- **Scanner de code-barres** pour identification rapide
- **Géolocalisation** automatique des commerces
- **Vérification communautaire** des prix

### 🏪 Carte Interactive
- **Carte de Meknès** avec les prix附近
- **Filtres par localisation** et par prix
- **Affichage des hanouts** vérifiés

### 🏆 Système de Gamification
- **Points** pour chaque contribution
- **Badges** de progression (Bronze, Silver, Gold, Platinum)
- **Classement** des meilleurs contributeurs
- **Badges spéciaux** (Explorateur, Photographe, Validateur)

### 👥 Communauté
- **Profils utilisateurs** avec statistiques
- **Système de vérification** par les pairs
- **Historique des contributions**

## 🛠 Architecture Technique

### Frontend
- **Next.js 15** avec App Router
- **TypeScript** pour la sécurité du typage
- **Tailwind CSS** pour le design responsive
- **shadcn/ui** pour les composants UI modernes

### Backend
- **Firebase Firestore** pour la base de données
- **Firebase Authentication** pour la gestion des utilisateurs
- **Firebase Storage** pour le stockage des images
- **Services** TypeScript pour la logique métier

### Design
- **Palette marocaine** : verts et ocres inspirés des souks
- **Interface responsive** pour mobile et desktop
- **Accessibilité** avec composants sémantiques

## 📦 Installation

1. **Cloner le projet**
```bash
git clone <repository-url>
cd hanout-price-web
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Configurer Firebase**
   - Créer un projet Firebase
   - Copier la configuration dans `src/lib/firebase.ts`
   - Configurer les règles de sécurité Firestore

4. **Démarrer le développement**
```bash
npm run dev
```

L'application sera disponible sur `http://localhost:3000`

## 🔧 Configuration Firebase

### Collections Firestore
- `users` : Profils utilisateurs avec points et badges
- `prices` : Prix des produits avec localisation
- `products` : Catalogue des produits
- `hanouts` : Informations sur les commerces
- `contributions` : Historique des contributions

### Règles de sécurité
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Lecture publique des prix
    match /prices/{priceId} {
      allow read: if true;
      allow create: if request.auth != null;
    }
    
    // Profils utilisateurs
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## 🎨 Design System

### Couleurs
- **Primaire** : Vert (`bg-green-600`)
- **Secondaire** : Vert clair (`bg-green-50`)
- **Accent** : Ocre (`bg-orange-600`)
- **Neutre** : Gris (`bg-gray-50`)

### Composants
- **Cards** pour l'affichage des informations
- **Badges** pour les statuts et points
- **Avatar** pour les profils utilisateurs
- **Tabs** pour la navigation

## 📱 Fonctionnalités Mobiles

### Géolocalisation
- **GPS automatique** pour localiser l'utilisateur
- **Permission request** pour l'accès à la position
- **Fallback** sur les coordonnées de Meknès

### Caméra
- **Capture photo** des produits
- **Upload Firebase Storage** avec compression
- **Preview** avant sauvegarde

### Scanner
- **Code-barres** avec reconnaissance automatique
- **Recherche produit** par code-barres
- **Ajout rapide** si produit inexistant

## 🏅 Système de Badges

### Progression
- **Bronze** : 0-49 points
- **Silver** : 50-149 points  
- **Gold** : 150-499 points
- **Platinum** : 500+ points

### Spéciaux
- **Explorer** : Prix dans 5+ villes
- **Photographe** : 10+ photos uploadées
- **Validateur** : 50+ vérifications

## 🚀 Déploiement

### Firebase Hosting
```bash
npm run build
firebase deploy
```

### Variables d'environnement
```bash
FIREBASE_API_KEY=your_api_key
FIREBASE_AUTH_DOMAIN=your_auth_domain
FIREBASE_PROJECT_ID=your_project_id
```

## 🤝 Contribution

### Flux de travail
1. Fork du projet
2. Branche feature (`git checkout -b feature/amazing-feature`)
3. Commit (`git commit -m 'Add amazing feature'`)
4. Push (`git push origin feature/amazing-feature`)
5. Pull Request

### Standards de code
- **TypeScript** strict
- **ESLint** pour la qualité
- **Prettier** pour le formatage
- **Components** réutilisables

## 📊 Analytics

### Métriques suivies
- **Utilisateurs actifs** quotidiens/mensuels
- **Prix ajoutés** par jour
- **Photos uploadées**
- **Scans de code-barres**
- **Engagement** par ville

## 🛡 Sécurité

### Mesures implémentées
- **Firebase Auth** pour l'authentification
- **Security Rules** pour les données
- **Input validation** côté client
- **XSS protection** avec Next.js

## 🌍 Internationalisation

### Langues supportées
- **Français** (langue principale)
- **Arabe** (support RTL prévu)
- **Darija** (marocain dialectal)

## 📞 Support

### Contact
- **Email** : support@hanoutprice.ma
- **GitHub Issues** : pour les bugs
- **Documentation** : `/docs`

---

**Développé avec ❤️ pour la communauté de Meknès**
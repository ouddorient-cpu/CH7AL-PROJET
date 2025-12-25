# Guide de Configuration de l'IA (Genkit)

Ce document explique comment configurer et déployer la fonctionnalité de reconnaissance de produits par IA, qui utilise le framework Genkit de Google.

## 1. Prérequis

- **Projet Firebase** : Vous devez avoir un projet Firebase existant.
- **Plan Blaze** : Pour utiliser les modèles d'IA de Google et déployer des Cloud Functions, votre projet Firebase doit être sur le plan **Blaze (paiement à l'utilisation)**. L'utilisation reste gratuite dans les limites du niveau gratuit de Firebase.
- **Firebase CLI** : Assurez-vous d'avoir installé la Firebase CLI (`npm install -g firebase-tools`).

## 2. Installation des Dépendances

Le code pour le flux de reconnaissance IA se trouve dans `src/ai/product-recognition-flow.ts`. Pour qu'il fonctionne, vous devez installer les dépendances Genkit nécessaires. Exécutez la commande suivante à la racine de votre projet :

```bash
npm install genkit @genkit-ai/google-cloud @genkit-ai/firebase zod
```

## 3. Configuration de votre Environnement Local

Avant de déployer, vous devez vous connecter à votre compte Google Cloud et configurer le projet Firebase localement.

1.  **Connectez-vous à Firebase** :
    ```bash
    firebase login
    ```

2.  **Sélectionnez votre projet Firebase** : Remplacez `<votre-project-id>` par l'ID de votre projet Firebase.
    ```bash
    firebase use <votre-project-id>
    ```

## 4. Déploiement du Flux Genkit

Le flux `recognizeProductFlow` est conçu pour être déployé comme une Firebase Cloud Function. Genkit simplifie ce processus.

1.  **Initialisez Genkit** (si ce n'est pas déjà fait) : Genkit vous posera des questions sur la plateforme de déploiement. Choisissez **Firebase**.
    ```bash
    genkit init
    ```

2.  **Déployez le flux** : Cette commande va analyser votre code, trouver le flux `recognizeProductFlow`, et le déployer en tant que fonction HTTP sur Firebase.
    ```bash
    genkit deploy
    ```

Une fois le déploiement terminé, la console vous donnera l'URL de votre fonction. L'application est déjà configurée pour appeler cette fonction via les Server Actions de Next.js, donc aucune configuration d'URL n'est nécessaire côté client.

## 5. (Optionnel mais Recommandé) Sécurisation de la Fonction

Par défaut, la fonction Cloud déployée par Genkit est publique. Pour une application en production, il est fortement recommandé de la sécuriser pour que seuls les utilisateurs authentifiés de votre application puissent l'appeler.

Vous pouvez le faire depuis la console Google Cloud en modifiant les permissions de la Cloud Function pour exiger une authentification Firebase.

---

Une fois ces étapes terminées, la fonctionnalité de "Reconnaissance IA" dans l'application Android devrait être pleinement opérationnelle.
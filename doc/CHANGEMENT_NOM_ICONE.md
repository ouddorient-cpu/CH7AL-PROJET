# Guide : Changer le Nom et l'Icône de l'App Android

## ✅ Changements Effectués

### 📱 Nom de l'Application : HANOUTI → CH7AL

Les fichiers suivants ont été mis à jour :

1. **capacitor.config.ts** - Nom de l'app Capacitor
   ```typescript
   appName: 'CH7AL'
   ```

2. **android/app/src/main/res/values/strings.xml** - Nom affiché sur Android
   ```xml
   <string name="app_name">CH7AL</string>
   <string name="title_activity_main">CH7AL</string>
   ```

3. **package.json** - Description du projet
   ```json
   "description": "CH7AL - Application de comparaison des prix au Maroc"
   ```

4. **src/app/layout.tsx** - Métadonnées web et SEO
   ```typescript
   title: "CH7AL - Comparaison des prix au Maroc"
   siteName: "CH7AL"
   url: "https://ch7al.ma"
   ```

5. **AndroidManifest.xml** - Commentaires Android

---

## 🎨 Changer l'Icône de l'Application

### Option 1 : Copie Rapide (Temporaire)

Exécutez le script PowerShell créé :

```powershell
.\scripts\copy-android-icon.ps1
```

Ce script copie automatiquement `public/hanouti-logo.png` dans tous les dossiers `mipmap-*`.

### Option 2 : Générateur d'Icônes en Ligne (RECOMMANDÉ)

Pour des icônes professionnelles adaptées à chaque résolution :

1. **Préparez votre logo** :
   - Format : PNG avec fond transparent
   - Taille : Minimum 512x512px (idéalement 1024x1024px)
   - Design : Simple et reconnaissable

2. **Utilisez un générateur** :
   - 🌐 https://icon.kitchen/ (Recommandé)
   - 🌐 https://easyappicon.com/
   - 🌐 https://appicon.co/

3. **Uploadez votre logo** : `public/hanouti-logo.png`

4. **Sélectionnez "Android"** comme plateforme

5. **Téléchargez le package** et extrayez dans `android/app/src/main/res/`

### Option 3 : Android Studio (Professionnel)

1. Ouvrez le projet :
   ```bash
   npx cap open android
   ```

2. Dans Android Studio :
   - Clic droit sur `res` → `New` → `Image Asset`
   - Sélectionnez "Launcher Icons (Adaptive and Legacy)"
   - Choisissez votre logo : `public/hanouti-logo.png`
   - Ajustez les paramètres (padding, background, etc.)
   - Cliquez sur "Next" puis "Finish"

---

## 📊 Tailles d'Icônes Requises

Android nécessite plusieurs résolutions pour s'adapter à tous les appareils :

| Dossier | Taille | Usage |
|---------|--------|-------|
| `mipmap-mdpi` | 48×48px | Écrans basse densité |
| `mipmap-hdpi` | 72×72px | Écrans haute densité |
| `mipmap-xhdpi` | 96×96px | Écrans extra haute densité |
| `mipmap-xxhdpi` | 144×144px | Écrans xxhdpi |
| `mipmap-xxxhdpi` | 192×192px | Écrans xxxhdpi |

---

## 🔄 Synchroniser les Changements

Après avoir changé l'icône, synchronisez avec Capacitor :

```bash
npx cap sync android
```

---

## 🧪 Tester l'Application

### 1. Ouvrir dans Android Studio
```bash
npx cap open android
```

### 2. Vérifier l'Icône
- Dans Android Studio, regardez les dossiers `mipmap-*` dans `res/`
- Vérifiez que `ic_launcher.png` est présent dans chaque dossier

### 3. Build et Run
- Connectez un appareil Android ou lancez un émulateur
- Cliquez sur le bouton "Run" (▶️)
- L'application devrait afficher "CH7AL" comme nom
- L'icône devrait être visible sur l'écran d'accueil

---

## 📱 Résultat Attendu

Sur votre appareil Android, vous devriez voir :

- **Nom** : CH7AL
- **Icône** : Votre logo (ou celui de `public/hanouti-logo.png`)
- **Package** : Hanouti.app (ne change pas pour éviter les conflits)

---

## 🚀 Prochaines Étapes

1. ✅ Nom changé : HANOUTI → CH7AL
2. ⏳ **Changez l'icône** avec une des 3 options ci-dessus
3. ⏳ **Testez** dans Android Studio
4. ⏳ **Générez l'APK** de production

---

## 💡 Conseils

- **Icône professionnelle** : Utilisez un designer ou un outil comme Canva
- **Couleurs** : Respectez votre charte graphique
- **Simplicité** : Les icônes simples sont plus reconnaissables
- **Test** : Testez sur plusieurs tailles d'écrans

---

## 📝 Scripts Disponibles

```bash
# Analyser la configuration des icônes
node scripts/generate-android-icons.js

# Copier rapidement l'icône (temporaire)
.\scripts\copy-android-icon.ps1

# Synchroniser avec Android
npx cap sync android

# Ouvrir dans Android Studio
npx cap open android
```

---

**🎉 Votre application s'appelle maintenant CH7AL !**

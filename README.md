# 🚗 EMSI-DRIVE

Application mobile de covoiturage entre étudiants, à **Casablanca et Mohammedia** (projet de 4e année, couleurs de l'EMSI : vert, blanc, noir, touche de rouge).
React Native + **JavaScript**, testée dans **Expo Go** (SDK 58), backend **Supabase** consommé par son **API REST** avec `fetch`.

Groupe : aya, yassine, ilyas, ahmed, fahd.

---

## 1. Ce que l'application respecte dans les consignes

| Consigne | Où dans le code |
|---|---|
| React Native + JavaScript, composants fonctionnels | tous les fichiers `.js` (aucune classe) |
| React Navigation | `src/navigation/AppNavigator.js` (pile + onglets) |
| Gestion d'état | `src/context/AppContext.js` (Context + `useApp()`) |
| Consommation d'une API REST | `src/api/` : `fetch` vers `/auth/v1` et `/rest/v1` de Supabase |
| Stockage local (obligatoire) | `src/stockage/stockageLocal.js` (AsyncStorage) |
| Authentification | inscription, connexion, session gardée, déconnexion |
| Minimum 5 écrans | 10 écrans dans `src/screens/` |
| Gestion des erreurs | `src/api/client.js` (messages traduits), validation des formulaires, mode hors ligne, `MessageErreur` |

## 2. Qui a fait quoi

Chaque fichier commence par un commentaire `Partie de : <prénom>`.

| Membre | Fichiers |
|---|---|
| **aya** | `App.js`, `src/navigation/AppNavigator.js`, `src/context/AppContext.js`, `src/screens/AccueilScreen.js`, `src/theme.js`, `src/components/Bouton.js`, `ChampTexte.js`, `MessageErreur.js`, `Chargement.js`, partie admin : `supabase/admin.sql`, `src/api/adminApi.js`, `src/screens/AdminScreen.js` |
| **yassine** | `supabase/restriction_email_emsi.sql`, `src/api/authApi.js`, `src/api/profilApi.js`, `src/utils/validation.js`, `src/components/ChoixSite.js`, `src/screens/ConnexionScreen.js`, `InscriptionScreen.js`, `ProfilScreen.js` |
| **ilyas** | `supabase/schema.sql`, `supabase/donnees_exemple.sql`, `src/data/lieux.js`, `src/config.js`, `.env.example`, `src/api/client.js`, `src/api/trajetsApi.js`, `src/utils/format.js`, `src/components/CarteTrajet.js`, `src/screens/TrajetsListeScreen.js`, `PublierTrajetScreen.js`, `DetailTrajetScreen.js` |
| **ahmed** | `src/api/reservationsApi.js`, `src/services/notifications.js`, `src/components/BlocReservation.js`, `src/screens/MesReservationsScreen.js` |
| **fahd** | `src/stockage/stockageLocal.js`, `src/services/localisation.js`, `src/screens/CarteScreen.js` |

### ⚠️ Important pour la note : chacun commite SA partie

La prof regarde les commits de chaque membre et interdit le « code généré non compris ».
Donc :
1. **Chaque membre lit, comprend et sait expliquer ses fichiers** (ils sont commentés en français pour ça).
2. **Chaque membre ajoute ses fichiers depuis son propre compte GitHub**, sur sa branche, puis ouvre une Pull Request vers `develop`.

Ordre conseillé (l'app ne démarre complètement qu'une fois tout fusionné) :
1. aya : configuration du projet (`package.json`, `package-lock.json`, `app.json`, `index.js`, `.gitignore`, `assets/`, `README.md`) + ses fichiers
2. ilyas : `client.js`, `config.js`, SQL, trajets
3. yassine : auth + profil
4. fahd : stockage + localisation + carte
5. ahmed : réservations + notifications

Exemple pour yassine :
```bash
git checkout develop
git pull
git checkout -b feature/auth-profil
git add src/api/authApi.js src/api/profilApi.js src/utils/validation.js src/screens/ConnexionScreen.js src/screens/InscriptionScreen.js src/screens/ProfilScreen.js
git commit -m "Ajout de l'inscription, la connexion et le profil"
git push -u origin feature/auth-profil
```
Faites plusieurs petits commits (un par fichier ou par fonctionnalité) plutôt qu'un seul gros.

---

## 3. Installation (à faire une fois)

Prérequis : Node.js LTS, l'application **Expo Go** sur le téléphone (même Wi-Fi que le PC).

```bash
npm install
```
Toutes les bibliothèques utilisées sont incluses dans Expo Go, pas besoin de « development build ».
Si un jour vous ajoutez une bibliothèque, utilisez `npx expo install <nom>` (pas `npm install`) pour avoir la version compatible.

### 3.1 Créer la base Supabase (ilyas)
1. Créer un projet sur https://supabase.com (gratuit).
2. Menu **SQL Editor** > **New query** > coller tout le fichier `supabase/schema.sql` > **Run**.
3. Exécuter aussi `supabase/restriction_email_emsi.sql` : seuls les emails `@emsi-edu.ma` peuvent créer un compte (vérifié dans l'app ET dans la base).
4. Créer un premier compte dans l'app (avec une adresse @emsi-edu.ma), puis exécuter de la même façon `supabase/donnees_exemple.sql` : il ajoute 9 trajets d'exemple (Casablanca ↔ Mohammedia et à l'intérieur de chaque ville).
5. **Partie admin** : exécuter `supabase/admin.sql`, puis nommer l'admin en lançant dans le SQL Editor (avec le bon email) :
   `update public.profils set est_admin = true where id = (select id from auth.users where email = 'prenom.nom@emsi-edu.ma');`
   Se déconnecter puis se reconnecter dans l'app : l'onglet 🛡️ **Admin** apparaît (voir tous les étudiants, trajets et réservations, supprimer un étudiant ou un trajet).
6. Pour tester plus facilement : **Authentication** > **Sign In / Providers** > **Email** > désactiver **Confirm email** (sinon il faut cliquer sur le lien reçu par mail avant de se connecter).

### 3.2 Mettre les clés (chaque membre, sur son PC)
1. Copier `.env.example` et le renommer `.env.local`.
2. Remplir avec **Project Settings** > **API** (ou **API Keys**) : l'URL du projet et la clé publique (`anon` ou `publishable`).
3. Ne jamais mettre la clé `service_role` / `secret` dans l'app.

`.env.local` n'est pas envoyé sur GitHub : ilyas partage les deux valeurs au groupe en privé.

### 3.3 Lancer
```bash
npx expo start
```
Scanner le QR code avec Expo Go (Android) ou l'appareil photo (iPhone).
Après avoir modifié `.env.local`, relancer avec `npx expo start --clear`.

---

## 4. Structure du projet

```
App.js                      point d'entrée (providers + navigation)
src/
  api/                      appels REST (fetch) vers Supabase
    client.js               fonction commune appelApi + traduction des erreurs
    authApi.js              /auth/v1 : inscription, connexion, rafraîchissement
    profilApi.js            /rest/v1/profils
    trajetsApi.js           /rest/v1/trajets
    reservationsApi.js      /rest/v1/reservations
    adminApi.js             partie admin (/rest/v1 + /rest/v1/rpc)
  components/               composants réutilisables
  context/AppContext.js     état global (session, profil)
  navigation/AppNavigator.js
  screens/                  les 10 écrans
  services/                 GPS (expo-location) et notifications locales
  stockage/stockageLocal.js AsyncStorage
  data/lieux.js             lieux proposés à Casablanca et Mohammedia
  utils/                    formatage et validation
supabase/schema.sql         tables, triggers, sécurité (RLS)
supabase/donnees_exemple.sql trajets d'exemple
supabase/admin.sql          partie admin (colonne est_admin, règles, fonctions)
```

### Les 10 écrans
Connexion, Inscription, Accueil, Liste des trajets, Détail d'un trajet, Publier un trajet, Mes réservations, Carte, Profil, Administration (comptes admin seulement).

### Données stockées en local (AsyncStorage)
- la session (on reste connecté après avoir fermé l'app)
- les 5 dernières recherches (affichées sur l'Accueil)
- une copie de la liste des trajets (affichée sans internet, avec un bandeau « Hors ligne »)
- la dernière position GPS (pour centrer la carte plus vite)

### Limites connues d'Expo Go
- Les notifications sont **locales** (créées par le téléphone : confirmation + rappel 1 h avant). Les notifications *push* envoyées par un serveur ne fonctionnent plus dans Expo Go sur Android ; un avertissement jaune peut apparaître dans la console, c'est normal.
- La carte ne s'affiche pas en version web (`w`) : tester sur téléphone.

# Fi thnity

> Partage la route, partage les frais.

**Projet Web — SUP'COM, Université de Carthage · Année universitaire 2025/2026**
Réalisé par **Mohamed Laabidi** & **Maled Slema**

Fi thnity est une plateforme de **covoiturage** full-stack pensée pour les étudiants et les actifs en Tunisie. Le site réunit deux rôles :

- **Le conducteur** publie un trajet (départ, arrivée, date, heure, places, prix, point de rendez-vous, options), suit ses trajets depuis son tableau de bord et peut annuler ou supprimer un trajet publié.
- **Le passager** cherche un trajet avec filtres et suggestions automatiques, consulte la fiche du conducteur (note moyenne recalculée en direct, avis), réserve une ou plusieurs places, dépose un avis sur le conducteur et gère ses annulations.

Le rôle est choisi à l'inscription et modifiable depuis la page de profil. Dans tous les cas, on ne peut pas réserver son propre trajet ni s'auto-évaluer.

> L'application **Angular 22** est entièrement connectée de bout en bout à l'API REST **Express 5 + Prisma 7 + PostgreSQL** et optimisée avec **Code Splitting (Lazy Loading)**, **Skeletons animés**, **Notifications Toasts réactives** et **Modales accessibles (ARIA)**.

---

## 1. Choix technologiques

| Couche | Technologie | Pourquoi ce choix |
|---|---|---|
| Interface | **Angular 22** | Composants autonomes (*standalone*) réutilisés partout : bouton, champ de formulaire avec autocomplétion, carte de trajet, skeleton loader, modal accessible, toasts. L'état (session, formulaires, résultats) repose sur les *signals*, et les listes et conditions utilisent la syntaxe `@if` / `@for`. |
| Navigation & Performance | **Angular Router (Lazy Loading)** | Application monopage avec **10 routes découpées en chunks asynchrones** (`loadComponent`). Les filtres de recherche sont dans l'adresse (`/trajets?depart=Sfax&prixMax=20`) : partage facile et historique préservé. Un *guard* protège les pages réservées aux comptes connectés. |
| Outil de build | **Angular CLI** (`@angular/build`) | Serveur de développement avec rechargement rapide, build de production optimisé (~78 ko initiaux transférés), et proxy qui transmet `/api` au serveur Node. |
| Style | **Tailwind CSS v4** + jetons de la charte | La charte graphique (couleurs, polices, rayon des angles) est centralisée dans `client/src/styles.css` et devient des classes utilitaires (`bg-nuit`, `text-corail`, `font-titre`…). |
| Backend | **Node.js + Express 5 + TypeScript** | Le même langage côté navigateur et côté serveur. Express offre une API REST claire et modulaire (routes, services, middlewares). |
| Données | **PostgreSQL + Prisma 7** | Modèle relationnel complet (`User`, `Ride`, `Booking`, `Review`) avec migrations versionnées, intégrité référentielle, calcul exact des places réservées par agrégation (`aggregate`) et adaptateur `@prisma/adapter-pg`. |
| Authentification | **JWT + bcrypt** | Jeton signé valable 7 jours transmis automatiquement par l'intercepteur HTTP Angular, mots de passe hachés avec bcrypt. |
| Configuration | **zod** | Le serveur refuse de démarrer si `DATABASE_URL` ou `JWT_SECRET` (32 caractères minimum) sont absents ou invalides. |
| Qualité & Accessibilité | **TypeScript strict** + **WCAG AA** | Le client compile avec `strictTemplates` (0 erreur, 0 avertissement). Conforme aux normes d'accessibilité (contraste > 5:1, skip-link, `prefers-reduced-motion`, focus visible, balises ARIA). |

La charte graphique utilise : **nuit** `#0F2A33`, **soleil** `#F4B63F`, **papier** `#F7F4EC`, **menthe** `#23705A`, **corail** `#B8402A`, **ardoise** `#54656D`, **filet** `#DDD8CA` ; polices **Poppins** (titres) et **Inter** (texte).

---

## 2. Fonctionnalités développées

| Page | Adresse | Fonctionnalités |
|---|---|---|
| Accueil | `/` | Hero percutant, formulaire rapide avec suggestions des villes tunisiennes, raccourcis 1-clic vers trajets populaires, guide « Comment ça marche », 4 piliers d'engagement et bannière conducteur. |
| Trouver un trajet | `/trajets` | Recherche par départ, arrivée (datalist de villes) et date, filtres rapides (prix ≤ 20 DT, matin, places ≥ 2), skeletons de chargement, compteur de résultats, tri par date/heure, trajets passés masqués. |
| Fiche d'un trajet | `/trajets/:id` | Itinéraire, date, heure, point de rendez-vous, places restantes calculées en temps réel, prix, options, note dynamique du conducteur, avis passagers, formulaire interactif pour déposer un avis (1 à 5 étoiles + commentaire), réservation multi-places avec total calculé. |
| Publier un trajet | `/publier` 🔒 | Formulaire validé champ par champ (réservé aux conducteurs) avec autocomplétion des villes tunisiennes, contrôle des dates futures, 1 à 8 places, prix, point de rendez-vous, options de confort et notification toast de succès. |
| Tableau de bord | `/tableau-de-bord` 🔒 | Compteurs dynamiques (réservations à venir, trajets publiés, passagers transportés), liste de mes réservations avec annulation modale, liste de mes trajets avec suppression en base de données pour le conducteur. |
| Mon Profil | `/profil` 🔒 | Espace personnel avec avatar (initiales), badge de rôle, formulaire de modification du nom, téléphone, bio et rôle avec persistance directe dans PostgreSQL (`PATCH /api/auth/me`). |
| Contact & FAQ | `/contact` | Formulaire de contact validé avec retour de confirmation, coordonnées du campus SUP'COM (Technopôle El Ghazala), et FAQ interactive sous forme d'accordéon dynamique. |
| Inscription | `/inscription` | Nom, email, téléphone (optionnel), mot de passe, rôle principal ; validation en temps réel avec message accessible sous chaque champ. |
| Connexion | `/connexion` | Email et mot de passe, authentification JWT, retour automatique vers la page demandée avant la connexion, toast de bienvenue. |
| Page 404 | toute autre adresse | Écran 404 personnalisé aux couleurs de la charte avec illustration, message d'erreur d'itinéraire et boutons de redirection immédiate. |

🔒 : réservé aux comptes connectés. Un visiteur non connecté est redirigé vers `/connexion`, puis ramené à la page qu'il voulait ouvrir.

**Sur tout le site :**

- **Règles de réservation (appliquées côté serveur)** : on ne peut pas réserver son propre trajet, un trajet passé ou complet, ni réserver deux fois le même trajet ; le nombre de places demandé ne peut pas dépasser les places restantes.
- **Calculs automatiques** : places restantes (places offertes moins la somme des places confirmées dans `Booking`) et note moyenne du conducteur, affichée « Nouveau » tant qu'il n'a aucun avis.
- **Formulaires** : messages d'erreur affichés sous le champ concerné et reliés au champ pour les lecteurs d'écran (`aria-describedby`, `aria-invalid`).
- **Session** : jeton JWT conservé au rechargement de la page, déconnexion depuis la barre de navigation.
- **Responsive** : menu repliable sur téléphone, grilles adaptatives testées sur desktop et mobile.
- **Accessibilité** : balises sémantiques, libellés visibles, focus visible, cibles tactiles d'au moins 44 px, filtres annoncés avec `aria-pressed`, résultats annoncés avec `aria-live`.

---

## 3. Lancement du projet

**Prérequis :** [Node.js](https://nodejs.org) 22.22.3 ou plus récent (24.15+ accepté), [PostgreSQL](https://www.postgresql.org) et Git.

```bash
git clone <adresse-du-dépôt>
cd Fi-thnity
```

### A. L'API et la base de données (`server/`)

```bash
cd server
npm install
cp .env.example .env        # puis renseigner DATABASE_URL et JWT_SECRET
npx prisma migrate dev      # applique les migrations et crée les tables dans PostgreSQL
npx prisma generate         # génère le client Prisma
npm run db:seed             # insère les comptes, trajets et avis de démonstration
npm run dev
```

- API : <http://localhost:4000>
- Vérification : <http://localhost:4000/health> doit répondre `{"ok":true}`

Variables du fichier `server/.env` :

| Variable | Rôle | Exemple |
|---|---|---|
| `PORT` | Port du serveur Express | `4000` |
| `DATABASE_URL` | Connexion PostgreSQL | `postgresql://postgres:password@localhost:5432/fithnity` |
| `JWT_SECRET` | Secret de signature des jetons (32 caractères minimum) | une longue chaîne aléatoire |
| `CORS_ORIGINS` | Origines autorisées, séparées par des virgules | `http://localhost:4200` |

> Relancer `npm run db:seed` ajoute une seconde fois les trajets de démonstration. Pour repartir d'une base propre : `npx prisma migrate reset` (ou `npx prisma db push --force-reset` puis `npm run db:seed`).

### B. Le client Angular (`client/`)

Dans un second terminal :

```bash
cd client
npm install
npm start
```

- Site : <http://localhost:4200> (les appels `/api` sont relayés vers `http://localhost:4000` via `proxy.conf.json`)
- Test mobile sur le même réseau Wi-Fi : `ng serve --host 0.0.0.0`

**Comptes de démonstration** (créés par le seed, mot de passe : `demo1234`) :

| Email | Rôle |
|---|---|
| `walid@demo.tn` | Conducteur (4,7 / 5, 3 avis) |
| `ines@demo.tn`, `karim@demo.tn`, `yosra@demo.tn` | Conducteurs |
| `sarra@demo.tn` | Passagère |

Pour la production : `npm run build` puis `npm start` dans `server/` ; `npm run build` dans `client/` produit le site dans `client/dist/fithnity/browser`.

---

## 4. API REST

Toutes les adresses commencent par `/api`, sauf `/health`. Les routes marquées 🔒 demandent l'en-tête `Authorization: Bearer <token>` reçu à la connexion. Les erreurs ont la forme `{ "error": "<message>" }`.

| Méthode | Adresse | Corps / paramètres | Réponse |
|---|---|---|---|
| GET | `/health` | | `200 { ok: true }` |
| POST | `/api/auth/register` | `{ name, email, phone?, password, role }` | `200 { token, user }` · `400` email déjà pris |
| POST | `/api/auth/login` | `{ email, password }` | `200 { token, user }` · `401` |
| PATCH | `/api/auth/me` 🔒 | `{ name?, email?, phone?, bio?, role? }` | `200 user` · `400` |
| GET | `/api/rides` | `?depart=&arrivee=&date=&prixMax=&placesMin=&matin=` | `200 [trajets]` |
| GET | `/api/rides/mine` 🔒 | | `200 [trajets]` · `401` |
| GET | `/api/rides/:id` | | `200 trajet` · `404` |
| POST | `/api/rides` 🔒 (conducteur) | `{ from, to, date, time, seats, price, meetingPoint, options }` | `200 trajet` · `400` · `401` · `403` |
| DELETE | `/api/rides/:id` 🔒 (propriétaire) | | `204` · `403` · `404` |
| GET | `/api/reviews/:driverId` | | `200 [avis]` |
| POST | `/api/reviews` 🔒 | `{ driverId, authorName, rating, comment? }` | `201 avis` · `400` |
| POST | `/api/bookings` 🔒 | `{ rideId, seats }` | `201 réservation` · `400` |
| GET | `/api/bookings/mine` 🔒 | | `200 [réservations avec leur trajet]` |
| DELETE | `/api/bookings/:id` 🔒 | | `204` · `400` |

Le filtre `matin` accepte `1` ou `true` (départ avant 12 h). Les mots de passe sont hachés avec **bcrypt** et ne sont jamais stockés en clair.

Exemple :

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"sarra@demo.tn","password":"demo1234"}'
```

---

## 5. Vérifications et tests

Le projet n'a pas encore de tests automatisés (voir section 9). Les contrôles disponibles :

```bash
# Client : compile tout, y compris les templates (strictTemplates)
cd client && npm run build

# Serveur : typage, lint, validation du schéma
cd server
npx tsc --noEmit
npm run lint
npx prisma validate
```

**Parcours validés de bout en bout (Angular + Express + PostgreSQL) :**

- **A (Recherche & réservation)** : Accueil → rechercher Sfax → Tunis → filtre « Prix ≤ 20 DT » → ouvrir un trajet → réserver 2 places (connexion demandée puis retour sur le trajet) → vérifier la déduction exacte des places et l'enregistrement dans le Tableau de bord et la table `Booking`.
- **B (Conducteur)** : Inscription / connexion conducteur → publier un trajet → vérifier qu'il apparaît dans la recherche → supprimer le trajet depuis le Tableau de bord.
- **C (Profil & avis)** : Modifier le profil (`name`, `phone`, `bio`) et vérifier la persistance en base au rechargement → déposer un avis sur un conducteur et vérifier la mise à jour de sa note moyenne.
- **Cas limites** : réserver son propre trajet, réserver deux fois, dépasser le nombre de places restantes, ouvrir `/publier` sans être connecté ou en tant que passager, ouvrir une adresse inexistante.

---

## 6. Structure du projet

```text
client/                         Site Angular 22
  angular.json                  configuration du build, proxy /api
  proxy.conf.json               /api → http://localhost:4000
  public/                       favicon et icônes
  src/
    index.html  main.ts         page d'entrée et bootstrap
    styles.css                  Tailwind v4 + charte graphique
    environments/               adresse de l'API
    app/
      app.routes.ts             routes lazy-loaded
      app.config.ts             router, HttpClient, intercepteur JWT
      core/                     session.service, auth.guard, auth.interceptor
      components/               layout (navbar, footer), ui (button, field, modal, toast), ride-card, rating
      pages/                    une page par dossier/fichier (home, rides, ride-detail, publish-ride, dashboard, profile, contact, auth, not-found)
      services/                 api.service (HTTP) et services métier (auth, rides, bookings)
      types/                    types partagés (User, Ride, Booking, Review…)
      utils/                    format de dates et de prix, pipes
server/                         API Express 5 + Prisma 7
  prisma/
    schema.prisma               modèle de données (User, Ride, Booking, Review)
    migrations/                 historique des migrations SQL PostgreSQL
    seed.ts                     données de démonstration
  prisma.config.ts              configuration Prisma 7 (URL de la base)
  src/
    index.ts                    démarrage, CORS, gestion des erreurs
    config/                     lecture et validation des variables d'environnement (zod)
    routes/                     définition des routes /api
    services/                   logique métier (auth, rides, bookings)
    middleware/                 authentification JWT, contrôle des rôles
    utils/                      JWT, dates
    types/                      types partagés
    prisma.ts                   client Prisma configuré avec @prisma/adapter-pg
```

---

## 7. L'équipe

Ce projet est réalisé en binôme par **Mohamed Laabidi** et **Maled Slema**, étudiants à **SUP'COM** (Université de Carthage), dans le cadre du cours de Développement Web (Objectif 4).

Nous avons conçu et développé l'ensemble des fonctionnalités front-end et back-end de manière collaborative :

- Une branche par fonctionnalité (`feat/...`, `fix/...`, `docs/...`), fusionnée après relecture croisée.
- Suivi des tâches : tableau GitHub Projects du dépôt (onglet **Projects**).

---

## 8. Limites actuelles

- **Données de démonstration** : les trajets, comptes et avis du seed sont fictifs.
- **Validation & sécurité avancée** : les corps de requêtes de l'API ne sont pas encore tous validés champ par champ avec `zod` (seules les variables d'environnement le sont), pas de limitation du nombre de requêtes (rate-limiting), pas de HTTPS en local.
- **Changement de rôle** : après changement de rôle (`PASSENGER` ↔ `DRIVER`) depuis le profil, une reconnexion est nécessaire pour obtenir un jeton JWT contenant le nouveau rôle.
- **Pas de paiement, pas de messagerie** : le prix affiché est indicatif et le règlement se fait directement entre les personnes.
- **Dates et heures** : stockées sous forme de texte (`AAAA-MM-JJ`, `HH:MM`) sans gestion des fuseaux horaires.
- **Tests automatisés** : les tests unitaires et end-to-end ne sont pas encore mis en place.

---

## 9. Évolutions possibles

- Valider systématiquement toutes les requêtes de l'API avec `zod` et ajouter un middleware de rate-limiting.
- Ajouter des tests automatisés (Vitest pour le client et l'API, Playwright pour les parcours complets).
- Régénérer automatiquement le jeton JWT lors d'un changement de rôle, permettre la modification d'un trajet publié et notifier les passagers en cas d'annulation.
- Ajouter la pagination des résultats, une messagerie conducteur/passager et la réinitialisation du mot de passe par email.
- Traduire l'interface en arabe (avec support RTL).
- Déployer l'application en ligne (hébergement du site Angular, de l'API Express et de la base PostgreSQL).
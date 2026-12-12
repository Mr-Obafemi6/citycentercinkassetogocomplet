# City Center Hôtel — site React + espace administrateur

Site vitrine du City Center Hôtel (Cinkassé, Togo) avec un espace
administrateur sécurisé. Le site public garde son design, ses textes FR/EN et ses
fonctionnalités ; les chambres, la galerie, les messages, les réservations et les
coordonnées peuvent être gérés depuis l'administration.

- **Frontend** : React 18 + Vite + Bootstrap 5
- **Base de données, authentification et stockage** : Supabase
- **Hébergement** : Vercel

---

## 1. Démarrer en local

```bash
npm install
npm run dev
```

Le site s'ouvre sur http://localhost:5173.

Sans configuration Supabase, le site public fonctionne avec le contenu de
`src/data/` et la page `/connexion` affiche les instructions de configuration.

---

## 2. Configurer Supabase

### a. Créer le projet

1. Créez un compte gratuit sur [supabase.com](https://supabase.com) et un
   nouveau projet.
2. Attendez la fin de l'initialisation de la base.

### b. Créer les tables et la sécurité

Dans **SQL Editor**, exécutez dans l'ordre :

1. `supabase/schema.sql` — tables, index, Row Level Security, bucket `media`.
2. `supabase/seed.sql` — contenu initial (chambres, galerie, coordonnées).

Le script de contenu peut être relancé sans créer de doublons.

### c. Récupérer les clés

Dans **Project Settings → API** :

- copiez l'**URL du projet** ;
- copiez la clé **anon public**.

Créez un fichier `.env.local` à la racine (copie de `.env.example`) :

```env
VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

Redémarrez `npm run dev`. La clé `anon` est publique : la sécurité est assurée
par les politiques RLS du schéma.

### d. Créer le compte administrateur

Dans **Authentication → Users → Add user** :

- renseignez l'e-mail et le mot de passe de l'administrateur ;
- cochez la confirmation automatique de l'e-mail si l'option est proposée.

La connexion se fait ensuite sur `/connexion`.

> Les inscriptions publiques ne sont pas utilisées : seuls les comptes créés
> dans Supabase peuvent se connecter. Vous pouvez désactiver
> **Authentication → Providers → Email → Enable sign ups** pour éviter toute
> création de compte non désirée.

---

## 3. Espace administrateur

| Page | Adresse | Rôle |
| --- | --- | --- |
| Connexion | `/connexion` | Connexion e-mail / mot de passe |
| Tableau de bord | `/admin` | Statistiques et dernières demandes |
| Chambres & prix | `/admin/chambres` | Ajouter, modifier, masquer, mettre en avant, téléverser des photos |
| Galerie photos | `/admin/galerie` | Ajouter, modifier, supprimer des photos |
| Messages | `/admin/messages` | Lire et traiter les messages de contact |
| Réservations | `/admin/reservations` | Consulter, confirmer ou annuler les demandes |
| Paramètres | `/admin/parametres` | Téléphone, WhatsApp, adresse, réseaux sociaux, carte |

Le contenu publié depuis l'admin remplace automatiquement le contenu statique
sur le site public. Tant qu'une table est vide, le contenu de `src/data/` sert
de repli.

### Photos

Les images téléversées depuis l'admin sont stockées dans le bucket public
`media` de Supabase. Les anciennes photos du dossier `public/img/` restent
utilisables en saisissant leur adresse (`/img/photos/1753.jpg`).

Les pages privées (connexion, admin) sont marquées `noindex, nofollow`.

---

## 4. Déploiement Vercel

1. Importez le dépôt dans Vercel (framework détecté : **Vite**).
2. Dans **Settings → Environment Variables**, ajoutez :
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Redéployez.

`vercel.json` redirige les anciennes URLs `.html` vers les nouvelles routes et
réécrit toutes les routes vers `index.html` pour React Router.

> Important : ajoutez aussi le domaine de production dans
> **Supabase → Authentication → URL Configuration** (Site URL et Redirect URLs).

---

## 5. Structure du projet

```
public/                  images, favicons, robots.txt, sitemap.xml
src/
  components/            Navbar, Footer, formulaires, cartes, SEO…
  components/admin/      mise en page de l'administration
  context/               AuthContext (session) et ContentContext (contenu)
  data/                  contenu statique de repli
  i18n/                  dictionnaire FR → EN et contexte de langue
  lib/supabase.js        client Supabase (variables Vite)
  lib/whatsapp.js        numéro WhatsApp modifiable + liens
  pages/                 pages publiques
  pages/admin/           tableau de bord et gestion du contenu
  styles/style.css       style du site public
  styles/admin.css       style de l'administration
  App.jsx                routes publiques et admin
  main.jsx               providers et point d'entrée
supabase/
  schema.sql             tables, RLS, bucket de stockage
  seed.sql               contenu initial
```

---

## 6. Modifier le contenu

Le contenu courant se gère depuis `/admin`. Les fichiers `src/data/` ne servent
plus que de contenu de secours (site non configuré ou table vide).

- **Traductions de l'interface** : `src/i18n/dictionary.js`
- **Versions anglaises des chambres et photos** : champs « anglais » dans l'admin
  (facultatifs ; repli sur le dictionnaire puis sur le français).

---

## 7. Scripts

```bash
npm run dev      # serveur de développement
npm run build    # build de production dans dist/
npm run preview  # prévisualiser le build
```

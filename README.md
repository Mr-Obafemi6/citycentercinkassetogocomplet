# City Center Hôtel — site React + espace administrateur

Site vitrine du City Center Hôtel (Cinkassé, Togo) avec un espace
administrateur sécurisé. Le site public garde son design, ses textes FR/EN et ses
fonctionnalités ; les chambres, la galerie, les messages, les réservations et les
coordonnées peuvent être gérés depuis l'administration.

- **Frontend** : React 18 + Vite + Bootstrap 5
- **Base de données, authentification et stockage** : Supabase
- **Hébergement** : Vercel ou Docker (Nginx)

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

## 2. Démarrer avec Docker

L'image construite contient le site compilé et un serveur **Nginx**. Les clés
Supabase sont injectées **au démarrage du conteneur** : il suffit de recréer le
conteneur pour changer de clés, sans reconstruire l'image.

### a. Préparer les variables

Copiez `.env.example` en `.env`, puis renseignez les clés Supabase (voir la
section suivante) et, si besoin, le port :

```env
VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
APP_PORT=8080
```

### b. Construire et lancer

```bash
docker compose up -d --build
```

Le site est disponible sur **http://localhost:8080** (ou sur le port défini par
`APP_PORT`).

### c. Mettre à jour le site

```bash
git pull
docker compose up -d --build
```

### d. Arrêter ou supprimer

```bash
docker compose down          # arrête et supprime le conteneur
docker compose up -d         # redémarre sans reconstruire
```

### e. Sans Docker Compose

```bash
docker build -t citycenterhotel-web .

docker run -d --name citycenterhotel-web -p 8080:80 \
  -e VITE_SUPABASE_URL="https://xxxxxxxx.supabase.co" \
  -e VITE_SUPABASE_ANON_KEY="eyJhbGciOi..." \
  citycenterhotel-web
```

Pour changer une clé sans reconstruire l'image :

```bash
docker compose up -d --force-recreate
```

### f. Utiliser l'image déjà construite (sans compiler)

À chaque envoi sur `main`, GitHub Actions construit l'image et la publie sur
GitHub Container Registry :

```bash
docker pull ghcr.io/mr-obafemi6/citycentercinkassetogocomplet:latest

docker run -d --name citycenterhotel-web -p 8080:80 \
  -e VITE_SUPABASE_URL="https://xxxxxxxx.supabase.co" \
  -e VITE_SUPABASE_ANON_KEY="eyJhbGciOi..." \
  ghcr.io/mr-obafemi6/citycentercinkassetogocomplet:latest
```

L'image est **privée** par défaut : pour la tirer depuis un serveur, connectez
d'abord ce serveur avec un jeton GitHub ayant le droit `read:packages` :

```bash
echo "$GITHUB_TOKEN" | docker login ghcr.io -u Mr-Obafemi6 --password-stdin
```

Vous pouvez aussi rendre le paquet public dans **GitHub → Packages → le paquet →
Package settings → Change visibility**.

Le workflow se trouve dans `.github/workflows/docker.yml`.

### g. HTTPS et domaine

Nginx sert le site en **HTTP sur le port 8080**. Pour un nom de domaine et un
certificat HTTPS, placez le conteneur derrière un reverse proxy (Caddy, Traefik,
Nginx Proxy Manager…). Supabase reste hébergé sur supabase.com : il n'est pas
inclus dans ce conteneur.

Pensez à ajouter l'adresse du site dans **Supabase → Authentication → URL
Configuration** (par exemple `http://localhost:8080` pour les tests, puis votre
domaine de production).

Le conteneur expose un `HEALTHCHECK` sur `/` et redirige toutes les routes vers
`index.html` pour que React Router fonctionne (`/admin`, `/chambres`, etc.).

---

## 3. Configurer Supabase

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

Créez un fichier `.env` à la racine (copie de `.env.example`) :

```env
VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

Ce même fichier `.env` est utilisé par `npm run dev` et par Docker Compose.
Redémarrez `npm run dev` après l'avoir créé. La clé `anon` est publique : la
sécurité est assurée par les politiques RLS du schéma.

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

## 4. Espace administrateur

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

## 5. Déploiement Vercel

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

## 6. Structure du projet

```
public/                  images, favicons, robots.txt, sitemap.xml, env.js
src/
  components/            Navbar, Footer, formulaires, cartes, SEO…
  components/admin/      mise en page de l'administration
  context/               AuthContext (session) et ContentContext (contenu)
  data/                  contenu statique de repli
  i18n/                  dictionnaire FR → EN et contexte de langue
  lib/supabase.js        client Supabase (env Docker ou variables Vite)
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
Dockerfile               build Vite + image Nginx
docker-compose.yml       lancement local/serveur
docker-entrypoint.sh     injection des clés Supabase au démarrage
nginx.conf               serveur statique, cache et routage React
```

---

## 7. Modifier le contenu

Le contenu courant se gère depuis `/admin`. Les fichiers `src/data/` ne servent
plus que de contenu de secours (site non configuré ou table vide).

- **Traductions de l'interface** : `src/i18n/dictionary.js`
- **Versions anglaises des chambres et photos** : champs « anglais » dans l'admin
  (facultatifs ; repli sur le dictionnaire puis sur le français).

---

## 8. Scripts

```bash
npm run dev      # serveur de développement
npm run build    # build de production dans dist/
npm run preview  # prévisualiser le build
```

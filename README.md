# City Center Hôtel — site React

Site vitrine du City Center Hôtel (Cinkassé, Togo), migré de pages HTML statiques vers
**React + Vite**, avec **Bootstrap 5 / react-bootstrap** pour la mise en page.

## Démarrer en local

```bash
npm install
npm run dev
```

Le site s'ouvre sur http://localhost:5173.

## Produire la version de production

```bash
npm run build
npm run preview
```

Le dossier `dist/` contient le site prêt à déployer.

## Déploiement Vercel

Le projet est prêt pour Vercel (framework détecté : Vite). Le fichier `vercel.json` :

- redirige les anciennes URLs `.html` vers les nouvelles URLs sans extension
  (`/chambres.html` → `/chambres`) ;
- réécrit toutes les routes vers `index.html` pour que React Router fonctionne au rechargement.

Les images et fichiers publics sont dans `public/` (servis à la racine : `/img/...`).

## Structure

```
public/                 images, favicons, robots.txt, sitemap.xml
src/
  components/           Navbar, Footer, formulaires, cartes de chambres, SEO…
  data/                 chambres, galerie, coordonnées de l'hôtel
  i18n/                 dictionnaire FR → EN et contexte de langue
  lib/whatsapp.js       numéro WhatsApp et liens
  pages/                Accueil, À propos, Chambres, Équipements, Galerie,
                        Emplacement, Contact
  styles/style.css      style du site (conservé à l'identique)
  App.jsx               routes React Router
  main.jsx              point d'entrée
```

## Modifier le contenu

- **Chambres / tarifs** : `src/data/rooms.js`
- **Photos de la galerie** : `src/data/gallery.js` (images dans `public/img/photos` et
  `public/img/thumbs`)
- **Coordonnées, WhatsApp, réseaux sociaux** : `src/data/site.js` et `src/lib/whatsapp.js`
- **Traductions français → anglais** : `src/i18n/dictionary.js`

## Fonctionnalités conservées

- Réservation et contact via WhatsApp (message pré-rempli)
- Sélecteur de langue FR / EN mémorisé dans le navigateur
- Filtres et tri des chambres, fiches détaillées
- Galerie filtrable avec visionneuse (clavier, balayage tactile)
- Carte Google Maps, itinéraire
- Métadonnées SEO et données structurées JSON-LD

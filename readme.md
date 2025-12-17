# 🚗 Parking Map Visualization

Une application web interactive pour visualiser le taux d'occupation des places de parking sur une carte.

Le projet utilise **Leaflet** pour la cartographie et **TypeScript** pour la logique, le tout propulsé par **Vite**. Les places sont colorées dynamiquement (du vert au rouge) en fonction de leur historique de fréquentation (taux d'occupation) depuis une date donnée.

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=for-the-badge&logo=leaflet&logoColor=white)

## 📋 Fonctionnalités

* **Carte interactive** : Affichage des places de parking via Leaflet.
* **Heatmap par point** : Code couleur dynamique :
    * 🟢 **Vert** : Peu fréquenté (0% occupation).
    * 🔴 **Rouge** : Très fréquenté / Saturé (100% occupation).
* **Filtrage temporel** : Sélection d'une date de début pour calculer les statistiques sur une période précise.
* **Données JSON** : Chargement asynchrone des données depuis un fichier local.

## 🛠️ Prérequis

Assurez-vous d'avoir installé :
* [Node.js](https://nodejs.org/) (version 16 ou supérieure recommandée)
* npm (inclus avec Node.js)

## 🚀 Installation & Lancement (Dev)

Pour lancer le projet sur votre machine locale :

1.  **Cloner le dépôt :**
    ```bash
    git clone [https://github.com/votre-nom-utilisateur/nom-du-repo.git](https://github.com/victorGhiglione/P4M_livre_blanc_2025.git)
    cd nom-du-repo
    ```

2.  **Installer les dépendances :**
    ```bash
    npm install
    ```

3. **Mettre le ficher dataP4M.json dans le dossier public**

4.  **Lancer le serveur de développement :**
    ```bash
    npm run dev
    ```

5.  **Ouvrir l'application :**
    Cliquez sur le lien affiché dans le terminal (généralement `http://localhost:5173`).

## 📦 Build (Production)

Pour générer les fichiers optimisés prêts à être hébergés (sur Vercel, Netlify, GitHub Pages, ou un serveur Apache/Nginx) :

1.  **Compiler le projet :**
    ```bash
    npm run build
    ```
    Cela va créer un dossier `dist/` contenant le HTML, CSS et JS minifiés.

2.  **Prévisualiser le build (optionnel) :**
    Pour tester la version de production en local :
    ```bash
    npm run preview
    ```

## ⚙️ Configuration des données

Le projet attend un fichier nommé `dataP4M.json` dans le dossier `public/`.

**Structure attendue du JSON :**

```json
[
  {
    "name": "Libre_PMR_B57",
    "address": "Parking Torre",
    "coordinates": ["43.63558784", "5.09089187"],
    "usage_history": [
      {
        "etat": 1, 
        "date_debut": "2025-11-20 09:09:07",
        "date_fin": "2025-11-20 19:59:04"
      }
      // ...
    ]
  }
]
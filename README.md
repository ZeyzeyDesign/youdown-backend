# YouDown — Backend API

## 🚀 Déploiement sur Railway (sans être développeur)

### Étape 1 — Créer un compte GitHub
1. Va sur https://github.com
2. Clique sur "Sign up" et crée ton compte gratuit

### Étape 2 — Mettre le code sur GitHub
1. Une fois connecté, clique sur le "+" en haut à droite
2. Choisis "New repository"
3. Nom : `youdown-backend`
4. Coche "Public"
5. Clique "Create repository"
6. Sur la page suivante, clique "uploading an existing file"
7. Glisse-dépose TOUS les fichiers de ce dossier
8. Clique "Commit changes"

### Étape 3 — Déployer sur Railway
1. Va sur https://railway.app
2. Clique "Start a New Project"
3. Choisis "Deploy from GitHub repo"
4. Connecte ton compte GitHub
5. Sélectionne le repo `youdown-backend`
6. Railway détecte tout automatiquement et lance le déploiement
7. Attends 2-3 minutes ☕
8. Clique sur ton projet → "Settings" → copie l'URL publique
   (ex: https://youdown-backend-production.up.railway.app)

### Étape 4 — Tester que ça marche
Ouvre ton navigateur et va sur :
https://TON-URL.railway.app/api/health

Tu dois voir : {"status":"ok","message":"YouDown API opérationnelle"}

🎉 Ton backend est en ligne !

## 📡 Routes API disponibles

### GET /api/health
Vérifie que l'API fonctionne.

### POST /api/info
Récupère les infos d'une vidéo.
```json
Body: { "url": "https://www.youtube.com/watch?v=..." }
Réponse: { "title": "...", "thumbnail": "...", "duration": 245, "uploader": "..." }
```

### POST /api/convert
Convertit et retourne le lien de téléchargement.
```json
Body: { "url": "https://...", "format": "mp3" }
Formats: mp3, mp3hd, m4a, wav, mp4, mp4hd, mp42k, 3gp
Réponse: { "success": true, "downloadUrl": "/downloads/fichier.mp3" }
```

## ⚠️ Note légale
Ce logiciel est fourni à titre éducatif. L'utilisateur est responsable
du respect des conditions d'utilisation des plateformes tierces.

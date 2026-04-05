const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3001;
const DOWNLOAD_DIR = path.join(__dirname, 'downloads');

// Créer le dossier downloads s'il n'existe pas
if (!fs.existsSync(DOWNLOAD_DIR)) fs.mkdirSync(DOWNLOAD_DIR);

app.use(cors());
app.use(express.json());
app.use('/downloads', express.static(DOWNLOAD_DIR));

// ─── Formats supportés ───────────────────────────────────────────────────────
const FORMATS = {
  'mp3':     { ext: 'mp3',  ytdlp: '-x --audio-format mp3 --audio-quality 5' },
  'mp3hd':   { ext: 'mp3',  ytdlp: '-x --audio-format mp3 --audio-quality 0' },
  'm4a':     { ext: 'm4a',  ytdlp: '-x --audio-format m4a --audio-quality 0' },
  'wav':     { ext: 'wav',  ytdlp: '-x --audio-format wav' },
  'mp4':     { ext: 'mp4',  ytdlp: '-f "bestvideo[height<=480]+bestaudio/best[height<=480]" --merge-output-format mp4' },
  'mp4hd':   { ext: 'mp4',  ytdlp: '-f "bestvideo[height<=1080]+bestaudio/best[height<=1080]" --merge-output-format mp4' },
  'mp42k':   { ext: 'mp4',  ytdlp: '-f "bestvideo[height<=1440]+bestaudio/best" --merge-output-format mp4' },
  '3gp':     { ext: '3gp',  ytdlp: '-f "worst[ext=3gp]/worst"' },
};

// ─── Vérifier si une URL est valide ──────────────────────────────────────────
function isValidUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

// ─── Nettoyage automatique des fichiers après 10 minutes ─────────────────────
function scheduleCleanup(filePath) {
  setTimeout(() => {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }, 10 * 60 * 1000);
}

// ─── Route : infos sur la vidéo ──────────────────────────────────────────────
app.post('/api/info', (req, res) => {
  const { url } = req.body;
  if (!url || !isValidUrl(url)) {
    return res.status(400).json({ error: 'URL invalide' });
  }

  const cmd = `yt-dlp --dump-json --no-playlist "${url}"`;
  exec(cmd, { timeout: 30000 }, (err, stdout, stderr) => {
    if (err) {
      return res.status(400).json({ error: 'Impossible de récupérer les infos de cette vidéo.' });
    }
    try {
      const info = JSON.parse(stdout);
      res.json({
        title: info.title,
        thumbnail: info.thumbnail,
        duration: info.duration,
        uploader: info.uploader,
        platform: info.extractor,
      });
    } catch {
      res.status(500).json({ error: 'Erreur lors du parsing des infos.' });
    }
  });
});

// ─── Route : conversion & téléchargement ─────────────────────────────────────
app.post('/api/convert', (req, res) => {
  const { url, format = 'mp3' } = req.body;

  if (!url || !isValidUrl(url)) {
    return res.status(400).json({ error: 'URL invalide' });
  }

  const fmt = FORMATS[format.toLowerCase().replace(' ', '')];
  if (!fmt) {
    return res.status(400).json({ error: 'Format non supporté' });
  }

  const fileId = uuidv4();
  const outputTemplate = path.join(DOWNLOAD_DIR, `${fileId}.%(ext)s`);
  const cmd = `yt-dlp ${fmt.ytdlp} --no-playlist -o "${outputTemplate}" "${url}"`;

  exec(cmd, { timeout: 120000 }, (err, stdout, stderr) => {
    if (err) {
      console.error(stderr);
      return res.status(500).json({ error: 'Erreur lors de la conversion. Vérifiez l\'URL.' });
    }

    // Trouver le fichier généré
    const files = fs.readdirSync(DOWNLOAD_DIR).filter(f => f.startsWith(fileId));
    if (files.length === 0) {
      return res.status(500).json({ error: 'Fichier non trouvé après conversion.' });
    }

    const filename = files[0];
    const filePath = path.join(DOWNLOAD_DIR, filename);
    scheduleCleanup(filePath);

    res.json({
      success: true,
      downloadUrl: `/downloads/${filename}`,
      filename: filename,
    });
  });
});

// ─── Route : santé du serveur ─────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'YouDown API opérationnelle' });
});

app.listen(PORT, () => {
  console.log(`✅ YouDown backend démarré sur le port ${PORT}`);
});

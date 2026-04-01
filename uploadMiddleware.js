const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// ─── Audio Storage ────────────────────────────────────────────────────────────
const audioStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads/audio'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `audio_${uuidv4()}${ext}`);
  },
});

// ─── Cover Image Storage ──────────────────────────────────────────────────────
const coverStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads/covers'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `cover_${uuidv4()}${ext}`);
  },
});

// ─── File Filters ─────────────────────────────────────────────────────────────
const audioFilter = (req, file, cb) => {
  const allowed = ['.mp3', '.wav', '.ogg', '.m4a', '.flac'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only audio files are allowed (mp3, wav, ogg, m4a, flac)'));
  }
};

const imageFilter = (req, file, cb) => {
  const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (jpg, jpeg, png, webp, gif)'));
  }
};

// ─── Upload Instances ─────────────────────────────────────────────────────────
const uploadAudio = multer({
  storage: audioStorage,
  fileFilter: audioFilter,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max
});

const uploadCover = multer({
  storage: coverStorage,
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
});

// Combined upload for song upload (audio + cover)
const uploadSong = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      if (file.fieldname === 'audio') {
        cb(null, path.join(__dirname, '../uploads/audio'));
      } else {
        cb(null, path.join(__dirname, '../uploads/covers'));
      }
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      const prefix = file.fieldname === 'audio' ? 'audio' : 'cover';
      cb(null, `${prefix}_${uuidv4()}${ext}`);
    },
  }),
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'audio') {
      audioFilter(req, file, cb);
    } else {
      imageFilter(req, file, cb);
    }
  },
  limits: { fileSize: 50 * 1024 * 1024 },
});

module.exports = { uploadAudio, uploadCover, uploadSong };

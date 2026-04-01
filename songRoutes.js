const express = require('express');
const router = express.Router();
const {
  uploadSong,
  getAllSongs,
  getSong,
  streamAudio,
  deleteSong,
} = require('../controllers/songController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { uploadSong: uploadMiddleware } = require('../middleware/uploadMiddleware');

// Public routes
router.get('/', getAllSongs);
router.get('/:id', getSong);
router.get('/:id/stream', streamAudio);

// Admin routes
router.post(
  '/',
  protect,
  adminOnly,
  uploadMiddleware.fields([
    { name: 'audio', maxCount: 1 },
    { name: 'cover', maxCount: 1 },
  ]),
  uploadSong
);

router.delete('/:id', protect, adminOnly, deleteSong);

module.exports = router;

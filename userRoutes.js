const express = require('express');
const router = express.Router();
const { toggleLikeSong, getLikedSongs, updateProfile } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/liked', getLikedSongs);
router.post('/like/:songId', toggleLikeSong);
router.put('/profile', updateProfile);

module.exports = router;

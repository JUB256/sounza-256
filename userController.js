const User = require('../models/User');

// ─── Like / Unlike Song ───────────────────────────────────────────────────────
const toggleLikeSong = async (req, res) => {
  try {
    const { songId } = req.params;
    const user = await User.findById(req.user._id);

    const isLiked = user.likedSongs.includes(songId);

    if (isLiked) {
      user.likedSongs = user.likedSongs.filter((id) => id.toString() !== songId);
    } else {
      user.likedSongs.push(songId);
    }

    await user.save();

    const updatedUser = await User.findById(req.user._id).populate('likedSongs');

    res.json({
      success: true,
      message: isLiked ? 'Song unliked' : 'Song liked',
      liked: !isLiked,
      likedSongs: updatedUser.likedSongs,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Get Liked Songs ──────────────────────────────────────────────────────────
const getLikedSongs = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('likedSongs');
    res.json({ success: true, likedSongs: user.likedSongs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Update Profile ───────────────────────────────────────────────────────────
const updateProfile = async (req, res) => {
  try {
    const { name } = req.body;
    const user = await User.findById(req.user._id);

    if (name) user.name = name;

    await user.save();
    res.json({ success: true, message: 'Profile updated', user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { toggleLikeSong, getLikedSongs, updateProfile };

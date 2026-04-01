const Playlist = require('../models/Playlist');

// ─── Create Playlist ──────────────────────────────────────────────────────────
const createPlaylist = async (req, res) => {
  try {
    const { name, description, isPublic } = req.body;

    const playlist = await Playlist.create({
      name,
      description,
      userId: req.user._id,
      isPublic: isPublic || false,
    });

    res.status(201).json({ success: true, message: 'Playlist created', playlist });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Get User Playlists ───────────────────────────────────────────────────────
const getUserPlaylists = async (req, res) => {
  try {
    const playlists = await Playlist.find({ userId: req.user._id })
      .populate('songs')
      .sort({ createdAt: -1 });

    res.json({ success: true, playlists });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Get Single Playlist ──────────────────────────────────────────────────────
const getPlaylist = async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id).populate('songs').populate('userId', 'name');

    if (!playlist) {
      return res.status(404).json({ success: false, message: 'Playlist not found' });
    }

    // Check access: own playlist or public
    if (!playlist.isPublic && playlist.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, playlist });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Add Song to Playlist ─────────────────────────────────────────────────────
const addSongToPlaylist = async (req, res) => {
  try {
    const { songId } = req.body;
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ success: false, message: 'Playlist not found' });
    }

    if (playlist.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not your playlist' });
    }

    if (playlist.songs.includes(songId)) {
      return res.status(400).json({ success: false, message: 'Song already in playlist' });
    }

    playlist.songs.push(songId);
    await playlist.save();

    const updated = await Playlist.findById(req.params.id).populate('songs');
    res.json({ success: true, message: 'Song added to playlist', playlist: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Remove Song from Playlist ────────────────────────────────────────────────
const removeSongFromPlaylist = async (req, res) => {
  try {
    const { songId } = req.params;
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ success: false, message: 'Playlist not found' });
    }

    if (playlist.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not your playlist' });
    }

    playlist.songs = playlist.songs.filter((s) => s.toString() !== songId);
    await playlist.save();

    const updated = await Playlist.findById(req.params.id).populate('songs');
    res.json({ success: true, message: 'Song removed from playlist', playlist: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Delete Playlist ──────────────────────────────────────────────────────────
const deletePlaylist = async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ success: false, message: 'Playlist not found' });
    }

    if (playlist.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not your playlist' });
    }

    await playlist.deleteOne();
    res.json({ success: true, message: 'Playlist deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Update Playlist ──────────────────────────────────────────────────────────
const updatePlaylist = async (req, res) => {
  try {
    const { name, description, isPublic } = req.body;
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ success: false, message: 'Playlist not found' });
    }

    if (playlist.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not your playlist' });
    }

    if (name) playlist.name = name;
    if (description !== undefined) playlist.description = description;
    if (isPublic !== undefined) playlist.isPublic = isPublic;

    await playlist.save();
    res.json({ success: true, message: 'Playlist updated', playlist });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createPlaylist,
  getUserPlaylists,
  getPlaylist,
  addSongToPlaylist,
  removeSongFromPlaylist,
  deletePlaylist,
  updatePlaylist,
};

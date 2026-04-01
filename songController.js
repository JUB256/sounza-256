const path = require('path');
const fs = require('fs');
const Song = require('../models/Song');

// ─── Upload Song (Admin Only) ─────────────────────────────────────────────────
const uploadSong = async (req, res) => {
  try {
    const { title, artist, album, genre, duration } = req.body;

    if (!req.files?.audio) {
      return res.status(400).json({ success: false, message: 'Audio file is required' });
    }

    const audioPath = `/uploads/audio/${req.files.audio[0].filename}`;
    const coverPath = req.files?.cover
      ? `/uploads/covers/${req.files.cover[0].filename}`
      : '';

    const song = await Song.create({
      title,
      artist,
      album: album || 'Unknown Album',
      genre: genre || '',
      audioFile: audioPath,
      coverImage: coverPath,
      duration: duration ? Number(duration) : 0,
      uploadedBy: req.user._id,
    });

    res.status(201).json({ success: true, message: 'Song uploaded successfully', song });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Get All Songs ────────────────────────────────────────────────────────────
const getAllSongs = async (req, res) => {
  try {
    const { search, genre, page = 1, limit = 50 } = req.query;

    let query = {};

    if (search) {
      query = {
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { artist: { $regex: search, $options: 'i' } },
          { album: { $regex: search, $options: 'i' } },
        ],
      };
    }

    if (genre) {
      query.genre = { $regex: genre, $options: 'i' };
    }

    const total = await Song.countDocuments(query);
    const songs = await Song.find(query)
      .populate('uploadedBy', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      songs,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Get Single Song ──────────────────────────────────────────────────────────
const getSong = async (req, res) => {
  try {
    const song = await Song.findById(req.params.id).populate('uploadedBy', 'name');
    if (!song) {
      return res.status(404).json({ success: false, message: 'Song not found' });
    }
    res.json({ success: true, song });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Stream Audio ─────────────────────────────────────────────────────────────
const streamAudio = async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) {
      return res.status(404).json({ success: false, message: 'Song not found' });
    }

    const audioPath = path.join(__dirname, '..', song.audioFile);

    if (!fs.existsSync(audioPath)) {
      return res.status(404).json({ success: false, message: 'Audio file not found' });
    }

    const stat = fs.statSync(audioPath);
    const fileSize = stat.size;
    const range = req.headers.range;

    // Increment play count
    await Song.findByIdAndUpdate(req.params.id, { $inc: { plays: 1 } });

    if (range) {
      // Partial content streaming
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunkSize = end - start + 1;

      const fileStream = fs.createReadStream(audioPath, { start, end });
      const ext = path.extname(audioPath).toLowerCase();
      const mimeTypes = {
        '.mp3': 'audio/mpeg',
        '.wav': 'audio/wav',
        '.ogg': 'audio/ogg',
        '.m4a': 'audio/mp4',
        '.flac': 'audio/flac',
      };

      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': mimeTypes[ext] || 'audio/mpeg',
      });

      fileStream.pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': fileSize,
        'Content-Type': 'audio/mpeg',
        'Accept-Ranges': 'bytes',
      });
      fs.createReadStream(audioPath).pipe(res);
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Delete Song (Admin Only) ─────────────────────────────────────────────────
const deleteSong = async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) {
      return res.status(404).json({ success: false, message: 'Song not found' });
    }

    // Remove files from disk
    const audioPath = path.join(__dirname, '..', song.audioFile);
    if (fs.existsSync(audioPath)) fs.unlinkSync(audioPath);

    if (song.coverImage) {
      const coverPath = path.join(__dirname, '..', song.coverImage);
      if (fs.existsSync(coverPath)) fs.unlinkSync(coverPath);
    }

    await song.deleteOne();

    res.json({ success: true, message: 'Song deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { uploadSong, getAllSongs, getSong, streamAudio, deleteSong };

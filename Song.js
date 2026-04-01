const mongoose = require('mongoose');

const songSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Song title is required'],
      trim: true,
    },
    artist: {
      type: String,
      required: [true, 'Artist name is required'],
      trim: true,
    },
    album: {
      type: String,
      trim: true,
      default: 'Unknown Album',
    },
    coverImage: {
      type: String,
      default: '',
    },
    audioFile: {
      type: String,
      required: [true, 'Audio file is required'],
    },
    duration: {
      type: Number, // Duration in seconds
      default: 0,
    },
    genre: {
      type: String,
      trim: true,
      default: '',
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    plays: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Text index for search
songSchema.index({ title: 'text', artist: 'text', album: 'text' });

module.exports = mongoose.model('Song', songSchema);

import { usePlayer } from '../../context/PlayerContext';
import { useAuth } from '../../context/AuthContext';
import {
  HiPlay,
  HiPause,
  HiForward,
  HiBackward,
  HiSwitchHorizontal,
  HiRefresh,
  HiHeart,
  HiVolumeUp,
  HiVolumeOff,
} from 'react-icons/hi';
import { useState } from 'react';

// Format seconds to mm:ss
const fmt = (s) => {
  if (!s || isNaN(s)) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
};

const API_URL = import.meta.env.VITE_API_URL || '';

export default function MusicPlayer() {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    isShuffled,
    repeatMode,
    isLoading,
    togglePlay,
    playNext,
    playPrev,
    seek,
    setVolume,
    setIsShuffled,
    cycleRepeat,
  } = usePlayer();

  const { isLiked, toggleLike } = useAuth();
  const [prevVolume, setPrevVolume] = useState(0.8);

  const handleVolumeToggle = () => {
    if (volume > 0) {
      setPrevVolume(volume);
      setVolume(0);
    } else {
      setVolume(prevVolume || 0.8);
    }
  };

  const progress = duration ? (currentTime / duration) * 100 : 0;
  const liked = currentSong ? isLiked(currentSong._id) : false;

  const coverUrl = currentSong?.coverImage
    ? `${API_URL}${currentSong.coverImage}`
    : null;

  return (
    <div className="glass fixed bottom-0 left-0 right-0 z-50 px-4 py-3 md:py-4">
      <div className="max-w-screen-xl mx-auto flex items-center gap-4">

        {/* Song Info */}
        <div className="flex items-center gap-3 w-48 md:w-64 min-w-0">
          <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-sounza-card">
            {coverUrl ? (
              <img src={coverUrl} alt={currentSong.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-sounza-accent/40 to-purple-800/40 flex items-center justify-center">
                <span className="text-2xl">🎵</span>
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-sounza-text truncate">{currentSong?.title}</p>
            <p className="text-xs text-sounza-muted truncate">{currentSong?.artist}</p>
          </div>
          <button
            onClick={() => currentSong && toggleLike(currentSong._id)}
            className={`flex-shrink-0 transition-all duration-200 ${
              liked ? 'text-sounza-accent scale-110' : 'text-sounza-muted hover:text-sounza-text'
            }`}
          >
            <HiHeart className="text-lg" />
          </button>
        </div>

        {/* Center Controls */}
        <div className="flex-1 flex flex-col items-center gap-2">
          {/* Buttons */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsShuffled((s) => !s)}
              className={`transition-colors hidden sm:block ${isShuffled ? 'text-sounza-accent' : 'text-sounza-muted hover:text-sounza-text'}`}
            >
              <HiSwitchHorizontal className="text-lg" />
            </button>

            <button
              onClick={playPrev}
              className="text-sounza-muted hover:text-sounza-text transition-colors"
            >
              <HiBackward className="text-xl" />
            </button>

            <button
              onClick={togglePlay}
              disabled={isLoading}
              className="w-10 h-10 rounded-full bg-sounza-accent hover:bg-sounza-accent-hover flex items-center justify-center transition-all duration-200 shadow-lg shadow-sounza-accent/30 active:scale-90 disabled:opacity-60"
            >
              {isLoading ? (
                <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
              ) : isPlaying ? (
                <HiPause className="text-white text-lg" />
              ) : (
                <HiPlay className="text-white text-lg ml-0.5" />
              )}
            </button>

            <button
              onClick={playNext}
              className="text-sounza-muted hover:text-sounza-text transition-colors"
            >
              <HiForward className="text-xl" />
            </button>

            <button
              onClick={cycleRepeat}
              className={`transition-colors hidden sm:flex items-center gap-0.5 ${repeatMode !== 'none' ? 'text-sounza-accent' : 'text-sounza-muted hover:text-sounza-text'}`}
              title={`Repeat: ${repeatMode}`}
            >
              <HiRefresh className="text-lg" />
              {repeatMode === 'one' && <span className="text-[10px] font-bold -ml-0.5">1</span>}
            </button>
          </div>

          {/* Progress Bar */}
          <div className="w-full flex items-center gap-2">
            <span className="text-[10px] text-sounza-muted w-8 text-right">{fmt(currentTime)}</span>
            <div className="flex-1 relative">
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={currentTime}
                onChange={(e) => seek(Number(e.target.value))}
                className="w-full h-1 accent-sounza-accent"
                style={{
                  background: `linear-gradient(to right, #6c63ff ${progress}%, #2a2a3a ${progress}%)`,
                }}
              />
            </div>
            <span className="text-[10px] text-sounza-muted w-8">{fmt(duration)}</span>
          </div>
        </div>

        {/* Volume - desktop only */}
        <div className="hidden md:flex items-center gap-2 w-32">
          <button onClick={handleVolumeToggle} className="text-sounza-muted hover:text-sounza-text transition-colors">
            {volume === 0 ? <HiVolumeOff className="text-lg" /> : <HiVolumeUp className="text-lg" />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="flex-1 accent-sounza-accent"
            style={{
              background: `linear-gradient(to right, #6c63ff ${volume * 100}%, #2a2a3a ${volume * 100}%)`,
            }}
          />
        </div>
      </div>
    </div>
  );
}

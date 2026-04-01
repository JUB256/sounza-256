import { usePlayer } from '../../context/PlayerContext';
import { useAuth } from '../../context/AuthContext';
import { playlistService } from '../../services/api';
import { useState } from 'react';
import { HiPlay, HiPause, HiHeart, HiDotsHorizontal, HiPlus } from 'react-icons/hi';

const API_URL = import.meta.env.VITE_API_URL || '';

// ─── Equalizer SVG (animated) ─────────────────────────────────────────────────
const Equalizer = () => (
  <div className="flex items-end gap-[2px] h-4">
    {[1, 2, 3].map((i) => (
      <div key={i} className="equalizer-bar h-4" style={{ animationDelay: `${i * 0.15}s` }} />
    ))}
  </div>
);

export default function SongRow({
  song,
  index,
  queue,
  showIndex = true,
  playlists = [],
  onLike,
  onAddToPlaylist,
}) {
  const { playSong, currentSong, isPlaying } = usePlayer();
  const { isLiked, toggleLike } = useAuth();
  const [showMenu, setShowMenu] = useState(false);
  const [addingTo, setAddingTo] = useState(null);

  const isActive = currentSong?._id === song._id;
  const liked = isLiked(song._id);

  const coverUrl = song.coverImage ? `${API_URL}${song.coverImage}` : null;

  const handlePlay = () => {
    playSong(song, queue, index);
  };

  const handleLike = async (e) => {
    e.stopPropagation();
    await toggleLike(song._id);
    onLike?.();
  };

  const handleAddToPlaylist = async (e, playlistId) => {
    e.stopPropagation();
    setAddingTo(playlistId);
    try {
      await playlistService.addSong(playlistId, song._id);
      onAddToPlaylist?.();
    } catch (err) {
      console.error(err);
    } finally {
      setAddingTo(null);
      setShowMenu(false);
    }
  };

  const fmt = (s) => {
    if (!s) return '';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div
      className={`song-row relative ${isActive ? 'bg-sounza-card' : ''}`}
      onClick={handlePlay}
    >
      {/* Index / Play indicator */}
      {showIndex && (
        <div className="w-8 text-center flex-shrink-0">
          {isActive && isPlaying ? (
            <Equalizer />
          ) : (
            <span className={`text-sm ${isActive ? 'text-sounza-accent' : 'text-sounza-muted'} group-hover:hidden`}>
              {index + 1}
            </span>
          )}
          <div className="hidden group-hover:flex items-center justify-center">
            {isActive && isPlaying ? (
              <HiPause className="text-sounza-text text-lg" />
            ) : (
              <HiPlay className="text-sounza-text text-lg" />
            )}
          </div>
        </div>
      )}

      {/* Cover */}
      <div className="w-10 h-10 rounded overflow-hidden flex-shrink-0 bg-sounza-border">
        {coverUrl ? (
          <img src={coverUrl} alt={song.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-sounza-accent/30 to-purple-800/30 flex items-center justify-center text-sm">
            🎵
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium truncate ${isActive ? 'text-sounza-accent' : 'text-sounza-text'}`}>
          {song.title}
        </p>
        <p className="text-xs text-sounza-muted truncate">{song.artist}</p>
      </div>

      {/* Album - hidden on mobile */}
      <p className="hidden md:block text-sm text-sounza-muted truncate max-w-[180px]">
        {song.album}
      </p>

      {/* Duration & Actions */}
      <div className="flex items-center gap-3 flex-shrink-0 ml-2">
        <button
          onClick={handleLike}
          className={`transition-all duration-200 ${
            liked ? 'text-sounza-accent' : 'text-transparent group-hover:text-sounza-muted hover:!text-sounza-accent'
          }`}
        >
          <HiHeart className="text-lg" />
        </button>

        <span className="text-xs text-sounza-muted w-10 text-right">{fmt(song.duration)}</span>

        {/* Context Menu */}
        {playlists.length > 0 && (
          <div className="relative">
            <button
              onClick={(e) => { e.stopPropagation(); setShowMenu((v) => !v); }}
              className="text-transparent group-hover:text-sounza-muted hover:!text-sounza-text transition-colors p-1"
            >
              <HiDotsHorizontal />
            </button>

            {showMenu && (
              <div
                className="absolute right-0 bottom-8 bg-sounza-card border border-sounza-border rounded-xl shadow-xl z-50 min-w-[180px] py-2 animate-fade-in"
                onClick={(e) => e.stopPropagation()}
              >
                <p className="text-xs text-sounza-muted px-4 py-1 font-semibold uppercase tracking-wider">
                  Add to playlist
                </p>
                {playlists.map((pl) => (
                  <button
                    key={pl._id}
                    onClick={(e) => handleAddToPlaylist(e, pl._id)}
                    disabled={addingTo === pl._id}
                    className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-sounza-text hover:bg-sounza-surface transition-colors"
                  >
                    <HiPlus className="text-sounza-accent flex-shrink-0" />
                    <span className="truncate">{pl.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

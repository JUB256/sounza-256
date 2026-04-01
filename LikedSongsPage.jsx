import { useState, useEffect, useCallback } from 'react';
import { userService, playlistService } from '../services/api';
import { usePlayer } from '../context/PlayerContext';
import SongRow from '../components/song/SongRow';
import { HiHeart, HiPlay } from 'react-icons/hi';

export default function LikedSongsPage() {
  const [songs, setSongs] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const { playSong } = usePlayer();

  const fetchLiked = useCallback(async () => {
    try {
      const [likedRes, playlistsRes] = await Promise.all([
        userService.getLikedSongs(),
        playlistService.getAll(),
      ]);
      setSongs(likedRes.data.likedSongs);
      setPlaylists(playlistsRes.data.playlists);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchLiked(); }, [fetchLiked]);

  const playAll = () => {
    if (songs.length > 0) playSong(songs[0], songs, 0);
  };

  if (loading) {
    return (
      <div className="p-8 space-y-3">
        {Array(6).fill(0).map((_, i) => (
          <div key={i} className="h-14 bg-sounza-card rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-end gap-6 mb-8">
        <div className="w-36 h-36 rounded-2xl bg-gradient-to-br from-sounza-accent via-purple-600 to-pink-600 flex items-center justify-center shadow-2xl shadow-sounza-accent/20 flex-shrink-0">
          <HiHeart className="text-white text-6xl" />
        </div>
        <div>
          <p className="text-xs text-sounza-muted font-semibold uppercase tracking-widest mb-1">Playlist</p>
          <h1 className="text-4xl font-bold text-sounza-text mb-2">Liked Songs</h1>
          <p className="text-sounza-muted text-sm">
            {songs.length} song{songs.length !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {songs.length > 0 && (
        <button
          onClick={playAll}
          className="btn-primary flex items-center gap-2 mb-8"
        >
          <HiPlay className="text-lg" />
          Play All
        </button>
      )}

      {songs.length === 0 ? (
        <div className="text-center py-20 text-sounza-muted">
          <div className="text-5xl mb-4">💔</div>
          <p className="text-lg font-medium">No liked songs yet</p>
          <p className="text-sm mt-1">Heart songs you love while browsing</p>
        </div>
      ) : (
        <div className="space-y-0.5">
          {songs.map((song, i) => (
            <SongRow
              key={song._id}
              song={song}
              index={i}
              queue={songs}
              playlists={playlists}
              onLike={fetchLiked}
            />
          ))}
        </div>
      )}
    </div>
  );
}

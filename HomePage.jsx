import { useState, useEffect, useCallback } from 'react';
import { songService, playlistService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import SongRow from '../components/song/SongRow';
import { HiMusicNote, HiPlay } from 'react-icons/hi';

export default function HomePage() {
  const [songs, setSongs] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { playSong } = usePlayer();

  const fetchData = useCallback(async () => {
    try {
      const [songsRes, playlistsRes] = await Promise.all([
        songService.getAll({ limit: 50 }),
        playlistService.getAll(),
      ]);
      setSongs(songsRes.data.songs);
      setPlaylists(playlistsRes.data.playlists);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const playAll = () => {
    if (songs.length > 0) playSong(songs[0], songs, 0);
  };

  if (loading) {
    return (
      <div className="p-8 space-y-3">
        {Array(8).fill(0).map((_, i) => (
          <div key={i} className="h-14 bg-sounza-card rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-sounza-text mb-1">
          Good {getGreeting()}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-sounza-muted">Here's what's playing today</p>
      </div>

      {/* Songs */}
      <div className="mb-2">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-sounza-text flex items-center gap-2">
            <HiMusicNote className="text-sounza-accent" />
            All Songs
            <span className="text-sm text-sounza-muted font-normal ml-1">({songs.length})</span>
          </h2>
          {songs.length > 0 && (
            <button
              onClick={playAll}
              className="btn-primary flex items-center gap-2 text-sm"
            >
              <HiPlay className="text-lg" />
              Play All
            </button>
          )}
        </div>

        {songs.length === 0 ? (
          <div className="text-center py-20 text-sounza-muted">
            <div className="text-5xl mb-4">🎵</div>
            <p className="text-lg font-medium">No songs yet</p>
            <p className="text-sm mt-1">
              {user?.role === 'admin'
                ? 'Upload some music to get started'
                : 'Ask an admin to upload music'}
            </p>
          </div>
        ) : (
          <>
            {/* Table header - desktop */}
            <div className="hidden md:flex items-center gap-4 px-4 py-2 text-xs text-sounza-muted font-semibold uppercase tracking-wider border-b border-sounza-border mb-1">
              <div className="w-8 text-center">#</div>
              <div className="w-10" />
              <div className="flex-1">Title</div>
              <div className="w-44">Album</div>
              <div className="w-16 text-right">Duration</div>
              <div className="w-20" />
            </div>

            <div className="space-y-0.5">
              {songs.map((song, i) => (
                <SongRow
                  key={song._id}
                  song={song}
                  index={i}
                  queue={songs}
                  playlists={playlists}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

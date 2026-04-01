import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { playlistService } from '../services/api';
import { HiPlus, HiCollection, HiX } from 'react-icons/hi';

export default function PlaylistsPage() {
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchPlaylists = useCallback(async () => {
    try {
      const { data } = await playlistService.getAll();
      setPlaylists(data.playlists);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPlaylists(); }, [fetchPlaylists]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      await playlistService.create({ name: newName.trim() });
      setNewName('');
      setShowCreate(false);
      fetchPlaylists();
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-sounza-text flex items-center gap-2">
          <HiCollection className="text-sounza-accent" />
          My Playlists
        </h1>
        <button
          onClick={() => setShowCreate(true)}
          className="btn-primary flex items-center gap-2"
        >
          <HiPlus className="text-lg" />
          New Playlist
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="aspect-square bg-sounza-card rounded-xl animate-pulse" />
          ))}
        </div>
      ) : playlists.length === 0 ? (
        <div className="text-center py-20 text-sounza-muted">
          <div className="text-5xl mb-4">🎧</div>
          <p className="text-lg font-medium">No playlists yet</p>
          <p className="text-sm mt-1 mb-6">Create your first playlist to get started</p>
          <button onClick={() => setShowCreate(true)} className="btn-primary">
            Create Playlist
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {playlists.map((pl) => (
            <Link
              key={pl._id}
              to={`/playlists/${pl._id}`}
              className="group block bg-sounza-card border border-sounza-border rounded-xl p-4 hover:bg-sounza-border/30 transition-all duration-200 hover:scale-[1.02]"
            >
              <div className="w-full aspect-square rounded-lg bg-gradient-to-br from-sounza-accent/40 via-purple-700/30 to-pink-700/20 mb-3 flex items-center justify-center overflow-hidden">
                {pl.songs?.length > 0 ? (
                  <div className="grid grid-cols-2 gap-0.5 w-full h-full">
                    {pl.songs.slice(0, 4).map((s, i) => (
                      <div key={i} className="bg-sounza-surface flex items-center justify-center text-lg">
                        🎵
                      </div>
                    ))}
                    {pl.songs.length < 4 &&
                      Array(4 - pl.songs.length).fill(0).map((_, i) => (
                        <div key={i} className="bg-sounza-surface/50" />
                      ))
                    }
                  </div>
                ) : (
                  <HiCollection className="text-4xl text-sounza-accent/60" />
                )}
              </div>
              <h3 className="font-semibold text-sounza-text truncate group-hover:text-sounza-accent transition-colors">
                {pl.name}
              </h3>
              <p className="text-xs text-sounza-muted mt-0.5">
                {pl.songs?.length || 0} song{pl.songs?.length !== 1 ? 's' : ''}
              </p>
            </Link>
          ))}
        </div>
      )}

      {/* Create Playlist Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="card max-w-sm w-full animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Create Playlist</h3>
              <button onClick={() => setShowCreate(false)} className="text-sounza-muted hover:text-sounza-text">
                <HiX className="text-xl" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="input-field"
                placeholder="Playlist name"
                autoFocus
                maxLength={100}
              />
              <div className="flex gap-3 justify-end">
                <button type="button" onClick={() => setShowCreate(false)} className="btn-ghost">
                  Cancel
                </button>
                <button type="submit" disabled={!newName.trim() || creating} className="btn-primary">
                  {creating ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

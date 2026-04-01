import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { playlistService } from '../services/api';
import { usePlayer } from '../context/PlayerContext';
import SongRow from '../components/song/SongRow';
import { HiPlay, HiTrash, HiPencil, HiX, HiCheck } from 'react-icons/hi';

export default function PlaylistPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { playSong } = usePlayer();
  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [deleting, setDeleting] = useState(false);

  const fetchPlaylist = useCallback(async () => {
    try {
      const { data } = await playlistService.getOne(id);
      setPlaylist(data.playlist);
      setEditName(data.playlist.name);
    } catch (err) {
      navigate('/playlists');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchPlaylist(); }, [fetchPlaylist]);

  const handlePlay = () => {
    const songs = playlist?.songs || [];
    if (songs.length > 0) playSong(songs[0], songs, 0);
  };

  const handleSaveName = async () => {
    if (!editName.trim()) return;
    try {
      await playlistService.update(id, { name: editName.trim() });
      setPlaylist((p) => ({ ...p, name: editName.trim() }));
      setEditing(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this playlist?')) return;
    setDeleting(true);
    try {
      await playlistService.delete(id);
      navigate('/playlists');
    } catch (err) {
      setDeleting(false);
    }
  };

  const handleRemoveSong = async (songId) => {
    try {
      await playlistService.removeSong(id, songId);
      setPlaylist((p) => ({
        ...p,
        songs: p.songs.filter((s) => s._id !== songId),
      }));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="p-8 space-y-3">
        <div className="h-40 bg-sounza-card rounded-2xl animate-pulse mb-8" />
        {Array(6).fill(0).map((_, i) => (
          <div key={i} className="h-14 bg-sounza-card rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  const songs = playlist?.songs || [];

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-end gap-6 mb-8">
        <div className="w-36 h-36 rounded-2xl bg-gradient-to-br from-sounza-accent/60 via-purple-700/40 to-sounza-bg flex items-center justify-center shadow-xl shadow-sounza-accent/10 flex-shrink-0 text-5xl">
          🎧
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-sounza-muted font-semibold uppercase tracking-widest mb-2">Playlist</p>

          {editing ? (
            <div className="flex items-center gap-2">
              <input
                autoFocus
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="input-field text-3xl font-bold py-1 text-sounza-text bg-transparent border-b border-sounza-accent rounded-none px-0 flex-1"
                onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
              />
              <button onClick={handleSaveName} className="text-sounza-accent hover:text-sounza-accent-hover"><HiCheck className="text-xl" /></button>
              <button onClick={() => setEditing(false)} className="text-sounza-muted hover:text-sounza-text"><HiX className="text-xl" /></button>
            </div>
          ) : (
            <h1 className="text-4xl font-bold text-sounza-text mb-2 truncate">{playlist?.name}</h1>
          )}

          <p className="text-sounza-muted text-sm">{songs.length} song{songs.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 mb-8">
        {songs.length > 0 && (
          <button onClick={handlePlay} className="btn-primary flex items-center gap-2">
            <HiPlay className="text-lg" /> Play All
          </button>
        )}
        <button
          onClick={() => setEditing(true)}
          className="btn-ghost flex items-center gap-2"
        >
          <HiPencil /> Rename
        </button>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="btn-ghost flex items-center gap-2 text-red-400 hover:text-red-300 hover:bg-red-500/10"
        >
          <HiTrash /> Delete
        </button>
      </div>

      {/* Songs */}
      {songs.length === 0 ? (
        <div className="text-center py-20 text-sounza-muted">
          <div className="text-5xl mb-4">🎵</div>
          <p className="text-lg font-medium">This playlist is empty</p>
          <p className="text-sm mt-1">Add songs by clicking the ⋯ menu on any song</p>
        </div>
      ) : (
        <div className="space-y-0.5">
          {songs.map((song, i) => (
            <div key={song._id} className="relative group/row">
              <SongRow
                song={song}
                index={i}
                queue={songs}
              />
              <button
                onClick={() => handleRemoveSong(song._id)}
                className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover/row:opacity-100 text-sounza-muted hover:text-red-400 transition-all p-1 z-10"
                title="Remove from playlist"
              >
                <HiX />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

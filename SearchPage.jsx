import { useState, useCallback, useEffect, useRef } from 'react';
import { songService, playlistService } from '../services/api';
import SongRow from '../components/song/SongRow';
import { HiSearch, HiX } from 'react-icons/hi';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [songs, setSongs] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const inputRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    playlistService.getAll().then(({ data }) => setPlaylists(data.playlists)).catch(() => {});
  }, []);

  const search = useCallback(async (q) => {
    if (!q.trim()) {
      setSongs([]);
      setSearched(false);
      return;
    }
    setLoading(true);
    setSearched(true);
    try {
      const { data } = await songService.getAll({ search: q, limit: 50 });
      setSongs(data.songs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(val), 400);
  };

  const clear = () => {
    setQuery('');
    setSongs([]);
    setSearched(false);
    inputRef.current?.focus();
  };

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-sounza-text mb-6">Search</h1>

      {/* Search Input */}
      <div className="relative mb-8">
        <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-sounza-muted text-xl" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleChange}
          placeholder="Search songs, artists, albums..."
          className="input-field pl-11 pr-11 text-base py-4"
        />
        {query && (
          <button
            onClick={clear}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-sounza-muted hover:text-sounza-text"
          >
            <HiX className="text-xl" />
          </button>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div className="space-y-2">
          {Array(5).fill(0).map((_, i) => (
            <div key={i} className="h-14 bg-sounza-card rounded-lg animate-pulse" />
          ))}
        </div>
      ) : searched ? (
        songs.length > 0 ? (
          <>
            <p className="text-sm text-sounza-muted mb-4">
              {songs.length} result{songs.length !== 1 ? 's' : ''} for "{query}"
            </p>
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
        ) : (
          <div className="text-center py-20 text-sounza-muted">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-lg font-medium">No results found</p>
            <p className="text-sm mt-1">Try a different search term</p>
          </div>
        )
      ) : (
        <div className="text-center py-20 text-sounza-muted">
          <div className="text-5xl mb-4">🎵</div>
          <p className="text-lg font-medium">Find your music</p>
          <p className="text-sm mt-1">Search by song, artist, or album</p>
        </div>
      )}
    </div>
  );
}

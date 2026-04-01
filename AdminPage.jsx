import { useState, useCallback } from 'react';
import { songService } from '../services/api';
import { HiUpload, HiMusicNote, HiPhotograph, HiCheckCircle, HiTrash } from 'react-icons/hi';

export default function AdminPage() {
  const [form, setForm] = useState({
    title: '',
    artist: '',
    album: '',
    genre: '',
    duration: '',
  });
  const [audioFile, setAudioFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverFile(file);
      setCoverPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!audioFile) {
      setError('Please select an audio file');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v); });
      fd.append('audio', audioFile);
      if (coverFile) fd.append('cover', coverFile);

      await songService.upload(fd);

      setSuccess(`"${form.title}" uploaded successfully!`);
      setForm({ title: '', artist: '', album: '', genre: '', duration: '' });
      setAudioFile(null);
      setCoverFile(null);
      setCoverPreview(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-sounza-text flex items-center gap-2">
          <HiUpload className="text-sounza-accent" />
          Upload Music
        </h1>
        <p className="text-sounza-muted mt-1">Add new tracks to the SOUNZA library</p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-5">
          {success && (
            <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg px-4 py-3">
              <HiCheckCircle className="text-xl flex-shrink-0" />
              <span className="text-sm">{success}</span>
            </div>
          )}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-4 py-3">
              {error}
            </div>
          )}

          {/* Song Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-sounza-muted mb-2">
                Song Title <span className="text-red-400">*</span>
              </label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                className="input-field"
                placeholder="Enter song title"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-sounza-muted mb-2">
                Artist <span className="text-red-400">*</span>
              </label>
              <input
                name="artist"
                value={form.artist}
                onChange={handleChange}
                className="input-field"
                placeholder="Artist name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-sounza-muted mb-2">Album</label>
              <input
                name="album"
                value={form.album}
                onChange={handleChange}
                className="input-field"
                placeholder="Album name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-sounza-muted mb-2">Genre</label>
              <input
                name="genre"
                value={form.genre}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g. Pop, Rock, Jazz"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-sounza-muted mb-2">
                Duration (seconds)
              </label>
              <input
                name="duration"
                type="number"
                min="0"
                value={form.duration}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g. 210"
              />
            </div>
          </div>

          {/* Audio File Upload */}
          <div>
            <label className="block text-sm font-medium text-sounza-muted mb-2">
              Audio File <span className="text-red-400">*</span>
            </label>
            <label className={`flex items-center gap-3 border-2 border-dashed rounded-xl p-5 cursor-pointer transition-all ${
              audioFile
                ? 'border-sounza-accent bg-sounza-accent/5'
                : 'border-sounza-border hover:border-sounza-accent/50 hover:bg-sounza-accent/5'
            }`}>
              <HiMusicNote className={`text-2xl flex-shrink-0 ${audioFile ? 'text-sounza-accent' : 'text-sounza-muted'}`} />
              <div className="flex-1 min-w-0">
                {audioFile ? (
                  <>
                    <p className="text-sm font-medium text-sounza-text truncate">{audioFile.name}</p>
                    <p className="text-xs text-sounza-muted">{(audioFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-medium text-sounza-text">Click to select audio</p>
                    <p className="text-xs text-sounza-muted">MP3, WAV, OGG, M4A, FLAC (max 50MB)</p>
                  </>
                )}
              </div>
              {audioFile && (
                <button
                  type="button"
                  onClick={(e) => { e.preventDefault(); setAudioFile(null); }}
                  className="text-sounza-muted hover:text-red-400 p-1"
                >
                  <HiTrash />
                </button>
              )}
              <input
                type="file"
                accept=".mp3,.wav,.ogg,.m4a,.flac"
                onChange={(e) => setAudioFile(e.target.files[0])}
                className="hidden"
              />
            </label>
          </div>

          {/* Cover Image Upload */}
          <div>
            <label className="block text-sm font-medium text-sounza-muted mb-2">
              Cover Image
            </label>
            <div className="flex items-start gap-4">
              {/* Preview */}
              {coverPreview && (
                <div className="relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                  <img src={coverPreview} alt="Cover preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => { setCoverFile(null); setCoverPreview(null); }}
                    className="absolute top-1 right-1 bg-black/60 rounded-full p-0.5 text-white"
                  >
                    <HiTrash className="text-xs" />
                  </button>
                </div>
              )}

              <label className={`flex-1 flex items-center gap-3 border-2 border-dashed rounded-xl p-5 cursor-pointer transition-all ${
                coverFile
                  ? 'border-sounza-accent bg-sounza-accent/5'
                  : 'border-sounza-border hover:border-sounza-accent/50'
              }`}>
                <HiPhotograph className={`text-2xl flex-shrink-0 ${coverFile ? 'text-sounza-accent' : 'text-sounza-muted'}`} />
                <div>
                  <p className="text-sm font-medium text-sounza-text">
                    {coverFile ? coverFile.name : 'Click to select cover image'}
                  </p>
                  <p className="text-xs text-sounza-muted">JPG, PNG, WebP (max 5MB)</p>
                </div>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.gif"
                  onChange={handleCoverChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2 py-3"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <HiUpload className="text-lg" />
                Upload Song
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

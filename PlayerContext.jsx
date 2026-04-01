import { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import { songService } from '../services/api';

const PlayerContext = createContext(null);

export const PlayerProvider = ({ children }) => {
  const audioRef = useRef(new Audio());
  const [currentSong, setCurrentSong] = useState(null);
  const [queue, setQueue] = useState([]);
  const [queueIndex, setQueueIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isShuffled, setIsShuffled] = useState(false);
  const [repeatMode, setRepeatMode] = useState('none'); // 'none' | 'one' | 'all'
  const [isLoading, setIsLoading] = useState(false);

  const audio = audioRef.current;

  // ─── Audio Event Listeners ──────────────────────────────────────────────────
  useEffect(() => {
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onDurationChange = () => setDuration(audio.duration || 0);
    const onEnded = () => handleEnded();
    const onCanPlay = () => setIsLoading(false);
    const onWaiting = () => setIsLoading(true);

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('durationchange', onDurationChange);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('waiting', onWaiting);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('durationchange', onDurationChange);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('waiting', onWaiting);
    };
  }, [queue, queueIndex, repeatMode]);

  useEffect(() => {
    audio.volume = volume;
  }, [volume]);

  const handleEnded = useCallback(() => {
    if (repeatMode === 'one') {
      audio.currentTime = 0;
      audio.play();
    } else if (repeatMode === 'all' || queueIndex < queue.length - 1) {
      playNext();
    } else {
      setIsPlaying(false);
    }
  }, [repeatMode, queueIndex, queue]);

  // ─── Play a song ────────────────────────────────────────────────────────────
  const playSong = useCallback(async (song, songQueue = null, index = 0) => {
    if (songQueue) {
      setQueue(songQueue);
      setQueueIndex(index);
    }

    if (currentSong?._id === song._id && !songQueue) {
      // Toggle play/pause
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        await audio.play();
        setIsPlaying(true);
      }
      return;
    }

    setIsLoading(true);
    setCurrentSong(song);
    audio.src = songService.getStreamUrl(song._id);
    audio.load();

    try {
      await audio.play();
      setIsPlaying(true);
    } catch (err) {
      console.error('Playback error:', err);
      setIsPlaying(false);
    }
  }, [currentSong, isPlaying]);

  const togglePlay = useCallback(async () => {
    if (!currentSong) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      await audio.play();
      setIsPlaying(true);
    }
  }, [isPlaying, currentSong]);

  const playNext = useCallback(() => {
    if (queue.length === 0) return;
    const nextIndex = (queueIndex + 1) % queue.length;
    setQueueIndex(nextIndex);
    playSong(queue[nextIndex]);
  }, [queue, queueIndex]);

  const playPrev = useCallback(() => {
    if (queue.length === 0) return;
    // If more than 3 seconds in, restart current song
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    const prevIndex = queueIndex <= 0 ? queue.length - 1 : queueIndex - 1;
    setQueueIndex(prevIndex);
    playSong(queue[prevIndex]);
  }, [queue, queueIndex]);

  const seek = useCallback((time) => {
    audio.currentTime = time;
    setCurrentTime(time);
  }, []);

  const cycleRepeat = useCallback(() => {
    setRepeatMode((m) => (m === 'none' ? 'all' : m === 'all' ? 'one' : 'none'));
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        currentSong,
        isPlaying,
        currentTime,
        duration,
        volume,
        isShuffled,
        repeatMode,
        isLoading,
        queue,
        queueIndex,
        playSong,
        togglePlay,
        playNext,
        playPrev,
        seek,
        setVolume,
        setIsShuffled,
        cycleRepeat,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = () => {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
};

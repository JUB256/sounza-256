import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService, userService } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [likedSongs, setLikedSongs] = useState([]);

  // Restore session on mount
  useEffect(() => {
    const token = localStorage.getItem('sounza_token');
    const savedUser = localStorage.getItem('sounza_user');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
      // Verify token is still valid
      authService.getMe()
        .then(({ data }) => {
          setUser(data.user);
          setLikedSongs(data.user.likedSongs?.map((s) => s._id || s) || []);
        })
        .catch(() => logout())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const { data } = await authService.login({ email, password });
    localStorage.setItem('sounza_token', data.token);
    localStorage.setItem('sounza_user', JSON.stringify(data.user));
    setUser(data.user);
    setLikedSongs(data.user.likedSongs || []);
    return data;
  };

  const register = async (name, email, password) => {
    const { data } = await authService.register({ name, email, password });
    localStorage.setItem('sounza_token', data.token);
    localStorage.setItem('sounza_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('sounza_token');
    localStorage.removeItem('sounza_user');
    setUser(null);
    setLikedSongs([]);
  };

  const toggleLike = useCallback(async (songId) => {
    const { data } = await userService.toggleLike(songId);
    setLikedSongs(data.likedSongs.map((s) => s._id || s));
    return data.liked;
  }, []);

  const isLiked = useCallback(
    (songId) => likedSongs.some((id) => id.toString() === songId.toString()),
    [likedSongs]
  );

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, likedSongs, toggleLike, isLiked }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

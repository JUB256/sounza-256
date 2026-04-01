import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useState } from 'react';
import {
  HiHome,
  HiSearch,
  HiHeart,
  HiCollection,
  HiUpload,
  HiLogout,
  HiMusicNote,
} from 'react-icons/hi';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/', icon: HiHome, label: 'Home', exact: true },
    { to: '/search', icon: HiSearch, label: 'Search' },
    { to: '/liked', icon: HiHeart, label: 'Liked Songs' },
    { to: '/playlists', icon: HiCollection, label: 'My Playlists' },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 min-w-[240px] bg-sounza-surface border-r border-sounza-border h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-sounza-border">
        <div className="w-9 h-9 bg-sounza-accent rounded-lg flex items-center justify-center shadow-lg shadow-sounza-accent/30">
          <HiMusicNote className="text-white text-lg" />
        </div>
        <span
          className="text-2xl font-bold tracking-widest text-sounza-text"
          style={{ fontFamily: 'DM Sans, sans-serif', letterSpacing: '0.15em' }}
        >
          SOUNZA
        </span>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label, exact }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            className={({ isActive }) =>
              `nav-link ${isActive ? 'active text-sounza-text bg-sounza-card' : ''}`
            }
          >
            <Icon className="text-xl flex-shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}

        {user?.role === 'admin' && (
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `nav-link ${isActive ? 'active text-sounza-accent' : 'text-sounza-accent/70 hover:text-sounza-accent'}`
            }
          >
            <HiUpload className="text-xl flex-shrink-0" />
            <span>Upload Music</span>
          </NavLink>
        )}
      </nav>

      {/* User Profile at bottom */}
      <div className="border-t border-sounza-border p-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sounza-accent to-purple-700 flex items-center justify-center font-bold text-white text-sm flex-shrink-0">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-sounza-text truncate">{user?.name}</p>
            <p className="text-xs text-sounza-muted capitalize">{user?.role}</p>
          </div>
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="text-sounza-muted hover:text-red-400 transition-colors p-1"
            title="Logout"
          >
            <HiLogout className="text-lg" />
          </button>
        </div>
      </div>

      {/* Logout Confirm Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="card max-w-sm w-full mx-4 animate-slide-up">
            <h3 className="text-lg font-semibold mb-2">Log out of SOUNZA?</h3>
            <p className="text-sounza-muted text-sm mb-6">Your session will end.</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="btn-ghost"
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 text-white font-semibold px-5 py-2 rounded-full transition-colors"
              >
                Log out
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

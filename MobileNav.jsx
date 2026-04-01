import { NavLink } from 'react-router-dom';
import { HiHome, HiSearch, HiHeart, HiCollection } from 'react-icons/hi';
import { usePlayer } from '../../context/PlayerContext';

export default function MobileNav() {
  const { currentSong } = usePlayer();

  return (
    <nav
      className={`md:hidden fixed bottom-0 left-0 right-0 glass z-40 ${
        currentSong ? 'bottom-20' : 'bottom-0'
      }`}
    >
      <div className="flex items-center justify-around px-2 py-2">
        {[
          { to: '/', icon: HiHome, label: 'Home', exact: true },
          { to: '/search', icon: HiSearch, label: 'Search' },
          { to: '/liked', icon: HiHeart, label: 'Liked' },
          { to: '/playlists', icon: HiCollection, label: 'Library' },
        ].map(({ to, icon: Icon, label, exact }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-4 py-2 rounded-lg transition-colors ${
                isActive
                  ? 'text-sounza-accent'
                  : 'text-sounza-muted hover:text-sounza-text'
              }`
            }
          >
            <Icon className="text-xl" />
            <span className="text-[10px] font-medium">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

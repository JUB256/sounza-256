import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import MusicPlayer from '../player/MusicPlayer';
import MobileNav from './MobileNav';
import { usePlayer } from '../../context/PlayerContext';

export default function AppLayout() {
  const { currentSong } = usePlayer();

  return (
    <div className="flex h-screen overflow-hidden bg-sounza-bg">
      {/* Sidebar - desktop */}
      <Sidebar />

      {/* Main content */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <main
          className={`flex-1 overflow-y-auto ${currentSong ? 'pb-24 md:pb-28' : 'pb-16 md:pb-0'}`}
        >
          <Outlet />
        </main>

        {/* Music Player Bar */}
        {currentSong && <MusicPlayer />}
      </div>

      {/* Mobile bottom nav */}
      <MobileNav />
    </div>
  );
}

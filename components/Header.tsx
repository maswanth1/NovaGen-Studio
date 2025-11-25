
import React from 'react';
import { User, LogOut, Home, MessageSquare, Image, Video, UserPlus } from 'lucide-react';
import { User as UserType, TabType } from '../types';

interface HeaderProps {
  user: UserType | null;
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  onLoginClick: () => void;
  onSignupClick: () => void;
  onLogoutClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, activeTab, setActiveTab, onLoginClick, onSignupClick, onLogoutClick }) => {
  
  const navItems: { id: TabType; label: string; icon: any }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'chat', label: 'Chat', icon: MessageSquare },
    { id: 'image', label: 'Image', icon: Image },
    { id: 'video', label: 'Video', icon: Video },
  ];

  return (
    <header className="sticky top-0 z-20 backdrop-blur-xl bg-slate-950/80 border-b border-white/5 pb-2 mb-4 px-4 pt-4">
      <div className="flex flex-col md:flex-row items-center justify-between max-w-7xl mx-auto gap-4 md:gap-0">
        
        {/* Brand */}
        <div className="flex items-center gap-3 cursor-pointer self-start md:self-auto" onClick={() => setActiveTab('home')}>
          <div className="relative w-10 h-10 rounded-2xl bg-[conic-gradient(from_180deg_at_50%_50%,#6366f1,#22c55e,#06b6d4,#f97316,#6366f1)] flex items-center justify-center shadow-[0_0_20px_rgba(79,70,229,0.5)] overflow-hidden group">
            <div className="absolute inset-[1px] rounded-[15px] bg-slate-900 flex items-center justify-center">
              <span className="text-xs font-bold text-white tracking-widest group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-indigo-400 group-hover:to-pink-400 transition-all">AI</span>
            </div>
          </div>
          <div>
            <div className="font-semibold text-lg leading-tight text-white tracking-tight">NovaGen Studio</div>
            <div className="text-xs text-slate-400 hidden sm:block">All-in-one model hub</div>
          </div>
        </div>

        {/* Navigation Tabs - Visible on all screens now */}
        <div className="flex items-center bg-slate-900/80 p-1 rounded-xl border border-slate-800 shadow-inner overflow-x-auto max-w-full no-scrollbar">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative px-4 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition-all duration-200 whitespace-nowrap ${
                  isActive 
                    ? 'text-white shadow-sm' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                {isActive && (
                  <div className="absolute inset-0 bg-slate-800 rounded-lg shadow-sm border border-slate-700/50" />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <item.icon size={14} className={isActive ? 'text-indigo-400' : ''} />
                  <span>{item.label}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Auth Area */}
        <div className="absolute top-4 right-4 md:static flex items-center gap-3 text-sm">
          <span className="text-slate-400 hidden lg:block">
            {user ? `Welcome, ${user.name}` : 'Guest Mode'}
          </span>
          
          {user ? (
             <button 
             onClick={onLogoutClick}
             className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-700/50 bg-slate-800/50 text-slate-300 hover:bg-slate-800 hover:text-white transition-all"
           >
             <LogOut size={14} />
             <span className="hidden sm:inline">Logout</span>
           </button>
          ) : (
            <>
              <button 
                onClick={onLoginClick}
                className="flex items-center gap-2 px-4 py-1.5 rounded-full text-slate-300 hover:text-white hover:bg-slate-800 transition-all"
              >
                <span>Login</span>
              </button>
              <button 
                onClick={onSignupClick}
                className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-lg shadow-indigo-500/20 transition-all transform hover:-translate-y-0.5"
              >
                <UserPlus size={14} />
                <span className="hidden sm:inline">Sign Up</span>
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;

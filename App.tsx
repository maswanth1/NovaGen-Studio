
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import HomePanel from './components/panels/HomePanel';
import ChatPanel from './components/panels/ChatPanel';
import ImagePanel from './components/panels/ImagePanel';
import VideoPanel from './components/panels/VideoPanel';
import LoginModal from './components/LoginModal';
import ChatWidget from './components/ChatWidget';
import { TabType, Model, User } from './types';
import { INITIAL_MODELS } from './constants';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [user, setUser] = useState<User | null>(null);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [models, setModels] = useState<Model[]>(INITIAL_MODELS);

  // Load user from local storage
  useEffect(() => {
    const savedUser = localStorage.getItem('novaGenUser');
    const savedEmail = localStorage.getItem('novaGenEmail');
    if (savedUser) {
      setUser({ name: savedUser, email: savedEmail || '' });
    }
  }, []);

  const handleAuth = (name: string, email: string) => {
    setUser({ name, email });
    localStorage.setItem('novaGenUser', name);
    localStorage.setItem('novaGenEmail', email);
    setIsLoginOpen(false);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('novaGenUser');
    localStorage.removeItem('novaGenEmail');
  };

  const openLogin = () => {
    setAuthMode('login');
    setIsLoginOpen(true);
  };

  const openSignup = () => {
    setAuthMode('signup');
    setIsLoginOpen(true);
  };

  const updateModelName = (id: string, newName: string) => {
    setModels(prev => prev.map(m => m.id === id ? { ...m, name: newName } : m));
  };

  return (
    <div className="min-h-screen bg-[#050816] text-slate-200 font-sans selection:bg-indigo-500/30">
        {/* Background Layer */}
        <div className="fixed inset-0 pointer-events-none z-0">
            {/* Background Image */}
            <div 
                className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20"
                style={{ 
                  backgroundImage: "url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop')" 
                }}
            />
            {/* Dark Overlay Gradient to ensure readability */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#050816]/90 via-[#050816]/80 to-[#050816]"></div>
            
            {/* Ambient Color Orbs */}
            <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-sky-500/10 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[120px] translate-x-1/3 translate-y-1/3"></div>
        </div>

        <div className="relative z-10 flex flex-col min-h-screen max-w-[1400px] mx-auto">
            <Header 
                user={user} 
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                onLoginClick={openLogin}
                onSignupClick={openSignup}
                onLogoutClick={handleLogout}
            />

            <main className="flex flex-col md:flex-row gap-6 px-4 pb-8 flex-1 overflow-hidden">
                {activeTab !== 'home' && (
                  <Sidebar 
                      activeTab={activeTab} 
                      setActiveTab={setActiveTab} 
                      models={models}
                      onUpdateModelName={updateModelName}
                  />
                )}

                <section className="flex-1 min-w-0 flex flex-col h-full relative">
                    {/* Home Panel is lightweight, can be unmounted */}
                    {activeTab === 'home' && (
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 h-full">
                           <HomePanel setActiveTab={setActiveTab} />
                        </div>
                    )}
                    
                    {/* Keep other panels mounted to preserve state/history */}
                    <div className={activeTab === 'chat' ? 'h-full animate-in fade-in' : 'hidden'}>
                        <ChatPanel models={models} />
                    </div>
                    
                    <div className={activeTab === 'image' ? 'h-full animate-in fade-in' : 'hidden'}>
                        <ImagePanel models={models} />
                    </div>

                    <div className={activeTab === 'video' ? 'h-full animate-in fade-in' : 'hidden'}>
                        <VideoPanel models={models} />
                    </div>
                </section>
            </main>
        </div>

        <ChatWidget />

        <LoginModal 
            isOpen={isLoginOpen} 
            initialMode={authMode}
            onClose={() => setIsLoginOpen(false)} 
            onLogin={handleAuth} 
        />
    </div>
  );
};

export default App;

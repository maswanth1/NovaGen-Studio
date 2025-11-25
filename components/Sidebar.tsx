
import React, { useState } from 'react';
import { MessageSquare, Image as ImageIcon, Video, Settings, Layers, Home } from 'lucide-react';
import { TabType, Model } from '../types';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  models: Model[];
  onUpdateModelName: (id: string, newName: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, models, onUpdateModelName }) => {
  const [showModelManager, setShowModelManager] = useState(false);

  const NavItem = ({ id, label, icon: Icon }: { id: TabType; label: string; icon: any }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-all duration-200 group ${
        activeTab === id
          ? 'bg-gradient-to-r from-indigo-500/20 to-transparent border border-indigo-500/30 text-white shadow-sm'
          : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
      }`}
    >
      <Icon size={18} className={activeTab === id ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'} />
      <span>{label}</span>
      {activeTab === id && (
        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.8)]"></span>
      )}
    </button>
  );

  return (
    <aside className="w-full md:w-64 flex flex-col gap-6 p-4 rounded-2xl bg-slate-900/95 border border-slate-800 shadow-xl backdrop-blur-md h-fit min-h-[500px]">
      
      {/* Header Info */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
        <div>
          <h2 className="text-sm font-semibold text-slate-200">Tool Modes</h2>
          <p className="text-xs text-slate-500">Switch model families</p>
        </div>
        <Layers size={16} className="text-slate-600" />
      </div>

      {/* Navigation */}
      <div>
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-2 pl-2">Main</div>
        <div className="flex flex-col gap-1 mb-4">
          <NavItem id="home" label="Home" icon={Home} />
        </div>

        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-2 pl-2">Workspace</div>
        <div className="flex flex-col gap-1">
          <NavItem id="chat" label="Chat Models" icon={MessageSquare} />
          <NavItem id="image" label="Image Generators" icon={ImageIcon} />
          <NavItem id="video" label="Video Generators" icon={Video} />
        </div>
      </div>

      {/* Presets */}
      <div>
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-2 pl-2">Quick Presets</div>
        <div className="flex flex-wrap gap-2">
          {['Product Shots', 'Avatars', 'Cinematic'].map((tag) => (
            <span key={tag} className="px-2.5 py-1 rounded-full border border-slate-700/50 bg-slate-800/30 text-[10px] text-slate-400 hover:border-slate-600 cursor-pointer transition-colors">
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Model Manager Toggle */}
      <div className="mt-auto pt-4 border-t border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-slate-500">Model Configuration</span>
          <button 
            onClick={() => setShowModelManager(!showModelManager)}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <Settings size={14} />
          </button>
        </div>
        
        {showModelManager && (
          <div className="bg-slate-950 rounded-lg p-3 border border-slate-800 space-y-4 max-h-96 overflow-y-auto custom-scrollbar animate-in fade-in slide-in-from-bottom-2 duration-200">
            {['chat', 'image', 'video'].map((type) => {
              const groupModels = models.filter(m => m.type === type);
              if (groupModels.length === 0) return null;
              return (
                <div key={type}>
                  <h4 className="text-[10px] uppercase font-bold text-slate-500 mb-1.5 sticky top-0 bg-slate-950 py-1 z-10">{type} Models</h4>
                  <div className="space-y-2">
                    {groupModels.map(m => (
                      <div key={m.id} className="flex flex-col gap-1">
                         <div className="flex items-center gap-2">
                            {m.logoUrl && (
                                <img src={m.logoUrl} alt={m.provider} className="w-3 h-3 object-contain rounded-full bg-slate-100/10 shrink-0" />
                            )}
                            <span className="text-[10px] text-slate-600 font-mono truncate flex-1">{m.id}</span>
                         </div>
                        <input 
                          type="text" 
                          value={m.name}
                          onChange={(e) => onUpdateModelName(m.id, e.target.value)}
                          className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-slate-300 focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;


import React from 'react';
import { MessageSquare, Image as ImageIcon, Video, ArrowRight, Sparkles, ExternalLink, Mail, Shield } from 'lucide-react';
import { TabType } from '../../types';

interface HomePanelProps {
  setActiveTab: (tab: TabType) => void;
}

const HomePanel: React.FC<HomePanelProps> = ({ setActiveTab }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[600px] text-center p-8 space-y-12 animate-in fade-in zoom-in-95 duration-500 relative">
      
      <div className="space-y-6 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium animate-in fade-in slide-in-from-top-4 duration-700">
            <Sparkles size={12} />
            <span>The Next Gen AI Studio</span>
        </div>
        <h1 className="text-5xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-sky-400 to-indigo-400 animate-gradient-x tracking-tight">
          Nova Gen Studio
        </h1>
        <p className="text-lg md:text-xl text-slate-400 font-light max-w-2xl mx-auto leading-relaxed">
          Pioneering the Future of Generative AI. <br/>
          Experience the next generation of multimodal creation tools in one unified interface.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl px-4">
        {/* Chat Card */}
        <button 
          onClick={() => setActiveTab('chat')}
          className="group relative p-8 rounded-3xl bg-slate-900/40 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-900/60 transition-all duration-300 text-left flex flex-col gap-6 overflow-hidden backdrop-blur-sm"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform duration-300 shadow-[0_0_20px_rgba(99,102,241,0.15)]">
            <MessageSquare size={28} />
          </div>
          <div>
            <h3 className="text-2xl font-semibold text-slate-200 group-hover:text-white mb-2">AI Chat</h3>
            <p className="text-sm text-slate-500 group-hover:text-slate-400 leading-relaxed">
              Interact with advanced LLMs like Gemini 2.5 and Claude 3.5. Perfect for reasoning, coding, and creative writing.
            </p>
          </div>
          <div className="mt-auto pt-2 flex items-center text-xs font-medium text-indigo-400 opacity-60 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0 duration-300">
            <span>Start Chatting</span>
            <ArrowRight size={14} className="ml-1" />
          </div>
        </button>

        {/* Image Card */}
        <button 
          onClick={() => setActiveTab('image')}
          className="group relative p-8 rounded-3xl bg-slate-900/40 border border-slate-800 hover:border-sky-500/50 hover:bg-slate-900/60 transition-all duration-300 text-left flex flex-col gap-6 overflow-hidden backdrop-blur-sm"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-sky-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="w-14 h-14 rounded-2xl bg-sky-500/10 flex items-center justify-center text-sky-400 group-hover:scale-110 transition-transform duration-300 shadow-[0_0_20px_rgba(14,165,233,0.15)]">
            <ImageIcon size={28} />
          </div>
          <div>
            <h3 className="text-2xl font-semibold text-slate-200 group-hover:text-white mb-2">Image Gen</h3>
            <p className="text-sm text-slate-500 group-hover:text-slate-400 leading-relaxed">
              Create stunning visuals with Flux, Imagen 3, and Gemini. Supports Text-to-Image and Image-to-Image.
            </p>
          </div>
          <div className="mt-auto pt-2 flex items-center text-xs font-medium text-sky-400 opacity-60 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0 duration-300">
            <span>Create Images</span>
            <ArrowRight size={14} className="ml-1" />
          </div>
        </button>

        {/* Video Card */}
        <button 
          onClick={() => setActiveTab('video')}
          className="group relative p-8 rounded-3xl bg-slate-900/40 border border-slate-800 hover:border-red-500/50 hover:bg-slate-900/60 transition-all duration-300 text-left flex flex-col gap-6 overflow-hidden backdrop-blur-sm"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="w-14 h-14 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-400 group-hover:scale-110 transition-transform duration-300 shadow-[0_0_20px_rgba(239,68,68,0.15)]">
            <Video size={28} />
          </div>
          <div>
            <h3 className="text-2xl font-semibold text-slate-200 group-hover:text-white mb-2">Video Studio</h3>
            <p className="text-sm text-slate-500 group-hover:text-slate-400 leading-relaxed">
              Generate cinematic motion with Veo, Sora, and Kling. Transform text and images into video.
            </p>
          </div>
          <div className="mt-auto pt-2 flex items-center text-xs font-medium text-red-400 opacity-60 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0 duration-300">
            <span>Generate Video</span>
            <ArrowRight size={14} className="ml-1" />
          </div>
        </button>
      </div>

      {/* Footer */}
      <div className="pt-12 w-full flex flex-col items-center gap-4 border-t border-slate-800/50 mt-auto">
        <div className="flex items-center gap-6 text-xs text-slate-500">
          <a href="#" className="hover:text-indigo-400 transition-colors flex items-center gap-1.5">
            <Shield size={12} />
            Privacy Policy
          </a>
          <a href="#" className="hover:text-indigo-400 transition-colors flex items-center gap-1.5">
            <Mail size={12} />
            Contact Support
          </a>
          <a href="#" className="hover:text-indigo-400 transition-colors flex items-center gap-1.5">
            <ExternalLink size={12} />
            Documentation
          </a>
        </div>
        <div className="text-[10px] text-slate-600">
          Powered by Google GenAI SDK · Vercel AI SDK · Fal.ai · Hugging Face
        </div>
      </div>
    </div>
  );
};

export default HomePanel;


import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User as UserIcon, Loader2, RefreshCw, MessageSquarePlus, History, ChevronDown, Check, SlidersHorizontal, Search, X, Paperclip, Image as ImageIcon } from 'lucide-react';
import { Model, ChatConfig, ChatMessage } from '../../types';
import { streamChatResponse } from '../../services/geminiService';
import { DEFAULT_SYSTEM_PROMPT } from '../../constants';

interface ChatPanelProps {
  models: Model[];
}

interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  timestamp: number;
}

const SYSTEM_PROMPT_TEMPLATES = [
    { label: 'Helpful Assistant', prompt: DEFAULT_SYSTEM_PROMPT },
    { label: 'Creative Writer', prompt: 'You are a creative writing assistant. Help generate stories, poems, and creative content with a unique flair.' },
    { label: 'Code Expert', prompt: 'You are an expert senior software engineer. Provide clean, efficient, and well-commented code solutions.' },
    { label: 'Technical Explainer', prompt: 'You are a technical educator. Explain complex concepts simply and clearly, using analogies where helpful.' },
    { label: 'Debate Partner', prompt: 'You are a skilled debater. Challenge arguments constructively and provide counterpoints.' },
];

const ChatPanel: React.FC<ChatPanelProps> = ({ models }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: "Hi! I'm ready to chat. I can also analyze images if you attach them!", timestamp: Date.now() }
  ]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showMobileSettings, setShowMobileSettings] = useState(false);
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);
  const [modelSearch, setModelSearch] = useState('');
  
  const [input, setInput] = useState('');
  const [attachedImage, setAttachedImage] = useState<{ data: string; mimeType: string } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const defaultModelId = models.find(m => m.id === 'google/gemini-2.5-flash')?.id || 'google/gemini-2.5-flash';

  const [config, setConfig] = useState<ChatConfig>({
    modelId: defaultModelId,
    systemPrompt: DEFAULT_SYSTEM_PROMPT,
    temperature: 0.7,
    maxTokens: 512,
  });

  const chatModels = models.filter(m => m.type === 'chat');
  const selectedModel = chatModels.find(m => m.id === config.modelId) || chatModels[0];

  const filteredModels = chatModels.filter(m => 
    m.name.toLowerCase().includes(modelSearch.toLowerCase()) || 
    m.provider.toLowerCase().includes(modelSearch.toLowerCase()) ||
    m.id.toLowerCase().includes(modelSearch.toLowerCase())
  );

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, attachedImage]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsModelDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const saveCurrentSession = () => {
    if (messages.length > 1) {
      const firstUserMsg = messages.find(m => m.role === 'user');
      const title = firstUserMsg ? firstUserMsg.text.slice(0, 30) + (firstUserMsg.text.length > 30 ? '...' : '') : 'New Conversation';
      
      const newSession: ChatSession = {
        id: Date.now().toString(),
        title,
        messages: [...messages],
        timestamp: Date.now()
      };
      setSessions(prev => [newSession, ...prev]);
    }
  };

  const handleNewChat = () => {
    saveCurrentSession();
    setMessages([{ id: Date.now().toString(), role: 'model', text: "Ready for a new topic!", timestamp: Date.now() }]);
    setInput('');
    setAttachedImage(null);
    setShowHistory(false);
  };

  const loadSession = (session: ChatSession) => {
    if (messages.length > 1 && !sessions.find(s => s.messages === messages)) {
       saveCurrentSession();
    }
    setMessages(session.messages);
    setShowHistory(false);
  };

  const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const template = SYSTEM_PROMPT_TEMPLATES.find(t => t.label === e.target.value);
      if (template) {
          setConfig({ ...config, systemPrompt: template.prompt });
      }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const base64Data = base64String.split(',')[1];
        setAttachedImage({ 
          data: base64Data,
          mimeType: file.type
        });
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !attachedImage) || isGenerating) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      image: attachedImage?.data,
      mimeType: attachedImage?.mimeType,
      timestamp: Date.now(),
    };

    // Store current image locally to send, then clear state
    const imageToSend = attachedImage?.data;
    const mimeToSend = attachedImage?.mimeType;

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setAttachedImage(null);
    setIsGenerating(true);

    const aiMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { id: aiMsgId, role: 'model', text: '', timestamp: Date.now() }]);

    const history = messages
      .filter(m => m.id !== '1' && !m.text.includes("Ready for a new topic")) 
      .map(m => ({
        role: m.role,
        parts: m.image 
          ? [{ text: m.text }, { inlineData: { data: m.image, mimeType: m.mimeType || 'image/png' } }] 
          : [{ text: m.text }]
      }));

    let accumulatedText = '';

    // If sending an image, use Gemini 3 Pro Preview as requested/suggested for better analysis
    const effectiveConfig = imageToSend 
      ? { ...config, modelId: 'google/gemini-3-pro-preview' }
      : config;

    await streamChatResponse(
      userMsg.text,
      imageToSend,
      mimeToSend,
      effectiveConfig,
      history,
      (chunk) => {
        accumulatedText += chunk;
        setMessages(prev => prev.map(m => 
          m.id === aiMsgId ? { ...m, text: accumulatedText } : m
        ));
      }
    );

    setIsGenerating(false);
  };

  // Reusable Config Panel Content
  const ConfigContent = () => (
    <>
        <div className="flex justify-between items-baseline mb-2">
            <div>
                <h3 className="text-lg font-semibold text-white">Parameters</h3>
                <p className="text-xs text-slate-400">Model settings</p>
            </div>
            <button 
              onClick={() => setConfig({ ...config, systemPrompt: DEFAULT_SYSTEM_PROMPT, temperature: 0.7 })}
              className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 transition-colors"
              title="Reset to defaults"
            >
              <RefreshCw size={14} />
            </button>
        </div>

        {/* Custom Model Selector */}
        <div className="relative space-y-1.5" ref={dropdownRef}>
            <label className="text-xs font-medium text-slate-400">Chat Model</label>
            <button 
                onClick={() => setIsModelDropdownOpen(!isModelDropdownOpen)}
                className="w-full flex items-center justify-between bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-slate-200 hover:border-indigo-500 transition-colors shadow-sm"
            >
                <div className="flex flex-col items-start gap-0.5 overflow-hidden">
                    <div className="flex items-center gap-2">
                         {selectedModel?.logoUrl && (
                            <img src={selectedModel.logoUrl} alt={selectedModel.provider} className="w-4 h-4 object-contain rounded-full bg-slate-100/10" />
                         )}
                        <span className="font-medium truncate max-w-[180px]">{selectedModel?.name || 'Select Model'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-indigo-400 bg-indigo-400/10 px-1.5 rounded border border-indigo-400/20">
                            {selectedModel?.provider}
                        </span>
                    </div>
                </div>
                <ChevronDown size={16} className={`text-slate-500 transition-transform duration-200 ${isModelDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {isModelDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 max-h-[350px] flex flex-col p-1 animate-in fade-in zoom-in-95 duration-100 ring-1 ring-slate-700/50">
                    <div className="p-2 border-b border-slate-800/50 sticky top-0 bg-slate-900 z-10">
                        <div className="relative">
                            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
                            <input 
                                type="text" 
                                placeholder="Search models..." 
                                value={modelSearch}
                                onChange={(e) => setModelSearch(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500/50"
                                autoFocus
                            />
                        </div>
                    </div>
                    <div className="overflow-y-auto custom-scrollbar flex-1 p-1">
                        {filteredModels.length === 0 ? (
                            <div className="p-4 text-center text-xs text-slate-500">No models found</div>
                        ) : (
                            filteredModels.map(m => (
                                <button
                                    key={m.id}
                                    onClick={() => {
                                        setConfig({ ...config, modelId: m.id });
                                        setIsModelDropdownOpen(false);
                                        setModelSearch('');
                                    }}
                                    className={`w-full text-left px-3 py-2.5 rounded-lg transition-all flex flex-col gap-1 group border border-transparent ${
                                        config.modelId === m.id 
                                        ? 'bg-indigo-600/20 border-indigo-500/30' 
                                        : 'hover:bg-slate-800'
                                    }`}
                                >
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-2">
                                            {m.logoUrl && (
                                                <img src={m.logoUrl} alt={m.provider} className="w-3.5 h-3.5 object-contain rounded-full bg-slate-100/10" />
                                            )}
                                            <span className={`text-xs font-semibold ${config.modelId === m.id ? 'text-indigo-300' : 'text-slate-200 group-hover:text-white'}`}>
                                                {m.name}
                                            </span>
                                        </div>
                                        {config.modelId === m.id && <Check size={14} className="text-indigo-400" />}
                                    </div>
                                    <div className="flex items-center justify-between pl-6">
                                        <span className="text-[10px] text-slate-500 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800/50">
                                            {m.provider}
                                        </span>
                                    </div>
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>

        <div className="space-y-1.5 flex-1 flex flex-col min-h-[160px]">
            <div className="flex justify-between items-center">
                <label className="text-xs font-medium text-slate-400">System Instructions</label>
                <select 
                    onChange={handleTemplateChange}
                    className="bg-transparent text-[10px] text-indigo-400 border-none outline-none cursor-pointer hover:text-indigo-300"
                    defaultValue=""
                >
                    <option value="" disabled>Load Template</option>
                    {SYSTEM_PROMPT_TEMPLATES.map(t => (
                        <option key={t.label} value={t.label}>{t.label}</option>
                    ))}
                </select>
            </div>
            <textarea 
                value={config.systemPrompt}
                onChange={(e) => setConfig({ ...config, systemPrompt: e.target.value })}
                className="w-full flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 focus:ring-1 focus:ring-indigo-500 outline-none resize-none leading-relaxed"
                placeholder="You are a helpful assistant..."
            />
        </div>
    </>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6 h-[calc(100vh-8rem)] min-h-[600px] relative">
      
      {/* Desktop Configuration Panel */}
      <div className="hidden lg:flex flex-col gap-4 p-5 rounded-2xl bg-slate-900/95 border border-slate-800 shadow-lg h-full overflow-y-auto custom-scrollbar">
        <ConfigContent />
      </div>

      {/* Mobile Configuration Modal */}
      {showMobileSettings && (
        <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowMobileSettings(false)} />
            <div className="absolute inset-y-0 right-0 w-[300px] bg-slate-900 border-l border-slate-800 shadow-2xl p-5 flex flex-col gap-4 animate-in slide-in-from-right duration-200">
                <div className="flex justify-end">
                    <button onClick={() => setShowMobileSettings(false)} className="text-slate-400 hover:text-white">
                        <X size={20} />
                    </button>
                </div>
                <ConfigContent />
            </div>
        </div>
      )}

      {/* Right: Chat Interface */}
      <div className="flex flex-col rounded-2xl bg-slate-900/95 border border-slate-800 shadow-lg overflow-hidden h-full relative">
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm flex justify-between items-center z-10">
            <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isGenerating ? 'bg-indigo-500 animate-pulse' : 'bg-green-500'}`}></div>
                <h3 className="text-sm font-semibold text-white">Conversation</h3>
                <span className="text-xs text-slate-500 hidden sm:inline ml-2 border-l border-slate-700 pl-2">
                    {selectedModel?.name}
                </span>
            </div>
            <div className="flex gap-2">
                <button 
                    onClick={() => setShowMobileSettings(true)}
                    className="lg:hidden p-1.5 rounded-lg bg-slate-800/50 text-slate-400 hover:text-white border border-transparent"
                >
                    <SlidersHorizontal size={14} />
                </button>

                <button 
                    onClick={() => setShowHistory(!showHistory)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all border ${showHistory ? 'bg-indigo-600/20 border-indigo-500/30 text-indigo-300' : 'bg-slate-800/50 border-transparent text-slate-400 hover:text-white'}`}
                >
                    <History size={14} />
                    <span className="hidden sm:inline">History</span>
                </button>
                <button 
                    onClick={handleNewChat}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 text-xs font-medium shadow-sm transition-all"
                >
                    <MessageSquarePlus size={14} />
                    <span className="hidden sm:inline">New Chat</span>
                </button>
            </div>
        </div>

        <div className="flex flex-1 overflow-hidden relative">
            {/* History Sidebar */}
            <div className={`absolute inset-y-0 left-0 w-64 bg-slate-950/95 backdrop-blur-xl border-r border-slate-800 z-20 transform transition-transform duration-300 ${showHistory ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="p-4 border-b border-slate-800">
                    <h4 className="text-sm font-semibold text-slate-200">Chat History</h4>
                </div>
                <div className="overflow-y-auto h-full pb-20 p-2 space-y-1">
                    {sessions.map(session => (
                        <button
                            key={session.id}
                            onClick={() => loadSession(session)}
                            className="w-full text-left p-3 rounded-xl hover:bg-slate-800/50 group transition-all"
                        >
                            <div className="text-xs font-medium text-slate-300 truncate group-hover:text-indigo-400 mb-1">{session.title}</div>
                            <div className="text-[10px] text-slate-600">{new Date(session.timestamp).toLocaleDateString()}</div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar scroll-smooth">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 shadow-lg ${
                            msg.role === 'user' 
                            ? 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white' 
                            : 'bg-gradient-to-br from-slate-700 to-slate-800 text-slate-300 border border-slate-700'
                        }`}>
                            {msg.role === 'user' ? <UserIcon size={16} /> : <Bot size={16} />}
                        </div>
                        <div className={`max-w-[85%] rounded-2xl px-5 py-3.5 text-sm leading-relaxed shadow-md flex flex-col gap-2 ${
                            msg.role === 'user' 
                            ? 'bg-indigo-600 text-white rounded-tr-sm' 
                            : 'bg-slate-800 text-slate-200 rounded-tl-sm border border-slate-700/50'
                        }`}>
                            {msg.image && (
                                <div className="rounded-xl overflow-hidden max-w-xs border border-white/20">
                                    <img src={`data:${msg.mimeType || 'image/png'};base64,${msg.image}`} alt="Attached" className="w-full h-auto" />
                                </div>
                            )}
                            <div className="whitespace-pre-wrap font-sans">{msg.text}</div>
                            {msg.role === 'model' && isGenerating && msg.id === messages[messages.length - 1].id && (
                                <span className="inline-block w-1.5 h-4 ml-1 bg-indigo-400 animate-pulse align-middle"></span>
                            )}
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} className="h-4" />
            </div>
        </div>

        {/* Input Area */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 z-10">
            {/* Image Preview */}
            {attachedImage && (
                <div className="absolute bottom-24 left-6 z-20 animate-in slide-in-from-bottom-2 fade-in">
                    <div className="relative group">
                        <img 
                            src={`data:${attachedImage.mimeType};base64,${attachedImage.data}`} 
                            alt="Upload preview" 
                            className="h-20 w-auto rounded-lg border border-slate-700 shadow-lg bg-slate-900"
                        />
                        <button 
                            onClick={() => setAttachedImage(null)}
                            className="absolute -top-2 -right-2 p-1 bg-slate-800 text-white rounded-full border border-slate-600 hover:bg-red-500 transition-colors"
                        >
                            <X size={12} />
                        </button>
                    </div>
                </div>
            )}

            <div className="relative max-w-4xl mx-auto flex items-end gap-2">
                {/* Attachment Button */}
                <label className="p-3.5 rounded-xl bg-slate-900 border border-slate-700 hover:bg-slate-800 cursor-pointer text-slate-400 hover:text-white transition-all shadow-sm flex-shrink-0">
                    <Paperclip size={20} />
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                </label>

                <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSend();
                        }
                    }}
                    placeholder={attachedImage ? "Ask something about this image..." : `Message ${selectedModel?.name || 'AI'}...`}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-5 pr-14 py-3.5 text-sm text-slate-200 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none shadow-inner custom-scrollbar"
                    style={{ minHeight: '52px', maxHeight: '120px' }}
                />
                <button 
                    onClick={handleSend}
                    disabled={isGenerating || (!input.trim() && !attachedImage)}
                    className="absolute right-2 bottom-2 p-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-50 disabled:bg-slate-700 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-500/20"
                >
                    {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPanel;


import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User as UserIcon, Loader2, RefreshCw, Trash2, MessageSquarePlus } from 'lucide-react';
import { Model, ChatConfig, ChatMessage } from '../../types';
import { streamChatResponse } from '../../services/geminiService';
import { DEFAULT_SYSTEM_PROMPT } from '../../constants';

interface ChatPanelProps {
  models: Model[];
}

const ChatPanel: React.FC<ChatPanelProps> = ({ models }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: "Hi! I'm ready to chat. Configure my settings on the left and send a message below.", timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [config, setConfig] = useState<ChatConfig>({
    modelId: models.find(m => m.type === 'chat')?.id || '',
    systemPrompt: DEFAULT_SYSTEM_PROMPT,
    temperature: 0.7,
    maxTokens: 512,
  });

  const chatModels = models.filter(m => m.type === 'chat');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleClear = () => {
    setMessages([{ id: Date.now().toString(), role: 'model', text: "Conversation cleared. Ready for a new topic!", timestamp: Date.now() }]);
    setInput('');
  };

  const handleSend = async () => {
    if (!input.trim() || isGenerating) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now(),
    };

    // Optimistic update
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsGenerating(true);

    // Create a placeholder for the AI response
    const aiMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { id: aiMsgId, role: 'model', text: '', timestamp: Date.now() }]);

    // Prepare history for API
    // IMPORTANT: Exclude the initial local greeting (id '1') or any other local-only messages if necessary
    // Gemini API history typically expects to start with a User message or match the turn structure
    const history = messages
      .filter(m => m.id !== '1' && !m.text.includes("Conversation cleared")) 
      .map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

    let accumulatedText = '';

    await streamChatResponse(
      userMsg.text,
      config,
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6 h-[calc(100vh-8rem)] min-h-[600px]">
      {/* Left: Configuration */}
      <div className="flex flex-col gap-4 p-5 rounded-2xl bg-slate-900/95 border border-slate-800 shadow-lg h-full overflow-y-auto custom-scrollbar">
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

        {/* Model Select */}
        <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-400">Chat Model</label>
            <select 
                value={config.modelId}
                onChange={(e) => setConfig({ ...config, modelId: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
            >
                {chatModels.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                ))}
            </select>
        </div>

        {/* System Prompt */}
        <div className="space-y-1.5 flex-1 flex flex-col min-h-[120px]">
            <label className="text-xs font-medium text-slate-400">System Instructions</label>
            <textarea 
                value={config.systemPrompt}
                onChange={(e) => setConfig({ ...config, systemPrompt: e.target.value })}
                className="w-full flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 focus:ring-1 focus:ring-indigo-500 outline-none resize-none leading-relaxed"
                placeholder="You are a helpful assistant..."
            />
        </div>

        {/* Sliders */}
        <div className="space-y-4 pt-2 border-t border-slate-800">
            <div className="space-y-2">
                <div className="flex justify-between">
                    <label className="text-xs font-medium text-slate-400">Temperature</label>
                    <span className="text-xs text-slate-500 font-mono">{config.temperature}</span>
                </div>
                <input 
                    type="range" 
                    min="0" max="2" step="0.1"
                    value={config.temperature}
                    onChange={(e) => setConfig({ ...config, temperature: parseFloat(e.target.value) })}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
            </div>
            <div className="space-y-2">
                <div className="flex justify-between">
                    <label className="text-xs font-medium text-slate-400">Max Tokens</label>
                    <span className="text-xs text-slate-500 font-mono">{config.maxTokens}</span>
                </div>
                <input 
                    type="range" 
                    min="128" max="8192" step="128"
                    value={config.maxTokens}
                    onChange={(e) => setConfig({ ...config, maxTokens: parseInt(e.target.value) })}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
            </div>
        </div>
      </div>

      {/* Right: Chat Interface */}
      <div className="flex flex-col rounded-2xl bg-slate-900/95 border border-slate-800 shadow-lg overflow-hidden h-full relative">
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm flex justify-between items-center z-10">
            <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <h3 className="text-sm font-semibold text-white">Conversation</h3>
            </div>
            <button 
                onClick={handleClear}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/50 hover:bg-red-500/10 hover:text-red-400 text-xs text-slate-400 transition-all border border-transparent hover:border-red-500/20"
            >
                <MessageSquarePlus size={14} />
                <span>New Chat</span>
            </button>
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
                    <div className={`max-w-[85%] rounded-2xl px-5 py-3.5 text-sm leading-relaxed shadow-md ${
                        msg.role === 'user' 
                        ? 'bg-indigo-600 text-white rounded-tr-sm' 
                        : 'bg-slate-800 text-slate-200 rounded-tl-sm border border-slate-700/50'
                    }`}>
                        <div className="whitespace-pre-wrap font-sans">{msg.text}</div>
                        {msg.role === 'model' && isGenerating && msg.id === messages[messages.length - 1].id && (
                             <span className="inline-block w-1.5 h-4 ml-1 bg-indigo-400 animate-pulse align-middle"></span>
                        )}
                    </div>
                </div>
            ))}
            <div ref={messagesEndRef} className="h-4" />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-slate-950 border-t border-slate-800">
            <div className="relative max-w-4xl mx-auto">
                <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSend();
                        }
                    }}
                    placeholder="Type your message here..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-5 pr-14 py-3.5 text-sm text-slate-200 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none shadow-inner custom-scrollbar"
                    style={{ minHeight: '52px', maxHeight: '120px' }}
                />
                <button 
                    onClick={handleSend}
                    disabled={isGenerating || !input.trim()}
                    className="absolute right-2.5 bottom-2.5 p-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-50 disabled:bg-slate-700 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-500/20"
                >
                    {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                </button>
            </div>
            <div className="text-center mt-2">
                <p className="text-[10px] text-slate-500">AI can make mistakes. Verify important information.</p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPanel;

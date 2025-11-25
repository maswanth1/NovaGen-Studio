
import React, { useState, useEffect } from 'react';
import { Video, Film, Play, AlertCircle, Loader2, Key, Upload, X, Info, Palette } from 'lucide-react';
import { Model, VideoConfig } from '../../types';
import { VIDEO_RESOLUTIONS } from '../../constants';
import { generateVideo } from '../../services/geminiService';

interface VideoPanelProps {
  models: Model[];
}

const VIDEO_PRESETS = [
  { id: 'cinematic', label: 'Cinematic', promptSuffix: ', cinematic lighting, shallow depth of field, high production value, 4k, anamorphic lens', style: 'cinematic' },
  { id: 'anime', label: 'Anime', promptSuffix: ', anime style, vibrant colors, studio ghibli, high quality animation, cel shaded', style: 'anime' },
  { id: '3d', label: '3D Render', promptSuffix: ', 3d render, unreal engine 5, ray tracing, highly detailed, octane render', style: '3d' },
  { id: 'cyberpunk', label: 'Cyberpunk', promptSuffix: ', cyberpunk, neon lights, futuristic city, night time, rain, high tech', style: 'cyberpunk' },
  { id: 'vintage', label: 'Vintage', promptSuffix: ', vintage film look, grain, warm colors, 1980s style, vhs glitch', style: 'vintage' },
  { id: 'documentary', label: 'Documentary', promptSuffix: ', documentary style, realistic, handheld camera, natural lighting, 4k', style: 'documentary' },
  { id: 'nature', label: 'Nature', promptSuffix: ', national geographic style, wildlife photography, macro lens, detailed textures', style: 'nature' },
];

const TooltipLabel = ({ label, text }: { label: string; text: string }) => (
  <div className="group relative flex items-center gap-1.5 w-fit">
    <label className="text-xs font-medium text-slate-400">{label}</label>
    <Info size={11} className="text-slate-600 hover:text-slate-400 cursor-help transition-colors" />
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2.5 bg-slate-800 border border-slate-700 text-slate-200 text-[10px] leading-relaxed rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-20 pointer-events-none">
      {text}
      <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-700"></div>
    </div>
  </div>
);

const VideoPanel: React.FC<VideoPanelProps> = ({ models }) => {
  const videoModels = models.filter(m => m.type === 'video');
  const [isLoading, setIsLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [needsKey, setNeedsKey] = useState(false);
  const [progress, setProgress] = useState(0);

  const [config, setConfig] = useState<VideoConfig>({
    mode: 'txt2vid',
    modelId: videoModels[0]?.id || 'veo-3.1-fast-generate-preview',
    prompt: '',
    negativePrompt: '',
    duration: 5,
    resolution: '720p',
    fps: 24,
    quality: 'standard',
    motionStrength: 0.5,
    image: undefined,
    mimeType: undefined,
    stylePreset: 'none'
  });

  const selectedModel = videoModels.find(m => m.id === config.modelId);

  // Update duration when model changes if the model has a specific output duration
  useEffect(() => {
    if (selectedModel?.outputDuration) {
      setConfig(prev => ({ ...prev, duration: selectedModel.outputDuration! }));
    }
  }, [selectedModel]);

  // Simulated progress bar for long generation times
  useEffect(() => {
    let interval: any;
    if (isLoading) {
      setProgress(0);
      interval = setInterval(() => {
        setProgress(prev => {
          // Slow down as we approach 90% to prevent hitting 100% prematurely
          if (prev >= 90) return prev; 
          const increment = prev < 50 ? 2 : 0.5;
          return prev + increment;
        });
      }, 500);
    } else {
      setProgress(100);
      setTimeout(() => setProgress(0), 500);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const base64Data = base64String.split(',')[1];
        setConfig({ 
          ...config, 
          image: base64Data,
          mimeType: file.type
        });
      };
      reader.readAsDataURL(file);
      // Reset input so same file can be selected again
      e.target.value = '';
    }
  };

  const clearImage = () => {
    setConfig({ ...config, image: undefined, mimeType: undefined });
  };

  const applyPreset = (preset: typeof VIDEO_PRESETS[0]) => {
    let newPrompt = config.prompt.trim();
    const suffix = preset.promptSuffix;
    const cleanSuffix = suffix.replace(/^, /, ''); // Remove leading comma space for check

    // Avoid adding if already present (simple check)
    if (!newPrompt.includes(cleanSuffix)) {
        if (newPrompt.length > 0) {
             // Add with comma if prompt has content and doesn't end with one
             if (!newPrompt.endsWith(',')) {
                 newPrompt += ',';
             }
             newPrompt += ' ' + cleanSuffix;
        } else {
             newPrompt = cleanSuffix;
        }
    }
    
    setConfig({
        ...config,
        prompt: newPrompt,
        stylePreset: preset.style
    });
  };

  const checkKeyAndGenerate = async () => {
    // Veo Requirement: Check for User Selected API Key
    if (config.modelId.includes('veo')) {
      // @ts-ignore
      if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
        // @ts-ignore
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
          setNeedsKey(true);
          return;
        }
      }
    }
    handleGenerate();
  };

  const openKeySelector = async () => {
    // @ts-ignore
    if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
      try {
        // @ts-ignore
        await window.aistudio.openSelectKey();
        setNeedsKey(false);
        setError(null);
      } catch (e) {
        console.error("Failed to open key selector", e);
      }
    } else {
      alert("API Key selection is only available in the AI Studio environment.");
    }
  };

  const handleGenerate = async () => {
    if (!config.prompt) {
      setError("Please enter a motion prompt");
      return;
    }

    if (config.mode === 'img2vid' && !config.image) {
      setError("Please upload an image for Image-to-Video mode.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setVideoUrl(null);
    setNeedsKey(false);

    try {
      const url = await generateVideo(config);
      if (url) {
        setVideoUrl(url);
      } else {
        setError("Generation completed but no video URI was returned.");
      }
    } catch (err: any) {
      // Handle the specific 404 error for Veo which implies missing access/key
      const isNotFound = err.message?.includes("Requested entity was not found") || 
                         err.status === 404 || 
                         err.code === 404 ||
                         err.message?.includes("404");

      if (isNotFound && config.modelId.includes('veo')) {
        setNeedsKey(true); 
        setError("This Veo model requires a paid Google Cloud Project API Key.");
      } else {
        setError(err.message || "Video generation failed");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-6 h-full overflow-y-auto custom-scrollbar pr-2">
      <div className="flex flex-col gap-5 p-6 rounded-2xl bg-slate-900/95 border border-slate-800 shadow-lg">
        
        <div className="flex justify-between items-center">
             <div>
                <h3 className="text-lg font-semibold text-white">Video Studio</h3>
                <p className="text-xs text-slate-400">Powered by Veo</p>
            </div>
            <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
                {(['txt2vid', 'img2vid'] as const).map((mode) => (
                    <button
                        key={mode}
                        onClick={() => setConfig({ ...config, mode })}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                            config.mode === mode 
                            ? 'bg-red-600 text-white shadow-md' 
                            : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        {mode === 'txt2vid' ? 'Text → Video' : 'Image → Video'}
                    </button>
                ))}
            </div>
        </div>

        <div className="space-y-4">
             <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-400">Model</label>
                  <div className="flex gap-2">
                    {selectedModel?.generationTime && (
                        <span className="text-[10px] font-medium text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                        ~{selectedModel.generationTime}s gen
                        </span>
                    )}
                    {selectedModel?.outputDuration && (
                        <span className="text-[10px] font-medium text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20">
                        {selectedModel.outputDuration}s video
                        </span>
                    )}
                  </div>
                </div>
                <select 
                    value={config.modelId}
                    onChange={(e) => setConfig({ ...config, modelId: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                >
                    {videoModels.map(m => (
                        <option key={m.id} value={m.id}>
                          {m.name} {m.outputDuration ? `(${m.outputDuration}s)` : ''}
                        </option>
                    ))}
                </select>
            </div>

            {/* Image Upload Area for img2vid */}
            {config.mode === 'img2vid' && (
              <div className="space-y-1.5 animate-in fade-in slide-in-from-top-2">
                <label className="text-xs font-medium text-slate-400">Reference Image</label>
                {!config.image ? (
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-700 rounded-xl cursor-pointer hover:bg-slate-800/50 hover:border-indigo-500/50 transition-all">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-8 h-8 text-slate-500 mb-2" />
                      <p className="text-xs text-slate-400"><span className="font-semibold text-indigo-400">Click to upload</span> or drag and drop</p>
                      <p className="text-[10px] text-slate-600">PNG, JPG up to 5MB</p>
                    </div>
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                  </label>
                ) : (
                  <div className="relative w-full h-32 bg-slate-950 rounded-xl border border-slate-700 flex items-center justify-center overflow-hidden group">
                    <img src={`data:${config.mimeType};base64,${config.image}`} alt="Reference" className="h-full object-contain" />
                    <button 
                      onClick={clearImage}
                      className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-red-500/80 rounded-full text-white transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <label className="text-xs font-medium text-slate-400">Prompt</label>
                    <div className="flex items-center gap-1.5 text-indigo-400">
                        <Palette size={12} />
                        <span className="text-[10px] font-medium">Quick Styles</span>
                    </div>
                </div>

                {/* Video Presets Row */}
                <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar mask-linear scroll-smooth">
                    {VIDEO_PRESETS.map(preset => (
                        <button
                            key={preset.id}
                            onClick={() => applyPreset(preset)}
                            className="whitespace-nowrap px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-400 hover:bg-red-500/10 hover:text-red-300 hover:border-red-500/30 transition-all shadow-sm"
                        >
                            {preset.label}
                        </button>
                    ))}
                </div>

                <textarea 
                    value={config.prompt}
                    onChange={(e) => setConfig({ ...config, prompt: e.target.value })}
                    className="w-full min-h-[80px] bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500 resize-y"
                    placeholder="Cinematic drone shot of a futuristic city..."
                />
            </div>
            
             <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-400">Negative Prompt</label>
                <textarea 
                    value={config.negativePrompt}
                    onChange={(e) => setConfig({ ...config, negativePrompt: e.target.value })}
                    className="w-full min-h-[60px] bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 outline-none focus:border-indigo-500 resize-y"
                    placeholder="What to exclude (e.g., blur, distortion, low quality)..."
                />
            </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
             <div className="space-y-1.5">
                <TooltipLabel 
                  label="Duration (s)" 
                  text="The length of the generated video in seconds. Longer videos require more processing time." 
                />
                <input 
                    type="number" 
                    value={config.duration}
                    onChange={(e) => setConfig({ ...config, duration: parseInt(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 text-xs text-slate-300 outline-none"
                    min={1} max={60}
                    disabled={!!selectedModel?.outputDuration}
                    title={selectedModel?.outputDuration ? "Fixed by selected model" : "Custom duration"}
                />
            </div>
             <div className="space-y-1.5">
                <TooltipLabel 
                  label="Resolution" 
                  text="The pixel dimensions of the video (e.g., 720p, 1080p). Higher resolutions offer more detail but may generate slower." 
                />
                <select 
                    value={config.resolution}
                    onChange={(e) => setConfig({ ...config, resolution: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 text-xs text-slate-300 outline-none"
                >
                    {VIDEO_RESOLUTIONS.map(r => (
                        <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                </select>
            </div>
            <div className="space-y-1.5">
                <TooltipLabel 
                  label="FPS" 
                  text="Frames Per Second. 24fps provides a cinematic look, while 60fps offers smoother motion. Higher FPS increases rendering load." 
                />
                <select 
                    value={config.fps}
                    onChange={(e) => setConfig({ ...config, fps: parseInt(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 text-xs text-slate-300 outline-none"
                >
                   <option value={24}>24</option>
                   <option value={30}>30</option>
                   <option value={60}>60</option>
                </select>
            </div>
            <div className="space-y-1.5">
                <TooltipLabel 
                  label="Quality" 
                  text="Determines the rendering detail level. 'High' prioritizes visual fidelity and denoising, while 'Standard' is balanced." 
                />
                <select 
                    value={config.quality}
                    onChange={(e) => setConfig({ ...config, quality: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 text-xs text-slate-300 outline-none"
                >
                   <option value="standard">Standard</option>
                   <option value="high">High</option>
                </select>
            </div>
        </div>

        <div className="space-y-2">
            <div className="flex justify-between">
                <label className="text-xs font-medium text-slate-400">Motion Strength</label>
                <span className="text-xs text-slate-500 font-mono">{config.motionStrength}</span>
            </div>
            <input 
                type="range" 
                min="0" max="1" step="0.1"
                value={config.motionStrength}
                onChange={(e) => setConfig({ ...config, motionStrength: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-red-500"
            />
        </div>

        {needsKey ? (
           <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 flex flex-col gap-2 animate-in fade-in slide-in-from-top-1">
             <div className="flex items-center gap-2 text-amber-500">
               <Key size={16} />
               <span className="text-sm font-semibold">Paid API Key Required</span>
             </div>
             <p className="text-xs text-amber-200/70">
               Veo models require a billing-enabled Google Cloud project. You can check the 
               <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline hover:text-amber-100 ml-1">billing docs</a>.
             </p>
             <button 
               onClick={openKeySelector}
               className="mt-1 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-lg transition-colors shadow-lg shadow-amber-900/20"
             >
               Select Paid API Key
             </button>
           </div>
        ) : error && (
          <div className="flex items-center gap-2 text-red-400 text-xs bg-red-500/10 p-3 rounded-lg border border-red-500/20">
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
        )}

        <button 
            onClick={checkKeyAndGenerate}
            disabled={isLoading}
            className="mt-2 w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 disabled:from-slate-700 disabled:to-slate-800 disabled:text-slate-500 text-white font-semibold py-2.5 rounded-xl shadow-lg shadow-red-900/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
        >
            {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Film size={16} />}
            <span>{isLoading ? 'Generating Video...' : 'Generate Video'}</span>
        </button>
      </div>

      <div className="rounded-2xl bg-slate-900/95 border border-slate-800 shadow-lg p-4 flex flex-col min-h-[400px]">
        <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-800">
            <h3 className="text-sm font-semibold text-white">Preview</h3>
            <span className="text-xs text-slate-500">Video output</span>
        </div>
        
        <div className="flex-1 border-2 border-dashed border-slate-800 rounded-xl bg-slate-950/50 flex flex-col items-center justify-center gap-3 overflow-hidden relative">
            {videoUrl ? (
                <video 
                  src={videoUrl} 
                  controls 
                  autoPlay 
                  loop 
                  className="w-full h-full object-contain" 
                />
            ) : isLoading ? (
               <div className="flex flex-col items-center gap-3 w-full max-w-[240px]">
                 <Loader2 size={32} className="text-red-500 animate-spin" />
                 <div className="flex flex-col items-center gap-1 w-full">
                    <span className="text-xs text-slate-400 font-medium">Rendering frame by frame...</span>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-gradient-to-r from-red-600 to-amber-500 transition-all duration-300 ease-out"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    <span className="text-[10px] text-slate-600">Generating pixels ({Math.round(progress)}%)</span>
                 </div>
               </div>
            ) : (
              <>
                <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center text-slate-700">
                    <Video size={24} />
                </div>
                <div className="text-center">
                    <p className="text-sm text-slate-400">No video generated</p>
                    <p className="text-xs text-slate-600 mt-1">Ready to create</p>
                </div>
              </>
            )}
        </div>
      </div>
    </div>
  );
};

export default VideoPanel;

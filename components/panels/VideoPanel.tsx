
import React, { useState, useEffect, useRef } from 'react';
import { Video, Film, Play, AlertCircle, Loader2, Key, Upload, X, Info, Palette, SlidersHorizontal, Camera, Download, Clock, History, Trash2, Sparkles, Wand2, Maximize2 } from 'lucide-react';
import { Model, VideoConfig } from '../../types';
import { VIDEO_RESOLUTIONS } from '../../constants';
import { generateVideo, enhancePrompt } from '../../services/geminiService';

interface VideoPanelProps {
  models: Model[];
}

interface VideoPreset {
  id: string;
  label: string;
  promptSuffix: string;
  style: string;
}

interface VideoHistoryItem {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
}

const ALL_VIDEO_PRESETS: VideoPreset[] = [
  { id: 'cinematic', label: 'Cinematic', promptSuffix: ', cinematic lighting, shallow depth of field, high production value, 4k, anamorphic lens', style: 'cinematic' },
  { id: 'photorealistic', label: 'Photorealistic', promptSuffix: ', photorealistic, 8k, highly detailed, realistic textures, photography', style: 'photorealistic' },
  { id: 'anime', label: 'Anime', promptSuffix: ', anime style, vibrant colors, studio ghibli, high quality animation, cel shaded', style: 'anime' },
  { id: '3d', label: '3D Render', promptSuffix: ', 3d render, unreal engine 5, ray tracing, highly detailed, octane render', style: '3d' },
  { id: 'cyberpunk', label: 'Cyberpunk', promptSuffix: ', cyberpunk, neon lights, futuristic city, night time, rain, high tech', style: 'cyberpunk' },
  { id: 'vintage', label: 'Vintage', promptSuffix: ', vintage film look, grain, warm colors, 1980s style, vhs glitch', style: 'vintage' },
  { id: 'documentary', label: 'Documentary', promptSuffix: ', documentary style, realistic, handheld camera, natural lighting, 4k', style: 'documentary' },
  { id: 'nature', label: 'Nature', promptSuffix: ', national geographic style, wildlife photography, macro lens, detailed textures', style: 'nature' },
  { id: 'cartoon', label: 'Cartoon', promptSuffix: ', cartoon style, flat colors, thick lines, saturday morning cartoon', style: 'cartoon' },
  { id: 'claymation', label: 'Claymation', promptSuffix: ', claymation style, stop motion, plasticine textures, aardman style', style: 'claymation' },
  { id: 'abstract', label: 'Abstract', promptSuffix: ', abstract art, flowing shapes, surreal, dreamlike, vibrant colors', style: 'abstract' },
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
  const [history, setHistory] = useState<VideoHistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [needsKey, setNeedsKey] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [lightboxVideo, setLightboxVideo] = useState<string | null>(null);

  const [showInspector, setShowInspector] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [capturedFrame, setCapturedFrame] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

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

  const getPresetsForModel = (modelId: string): VideoPreset[] => {
    const id = modelId.toLowerCase();
    
    if (id.includes('veo')) return ALL_VIDEO_PRESETS.filter(p => ['cinematic', 'documentary', 'nature', 'vintage', 'cyberpunk', 'photorealistic'].includes(p.id));
    if (id.includes('sora')) return ALL_VIDEO_PRESETS.filter(p => ['cinematic', '3d', 'anime', 'cyberpunk', 'abstract', 'photorealistic'].includes(p.id));
    if (id.includes('kling') || id.includes('hailuo')) return ALL_VIDEO_PRESETS.filter(p => ['photorealistic', 'cinematic', 'anime', 'vintage'].includes(p.id));
    if (id.includes('pika')) return ALL_VIDEO_PRESETS.filter(p => ['3d', 'anime', 'cartoon', 'claymation', 'cinematic'].includes(p.id));
    
    return ALL_VIDEO_PRESETS.filter(p => ['cinematic', 'anime', '3d', 'vintage'].includes(p.id));
  };

  const currentPresets = getPresetsForModel(config.modelId);

  useEffect(() => {
    if (selectedModel?.outputDuration) {
      setConfig(prev => ({ ...prev, duration: selectedModel.outputDuration! }));
    }
  }, [selectedModel]);

  useEffect(() => {
    let interval: any;
    if (isLoading) {
      setProgress(0);
      interval = setInterval(() => {
        setProgress(prev => {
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
      e.target.value = '';
    }
  };

  const clearImage = () => {
    setConfig({ ...config, image: undefined, mimeType: undefined });
  };

  const applyPreset = (preset: VideoPreset) => {
    let newPrompt = config.prompt.trim();
    const suffix = preset.promptSuffix;
    const cleanSuffix = suffix.replace(/^, /, '');

    if (!newPrompt.includes(cleanSuffix)) {
        if (newPrompt.length > 0) {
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

  const handleEnhancePrompt = async () => {
    if (!config.prompt) return;
    setIsEnhancing(true);
    try {
      const enhanced = await enhancePrompt(config.prompt, 'video');
      setConfig({ ...config, prompt: enhanced });
    } catch (e) {
      console.error("Enhancement failed", e);
    } finally {
      setIsEnhancing(false);
    }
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

    // Veo Pre-check
    if (config.modelId.includes('veo')) {
       // @ts-ignore
       if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
         // @ts-ignore
         const hasKey = await window.aistudio.hasSelectedApiKey();
         if (!hasKey) {
            setNeedsKey(true);
            setError("Veo models require a paid Google Cloud Project. Please select a paid API key below.");
            return;
         }
       }
    }

    setIsLoading(true);
    setError(null);
    setVideoUrl(null);
    setNeedsKey(false);
    setCapturedFrame(null);
    setShowInspector(false);

    try {
      const url = await generateVideo(config);
      if (url) {
        setVideoUrl(url);
        // Add to history
        const newItem: VideoHistoryItem = {
            id: Date.now().toString(),
            url,
            prompt: config.prompt,
            timestamp: Date.now()
        };
        setHistory(prev => [newItem, ...prev]);
      } else {
        setError("Generation completed but no video URI was returned.");
      }
    } catch (err: any) {
      console.error("Video Generation Error:", err);
      
      const status = err.status || err.code; 
      const msg = (err.message || "").toLowerCase();

      if (status === 404 || msg.includes("requested entity was not found") || msg.includes("not found")) {
         if (config.modelId.includes('veo')) {
            setNeedsKey(true);
            setError("Veo models require a paid Google Cloud Project. Please select a paid API key below.");
         } else {
            setError("Model not found. It may be deprecated or not supported in your region.");
         }
      } else if (status === 403 || msg.includes("permission denied")) {
         setError("Access Denied. Your API key does not have permission to access this model.");
      } else if (status === 429 || msg.includes("quota") || msg.includes("rate limit")) {
         setError("Quota exceeded. Please wait a moment.");
      } else if (status === 401 || msg.includes("api key not valid")) {
         setError("Invalid API Key. Please check your configuration.");
      } else if (status >= 500) {
         setError("Google AI Service is currently unavailable. Please try again later.");
      } else {
         setError(err.message || "An unexpected error occurred during video generation.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loadFromHistory = (item: VideoHistoryItem) => {
    setVideoUrl(item.url);
    setConfig(prev => ({ ...prev, prompt: item.prompt }));
    setShowInspector(false);
  };

  // --- Frame Inspection Logic ---
  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const captureFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (video && canvas) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        try {
          const dataUrl = canvas.toDataURL('image/png');
          setCapturedFrame(dataUrl);
        } catch (e) {
          setError("Cannot capture frame: CORS restriction on video source.");
        }
      }
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-6 h-full overflow-y-auto custom-scrollbar pr-2">
        <div className="flex flex-col gap-5 p-6 rounded-2xl bg-slate-900/95 border border-slate-800 shadow-lg">
          {/* Header */}
          <div className="flex justify-between items-center">
              <div>
                  <h3 className="text-lg font-semibold text-white">Video Studio</h3>
                  <p className="text-xs text-slate-400">Powered by Veo</p>
              </div>
              <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
                  {(['txt2vid', 'img2vid', 'edit'] as const).map((mode) => (
                      <button
                          key={mode}
                          onClick={() => setConfig({ ...config, mode: mode === 'edit' ? 'edit' : mode })}
                          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                              (config.mode === mode || (mode === 'edit' && config.mode === 'interp'))
                              ? 'bg-red-600 text-white shadow-md' 
                              : 'text-slate-400 hover:text-white'
                          }`}
                      >
                          {mode === 'txt2vid' ? 'Text → Video' : mode === 'img2vid' ? 'Image → Video' : 'Edit Video'}
                      </button>
                  ))}
              </div>
          </div>

          <div className="space-y-4">
              {/* Model Selector */}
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

              {/* Upload Area */}
              {(config.mode === 'img2vid' || config.mode === 'edit') && (
                <div className="space-y-1.5 animate-in fade-in slide-in-from-top-2">
                  <label className="text-xs font-medium text-slate-400">
                      {config.mode === 'edit' ? 'Base Video to Extend' : 'Reference Image'}
                  </label>
                  {!config.image ? (
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-700 rounded-xl cursor-pointer hover:bg-slate-800/50 hover:border-indigo-500/50 transition-all">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 text-slate-500 mb-2" />
                        <p className="text-xs text-slate-400"><span className="font-semibold text-indigo-400">Click to upload</span> or drag and drop</p>
                        <p className="text-[10px] text-slate-600">
                            {config.mode === 'edit' ? 'MP4, WebM (Video)' : 'PNG, JPG (Image) up to 5MB'}
                        </p>
                      </div>
                      <input 
                          type="file" 
                          className="hidden" 
                          accept={config.mode === 'edit' ? "video/*" : "image/*"}
                          onChange={handleImageUpload} 
                      />
                    </label>
                  ) : (
                    <div className="relative w-full h-32 bg-slate-950 rounded-xl border border-slate-700 flex items-center justify-center overflow-hidden group">
                      {config.mode === 'edit' ? (
                          <div className="flex items-center gap-2 text-slate-300">
                              <Film size={20} />
                              <span className="text-xs">Video Selected</span>
                          </div>
                      ) : (
                          <img src={`data:${config.mimeType};base64,${config.image}`} alt="Reference" className="h-full object-contain" />
                      )}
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

              {/* Prompt & Presets */}
              <div className="space-y-2">
                  <div className="flex justify-between items-center">
                      <label className="text-xs font-medium text-slate-400">Prompt</label>
                      <div className="flex items-center gap-1.5 text-indigo-400">
                          <Palette size={12} />
                          <span className="text-[10px] font-medium">Styles ({currentPresets.length})</span>
                      </div>
                  </div>

                  <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar mask-linear scroll-smooth">
                      {currentPresets.map(preset => (
                          <button
                              key={preset.id}
                              onClick={() => applyPreset(preset)}
                              className="whitespace-nowrap px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-400 hover:bg-red-500/10 hover:text-red-300 hover:border-red-500/30 transition-all shadow-sm"
                          >
                              {preset.label}
                          </button>
                      ))}
                  </div>

                  <div className="relative">
                    <textarea 
                        value={config.prompt}
                        onChange={(e) => setConfig({ ...config, prompt: e.target.value })}
                        className="w-full min-h-[80px] bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500 resize-y"
                        placeholder={
                            config.mode === 'edit' 
                            ? "Describe what happens next in the extended video..."
                            : "Cinematic drone shot of a futuristic city..."
                        }
                    />
                    {config.prompt && (
                      <button 
                        onClick={handleEnhancePrompt}
                        disabled={isEnhancing}
                        className="absolute right-2 bottom-2 p-1.5 rounded-md bg-indigo-500/20 hover:bg-indigo-500/40 text-indigo-400 transition-colors"
                        title="Enhance Prompt with Gemini"
                      >
                        {isEnhancing ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />}
                      </button>
                    )}
                  </div>
              </div>
              
              <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-400">Negative Prompt</label>
                  <textarea 
                      value={config.negativePrompt}
                      onChange={(e) => setConfig({ ...config, negativePrompt: e.target.value })}
                      className="w-full min-h-[60px] bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 outline-none focus:border-indigo-500 resize-y"
                      placeholder="What to exclude..."
                  />
              </div>

              {/* Settings Grid */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                  <TooltipLabel label="Duration" text="Target duration. Veo/Sora models have fixed durations (5s-10s). Editing this may not affect all models." />
                  <TooltipLabel label="Resolution" text="Output resolution. 720p is standard for generation speed. 1080p may be slower." />
                  
                  <input 
                      type="number" 
                      value={config.duration}
                      onChange={(e) => setConfig({ ...config, duration: parseInt(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 text-xs text-slate-300 outline-none"
                      disabled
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

                  <TooltipLabel label="Frames Per Second" text="24fps is standard cinematic. 30fps is smoother." />
                  <TooltipLabel label="Quality" text="Standard is faster. High may take longer but produce better details." />

                  <select 
                      value={config.fps}
                      onChange={(e) => setConfig({ ...config, fps: parseInt(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 text-xs text-slate-300 outline-none"
                  >
                      <option value={24}>24 fps</option>
                      <option value={30}>30 fps</option>
                  </select>
                  <select 
                      value={config.quality}
                      onChange={(e) => setConfig({ ...config, quality: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 text-xs text-slate-300 outline-none"
                  >
                      <option value="standard">Standard</option>
                      <option value="high">High Quality</option>
                  </select>

                  <div className="col-span-2">
                      <label className="text-xs font-medium text-slate-400 mb-1 block">Motion Strength</label>
                      <input 
                          type="range" 
                          min="0" max="1" step="0.1"
                          value={config.motionStrength}
                          onChange={(e) => setConfig({ ...config, motionStrength: parseFloat(e.target.value) })}
                          className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-red-500"
                      />
                  </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="flex flex-col gap-2 bg-red-500/10 p-3 rounded-lg border border-red-500/20">
                  <div className="flex items-center gap-2 text-red-400 text-xs font-medium">
                    <AlertCircle size={14} />
                    <span>{error}</span>
                  </div>
                  {needsKey && (
                    <button 
                      onClick={openKeySelector}
                      className="self-start text-[10px] bg-red-600 hover:bg-red-500 text-white px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors"
                    >
                      <Key size={12} />
                      Select Paid API Key
                    </button>
                  )}
                </div>
              )}

              {/* Generate Button */}
              <button 
                  onClick={handleGenerate}
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-semibold py-2.5 rounded-xl shadow-lg shadow-red-900/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                  {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Video size={16} />}
                  <span>{isLoading ? 'Generating Video...' : 'Generate Video'}</span>
              </button>
          </div>
        </div>

        {/* Output Area */}
        <div className="rounded-2xl bg-slate-900/95 border border-slate-800 shadow-lg p-4 flex flex-col min-h-[400px]">
          {/* Output Header */}
          <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-800">
              <h3 className="text-sm font-semibold text-white">Preview</h3>
              <div className="flex items-center gap-2">
                {videoUrl && (
                    <>
                      <button 
                        onClick={() => setLightboxVideo(videoUrl)}
                        className="p-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1 bg-slate-800 text-slate-400 hover:text-white"
                      >
                        <Maximize2 size={14} />
                        Enlarge
                      </button>
                      <button 
                        onClick={() => setShowInspector(!showInspector)}
                        className={`p-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1 ${showInspector ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                      >
                        <Camera size={14} />
                        Inspector
                      </button>
                    </>
                )}
              </div>
          </div>

          <div className="flex-1 flex flex-col gap-4">
              {/* Main Preview */}
              <div className="relative aspect-video bg-black/40 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center group">
                  {isLoading ? (
                      <div className="flex flex-col items-center gap-4 w-full max-w-[200px]">
                          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                              <div 
                                  className="h-full bg-red-500 transition-all duration-300 ease-out"
                                  style={{ width: `${progress}%` }}
                              />
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-400 animate-pulse">
                              <Clock size={14} />
                              <span>Rendering frame by frame...</span>
                          </div>
                      </div>
                  ) : videoUrl ? (
                      <>
                          <video 
                              ref={videoRef}
                              src={videoUrl} 
                              className="w-full h-full object-contain" 
                              controls={!showInspector}
                              loop
                              crossOrigin="anonymous"
                              onLoadedMetadata={handleLoadedMetadata}
                              onTimeUpdate={handleTimeUpdate}
                          />
                          {/* Hidden Canvas for Inspector */}
                          <canvas ref={canvasRef} className="hidden" />
                      </>
                  ) : (
                      <div className="text-center">
                          <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center text-slate-700 mx-auto mb-3">
                              <Play size={24} />
                          </div>
                          <p className="text-sm text-slate-500">No video generated</p>
                      </div>
                  )}
              </div>

              {/* Inspector UI */}
              {showInspector && videoUrl && (
                  <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3 animate-in fade-in slide-in-from-top-2">
                      <div className="flex items-center gap-4">
                          <button 
                              onClick={captureFrame}
                              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs rounded-lg transition-colors flex items-center gap-2"
                          >
                              <Camera size={14} />
                              Capture Frame
                          </button>
                          <span className="text-xs text-slate-400 font-mono">
                              {currentTime.toFixed(2)}s / {duration.toFixed(2)}s
                          </span>
                      </div>
                      
                      <input 
                          type="range" 
                          min="0" max={duration} step="0.01"
                          value={currentTime}
                          onChange={handleSeek}
                          className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                      />

                      {capturedFrame && (
                          <div className="flex items-start gap-4 p-3 bg-slate-900 rounded-lg border border-slate-800">
                              <img src={capturedFrame} alt="Captured" className="h-20 rounded border border-slate-700" />
                              <div className="flex flex-col gap-2">
                                  <span className="text-xs text-green-400 font-medium">Frame Captured!</span>
                                  <a 
                                      href={capturedFrame} 
                                      download={`frame-${currentTime.toFixed(2)}.png`}
                                      className="text-[10px] text-slate-300 hover:text-white flex items-center gap-1 bg-slate-800 px-2 py-1 rounded"
                                  >
                                      <Download size={12} /> Download PNG
                                  </a>
                              </div>
                          </div>
                      )}
                  </div>
              )}
          </div>

          {/* History / Recent */}
          <div className="mt-4 pt-4 border-t border-slate-800">
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                  <History size={12} />
                  <span>Recent Videos</span>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                  {history.length === 0 ? (
                      <span className="text-[10px] text-slate-600 italic">No history yet</span>
                  ) : (
                      history.map(item => (
                          <button 
                              key={item.id}
                              onClick={() => loadFromHistory(item)}
                              className="shrink-0 w-24 aspect-video bg-slate-900 rounded-lg border border-slate-800 overflow-hidden relative group"
                          >
                              <video src={item.url} className="w-full h-full object-cover opacity-50 group-hover:opacity-100 transition-opacity" />
                              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/40 transition-opacity">
                                  <Play size={12} className="text-white" />
                              </div>
                          </button>
                      ))
                  )}
              </div>
          </div>
        </div>
      </div>

      {/* Lightbox Overlay */}
      {lightboxVideo && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-200" onClick={() => setLightboxVideo(null)}>
          <button 
            className="absolute top-4 right-4 p-2 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors z-10"
            onClick={() => setLightboxVideo(null)}
          >
            <X size={24} />
          </button>
          
          <div className="relative w-full max-w-6xl aspect-video bg-black rounded-xl overflow-hidden shadow-2xl border border-white/10" onClick={e => e.stopPropagation()}>
            <video 
              src={lightboxVideo} 
              className="w-full h-full object-contain" 
              controls 
              autoPlay 
            />
          </div>
        </div>
      )}
    </>
  );
};

export default VideoPanel;

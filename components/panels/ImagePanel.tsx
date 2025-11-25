
import React, { useState } from 'react';
import { Image as ImageIcon, Wand2, Upload, AlertCircle, Loader2, X, Palette, Eraser, ScanFace, Trash2, Download, Sparkles, Maximize2 } from 'lucide-react';
import { Model, ImageConfig } from '../../types';
import { RESOLUTIONS } from '../../constants';
import { generateImage, enhancePrompt } from '../../services/geminiService';

interface ImagePanelProps {
  models: Model[];
}

const PRESETS = [
  { id: 'photo', label: 'Photorealistic', promptSuffix: ', photorealistic, 8k, highly detailed, realistic lighting, photography', style: 'photorealistic' },
  { id: 'anime', label: 'Anime', promptSuffix: ', anime style, vibrant colors, clean lines, high quality, studio ghibli', style: 'anime' },
  { id: 'concept', label: 'Concept Art', promptSuffix: ', digital concept art, matte painting, cinematic composition, trending on artstation', style: 'digital-art' },
  { id: 'cyberpunk', label: 'Cyberpunk', promptSuffix: ', cyberpunk, neon lights, high tech, futuristic city, night time', style: 'cyberpunk' },
  { id: 'oil', label: 'Oil Painting', promptSuffix: ', oil painting texture, visible brushstrokes, classical art style', style: 'oil-painting' },
  { id: '3d', label: '3D Render', promptSuffix: ', 3d render, octane render, unreal engine 5, ray tracing', style: '3d-model' },
  { id: 'pixel', label: 'Pixel Art', promptSuffix: ', pixel art, 16-bit, retro game style', style: 'pixel-art' },
];

const ImagePanel: React.FC<ImagePanelProps> = ({ models }) => {
  const imageModels = models.filter(m => m.type === 'image');
  const [isLoading, setIsLoading] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const [config, setConfig] = useState<ImageConfig>({
    mode: 'txt2img',
    modelId: imageModels[0]?.id || 'gemini-2.5-flash-image',
    prompt: '',
    negativePrompt: '',
    resolution: '1:1',
    cfgScale: 7.0,
    steps: 30,
    seed: null,
    stylePreset: 'none',
    backgroundMode: 'prompt',
    batchSize: 1,
    image: undefined,
    mimeType: undefined
  });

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

  const applyPreset = (preset: typeof PRESETS[0]) => {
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
      const enhanced = await enhancePrompt(config.prompt, 'image');
      setConfig({ ...config, prompt: enhanced });
    } catch (e) {
      console.error("Enhancement failed", e);
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleGenerate = async () => {
    if (!config.prompt) {
      setError("Please enter a prompt");
      return;
    }
    
    if ((config.mode === 'img2img' || config.mode === 'edit') && !config.image) {
      setError(`Please upload an image for ${config.mode === 'edit' ? 'Edit' : 'Image-to-Image'} mode.`);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const images = await generateImage(config);
      if (images.length > 0) {
        // Append new images to the top of the gallery
        setGeneratedImages(prev => [...images, ...prev]);
      } else {
        setError("No images were returned by the model.");
      }
    } catch (err: any) {
      setError(err.message || "Generation failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-6 h-full overflow-y-auto custom-scrollbar pr-2">
        <div className="flex flex-col gap-5 p-6 rounded-2xl bg-slate-900/95 border border-slate-800 shadow-lg">
          
          {/* Header */}
          <div className="flex justify-between items-center flex-wrap gap-2">
              <div>
                  <h3 className="text-lg font-semibold text-white">Image Studio</h3>
                  <p className="text-xs text-slate-400">Gemini Image / Imagen 3</p>
              </div>
              <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
                  {(['txt2img', 'img2img', 'edit'] as const).map((mode) => (
                      <button
                          key={mode}
                          onClick={() => setConfig({ ...config, mode })}
                          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                              config.mode === mode 
                              ? 'bg-indigo-600 text-white shadow-md' 
                              : 'text-slate-400 hover:text-white'
                          }`}
                      >
                          {mode === 'txt2img' ? 'Text → Image' : mode === 'img2img' ? 'Image → Image' : 'Edit Image'}
                      </button>
                  ))}
              </div>
          </div>

          {/* Model & Prompt */}
          <div className="grid gap-4">
              <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-400">Model</label>
                  <select 
                      value={config.modelId}
                      onChange={(e) => setConfig({ ...config, modelId: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                  >
                      {imageModels.map(m => (
                          <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                  </select>
              </div>

              {/* Image Upload Area for img2img/edit */}
              {(config.mode === 'img2img' || config.mode === 'edit') && (
                <div className="space-y-1.5 animate-in fade-in slide-in-from-top-2">
                  <label className="text-xs font-medium text-slate-400">
                    {config.mode === 'edit' ? 'Source Image to Edit' : 'Reference Image'}
                  </label>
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
                      <label className="text-xs font-medium text-slate-400">
                        {config.mode === 'edit' ? 'Edit Instructions' : 'Prompt'}
                      </label>
                      <div className="flex items-center gap-1.5 text-indigo-400">
                          {config.mode === 'edit' ? <ScanFace size={12} /> : <Palette size={12} />}
                          <span className="text-[10px] font-medium">
                            {config.mode === 'edit' ? 'Describe changes' : 'Quick Styles'}
                          </span>
                      </div>
                  </div>
                  
                  {config.mode !== 'edit' && (
                    <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar mask-linear scroll-smooth">
                        {PRESETS.map(preset => (
                            <button
                                key={preset.id}
                                onClick={() => applyPreset(preset)}
                                className="whitespace-nowrap px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-400 hover:bg-indigo-500/10 hover:text-indigo-300 hover:border-indigo-500/30 transition-all shadow-sm"
                            >
                                {preset.label}
                            </button>
                        ))}
                    </div>
                  )}

                  <div className="relative">
                      <textarea 
                          value={config.prompt}
                          onChange={(e) => setConfig({ ...config, prompt: e.target.value })}
                          className="w-full min-h-[100px] bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-indigo-500 resize-y leading-relaxed"
                          placeholder={
                            config.mode === 'edit' 
                              ? "E.g., Add a retro filter, remove the person in the background, make it look like a sketch..." 
                              : "A futuristic robot painting a canvas, detailed, 8k..."
                          }
                      />
                      
                      {/* Prompt Actions */}
                      <div className="absolute right-2 top-2 flex flex-col gap-1">
                          {config.prompt && (
                              <button 
                                  onClick={() => setConfig({...config, prompt: ''})}
                                  className="p-1.5 rounded-md text-slate-500 hover:bg-slate-800 hover:text-slate-300 transition-colors"
                                  title="Clear Prompt"
                              >
                                  <Eraser size={14} />
                              </button>
                          )}
                      </div>
                      
                      {config.prompt && (
                        <button 
                          onClick={handleEnhancePrompt}
                          disabled={isEnhancing}
                          className="absolute right-2 bottom-2 p-1.5 rounded-md bg-indigo-500/20 hover:bg-indigo-500/40 text-indigo-400 transition-colors"
                          title="Enhance Prompt with Gemini"
                        >
                          {isEnhancing ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                        </button>
                      )}
                  </div>
              </div>
          </div>

          {/* Settings Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-400">Aspect Ratio</label>
                  <select 
                      value={config.resolution}
                      onChange={(e) => setConfig({ ...config, resolution: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 text-xs text-slate-300 outline-none"
                  >
                      {RESOLUTIONS.map(r => (
                          <option key={r.value} value={r.value}>{r.label}</option>
                      ))}
                  </select>
              </div>

              <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-400">Number of Images</label>
                  <select 
                      value={config.batchSize}
                      onChange={(e) => setConfig({ ...config, batchSize: parseInt(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 text-xs text-slate-300 outline-none"
                  >
                    <option value={1}>1</option>
                    <option value={2}>2</option>
                    <option value={4}>4</option>
                  </select>
              </div>

              <div className="space-y-1.5">
                  <div className="flex justify-between">
                      <label className="text-xs font-medium text-slate-400">Seed</label>
                      <button 
                          onClick={() => setConfig({ ...config, seed: Math.floor(Math.random() * 1000000) })}
                          className="text-[10px] text-indigo-400 hover:text-indigo-300"
                      >
                          Randomize
                      </button>
                  </div>
                  <input 
                      type="number" 
                      value={config.seed ?? ''}
                      placeholder="Random"
                      onChange={(e) => setConfig({ ...config, seed: e.target.value ? parseInt(e.target.value) : null })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 text-xs text-slate-300 outline-none"
                  />
              </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-400 text-xs bg-red-500/10 p-3 rounded-lg border border-red-500/20">
              <AlertCircle size={14} />
              <span>{error}</span>
            </div>
          )}

          <button 
              onClick={handleGenerate}
              disabled={isLoading}
              className={`mt-2 w-full bg-gradient-to-r text-white font-semibold py-2.5 rounded-xl shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2 ${
                config.mode === 'edit' 
                  ? 'from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 shadow-emerald-900/20'
                  : 'from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 shadow-indigo-900/20'
              } disabled:from-slate-700 disabled:to-slate-800 disabled:text-slate-500`}
          >
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : config.mode === 'edit' ? <Wand2 size={16} /> : <Wand2 size={16} />}
              <span>{isLoading ? 'Processing...' : config.mode === 'edit' ? 'Edit Image' : 'Generate Images'}</span>
          </button>
        </div>

        {/* Output Area / Gallery */}
        <div className="rounded-2xl bg-slate-900/95 border border-slate-800 shadow-lg p-4 flex flex-col min-h-[400px]">
          <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-800">
              <h3 className="text-sm font-semibold text-white">Gallery</h3>
              <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">{generatedImages.length} items</span>
                  {generatedImages.length > 0 && (
                      <button 
                          onClick={() => setGeneratedImages([])}
                          className="p-1.5 rounded-md hover:bg-red-500/10 text-slate-500 hover:text-red-400 transition-colors"
                          title="Clear Gallery"
                      >
                          <Trash2 size={14} />
                      </button>
                  )}
              </div>
          </div>
          
          {generatedImages.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 overflow-y-auto max-h-[calc(100vh-250px)] custom-scrollbar pr-1">
              {generatedImages.map((img, idx) => (
                <div key={idx} className="relative group rounded-xl overflow-hidden border border-slate-800 bg-black/20">
                  <img src={img} alt={`Generated ${idx}`} className="w-full h-auto object-cover" />
                  
                  {/* Overlay Actions */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                    <div className="flex gap-2 justify-center">
                      <button 
                        onClick={() => setLightboxImage(img)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-white/10 backdrop-blur-md rounded-lg text-xs font-medium text-white border border-white/20 hover:bg-white/20 transition-colors"
                      >
                        <Maximize2 size={14} />
                        Enlarge
                      </button>
                      <a href={img} download={`nova-gen-${Date.now()}-${idx}.png`} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-indigo-600/80 backdrop-blur-md rounded-lg text-xs font-medium text-white border border-white/10 hover:bg-indigo-500/80 transition-colors">
                        <Download size={14} />
                        Download
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex-1 border-2 border-dashed border-slate-800 rounded-xl bg-slate-950/50 flex flex-col items-center justify-center gap-3">
              {isLoading ? (
                <div className="flex flex-col items-center gap-2">
                  <Loader2 size={32} className="text-indigo-500 animate-spin" />
                  <span className="text-xs text-slate-500">
                    {config.mode === 'edit' ? 'Editing your image...' : 'Creating masterpiece...'}
                  </span>
                </div>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center text-slate-700">
                      <ImageIcon size={24} />
                  </div>
                  <div className="text-center">
                      <p className="text-sm text-slate-400">Gallery is empty</p>
                      <p className="text-xs text-slate-600 mt-1">Images you create will appear here</p>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Overlay */}
      {lightboxImage && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-200" onClick={() => setLightboxImage(null)}>
          <button 
            className="absolute top-4 right-4 p-2 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors z-10"
            onClick={() => setLightboxImage(null)}
          >
            <X size={24} />
          </button>
          
          <div className="relative max-w-full max-h-full flex items-center justify-center" onClick={e => e.stopPropagation()}>
            <img 
              src={lightboxImage} 
              alt="Full size" 
              className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl border border-white/10"
            />
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3">
               <a 
                  href={lightboxImage} 
                  download={`nova-gen-full-${Date.now()}.png`}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-500 transition-all text-sm font-medium"
                >
                  <Download size={16} />
                  Download Original
                </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ImagePanel;

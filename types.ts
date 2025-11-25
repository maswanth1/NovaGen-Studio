
export type TabType = 'home' | 'chat' | 'image' | 'video';

export interface Model {
  id: string;
  name: string;
  provider: string;
  type: 'chat' | 'image' | 'video' | 'embedding' | 'safety' | 'other';
  description?: string; // Brief description of the model capabilities
  generationTime?: number; // Estimated generation time in seconds
  outputDuration?: number; // Length of the generated video in seconds
  logoUrl?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  image?: string;
  mimeType?: string;
}

export interface ChatConfig {
  modelId: string;
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
}

export interface ImageConfig {
  mode: 'txt2img' | 'img2img' | 'edit' | 'ref';
  modelId: string;
  prompt: string;
  negativePrompt: string;
  resolution: string;
  cfgScale: number;
  steps: number;
  seed: number | null;
  stylePreset: string;
  backgroundMode: string;
  batchSize: number;
  image?: string;
  mimeType?: string;
}

export interface VideoConfig {
  mode: 'txt2vid' | 'img2vid' | 'interp' | 'edit';
  modelId: string;
  prompt: string;
  negativePrompt: string;
  duration: number;
  resolution: string;
  fps: number;
  quality: string;
  motionStrength: number;
  image?: string;
  mimeType?: string;
  stylePreset?: string;
}

export interface User {
  name: string;
  email: string;
}


import { Model } from './types';

export const INITIAL_MODELS: Model[] = [
  // --- CHAT MODELS ---
  // Google
  { 
    id: 'google/gemini-2.5-flash', 
    name: 'Gemini 2.5 Flash', 
    provider: 'Google', 
    type: 'chat', 
    description: 'Google\'s fastest multimodal model, optimized for high-frequency tasks.',
    logoUrl: 'https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735304ff6292a690345.svg'
  },
  { 
    id: 'google/gemini-2.5-pro', 
    name: 'Gemini 2.5 Pro', 
    provider: 'Google', 
    type: 'chat', 
    description: 'Advanced reasoning model for complex problem solving and coding.',
    logoUrl: 'https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735304ff6292a690345.svg'
  },
  { 
    id: 'google/gemini-3-pro-preview', 
    name: 'Gemini 3 Pro (Preview)', 
    provider: 'Google', 
    type: 'chat', 
    description: 'Next-gen model with advanced reasoning and image understanding capabilities.',
    logoUrl: 'https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735304ff6292a690345.svg'
  },
  { 
    id: 'google/gemini-2.0-flash', 
    name: 'Gemini 2.0 Flash', 
    provider: 'Google', 
    type: 'chat', 
    description: 'Previous generation fast model with good general capabilities.',
    logoUrl: 'https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735304ff6292a690345.svg'
  },
  { 
    id: 'google/gemini-2.0-flash-lite', 
    name: 'Gemini 2.0 Flash Lite', 
    provider: 'Google', 
    type: 'chat', 
    description: 'Lightweight and cost-effective model for simple tasks.',
    logoUrl: 'https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735304ff6292a690345.svg'
  },
  // OpenAI
  { 
    id: 'openai/gpt-4o', 
    name: 'GPT-4o', 
    provider: 'OpenAI', 
    type: 'chat', 
    description: 'Omni model with high intelligence and vision capabilities.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg'
  },
  { 
    id: 'openai/gpt-4o-mini', 
    name: 'GPT-4o mini', 
    provider: 'OpenAI', 
    type: 'chat', 
    description: 'Cost-efficient small model for simple tasks.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg'
  },
  { 
    id: 'openai/o1', 
    name: 'o1', 
    provider: 'OpenAI', 
    type: 'chat', 
    description: 'Advanced reasoning model that thinks before answering.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg'
  },
  { 
    id: 'openai/o3-mini', 
    name: 'o3 mini', 
    provider: 'OpenAI', 
    type: 'chat', 
    description: 'Fast reasoning model optimized for STEM and code.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg'
  },
  { 
    id: 'openai/gpt-4.1', 
    name: 'GPT-4.1', 
    provider: 'OpenAI', 
    type: 'chat', 
    description: 'Flagship model for complex tasks and problem solving.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg'
  },
  { 
    id: 'openai/gpt-5', 
    name: 'GPT-5', 
    provider: 'OpenAI', 
    type: 'chat', 
    description: 'Next-gen flagship model excelling at complex reasoning and agents.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg'
  },
  // Anthropic
  { 
    id: 'anthropic/claude-3.5-sonnet', 
    name: 'Claude 3.5 Sonnet', 
    provider: 'Anthropic', 
    type: 'chat', 
    description: 'State-of-the-art model excelling in coding, writing, and nuance.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/78/Anthropic_logo.svg'
  },
  { 
    id: 'anthropic/claude-3.7-sonnet', 
    name: 'Claude 3.7 Sonnet', 
    provider: 'Anthropic', 
    type: 'chat', 
    description: 'First hybrid reasoning model, state-of-the-art for coding.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/78/Anthropic_logo.svg'
  },
  { 
    id: 'anthropic/claude-3-opus', 
    name: 'Claude 3 Opus', 
    provider: 'Anthropic', 
    type: 'chat', 
    description: 'Highly capable model for complex analysis and creative tasks.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/78/Anthropic_logo.svg'
  },
  { 
    id: 'anthropic/claude-haiku-4.5', 
    name: 'Claude Haiku 4.5', 
    provider: 'Anthropic', 
    type: 'chat', 
    description: 'Matches Sonnet 4 performance at lower cost and faster speeds.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/78/Anthropic_logo.svg'
  },
  // DeepSeek
  { 
    id: 'deepseek/deepseek-v3', 
    name: 'DeepSeek V3', 
    provider: 'DeepSeek', 
    type: 'chat', 
    description: 'Strong open-weights model with excellent coding performance.',
    logoUrl: 'https://avatars.githubusercontent.com/u/146743329?s=200&v=4'
  },
  { 
    id: 'deepseek/deepseek-r1', 
    name: 'DeepSeek-R1', 
    provider: 'DeepSeek', 
    type: 'chat', 
    description: 'Reasoning model optimized for math and logic via chain-of-thought.',
    logoUrl: 'https://avatars.githubusercontent.com/u/146743329?s=200&v=4'
  },
  { 
    id: 'deepseek/deepseek-v3.1', 
    name: 'DeepSeek V3.1', 
    provider: 'DeepSeek', 
    type: 'chat', 
    description: 'Post-trained model with extended context window.',
    logoUrl: 'https://avatars.githubusercontent.com/u/146743329?s=200&v=4'
  },
  // xAI
  { 
    id: 'xai/grok-3', 
    name: 'Grok 3', 
    provider: 'xAI', 
    type: 'chat', 
    description: 'Flagship model with deep domain knowledge.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/5/57/X_logo_2023_%28white%29.png'
  },
  { 
    id: 'xai/grok-3-mini', 
    name: 'Grok 3 Mini', 
    provider: 'xAI', 
    type: 'chat', 
    description: 'Efficient version of Grok for faster responses.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/5/57/X_logo_2023_%28white%29.png'
  },
  { 
    id: 'xai/grok-4', 
    name: 'Grok 4', 
    provider: 'xAI', 
    type: 'chat', 
    description: 'Latest flagship offering unparalleled performance.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/5/57/X_logo_2023_%28white%29.png'
  },
  // Perplexity
  { 
    id: 'perplexity/sonar', 
    name: 'Sonar', 
    provider: 'Perplexity', 
    type: 'chat', 
    description: 'Online-connected model optimized for search and synthesis.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/1/1d/Perplexity_AI_logo.svg'
  },
  { 
    id: 'perplexity/sonar-reasoning', 
    name: 'Sonar Reasoning', 
    provider: 'Perplexity', 
    type: 'chat', 
    description: 'Reasoning-focused model with search grounding.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/1/1d/Perplexity_AI_logo.svg'
  },
  // Meta
  { 
    id: 'meta/llama-3.3-70b-instruct', 
    name: 'Llama 3.3 70B', 
    provider: 'Meta', 
    type: 'chat', 
    description: 'Powerful open-source model with great general knowledge.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/ab/Meta-Logo.png'
  },
  // Mistral
  { 
    id: 'mistral/mistral-large', 
    name: 'Mistral Large', 
    provider: 'Mistral', 
    type: 'chat', 
    description: 'Flagship European model with strong multilingual skills.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Mistral_AI_logo.svg/1200px-Mistral_AI_logo.svg.png'
  },
  { 
    id: 'mistral/codestral', 
    name: 'Codestral', 
    provider: 'Mistral', 
    type: 'chat', 
    description: 'Specialized model for code generation and debugging.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Mistral_AI_logo.svg/1200px-Mistral_AI_logo.svg.png'
  },
  // Alibaba
  { 
    id: 'alibaba/qwen-3-235b', 
    name: 'Qwen 3 235B', 
    provider: 'Alibaba', 
    type: 'chat', 
    description: 'Significant improvements in reasoning and tool usage.',
    logoUrl: 'https://avatars.githubusercontent.com/u/1961952?s=200&v=4'
  },
  { 
    id: 'alibaba/qwen3-coder-plus', 
    name: 'Qwen 3 Coder Plus', 
    provider: 'Alibaba', 
    type: 'chat', 
    description: 'Powerful Coding Agent excelling in tool calling.',
    logoUrl: 'https://avatars.githubusercontent.com/u/1961952?s=200&v=4'
  },
  // Moonshot
  {
    id: 'moonshotai/kimi-k2',
    name: 'Kimi K2',
    provider: 'Moonshot AI',
    type: 'chat',
    description: 'Large-scale MoE model optimized for agentic capabilities.',
    logoUrl: 'https://registry.npmmirror.com/@lobehub/icons-static-png/latest/files/light/moonshot.png'
  },
  // Zai
  {
    id: 'zai/glm-4.5',
    name: 'GLM-4.5',
    provider: 'Zai',
    type: 'chat',
    description: 'Foundation model engineered for intelligent agents.',
    logoUrl: 'https://cdn.prod.website-files.com/650c3b59079d92475f37b68f/68884b909d8710af846d586f_zai.webp'
  },


  // --- IMAGE MODELS ---
  { 
    id: 'google/gemini-2.5-flash-image', 
    name: 'Gemini 2.5 Flash Image', 
    provider: 'Google', 
    type: 'image', 
    description: 'Fast, high-quality image generation and editing.',
    logoUrl: 'https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735304ff6292a690345.svg'
  },
  { 
    id: 'google/gemini-3-pro-image', 
    name: 'Gemini 3 Pro Image', 
    provider: 'Google', 
    type: 'image', 
    description: 'Studio-quality generation with unparalleled precision.',
    logoUrl: 'https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735304ff6292a690345.svg'
  },
  { 
    id: 'flux/dev', 
    name: 'FLUX.1 Dev', 
    provider: 'FAL.ai', 
    type: 'image', 
    description: 'Open weights model with state-of-the-art prompt adherence.',
    logoUrl: 'https://avatars.githubusercontent.com/u/164064024?s=200&v=4'
  },
  { 
    id: 'flux/schnell', 
    name: 'FLUX.1 Schnell', 
    provider: 'FAL.ai', 
    type: 'image', 
    description: 'Hyper-fast distilled version of FLUX for rapid prototyping.',
    logoUrl: 'https://avatars.githubusercontent.com/u/164064024?s=200&v=4'
  },
  { 
    id: 'flux-pro/v1.1-ultra', 
    name: 'FLUX 1.1 Pro Ultra', 
    provider: 'FAL.ai', 
    type: 'image', 
    description: 'Premium version of FLUX with highest detail and raw mode.',
    logoUrl: 'https://avatars.githubusercontent.com/u/164064024?s=200&v=4'
  },
  { 
    id: 'recraft/v3/text-to-image', 
    name: 'Recraft V3', 
    provider: 'FAL.ai', 
    type: 'image', 
    description: 'Excellent for vector art, icons, and graphic design styles.',
    logoUrl: 'https://registry.npmmirror.com/@lobehub/icons-static-png/latest/files/light/recraft.png'
  },
  { 
    id: 'stable-diffusion-v3-large', 
    name: 'SD v3 Large', 
    provider: 'Stability AI', 
    type: 'image', 
    description: 'Stability AI\'s latest flagship model.',
    logoUrl: 'https://custom.typingmind.com/assets/models/stability.png'
  },
  { 
    id: 'ideogram/v3', 
    name: 'Ideogram v3', 
    provider: 'Ideogram', 
    type: 'image', 
    description: 'Best-in-class text rendering typography.',
    logoUrl: 'https://cms.aicontentlabs.com/wp-content/uploads/2025/01/Ideogram-1.png'
  },
  { 
    id: 'midjourney/v6', 
    name: 'Midjourney v6', 
    provider: 'Midjourney', 
    type: 'image', 
    description: 'Artistic and stylized image generation (Simulated).',
    logoUrl: 'https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/midjourney-color-icon.png'
  },
  { 
    id: 'minimax/image-01', 
    name: 'MiniMax Image', 
    provider: 'MiniMax', 
    type: 'image', 
    description: 'High fidelity Asian-centric photorealism.',
    logoUrl: 'https://registry.npmmirror.com/@lobehub/icons-static-png/latest/files/light/minimax.png'
  },
  { 
    id: 'bytedance/seedream/v4/text-to-image', 
    name: 'SeeDream v4', 
    provider: 'ByteDance', 
    type: 'image', 
    description: 'Advanced image generation model.',
    logoUrl: 'https://registry.npmmirror.com/@lobehub/icons-static-png/latest/files/light/bytedance-color.png'
  },
  { 
    id: 'aura-flow', 
    name: 'Aura Flow', 
    provider: 'FAL.ai', 
    type: 'image', 
    description: 'Aura Flow image generation.',
    logoUrl: 'https://cdn-1.webcatalog.io/catalog/imagineart/imagineart-icon-filled-256.png'
  },

  // --- VIDEO MODELS ---
  { 
    id: 'veo-3.1-fast-generate-preview', 
    name: 'Veo 3.1 Fast', 
    provider: 'Google', 
    type: 'video', 
    generationTime: 12, 
    outputDuration: 8, 
    description: 'Fast video generation for quick previews.',
    logoUrl: 'https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735304ff6292a690345.svg'
  },
  { 
    id: 'veo-3.1-generate-preview', 
    name: 'Veo 3.1 Pro', 
    provider: 'Google', 
    type: 'video', 
    generationTime: 60, 
    outputDuration: 8, 
    description: 'High-quality 1080p video generation.',
    logoUrl: 'https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735304ff6292a690345.svg'
  },
  { 
    id: 'sora-2', 
    name: 'Sora 2', 
    provider: 'OpenAI', 
    type: 'video', 
    generationTime: 75, 
    outputDuration: 10, 
    description: 'Advanced video model with complex physics simulation.',
    logoUrl: 'https://cdn.openai.com/nf2/nf2-lp/misc/dark-mode-icon.png'
  },
  { 
    id: 'kling-video/v2.5-turbo/pro/text-to-video', 
    name: 'Kling 2.5 Turbo', 
    provider: 'Kling AI', 
    type: 'video', 
    generationTime: 45, 
    outputDuration: 5, 
    description: 'High motion fidelity and realistic textures.',
    logoUrl: 'https://registry.npmmirror.com/@lobehub/icons-static-png/latest/files/dark/kling-color.png'
  },
  { 
    id: 'minimax/hailuo-02/pro/text-to-video', 
    name: 'Hailuo AI 0.2 Pro', 
    provider: 'MiniMax', 
    type: 'video', 
    generationTime: 30, 
    outputDuration: 6, 
    description: 'Excellent video consistency and motion quality.',
    logoUrl: 'https://registry.npmmirror.com/@lobehub/icons-static-png/latest/files/dark/hailuo-color.png'
  },
  { 
    id: 'runway-gen4-turbo', 
    name: 'Runway Gen-4 Turbo', 
    provider: 'Runway', 
    type: 'video', 
    generationTime: 60, 
    outputDuration: 10, 
    description: 'Creative video generation with advanced controls.',
    logoUrl: 'https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/runway-ai-icon.png'
  },
  { 
    id: 'luma/dream-machine', 
    name: 'Dream Machine', 
    provider: 'Luma', 
    type: 'video', 
    generationTime: 40, 
    outputDuration: 5, 
    description: 'Fast, high-quality video generation.',
    logoUrl: 'https://registry.npmmirror.com/@lobehub/icons-static-png/latest/files/light/luma.png'
  },
  { 
    id: 'pika/v2.2/text-to-video', 
    name: 'Pika 2.2', 
    provider: 'Pika', 
    type: 'video', 
    generationTime: 25, 
    outputDuration: 3, 
    description: 'Specialized for animation and stylistic videos.',
    logoUrl: 'https://registry.npmmirror.com/@lobehub/icons-static-png/latest/files/light/pika.png'
  },
  { 
    id: 'hunyuan-video-i2v', 
    name: 'Hunyuan Video', 
    provider: 'Tencent', 
    type: 'video', 
    generationTime: 50, 
    outputDuration: 5, 
    description: 'Open source video model with strong coherence.',
    logoUrl: 'https://registry.npmmirror.com/@lobehub/icons-static-png/latest/files/dark/hunyuan-color.png'
  },
  { 
    id: 'ltx-video', 
    name: 'LTX Video', 
    provider: 'Lightricks', 
    type: 'video', 
    generationTime: 40, 
    outputDuration: 5, 
    description: 'Image-to-video generation model.',
    logoUrl: 'https://vectorseek.com/wp-content/uploads/2025/01/Qwen-Ai-Logo-PNG-Vector.png'
  },
  { 
    id: 'wan-2.2-i2v-a14b', 
    name: 'Wan AI 2.2', 
    provider: 'Wan AI', 
    type: 'video', 
    generationTime: 45, 
    outputDuration: 5, 
    description: 'Image-to-video generation model.',
    logoUrl: 'https://vectorseek.com/wp-content/uploads/2025/01/Qwen-Ai-Logo-PNG-Vector.png'
  },
];

export const RESOLUTIONS = [
  { value: '1:1', label: 'Square (1:1)' },
  { value: '3:4', label: 'Portrait (3:4)' },
  { value: '4:3', label: 'Landscape (4:3)' },
  { value: '16:9', label: 'Widescreen (16:9)' },
  { value: '9:16', label: 'Vertical (9:16)' },
];

export const VIDEO_RESOLUTIONS = [
  { value: '720p', label: '720p' },
  { value: '1080p', label: '1080p' },
];

export const DEFAULT_SYSTEM_PROMPT = "You are a helpful AI assistant specialized in creative ideation and technical tasks.";

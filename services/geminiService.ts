
import { GoogleGenAI } from "@google/genai";
import { ChatConfig, ImageConfig, VideoConfig } from "../types";

// Helper to ensure we always get a fresh client, especially if the user selects a key for Video
const getClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const streamChatResponse = async (
  message: string,
  config: ChatConfig,
  history: { role: 'user' | 'model'; parts: { text: string }[] }[],
  onChunk: (text: string) => void
) => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    onChunk("Error: API Key is missing. Please configure process.env.API_KEY in your environment.");
    return;
  }

  try {
    const ai = getClient();
    // Strip 'google/' prefix if present, as the SDK expects the clean model ID
    const modelId = (config.modelId || 'gemini-2.5-flash').replace('google/', '');

    const chat = ai.chats.create({
      model: modelId,
      config: {
        systemInstruction: config.systemPrompt,
        temperature: config.temperature,
        maxOutputTokens: config.maxTokens,
      },
      history: history,
    });

    const result = await chat.sendMessageStream({ message });

    for await (const chunk of result) {
      if (chunk.text) {
        onChunk(chunk.text);
      }
    }
  } catch (error: any) {
    console.error("Gemini Chat API Error:", error);
    onChunk(`\n[System Error]: ${error.message || "Unknown error occurred."}`);
  }
};

export const generateImage = async (config: ImageConfig): Promise<string[]> => {
  const ai = getClient();
  let modelId = config.modelId || 'gemini-2.5-flash-image';
  modelId = modelId.replace('google/', '');

  try {
    // Imagen Models (Text-to-Image only for this simplified demo via generateImages)
    if (modelId.includes('imagen')) {
      const response = await ai.models.generateImages({
        model: modelId,
        prompt: config.prompt,
        config: {
          numberOfImages: config.batchSize || 1,
          aspectRatio: config.resolution || '1:1',
          outputMimeType: 'image/jpeg',
        },
      });
      
      return response.generatedImages?.map(img => 
        `data:image/jpeg;base64,${img.image.imageBytes}`
      ) || [];
    } 
    // Gemini Models (Multimodal: supports Text+Image input for img2img and edit)
    else {
      const parts: any[] = [];
      
      // If we have an input image (img2img or edit), add it to parts
      if (config.image && (config.mode === 'img2img' || config.mode === 'edit')) {
        parts.push({
          inlineData: {
            data: config.image,
            mimeType: config.mimeType || 'image/png'
          }
        });
      }

      // Add text prompt
      parts.push({ text: config.prompt });

      const imageConfig: any = {
        aspectRatio: (config.resolution as any) || '1:1',
      };

      if (modelId === 'gemini-3-pro-image-preview') {
        imageConfig.imageSize = '1K';
      }

      const response = await ai.models.generateContent({
        model: modelId,
        contents: { parts },
        config: {
           imageConfig
        }
      });
      return extractImagesFromContent(response);
    }
  } catch (error: any) {
    console.error("Image Generation Error:", error);
    throw new Error(error.message || "Failed to generate image");
  }
};

function extractImagesFromContent(response: any): string[] {
  const images: string[] = [];
  const parts = response.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    if (part.inlineData && part.inlineData.data) {
      const mimeType = part.inlineData.mimeType || 'image/png';
      images.push(`data:${mimeType};base64,${part.inlineData.data}`);
    }
  }
  return images;
}

export const generateVideo = async (config: VideoConfig): Promise<string | null> => {
  const ai = getClient();
  const modelId = config.modelId || 'veo-3.1-fast-generate-preview';

  try {
    const videoParams: any = {
      model: modelId,
      // Append negative prompt if present, as Veo/GenAI SDK currently handle it via prompt engineering
      prompt: config.negativePrompt 
        ? `${config.prompt} --no ${config.negativePrompt}` 
        : config.prompt,
      config: {
        numberOfVideos: 1,
        resolution: config.resolution as any || '720p',
        aspectRatio: '16:9',
      }
    };

    // If img2vid mode and image exists, add it to params
    if (config.mode === 'img2vid' && config.image) {
      videoParams.image = {
        imageBytes: config.image,
        mimeType: config.mimeType || 'image/png'
      };
    }

    let operation = await ai.models.generateVideos(videoParams);

    // Poll for completion
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // 5s interval
      operation = await ai.operations.getVideosOperation({ operation });
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    
    // Append API key to fetch result if URI exists
    if (videoUri && process.env.API_KEY) {
      return `${videoUri}&key=${process.env.API_KEY}`;
    }
    
    return videoUri || null;
  } catch (error: any) {
    console.error("Video Generation Error:", error);
    
    // Construct a rich error object to help the UI decide what to show
    const errorObj = new Error("Video Generation Failed");
    
    if (error.error) {
      // Nested error object from Google API
      errorObj.message = error.error.message || error.message;
      // @ts-ignore
      errorObj.status = error.error.status || error.status;
      // @ts-ignore
      errorObj.code = error.error.code || error.code;
    } else {
      errorObj.message = error.message;
    }
    
    throw errorObj;
  }
};

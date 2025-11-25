
import { GoogleGenAI } from "@google/genai";
import { ChatConfig, ImageConfig, VideoConfig } from "../types";

// Helper to ensure we always get a fresh client, especially if the user selects a key for Video
const getClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const enhancePrompt = async (prompt: string, type: 'image' | 'video'): Promise<string> => {
  const ai = getClient();
  const modelId = 'gemini-3-pro-preview';

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: `Rewrite the following simple ${type} prompt into a detailed, high-quality, descriptive prompt optimized for generative AI. Keep it under 100 words. Output ONLY the enhanced prompt.
      
      Original Prompt: "${prompt}"`,
    });
    
    return response.text?.trim() || prompt;
  } catch (error) {
    console.warn("Prompt enhancement failed, using original.", error);
    return prompt;
  }
};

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

  // Frontend Demo Protection: The Google GenAI SDK *only* supports Gemini models.
  // Passing 'openai/gpt-4' or 'alibaba/qwen' to it will cause a 404 Not Found error.
  const modelId = config.modelId || 'gemini-2.5-flash';
  const isGoogleModel = modelId.includes('gemini') || modelId.includes('learnlm') || modelId.startsWith('google/');

  if (!isGoogleModel) {
    // Simulate a response for 3rd party models to prevent app crash
    let simText = `[Demo Mode: ${modelId}]\n\nSince this is a client-side demo running on the Google GenAI SDK, I can only directly communicate with Gemini models. \n\nTo use ${modelId}, you would typically wire this frontend to a Vercel AI SDK backend or specific provider API. \n\nPlease select a "Gemini" model from the list to see real AI responses!`;
    
    const chunks = simText.split(' ');
    for (let i = 0; i < chunks.length; i++) {
        await new Promise(r => setTimeout(r, 50));
        onChunk(chunks[i] + ' ');
    }
    return;
  }

  try {
    const ai = getClient();
    // Strip 'google/' prefix if present, as the SDK expects the clean model ID
    const cleanModelId = modelId.replace('google/', '');

    const chat = ai.chats.create({
      model: cleanModelId,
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
    
    let errorMsg = error.message || "Unknown error occurred.";
    if (error.message?.includes('404') || error.status === 404) {
        errorMsg = "Model not found or not supported in this region. Please try 'Gemini 2.5 Flash'.";
    }
    
    onChunk(`\n[System Error]: ${errorMsg}`);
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

      // Handle batch size by making parallel requests since generateContent typically returns one generation
      const batchSize = config.batchSize || 1;
      const promises = Array.from({ length: batchSize }).map(() => 
        ai.models.generateContent({
          model: modelId,
          contents: { parts },
          config: {
             imageConfig
          }
        })
      );

      const responses = await Promise.all(promises);
      const allImages: string[] = [];
      
      responses.forEach(response => {
        allImages.push(...extractImagesFromContent(response));
      });
      
      return allImages;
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

import { GoogleGenAI } from "@google/genai";
import { GenerationConfig } from "../types";

// Helper to get the API client with the selected key
const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found. Please select a project.");
  }
  return new GoogleGenAI({ apiKey });
};

export const checkApiKey = async (): Promise<boolean> => {
  if (window.aistudio && window.aistudio.hasSelectedApiKey) {
    return await window.aistudio.hasSelectedApiKey();
  }
  return false;
};

export const promptForApiKey = async (): Promise<void> => {
  if (window.aistudio && window.aistudio.openSelectKey) {
    await window.aistudio.openSelectKey();
  } else {
    alert("AI Studio environment not detected.");
  }
};

export const generateVideo = async (
  prompt: string,
  config: GenerationConfig
) => {
  const ai = getClient();
  
  // Create operation
  let operation = await ai.models.generateVideos({
    model: config.model,
    prompt: prompt,
    config: {
      numberOfVideos: 1,
      resolution: config.resolution,
      aspectRatio: config.aspectRatio,
    },
  });

  // Polling loop
  while (!operation.done) {
    await new Promise((resolve) => setTimeout(resolve, 5000)); // Check every 5s (Veo takes time)
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  if (operation.error) {
    throw new Error(`${operation.error.message || "Unknown error during video generation"}`);
  }

  const generatedVideo = operation.response?.generatedVideos?.[0];
  if (!generatedVideo?.video?.uri) {
    throw new Error("No video URI returned from API");
  }

  // Fetch the actual video blob
  // IMPORTANT: We must append the API key to the download link
  const downloadUrl = `${generatedVideo.video.uri}&key=${process.env.API_KEY}`;
  const response = await fetch(downloadUrl);
  
  if (!response.ok) {
     throw new Error(`Failed to download video: ${response.statusText}`);
  }

  const blob = await response.blob();
  const blobUrl = URL.createObjectURL(blob);

  return {
    blobUrl,
    resource: generatedVideo.video, // Keep this for extension
    uri: generatedVideo.video.uri
  };
};

export const extendVideo = async (
  previousVideoResource: any,
  prompt: string,
  config: GenerationConfig
) => {
  const ai = getClient();

  if (!previousVideoResource) {
    throw new Error("No previous video provided for extension.");
  }

  // Create operation for extension
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-generate-preview', // Only this model supports extension/editing typically
    prompt: prompt,
    video: previousVideoResource,
    config: {
      numberOfVideos: 1,
      resolution: '720p', // Extension usually limited to 720p in preview
      aspectRatio: previousVideoResource.aspectRatio || config.aspectRatio,
    },
  });

  while (!operation.done) {
    await new Promise((resolve) => setTimeout(resolve, 5000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  if (operation.error) {
    throw new Error(`${operation.error.message || "Unknown error during video extension"}`);
  }

  const generatedVideo = operation.response?.generatedVideos?.[0];
  if (!generatedVideo?.video?.uri) {
    throw new Error("No video URI returned from extension");
  }

  const downloadUrl = `${generatedVideo.video.uri}&key=${process.env.API_KEY}`;
  const response = await fetch(downloadUrl);
  
  if (!response.ok) {
     throw new Error(`Failed to download extended video: ${response.statusText}`);
  }

  const blob = await response.blob();
  const blobUrl = URL.createObjectURL(blob);

  return {
    blobUrl,
    resource: generatedVideo.video,
    uri: generatedVideo.video.uri
  };
};
import { AIGenerationRequest, AIGenerationResponse, APIResponse } from '@/types';
import { baseAPI } from './baseAPI';

class AIAPI {
  // OpenAI DALL-E Integration
  async generateWithDALLE(request: AIGenerationRequest): Promise<APIResponse<AIGenerationResponse>> {
    return baseAPI.post('/ai/dalle/generate', {
      ...request,
      service: 'dalle',
    });
  }

  // Midjourney Integration
  async generateWithMidjourney(request: AIGenerationRequest): Promise<APIResponse<AIGenerationResponse>> {
    return baseAPI.post('/ai/midjourney/generate', {
      ...request,
      service: 'midjourney',
    });
  }

  // Stable Diffusion Integration
  async generateWithStableDiffusion(request: AIGenerationRequest): Promise<APIResponse<AIGenerationResponse>> {
    return baseAPI.post('/ai/stable-diffusion/generate', {
      ...request,
      service: 'stable-diffusion',
    });
  }

  // Generic AI Generation (let backend choose best service)
  async generateDesign(request: AIGenerationRequest): Promise<APIResponse<AIGenerationResponse>> {
    return baseAPI.post('/ai/generate', request);
  }

  // Get generation status
  async getGenerationStatus(generationId: string): Promise<APIResponse<AIGenerationResponse>> {
    return baseAPI.get(`/ai/generations/${generationId}`);
  }

  // Image upscaling service
  async upscaleImage(imageUrl: string, scale = 2): Promise<APIResponse<{ url: string }>> {
    return baseAPI.post('/ai/upscale', { imageUrl, scale });
  }

  // Style transfer
  async applyStyle(imageUrl: string, styleImageUrl: string): Promise<APIResponse<{ url: string }>> {
    return baseAPI.post('/ai/style-transfer', { imageUrl, styleImageUrl });
  }

  // Background removal
  async removeBackground(imageUrl: string): Promise<APIResponse<{ url: string }>> {
    return baseAPI.post('/ai/remove-background', { imageUrl });
  }

  // 3D model generation from 2D image
  async generate3DModel(imageUrl: string): Promise<APIResponse<{ modelUrl: string; format: string }>> {
    return baseAPI.post('/ai/3d-generation', { imageUrl });
  }
}

export const aiAPI = new AIAPI();

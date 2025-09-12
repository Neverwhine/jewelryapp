import { JewelryDesign, PaginatedResponse, APIResponse } from '@/types';
import { baseAPI } from './baseAPI';

class DesignAPI {
  async getDesigns(userId: string, page = 1, limit = 20): Promise<PaginatedResponse<JewelryDesign>> {
    return baseAPI.get(`/designs?userId=${userId}&page=${page}&limit=${limit}`);
  }

  async getDesign(id: string): Promise<APIResponse<JewelryDesign>> {
    return baseAPI.get(`/designs/${id}`);
  }

  async createDesign(designData: Partial<JewelryDesign>): Promise<APIResponse<JewelryDesign>> {
    return baseAPI.post('/designs', designData);
  }

  async updateDesign(id: string, updates: Partial<JewelryDesign>): Promise<APIResponse<JewelryDesign>> {
    return baseAPI.put(`/designs/${id}`, updates);
  }

  async deleteDesign(id: string): Promise<APIResponse<void>> {
    return baseAPI.delete(`/designs/${id}`);
  }

  async uploadDesignImage(
    designId: string,
    file: { uri: string; type: string; name: string },
    onProgress?: (progress: number) => void
  ): Promise<APIResponse<{ url: string; thumbnail: string }>> {
    return baseAPI.uploadFile(
      `/designs/${designId}/images`,
      file,
      { designId },
      onProgress
    );
  }

  async generateARModel(designId: string): Promise<APIResponse<{ modelUrl: string; format: string }>> {
    return baseAPI.post(`/designs/${designId}/ar-model`);
  }

  async shareDesign(designId: string, isPublic: boolean): Promise<APIResponse<JewelryDesign>> {
    return baseAPI.put(`/designs/${designId}/share`, { isPublic });
  }

  async duplicateDesign(designId: string): Promise<APIResponse<JewelryDesign>> {
    return baseAPI.post(`/designs/${designId}/duplicate`);
  }
}

export const designAPI = new DesignAPI();

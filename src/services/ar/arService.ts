import * as QuickLook from 'react-native-quick-look';
import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';
import { ARModel, ARModelFormat } from '@/types';

class ARService {
  async downloadARModel(url: string, filename: string): Promise<string> {
    try {
      const downloadResult = await FileSystem.downloadAsync(
        url,
        FileSystem.documentDirectory + filename
      );
      return downloadResult.uri;
    } catch (error) {
      console.error('Error downloading AR model:', error);
      throw error;
    }
  }

  async previewARModel(arModel: ARModel): Promise<void> {
    if (Platform.OS !== 'ios') {
      throw new Error('AR Quick Look is only available on iOS');
    }

    try {
      // Download the model file if it's a remote URL
      let localUri = arModel.url;
      if (arModel.url.startsWith('http')) {
        const filename = `ar_model_${arModel.id}.${arModel.format}`;
        localUri = await this.downloadARModel(arModel.url, filename);
      }

      // Use Quick Look to preview the AR model
      const canPreview = await QuickLook.canPreview(localUri);
      if (canPreview) {
        await QuickLook.preview(localUri);
      } else {
        throw new Error('Cannot preview this AR model format');
      }
    } catch (error) {
      console.error('Error previewing AR model:', error);
      throw error;
    }
  }

  async isARModelSupported(format: ARModelFormat): Promise<boolean> {
    if (Platform.OS !== 'ios') {
      return false;
    }

    // iOS supports USDZ natively, and GLB/GLTF with conversion
    const supportedFormats: ARModelFormat[] = [
      ARModelFormat.USDZ,
      ARModelFormat.GLB,
      ARModelFormat.GLTF,
    ];

    return supportedFormats.includes(format);
  }

  async convertToUSDZ(modelUrl: string, format: ARModelFormat): Promise<string> {
    if (format === ARModelFormat.USDZ) {
      return modelUrl; // Already in USDZ format
    }

    try {
      // This would typically call a backend service to convert the model
      const response = await fetch('YOUR_API_ENDPOINT/ar/convert-to-usdz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          modelUrl,
          sourceFormat: format,
        }),
      });

      if (!response.ok) {
        throw new Error('Model conversion failed');
      }

      const result = await response.json();
      return result.usdzUrl;
    } catch (error) {
      console.error('Error converting model to USDZ:', error);
      throw error;
    }
  }

  async shareARModel(arModel: ARModel): Promise<void> {
    try {
      let shareUri = arModel.url;

      // Convert to USDZ if necessary for better iOS compatibility
      if (Platform.OS === 'ios' && arModel.format !== ARModelFormat.USDZ) {
        shareUri = await this.convertToUSDZ(arModel.url, arModel.format);
      }

      // Download the model for sharing
      const filename = `jewelry_design_${arModel.id}.${arModel.format}`;
      const localUri = await this.downloadARModel(shareUri, filename);

      // Use the native sharing functionality
      // This would typically use expo-sharing or react-native-share
      console.log('Sharing AR model:', localUri);
    } catch (error) {
      console.error('Error sharing AR model:', error);
      throw error;
    }
  }

  async generateARModelFromImages(images: string[]): Promise<ARModel> {
    try {
      // This would call a photogrammetry service
      const response = await fetch('YOUR_API_ENDPOINT/ar/generate-from-images', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          images,
        }),
      });

      if (!response.ok) {
        throw new Error('AR model generation failed');
      }

      const result = await response.json();
      return {
        id: result.id,
        url: result.url,
        format: result.format,
        size: result.size,
        metadata: result.metadata,
      };
    } catch (error) {
      console.error('Error generating AR model:', error);
      throw error;
    }
  }

  async getARModelMetadata(url: string): Promise<Record<string, any>> {
    try {
      const response = await fetch('YOUR_API_ENDPOINT/ar/metadata', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        throw new Error('Failed to get AR model metadata');
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting AR model metadata:', error);
      return {};
    }
  }

  async optimizeARModel(url: string, targetSize?: number): Promise<string> {
    try {
      const response = await fetch('YOUR_API_ENDPOINT/ar/optimize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url,
          targetSize,
        }),
      });

      if (!response.ok) {
        throw new Error('AR model optimization failed');
      }

      const result = await response.json();
      return result.optimizedUrl;
    } catch (error) {
      console.error('Error optimizing AR model:', error);
      throw error;
    }
  }
}

export const arService = new ARService();

import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { FileUpload, UploadProgress } from '@/types';
import { baseAPI } from '@/services/api/baseAPI';

class FileUploadService {
  async pickImage(options?: ImagePicker.ImagePickerOptions): Promise<FileUpload | null> {
    // Request permission
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      throw new Error('Permission to access media library is required!');
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
      ...options,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      return {
        uri: asset.uri,
        type: 'image/jpeg',
        name: `image_${Date.now()}.jpg`,
      };
    }

    return null;
  }

  async takePhoto(options?: ImagePicker.ImagePickerOptions): Promise<FileUpload | null> {
    // Request permission
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      throw new Error('Permission to access camera is required!');
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
      ...options,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      return {
        uri: asset.uri,
        type: 'image/jpeg',
        name: `photo_${Date.now()}.jpg`,
      };
    }

    return null;
  }

  async pickDocument(types?: string[]): Promise<FileUpload | null> {
    const result = await DocumentPicker.getDocumentAsync({
      type: types || ['*/*'],
      copyToCacheDirectory: true,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      return {
        uri: asset.uri,
        type: asset.mimeType || 'application/octet-stream',
        name: asset.name,
      };
    }

    return null;
  }

  async compressImage(uri: string, quality = 0.8): Promise<string> {
    try {
      const manipResult = await ImagePicker.manipulateAsync(
        uri,
        [{ resize: { width: 1200 } }], // Resize to max width of 1200px
        { compress: quality, format: ImagePicker.SaveFormat.JPEG }
      );
      return manipResult.uri;
    } catch (error) {
      console.error('Error compressing image:', error);
      return uri; // Return original if compression fails
    }
  }

  async getFileInfo(uri: string): Promise<FileSystem.FileInfo> {
    return await FileSystem.getInfoAsync(uri);
  }

  async uploadFile(
    file: FileUpload,
    endpoint: string,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<{ url: string; thumbnail?: string }> {
    try {
      // Compress image if it's an image file
      let finalUri = file.uri;
      if (file.type.startsWith('image/')) {
        finalUri = await this.compressImage(file.uri);
      }

      const finalFile = { ...file, uri: finalUri };

      const response = await baseAPI.uploadFile(
        endpoint,
        finalFile,
        {},
        onProgress ? (percentage) => {
          const fileInfo = await this.getFileInfo(finalFile.uri);
          const total = fileInfo.size || 0;
          const loaded = (percentage / 100) * total;
          onProgress({ loaded, total, percentage });
        } : undefined
      );

      return response.data;
    } catch (error) {
      console.error('File upload error:', error);
      throw error;
    }
  }

  async uploadDesignImage(
    designId: string,
    file: FileUpload,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<{ url: string; thumbnail: string }> {
    return this.uploadFile(file, `/designs/${designId}/images`, onProgress);
  }

  async uploadProfileImage(
    file: FileUpload,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<{ url: string; thumbnail: string }> {
    return this.uploadFile(file, '/users/profile-image', onProgress);
  }

  async uploadARModel(
    designId: string,
    file: FileUpload,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<{ url: string; format: string }> {
    return this.uploadFile(file, `/designs/${designId}/ar-model`, onProgress);
  }

  async deleteFile(url: string): Promise<void> {
    try {
      await baseAPI.delete('/files/delete', { body: { url } });
    } catch (error) {
      console.error('File deletion error:', error);
      throw error;
    }
  }

  // Utility method to show image picker action sheet
  async showImagePickerOptions(): Promise<FileUpload | null> {
    return new Promise((resolve) => {
      // This would typically show an action sheet
      // For now, just use image picker
      this.pickImage().then(resolve).catch(() => resolve(null));
    });
  }
}

export const fileUploadService = new FileUploadService();

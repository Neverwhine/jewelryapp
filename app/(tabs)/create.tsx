import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { JewelryCategory, AIGenerationRequest } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { useDesignStore } from '@/store/designStore';
import { aiAPI } from '@/services/api/aiAPI';
import { fileUploadService } from '@/services/storage/fileUploadService';
import { router } from 'expo-router';

export default function CreateScreen() {
  const { user, isAuthenticated } = useAuthStore();
  const { createDesign } = useDesignStore();
  const [isGenerating, setIsGenerating] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    prompt: '',
    category: JewelryCategory.RING,
    style: '',
    materials: [] as string[],
  });

  const categories = [
    { value: JewelryCategory.RING, label: 'Ring', icon: 'radio-button-off-outline' },
    { value: JewelryCategory.NECKLACE, label: 'Necklace', icon: 'ellipse-outline' },
    { value: JewelryCategory.EARRINGS, label: 'Earrings', icon: 'remove-outline' },
    { value: JewelryCategory.BRACELET, label: 'Bracelet', icon: 'fitness-outline' },
    { value: JewelryCategory.PENDANT, label: 'Pendant', icon: 'triangle-outline' },
    { value: JewelryCategory.BROOCH, label: 'Brooch', icon: 'star-outline' },
  ];

  const materialOptions = ['Gold', 'Silver', 'Platinum', 'Diamond', 'Ruby', 'Sapphire', 'Emerald', 'Pearl'];
  const styleOptions = ['Modern', 'Vintage', 'Art Deco', 'Minimalist', 'Bohemian', 'Classic', 'Contemporary'];

  const handleCreateDesign = async () => {
    if (!isAuthenticated || !user) {
      router.push('/auth');
      return;
    }

    if (!formData.name.trim() || !formData.prompt.trim()) {
      Alert.alert('Missing Information', 'Please provide a name and description for your design.');
      return;
    }

    setIsGenerating(true);
    try {
      // Generate AI design
      const aiRequest: AIGenerationRequest = {
        prompt: formData.prompt,
        category: formData.category,
        style: formData.style,
        materials: formData.materials,
      };

      const aiResponse = await aiAPI.generateDesign(aiRequest);

      // Create design in store
      const designData = {
        userId: user.id,
        name: formData.name,
        description: formData.description,
        category: formData.category,
        materials: [],
        images: aiResponse.data.images.map((url, index) => ({
          id: `${Date.now()}-${index}`,
          url,
          thumbnail: url,
          type: 'render' as const,
          order: index,
        })),
        isPublic: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await createDesign(designData);
      
      Alert.alert(
        'Design Created!',
        'Your jewelry design has been generated successfully.',
        [
          {
            text: 'View Design',
            onPress: () => router.push('/designs'),
          },
        ]
      );

      // Reset form
      setFormData({
        name: '',
        description: '',
        prompt: '',
        category: JewelryCategory.RING,
        style: '',
        materials: [],
      });
    } catch (error) {
      Alert.alert(
        'Generation Failed',
        'Failed to generate design. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUploadImage = async () => {
    try {
      const file = await fileUploadService.pickImage();
      if (file) {
        // Handle image upload for reference
        Alert.alert('Feature Coming Soon', 'Image-based design generation will be available soon!');
      }
    } catch (error) {
      Alert.alert('Upload Failed', 'Failed to upload image. Please try again.');
    }
  };

  const toggleMaterial = (material: string) => {
    setFormData(prev => ({
      ...prev,
      materials: prev.materials.includes(material)
        ? prev.materials.filter(m => m !== material)
        : [...prev.materials, material],
    }));
  };

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.authPrompt}>
          <Ionicons name="create-outline" size={64} color="#9CA3AF" />
          <Text style={styles.authPromptTitle}>Sign in to create designs</Text>
          <TouchableOpacity
            style={styles.signInButton}
            onPress={() => router.push('/auth')}
          >
            <Text style={styles.signInButtonText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>Create New Design</Text>
          <Text style={styles.subtitle}>Describe your vision and let AI bring it to life</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Basic Information</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Design Name *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter design name"
                value={formData.name}
                onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                placeholder="Optional description"
                value={formData.description}
                onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
                multiline
                numberOfLines={3}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Category</Text>
            <View style={styles.categoryGrid}>
              {categories.map((category) => (
                <TouchableOpacity
                  key={category.value}
                  style={[
                    styles.categoryCard,
                    formData.category === category.value && styles.categoryCardActive,
                  ]}
                  onPress={() => setFormData(prev => ({ ...prev, category: category.value }))}
                >
                  <Ionicons
                    name={category.icon as any}
                    size={24}
                    color={formData.category === category.value ? 'white' : '#8B5CF6'}
                  />
                  <Text
                    style={[
                      styles.categoryLabel,
                      formData.category === category.value && styles.categoryLabelActive,
                    ]}
                  >
                    {category.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>AI Design Prompt *</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              placeholder="Describe your jewelry design in detail..."
              value={formData.prompt}
              onChangeText={(text) => setFormData(prev => ({ ...prev, prompt: text }))}
              multiline
              numberOfLines={4}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Style (Optional)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chipContainer}>
                {styleOptions.map((style) => (
                  <TouchableOpacity
                    key={style}
                    style={[
                      styles.chip,
                      formData.style === style && styles.chipActive,
                    ]}
                    onPress={() => setFormData(prev => ({ 
                      ...prev, 
                      style: prev.style === style ? '' : style 
                    }))}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        formData.style === style && styles.chipTextActive,
                      ]}
                    >
                      {style}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Materials (Optional)</Text>
            <View style={styles.materialGrid}>
              {materialOptions.map((material) => (
                <TouchableOpacity
                  key={material}
                  style={[
                    styles.materialChip,
                    formData.materials.includes(material) && styles.materialChipActive,
                  ]}
                  onPress={() => toggleMaterial(material)}
                >
                  <Text
                    style={[
                      styles.materialChipText,
                      formData.materials.includes(material) && styles.materialChipTextActive,
                    ]}
                  >
                    {material}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Upload Reference Image</Text>
            <TouchableOpacity style={styles.uploadButton} onPress={handleUploadImage}>
              <Ionicons name="cloud-upload-outline" size={24} color="#8B5CF6" />
              <Text style={styles.uploadButtonText}>Upload Image (Coming Soon)</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.createButton, isGenerating && styles.buttonDisabled]}
            onPress={handleCreateDesign}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Ionicons name="sparkles" size={20} color="white" />
                <Text style={styles.createButtonText}>Generate Design</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 24,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 8,
  },
  form: {
    padding: 24,
    paddingTop: 0,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#111827',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryCard: {
    flex: 1,
    minWidth: '30%',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  categoryCardActive: {
    backgroundColor: '#8B5CF6',
    borderColor: '#8B5CF6',
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    marginTop: 8,
  },
  categoryLabelActive: {
    color: 'white',
  },
  chipContainer: {
    flexDirection: 'row',
    gap: 12,
    paddingRight: 24,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chipActive: {
    backgroundColor: '#8B5CF6',
    borderColor: '#8B5CF6',
  },
  chipText: {
    fontSize: 14,
    color: '#6B7280',
  },
  chipTextActive: {
    color: 'white',
  },
  materialGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  materialChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  materialChipActive: {
    backgroundColor: '#8B5CF6',
    borderColor: '#8B5CF6',
  },
  materialChipText: {
    fontSize: 12,
    color: '#6B7280',
  },
  materialChipTextActive: {
    color: 'white',
  },
  uploadButton: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
    gap: 8,
  },
  uploadButtonText: {
    fontSize: 14,
    color: '#8B5CF6',
    fontWeight: '500',
  },
  actions: {
    padding: 24,
  },
  createButton: {
    backgroundColor: '#8B5CF6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  createButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  authPrompt: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  authPromptTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 16,
    textAlign: 'center',
  },
  signInButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  signInButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

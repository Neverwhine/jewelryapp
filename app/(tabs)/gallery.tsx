import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Mock data for public gallery
const mockGalleryDesigns = [
  {
    id: '1',
    name: 'Elegant Diamond Ring',
    designer: 'Sarah M.',
    category: 'ring',
    image: 'https://example.com/ring1.jpg',
    likes: 24,
    isLiked: false,
  },
  {
    id: '2',
    name: 'Vintage Pearl Necklace',
    designer: 'John D.',
    category: 'necklace',
    image: 'https://example.com/necklace1.jpg',
    likes: 18,
    isLiked: true,
  },
  // Add more mock designs...
];

export default function GalleryScreen() {
  const [designs, setDesigns] = useState(mockGalleryDesigns);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { key: 'all', label: 'All' },
    { key: 'ring', label: 'Rings' },
    { key: 'necklace', label: 'Necklaces' },
    { key: 'earrings', label: 'Earrings' },
    { key: 'bracelet', label: 'Bracelets' },
  ];

  const filteredDesigns = selectedCategory === 'all' 
    ? designs 
    : designs.filter(design => design.category === selectedCategory);

  const handleLike = (designId: string) => {
    setDesigns(prev => prev.map(design => 
      design.id === designId 
        ? { 
            ...design, 
            isLiked: !design.isLiked,
            likes: design.isLiked ? design.likes - 1 : design.likes + 1
          }
        : design
    ));
  };

  const renderDesignItem = ({ item }: { item: typeof mockGalleryDesigns[0] }) => (
    <TouchableOpacity style={styles.designCard}>
      <View style={styles.designImagePlaceholder}>
        <Ionicons name="diamond-outline" size={32} color="#8B5CF6" />
      </View>
      <View style={styles.designInfo}>
        <Text style={styles.designName}>{item.name}</Text>
        <Text style={styles.designerName}>by {item.designer}</Text>
        <View style={styles.designActions}>
          <TouchableOpacity
            style={styles.likeButton}
            onPress={() => handleLike(item.id)}
          >
            <Ionicons 
              name={item.isLiked ? "heart" : "heart-outline"} 
              size={20} 
              color={item.isLiked ? "#EF4444" : "#6B7280"} 
            />
            <Text style={styles.likeCount}>{item.likes}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionIcon}>
            <Ionicons name="share-outline" size={20} color="#6B7280" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionIcon}>
            <Ionicons name="bookmark-outline" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderCategoryItem = ({ item }: { item: typeof categories[0] }) => (
    <TouchableOpacity
      style={[
        styles.categoryChip,
        selectedCategory === item.key && styles.categoryChipActive,
      ]}
      onPress={() => setSelectedCategory(item.key)}
    >
      <Text
        style={[
          styles.categoryChipText,
          selectedCategory === item.key && styles.categoryChipTextActive,
        ]}
      >
        {item.label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Gallery</Text>
        <Text style={styles.subtitle}>Discover amazing jewelry designs</Text>
      </View>

      <FlatList
        data={categories}
        renderItem={renderCategoryItem}
        keyExtractor={(item) => item.key}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesList}
        style={styles.categoriesContainer}
      />

      <FlatList
        data={filteredDesigns}
        renderItem={renderDesignItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.designsList}
        columnWrapperStyle={styles.row}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="images-outline" size={64} color="#9CA3AF" />
            <Text style={styles.emptyTitle}>No designs found</Text>
            <Text style={styles.emptySubtitle}>Check back later for new designs</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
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
    marginTop: 4,
  },
  categoriesContainer: {
    maxHeight: 60,
  },
  categoriesList: {
    paddingHorizontal: 24,
    paddingBottom: 16,
    gap: 12,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoryChipActive: {
    backgroundColor: '#8B5CF6',
    borderColor: '#8B5CF6',
  },
  categoryChipText: {
    fontSize: 14,
    color: '#6B7280',
  },
  categoryChipTextActive: {
    color: 'white',
  },
  designsList: {
    padding: 24,
    paddingTop: 0,
  },
  row: {
    justifyContent: 'space-between',
  },
  designCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    width: '48%',
  },
  designImagePlaceholder: {
    height: 150,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  designInfo: {
    padding: 16,
  },
  designName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  designerName: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  designActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 16,
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  likeCount: {
    fontSize: 14,
    color: '#6B7280',
  },
  actionIcon: {
    padding: 4,
  },
  emptyState: {
    alignItems: 'center',
    padding: 48,
    flex: 1,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
    textAlign: 'center',
  },
});

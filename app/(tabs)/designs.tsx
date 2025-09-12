import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';
import { useDesignStore } from '@/store/designStore';
import { JewelryDesign, JewelryCategory } from '@/types';
import { router } from 'expo-router';

export default function DesignsScreen() {
  const { user, isAuthenticated } = useAuthStore();
  const { designs, isLoading, fetchDesigns } = useDesignStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<JewelryCategory | 'all'>('all');

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchDesigns(user.id);
    }
  }, [isAuthenticated, user]);

  const filteredDesigns = designs.filter((design) => {
    const matchesSearch = design.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         design.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || design.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = [
    { key: 'all', label: 'All', icon: 'grid-outline' },
    { key: JewelryCategory.RING, label: 'Rings', icon: 'radio-button-off-outline' },
    { key: JewelryCategory.NECKLACE, label: 'Necklaces', icon: 'ellipse-outline' },
    { key: JewelryCategory.EARRINGS, label: 'Earrings', icon: 'remove-outline' },
    { key: JewelryCategory.BRACELET, label: 'Bracelets', icon: 'fitness-outline' },
    { key: JewelryCategory.PENDANT, label: 'Pendants', icon: 'triangle-outline' },
    { key: JewelryCategory.BROOCH, label: 'Brooches', icon: 'star-outline' },
  ];

  const renderDesignItem = ({ item }: { item: JewelryDesign }) => (
    <TouchableOpacity
      style={styles.designCard}
      onPress={() => router.push(`/design/${item.id}`)}
    >
      <View style={styles.designImagePlaceholder}>
        <Ionicons name="diamond-outline" size={32} color="#8B5CF6" />
      </View>
      <View style={styles.designInfo}>
        <Text style={styles.designName}>{item.name}</Text>
        <Text style={styles.designCategory}>{item.category}</Text>
        <Text style={styles.designDate}>
          {new Date(item.createdAt).toLocaleDateString()}
        </Text>
      </View>
      <View style={styles.designActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push(`/ar-preview/${item.id}`)}
        >
          <Ionicons name="cube-outline" size={20} color="#8B5CF6" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="share-outline" size={20} color="#6B7280" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderCategoryItem = ({ item }: { item: typeof categories[0] }) => (
    <TouchableOpacity
      style={[
        styles.categoryChip,
        selectedCategory === item.key && styles.categoryChipActive,
      ]}
      onPress={() => setSelectedCategory(item.key as any)}
    >
      <Ionicons
        name={item.icon as any}
        size={16}
        color={selectedCategory === item.key ? 'white' : '#6B7280'}
      />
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

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.authPrompt}>
          <Ionicons name="diamond-outline" size={64} color="#9CA3AF" />
          <Text style={styles.authPromptTitle}>Sign in to view your designs</Text>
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
      <View style={styles.header}>
        <Text style={styles.title}>My Designs</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => router.push('/create')}
        >
          <Ionicons name="add" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search designs..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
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
        contentContainerStyle={styles.designsList}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => user && fetchDesigns(user.id)}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="diamond-outline" size={64} color="#9CA3AF" />
            <Text style={styles.emptyTitle}>
              {searchQuery || selectedCategory !== 'all' 
                ? 'No designs found' 
                : 'No designs yet'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery || selectedCategory !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Create your first design to get started'}
            </Text>
            {!searchQuery && selectedCategory === 'all' && (
              <TouchableOpacity
                style={styles.createFirstButton}
                onPress={() => router.push('/create')}
              >
                <Text style={styles.createFirstButtonText}>Create Design</Text>
              </TouchableOpacity>
            )}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  createButton: {
    backgroundColor: '#8B5CF6',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 6,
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
    gap: 16,
  },
  designCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  designImagePlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  designInfo: {
    flex: 1,
    marginLeft: 16,
  },
  designName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  designCategory: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
    textTransform: 'capitalize',
  },
  designDate: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
  designActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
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
  emptyState: {
    alignItems: 'center',
    padding: 48,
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
  createFirstButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  createFirstButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

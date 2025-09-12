import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';
import { useDesignStore } from '@/store/designStore';
import { router } from 'expo-router';

export default function HomeScreen() {
  const { user, isAuthenticated } = useAuthStore();
  const { designs, fetchDesigns } = useDesignStore();

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchDesigns(user.id);
    }
  }, [isAuthenticated, user]);

  const handleCreateDesign = () => {
    router.push('/create');
  };

  const handleViewAllDesigns = () => {
    router.push('/designs');
  };

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.authPrompt}>
          <Ionicons name="diamond" size={64} color="#8B5CF6" />
          <Text style={styles.title}>Welcome to Jewelry Design</Text>
          <Text style={styles.subtitle}>
            Create stunning jewelry designs with AI assistance
          </Text>
          <TouchableOpacity
            style={styles.signInButton}
            onPress={() => router.push('/auth')}
          >
            <Text style={styles.signInButtonText}>Get Started</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.greeting}>Hello, {user?.name}!</Text>
          <Text style={styles.subtitle}>Ready to create something beautiful?</Text>
        </View>

        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.actionCard} onPress={handleCreateDesign}>
            <Ionicons name="add-circle" size={32} color="#8B5CF6" />
            <Text style={styles.actionTitle}>Create New Design</Text>
            <Text style={styles.actionSubtitle}>Start with AI assistance</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard} onPress={handleViewAllDesigns}>
            <Ionicons name="diamond" size={32} color="#10B981" />
            <Text style={styles.actionTitle}>My Designs</Text>
            <Text style={styles.actionSubtitle}>{designs.length} designs</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Designs</Text>
          {designs.slice(0, 3).map((design) => (
            <TouchableOpacity
              key={design.id}
              style={styles.designCard}
              onPress={() => router.push(`/design/${design.id}`)}
            >
              <View style={styles.designInfo}>
                <Text style={styles.designName}>{design.name}</Text>
                <Text style={styles.designCategory}>{design.category}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          ))}
          
          {designs.length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons name="diamond-outline" size={48} color="#9CA3AF" />
              <Text style={styles.emptyText}>No designs yet</Text>
              <Text style={styles.emptySubtext}>Create your first design to get started</Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Features</Text>
          <View style={styles.featureList}>
            <View style={styles.featureItem}>
              <Ionicons name="camera" size={24} color="#8B5CF6" />
              <Text style={styles.featureText}>AI-Powered Design Generation</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="cube" size={24} color="#8B5CF6" />
              <Text style={styles.featureText}>AR Preview & Visualization</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="card" size={24} color="#8B5CF6" />
              <Text style={styles.featureText}>Secure Payment Processing</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="cloud-upload" size={24} color="#8B5CF6" />
              <Text style={styles.featureText}>Cloud Storage & Sync</Text>
            </View>
          </View>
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
  authPrompt: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  header: {
    padding: 24,
    paddingBottom: 16,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 8,
    textAlign: 'center',
  },
  signInButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 24,
  },
  signInButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    gap: 16,
  },
  actionCard: {
    flex: 1,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginTop: 8,
    textAlign: 'center',
  },
  actionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center',
  },
  section: {
    padding: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  designCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  designInfo: {
    flex: 1,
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
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
    textAlign: 'center',
  },
  featureList: {
    gap: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureText: {
    fontSize: 16,
    color: '#374151',
  },
});

import * as Google from 'expo-google-sign-in';
import * as SecureStore from 'expo-secure-store';
import { User } from '@/types';

// Initialize Google Sign-In
const initializeGoogleSignIn = async () => {
  try {
    await Google.initAsync({
      androidClientId: 'YOUR_ANDROID_CLIENT_ID',
      iosClientId: 'YOUR_IOS_CLIENT_ID',
      webClientId: 'YOUR_WEB_CLIENT_ID',
    });
  } catch (error) {
    console.error('Failed to initialize Google Sign-In:', error);
    throw error;
  }
};

export const googleSignIn = async (): Promise<User> => {
  try {
    await initializeGoogleSignIn();
    
    const result = await Google.signInAsync();
    
    if (result.type === 'success') {
      const { user, accessToken } = result;
      
      // Store the access token securely
      await SecureStore.setItemAsync('authToken', accessToken);
      await SecureStore.setItemAsync('refreshToken', result.refreshToken || '');
      
      // Create user object
      const userData: User = {
        id: user.uid,
        email: user.email!,
        name: user.displayName || user.email!,
        avatar: user.photoURL || undefined,
        createdAt: new Date(),
      };
      
      // Store user data
      await SecureStore.setItemAsync('userData', JSON.stringify(userData));
      
      return userData;
    } else {
      throw new Error('Google Sign-In was cancelled');
    }
  } catch (error) {
    console.error('Google Sign-In error:', error);
    throw error;
  }
};

export const signOut = async (): Promise<void> => {
  try {
    await Google.signOutAsync();
    
    // Clear stored tokens and user data
    await SecureStore.deleteItemAsync('authToken');
    await SecureStore.deleteItemAsync('refreshToken');
    await SecureStore.deleteItemAsync('userData');
  } catch (error) {
    console.error('Sign out error:', error);
    throw error;
  }
};

export const getCurrentUser = async (): Promise<User | null> => {
  try {
    const userData = await SecureStore.getItemAsync('userData');
    if (userData) {
      return JSON.parse(userData);
    }
    return null;
  } catch (error) {
    console.error('Get current user error:', error);
    return null;
  }
};

export const refreshToken = async (): Promise<string | null> => {
  try {
    const storedRefreshToken = await SecureStore.getItemAsync('refreshToken');
    if (!storedRefreshToken) {
      throw new Error('No refresh token available');
    }
    
    // Implement token refresh logic with your backend
    // This is a placeholder implementation
    const response = await fetch('YOUR_API_ENDPOINT/auth/refresh', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        refreshToken: storedRefreshToken,
      }),
    });
    
    if (response.ok) {
      const { accessToken } = await response.json();
      await SecureStore.setItemAsync('authToken', accessToken);
      return accessToken;
    } else {
      throw new Error('Token refresh failed');
    }
  } catch (error) {
    console.error('Token refresh error:', error);
    return null;
  }
};

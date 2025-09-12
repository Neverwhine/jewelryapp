import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import { SplashScreen } from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore } from '@/store/authStore';
import { NotificationProvider } from '@/services/notifications/NotificationProvider';
import { StripeProvider } from '@stripe/stripe-react-native';

// Prevent the splash screen from auto-hiding before asset loading is complete
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded] = useFonts({
    // Add your custom fonts here
  });

  const checkAuthStatus = useAuthStore((state) => state.checkAuthStatus);

  useEffect(() => {
    if (loaded) {
      checkAuthStatus();
      SplashScreen.hideAsync();
    }
  }, [loaded, checkAuthStatus]);

  if (!loaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StripeProvider
          publishableKey={process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY!}
          merchantIdentifier="merchant.com.jewelrydesignapp.main"
        >
          <NotificationProvider>
            <Stack>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen
                name="auth"
                options={{
                  headerShown: false,
                  presentation: 'modal',
                }}
              />
              <Stack.Screen
                name="design/[id]"
                options={{
                  headerTitle: 'Design Details',
                  headerBackTitle: 'Back',
                }}
              />
              <Stack.Screen
                name="ar-preview/[id]"
                options={{
                  headerTitle: 'AR Preview',
                  headerBackTitle: 'Back',
                  presentation: 'fullScreenModal',
                }}
              />
              <Stack.Screen
                name="payment/[planId]"
                options={{
                  headerTitle: 'Payment',
                  headerBackTitle: 'Back',
                  presentation: 'modal',
                }}
              />
              <Stack.Screen
                name="settings"
                options={{
                  headerTitle: 'Settings',
                  headerBackTitle: 'Back',
                }}
              />
            </Stack>
            <StatusBar style="auto" />
          </NotificationProvider>
        </StripeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

import 'react-native-gesture-handler';

import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ErrorBoundary } from '@/components/error-boundary';
import { AuthProvider } from '@/features/auth/auth-context';
import { ThemePreferenceProvider, useResolvedScheme } from '@/features/theme/theme-preference';
import { useTheme } from '@/hooks/use-theme';
import { queryClient } from '@/lib/query-client';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemePreferenceProvider>
            <AuthProvider>
              <ThemedTree />
            </AuthProvider>
          </ThemePreferenceProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function ThemedTree() {
  const scheme = useResolvedScheme();

  return (
    <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <ErrorBoundary>
        <ThemedStack />
      </ErrorBoundary>
    </ThemeProvider>
  );
}

function ThemedStack() {
  const theme = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: theme.background },
        headerTintColor: theme.text,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: theme.background },
      }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="resultats" options={{ title: 'Résultats' }} />
      <Stack.Screen name="offre/[id]" options={{ title: 'Offre' }} />
      <Stack.Screen name="connexion" options={{ title: 'Connexion' }} />
      <Stack.Screen name="compte" options={{ title: 'Compte' }} />
    </Stack>
  );
}

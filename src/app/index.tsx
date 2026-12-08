import { Stack, useRouter, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemeSwitch } from '@/components/theme-switch';
import { MaxContentWidth } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-context';
import { welcomeMessage } from '@/features/auth/welcome';
import { SearchForm } from '@/features/search/search-form';
import { useTheme } from '@/hooks/use-theme';

export default function HomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const auth = useAuth();
  const welcome = auth.status === 'authenticated' ? welcomeMessage(auth.name) : 'Bienvenue';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]} edges={['top', 'left', 'right']}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        style={{ backgroundColor: theme.background }}>
        <View style={styles.column}>
          <View style={styles.top}>
            <Text style={[styles.eyebrow, { color: theme.accent }]}>Comparateur</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ouvrir le compte"
              onPress={() => router.push('/compte' as Href)}
              style={[styles.account, { borderColor: theme.line, backgroundColor: theme.backgroundElement }]}>
              <Text style={{ color: theme.text, fontWeight: '700' }}>Compte</Text>
            </Pressable>
          </View>
          <ThemeSwitch />
          <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[styles.title, { color: theme.text }]}>
            {welcome}
          </Text>
          <SearchForm />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  column: { width: '100%', maxWidth: MaxContentWidth, gap: 14, paddingTop: 12 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  account: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: { fontSize: 13, fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase' },
  title: { fontSize: 36, lineHeight: 40, fontWeight: '800', letterSpacing: -0.8 },
});

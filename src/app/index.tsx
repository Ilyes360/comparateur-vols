import { Stack } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SearchForm } from '@/features/search/search-form';
import { MaxContentWidth } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function HomeScreen() {
  const theme = useTheme();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]} edges={['top', 'left', 'right']}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        style={{ backgroundColor: theme.background }}>
        <View style={styles.column}>
          <Text style={[styles.eyebrow, { color: theme.accent }]}>Comparateur</Text>
          <Text style={[styles.title, { color: theme.text }]}>Le prix du vol, avant de réserver.</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Comparez des offres sur un trajet, puis ouvrez le vendeur pour acheter le billet.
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
  eyebrow: { fontSize: 13, fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase' },
  title: { fontSize: 36, lineHeight: 40, fontWeight: '800', letterSpacing: -0.8 },
  subtitle: { fontSize: 16, lineHeight: 22, marginBottom: 4 },
});

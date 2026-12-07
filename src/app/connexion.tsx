import { Stack, useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { PrimaryButton } from '@/components/primary-button';
import { MaxContentWidth } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-context';
import { useTheme } from '@/hooks/use-theme';

export default function LoginScreen() {
  const theme = useTheme();
  const router = useRouter();
  const auth = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function submit() {
    setError('');
    setPending(true);
    try {
      if (mode === 'login') await auth.login(email, password);
      else await auth.register(email, password);
      if (router.canGoBack()) router.back();
      else router.replace('/compte' as Href);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'La connexion a échoué.');
    } finally {
      setPending(false);
    }
  }

  const title = mode === 'login' ? 'Connexion' : 'Créer un compte';

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <Stack.Screen options={{ title }} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <View style={styles.column}>
          <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
            {title}
          </Text>
          <Text style={[styles.help, { color: theme.textSecondary }]}>
            Les alertes de prix sont privées. Chaque compte ne voit que les siennes.
          </Text>
          <View style={[styles.switch, { backgroundColor: theme.backgroundElement }]}>
            <ModeButton label="J’ai un compte" selected={mode === 'login'} onPress={() => setMode('login')} />
            <ModeButton label="Créer un compte" selected={mode === 'register'} onPress={() => setMode('register')} />
          </View>
          <Text style={[styles.label, { color: theme.textSecondary }]}>E-mail</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
            accessibilityLabel="E-mail"
            placeholder="vous@exemple.fr"
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement, borderColor: theme.line }]}
          />
          <Text style={[styles.label, { color: theme.textSecondary }]}>Mot de passe</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            textContentType={mode === 'login' ? 'password' : 'newPassword'}
            accessibilityLabel="Mot de passe"
            placeholder="8 caractères minimum"
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement, borderColor: theme.line }]}
          />
          {error ? (
            <Text accessibilityLiveRegion="polite" style={[styles.error, { color: theme.danger }]}>
              {error}
            </Text>
          ) : null}
          <PrimaryButton label={pending ? 'Patientez…' : title} onPress={submit} disabled={pending} />
        </View>
      </ScrollView>
    </View>
  );
}

function ModeButton({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.mode, { backgroundColor: selected ? theme.background : 'transparent' }]}>
      <Text style={{ color: theme.text, fontWeight: '700', fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center' },
  content: { alignItems: 'center', width: '100%', paddingBottom: 32 },
  column: { width: '100%', maxWidth: MaxContentWidth, padding: 20, gap: 12 },
  title: { fontSize: 32, fontWeight: '800' },
  help: { fontSize: 15, lineHeight: 21 },
  switch: { flexDirection: 'row', borderRadius: 14, padding: 4, gap: 4 },
  mode: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 13, fontWeight: '700' },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  error: { fontSize: 14, lineHeight: 20 },
});

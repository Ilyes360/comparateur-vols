import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useThemePreference, type ThemePreference } from '@/features/theme/theme-preference';
import { useTheme } from '@/hooks/use-theme';

const OPTIONS: { id: ThemePreference; label: string }[] = [
  { id: 'system', label: 'Système' },
  { id: 'light', label: 'Clair' },
  { id: 'dark', label: 'Sombre' },
];

export function ThemeSwitch() {
  const theme = useTheme();
  const { preference, setPreference } = useThemePreference();

  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Apparence" style={styles.row}>
      {OPTIONS.map((option) => {
        const selected = preference === option.id;
        return (
          <Pressable
            key={option.id}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            onPress={() => setPreference(option.id)}
            style={[
              styles.option,
              {
                backgroundColor: selected ? theme.accent : theme.backgroundElement,
                borderColor: selected ? theme.accent : theme.line,
              },
            ]}>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              style={[styles.label, { color: selected ? theme.onAccent : theme.text }]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', width: '100%', gap: 8 },
  option: {
    flex: 1,
    minWidth: 0,
    minHeight: 44,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  label: { fontWeight: '700', textAlign: 'center' },
});

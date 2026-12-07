import { Platform, StyleSheet, Text, TextInput, View } from 'react-native';

import { isoDateFromToday } from '@/domain/format';
import { useResolvedScheme } from '@/features/theme/theme-preference';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  minimumDate?: string;
};

export function DateField({ label, value, onChange, minimumDate }: Props) {
  const theme = useTheme();
  const scheme = useResolvedScheme();
  const min = minimumDate ?? isoDateFromToday(0);

  return (
    <View style={styles.block}>
      <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>
      {Platform.OS === 'web' ? (
        <WebDateInput label={label} value={value} min={min} scheme={scheme === 'dark' ? 'dark' : 'light'} onChange={onChange} />
      ) : (
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder="AAAA-MM-JJ"
          placeholderTextColor={theme.textSecondary}
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel={label}
          style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement, borderColor: theme.line }]}
        />
      )}
    </View>
  );
}

function WebDateInput({
  label,
  value,
  min,
  scheme,
  onChange,
}: {
  label: string;
  value: string;
  min: string;
  scheme: 'light' | 'dark';
  onChange: (value: string) => void;
}) {
  const theme = useTheme();

  return (
    <input
      type="date"
      aria-label={label}
      value={value}
      min={min}
      onChange={(event) => onChange(event.target.value)}
      style={{
        width: '100%',
        boxSizing: 'border-box',
        height: 52,
        borderRadius: 16,
        border: `1px solid ${theme.line}`,
        backgroundColor: theme.backgroundElement,
        color: theme.text,
        fontSize: 16,
        padding: '0 14px',
        fontFamily: 'inherit',
        colorScheme: scheme,
      }}
    />
  );
}

const styles = StyleSheet.create({
  block: { flex: 1, gap: 6 },
  label: { fontSize: 13, fontWeight: '700', letterSpacing: 0.3 },
  input: {
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 16,
  },
});

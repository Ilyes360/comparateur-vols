import { StyleSheet, Text, View } from 'react-native';

import type { PriceSource } from '@/domain/contract';
import { sourceNote } from '@/domain/format';
import { useTheme } from '@/hooks/use-theme';

export function SourceNote({ source }: { source: PriceSource }) {
  const theme = useTheme();

  return (
    <View style={[styles.note, { backgroundColor: theme.accentMuted }]}>
      <Text style={[styles.text, { color: theme.text }]}>{sourceNote(source)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  note: {
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  text: { fontSize: 13, lineHeight: 18 },
});

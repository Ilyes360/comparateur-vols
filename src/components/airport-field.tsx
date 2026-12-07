import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Airport } from '@/data/airports';
import { searchAirports } from '@/data/airports';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  label: string;
  airport: Airport | null;
  onChange: (airport: Airport) => void;
};

export function AirportField({ label, airport, onChange }: Props) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchAirports(query), [query]);

  return (
    <View style={styles.block}>
      <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}${airport ? `, ${airport.city} ${airport.code}` : ''}`}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          styles.field,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: theme.line,
            opacity: pressed ? 0.85 : 1,
          },
        ]}>
        <View style={styles.fieldText}>
          <Text style={[styles.city, { color: theme.text }]}>{airport ? airport.city : 'Choisir'}</Text>
          <Text style={[styles.meta, { color: theme.textSecondary }]} numberOfLines={1}>
            {airport ? `${airport.name} · ${airport.country}` : 'Ville ou aéroport'}
          </Text>
        </View>
        <Text style={[styles.code, { color: theme.accent }]}>{airport?.code ?? '—'}</Text>
      </Pressable>

      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <SafeAreaView style={[styles.modal, { backgroundColor: theme.background }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>{label}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fermer"
              hitSlop={8}
              onPress={() => setOpen(false)}>
              <Text style={[styles.close, { color: theme.accent }]}>Fermer</Text>
            </Pressable>
          </View>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Ville, aéroport ou code"
            placeholderTextColor={theme.textSecondary}
            autoFocus
            autoCorrect={false}
            accessibilityLabel="Rechercher un aéroport"
            style={[
              styles.search,
              { color: theme.text, backgroundColor: theme.backgroundElement, borderColor: theme.line },
            ]}
          />
          <FlatList
            data={results}
            keyExtractor={(item) => item.code}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <Text style={[styles.empty, { color: theme.textSecondary }]}>
                Aucun aéroport pour cette recherche.
              </Text>
            }
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.city} ${item.code}`}
                onPress={() => {
                  onChange(item);
                  setQuery('');
                  setOpen(false);
                }}
                style={({ pressed }) => [
                  styles.row,
                  {
                    borderColor: theme.line,
                    backgroundColor: pressed ? theme.backgroundSelected : 'transparent',
                  },
                ]}>
                <View style={styles.fieldText}>
                  <Text style={[styles.city, { color: theme.text }]}>{item.city}</Text>
                  <Text style={[styles.meta, { color: theme.textSecondary }]}>
                    {item.name} · {item.country}
                  </Text>
                </View>
                <Text style={[styles.code, { color: theme.accent }]}>{item.code}</Text>
              </Pressable>
            )}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: 6 },
  label: { fontSize: 13, fontWeight: '700', letterSpacing: 0.3 },
  field: {
    minHeight: 64,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  fieldText: { flex: 1, gap: 2 },
  city: { fontSize: 17, fontWeight: '700' },
  meta: { fontSize: 13 },
  code: { fontSize: 16, fontWeight: '800', letterSpacing: 0.6 },
  modal: { flex: 1 },
  modalHeader: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: { fontSize: 22, fontWeight: '700' },
  close: { fontSize: 16, fontWeight: '700' },
  search: {
    marginHorizontal: 20,
    marginBottom: 8,
    borderWidth: 1,
    borderRadius: 14,
    minHeight: 48,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  list: { paddingHorizontal: 12, paddingBottom: 24 },
  row: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 8,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  empty: { padding: 20, fontSize: 15 },
});

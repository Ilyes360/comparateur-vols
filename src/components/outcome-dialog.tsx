import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/primary-button';
import { useTheme } from '@/hooks/use-theme';

export type Outcome = {
  ok: boolean;
  title: string;
  message: string;
};

export function OutcomeDialog({ outcome, onClose }: { outcome: Outcome | null; onClose: () => void }) {
  const theme = useTheme();

  return (
    <Modal visible={outcome != null} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable accessibilityRole="button" accessibilityLabel="Fermer" onPress={onClose} style={styles.dismiss} />
        <View
          accessibilityRole="alert"
          style={[styles.card, { backgroundColor: theme.background, borderColor: theme.line }]}>
          <Text accessibilityRole="header" style={[styles.title, { color: outcome?.ok ? theme.price : theme.danger }]}>
            {outcome?.title}
          </Text>
          <Text style={[styles.message, { color: theme.text }]}>{outcome?.message}</Text>
          <PrimaryButton label="OK" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(18, 17, 15, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  dismiss: { ...StyleSheet.absoluteFillObject },
  card: {
    width: '100%',
    maxWidth: 360,
    borderWidth: 1,
    borderRadius: 20,
    padding: 20,
    gap: 12,
    zIndex: 1,
  },
  title: { fontSize: 22, fontWeight: '800' },
  message: { fontSize: 16, lineHeight: 22 },
});

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/primary-button';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  announce?: boolean;
};

export function StateMessage({ title, message, actionLabel, onAction, announce = false }: Props) {
  const theme = useTheme();

  return (
    <View accessibilityLiveRegion={announce ? 'polite' : 'none'} style={styles.wrap}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>{title}</Text>
      {message ? <Text style={[styles.message, { color: theme.textSecondary }]}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <PrimaryButton label={actionLabel} onPress={onAction} style={styles.action} />
      ) : null}
    </View>
  );
}

export function TextButton({ label, onPress }: { label: string; onPress: () => void }) {
  const theme = useTheme();

  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={8}>
      <Text style={[styles.link, { color: theme.accent }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 24,
    paddingVertical: 32,
    alignItems: 'flex-start',
    gap: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
  },
  message: {
    fontSize: 16,
    lineHeight: 22,
  },
  action: {
    marginTop: 12,
    alignSelf: 'stretch',
  },
  link: {
    fontSize: 15,
    fontWeight: '700',
  },
});

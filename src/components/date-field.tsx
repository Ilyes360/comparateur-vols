import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { formatIsoDate, isoDateFromToday } from '@/domain/format';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  minimumDate?: string;
};

const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

export function DateField({ label, value, onChange, minimumDate }: Props) {
  const theme = useTheme();
  const min = minimumDate ?? isoDateFromToday(0);
  const max = isoDateFromToday(730);
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(() => monthOf(value || min));

  function showCalendar() {
    setCursor(monthOf(value >= min ? value : min));
    setOpen(true);
  }

  const cells = monthCells(cursor.year, cursor.month);
  const previousDisabled = toIso(new Date(cursor.year, cursor.month, 0)) < min;
  const nextDisabled = toIso(new Date(cursor.year, cursor.month + 1, 1)) > max;

  return (
    <View style={styles.block}>
      <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Choisir la date de ${label.toLowerCase()}, ${formatIsoDate(value)}`}
        onPress={showCalendar}
        style={({ pressed }) => [
          styles.field,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: theme.line,
            opacity: pressed ? 0.85 : 1,
          },
        ]}>
        <Text style={[styles.value, { color: theme.text }]}>{formatIsoDate(value)}</Text>
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fermer le calendrier"
            onPress={() => setOpen(false)}
            style={styles.dismiss}
          />
          <View style={[styles.card, { backgroundColor: theme.background, borderColor: theme.line }]}>
            <View style={styles.monthRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Mois précédent"
                accessibilityState={{ disabled: previousDisabled }}
                disabled={previousDisabled}
                onPress={() => setCursor((current) => shiftMonth(current, -1))}
                style={[styles.nav, { opacity: previousDisabled ? 0.35 : 1 }]}>
                <Text style={[styles.navLabel, { color: theme.accent }]}>‹</Text>
              </Pressable>
              <Text accessibilityRole="header" style={[styles.month, { color: theme.text }]}>
                {monthTitle(cursor.year, cursor.month)}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Mois suivant"
                accessibilityState={{ disabled: nextDisabled }}
                disabled={nextDisabled}
                onPress={() => setCursor((current) => shiftMonth(current, 1))}
                style={[styles.nav, { opacity: nextDisabled ? 0.35 : 1 }]}>
                <Text style={[styles.navLabel, { color: theme.accent }]}>›</Text>
              </Pressable>
            </View>
            <View style={styles.weekdays}>
              {WEEKDAYS.map((day) => (
                <Text key={day} style={[styles.weekday, { color: theme.textSecondary }]}>
                  {day}
                </Text>
              ))}
            </View>
            <View style={styles.grid}>
              {cells.map((cell, index) =>
                cell ? (
                  <DayCell
                    key={cell.iso}
                    iso={cell.iso}
                    day={cell.day}
                    selected={cell.iso === value}
                    disabled={cell.iso < min || cell.iso > max}
                    onPress={() => {
                      onChange(cell.iso);
                      setOpen(false);
                    }}
                  />
                ) : (
                  <View key={`empty-${cursor.year}-${cursor.month}-${index}`} style={styles.day} />
                ),
              )}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function DayCell({
  iso,
  day,
  selected,
  disabled,
  onPress,
}: {
  iso: string;
  day: number;
  selected: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={longDate(iso)}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.day,
        selected ? { backgroundColor: theme.accent } : null,
        disabled ? { opacity: 0.35 } : null,
      ]}>
      <Text style={[styles.dayLabel, { color: selected ? theme.onAccent : theme.text }]}>{day}</Text>
    </Pressable>
  );
}

function parseIso(iso: string) {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

function toIso(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function monthOf(iso: string) {
  const date = parseIso(iso);
  return { year: date.getFullYear(), month: date.getMonth() };
}

function shiftMonth(cursor: { year: number; month: number }, delta: number) {
  const date = new Date(cursor.year, cursor.month + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
}

function monthTitle(year: number, month: number) {
  const title = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(new Date(year, month, 1));
  return title.charAt(0).toLocaleUpperCase('fr-FR') + title.slice(1);
}

function longDate(iso: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parseIso(iso));
}

function monthCells(year: number, month: number) {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const cells: Array<{ iso: string; day: number } | null> = Array.from({ length: offset }, () => null);
  for (let day = 1; day <= count; day += 1) {
    cells.push({ day, iso: toIso(new Date(year, month, day)) });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

const styles = StyleSheet.create({
  block: { flex: 1, gap: 6 },
  label: { fontSize: 13, fontWeight: '700', letterSpacing: 0.3 },
  field: {
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  value: { fontSize: 16, fontWeight: '700' },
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
    padding: 16,
    gap: 8,
    zIndex: 1,
  },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  month: { fontSize: 18, fontWeight: '800', textTransform: 'capitalize' },
  nav: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  navLabel: { fontSize: 28, fontWeight: '700', lineHeight: 32 },
  weekdays: { flexDirection: 'row' },
  weekday: { width: '14.285%', textAlign: 'center', fontSize: 12, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  day: {
    width: '14.285%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
  },
  dayLabel: { fontSize: 15, fontWeight: '700' },
});

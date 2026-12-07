import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AirportField } from '@/components/airport-field';
import { DateField } from '@/components/date-field';
import { PrimaryButton } from '@/components/primary-button';
import { airportByCode, type Airport } from '@/data/airports';
import { validateSearch, type TravelClass } from '@/domain/contract';
import { CABIN_OPTIONS, isoDateFromToday, passengerLabel } from '@/domain/format';
import { searchToParams } from '@/domain/params';
import { useTheme } from '@/hooks/use-theme';

export function SearchForm() {
  const theme = useTheme();
  const [origin, setOrigin] = useState<Airport | null>(airportByCode('CDG'));
  const [destination, setDestination] = useState<Airport | null>(airportByCode('JFK'));
  const [roundTrip, setRoundTrip] = useState(true);
  const [departureDate, setDepartureDate] = useState(isoDateFromToday(21));
  const [returnDate, setReturnDate] = useState(isoDateFromToday(28));
  const [adults, setAdults] = useState(1);
  const [travelClass, setTravelClass] = useState<TravelClass>('ECONOMY');
  const [error, setError] = useState('');

  function swapAirports() {
    setOrigin(destination);
    setDestination(origin);
  }

  function search() {
    const validation = validateSearch({
      origin: origin?.code,
      destination: destination?.code,
      departureDate,
      returnDate: roundTrip ? returnDate : '',
      adults,
      travelClass,
    });
    if (!validation.ok) {
      setError(validation.message);
      return;
    }
    setError('');
    router.push({
      pathname: '/resultats',
      params: searchToParams(validation.search),
    } as Href);
  }

  return (
    <View style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.line }]}>
      <View style={[styles.switch, { backgroundColor: theme.background }]}>
        <Segment
          label="Aller simple"
          selected={!roundTrip}
          onPress={() => setRoundTrip(false)}
        />
        <Segment label="Aller-retour" selected={roundTrip} onPress={() => setRoundTrip(true)} />
      </View>

      <AirportField label="Départ" airport={origin} onChange={setOrigin} />
      <Pressable accessibilityRole="button" accessibilityLabel="Inverser départ et arrivée" onPress={swapAirports} hitSlop={6}>
        <Text style={[styles.swap, { color: theme.accent }]}>Inverser</Text>
      </Pressable>
      <AirportField label="Arrivée" airport={destination} onChange={setDestination} />

      <View style={styles.dates}>
        <DateField label="Départ" value={departureDate} onChange={setDepartureDate} />
        {roundTrip ? (
          <DateField label="Retour" value={returnDate} minimumDate={departureDate} onChange={setReturnDate} />
        ) : null}
      </View>

      <View style={styles.passengers}>
        <View>
          <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Passagers</Text>
          <Text style={[styles.passengerValue, { color: theme.text }]}>{passengerLabel(adults)}</Text>
        </View>
        <View style={styles.stepper}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Retirer un passager"
            onPress={() => setAdults((count) => Math.max(1, count - 1))}
            style={[styles.step, { borderColor: theme.line }]}>
            <Text style={[styles.stepLabel, { color: theme.text }]}>−</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ajouter un passager"
            onPress={() => setAdults((count) => Math.min(9, count + 1))}
            style={[styles.step, { borderColor: theme.line }]}>
            <Text style={[styles.stepLabel, { color: theme.text }]}>+</Text>
          </Pressable>
        </View>
      </View>

      <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Cabine</Text>
      <View style={styles.cabins}>
        {CABIN_OPTIONS.map((option) => {
          const selected = option.id === travelClass;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => setTravelClass(option.id)}
              style={[
                styles.cabin,
                {
                  backgroundColor: selected ? theme.accent : theme.background,
                  borderColor: selected ? theme.accent : theme.line,
                },
              ]}>
              <Text style={{ color: selected ? theme.onAccent : theme.text, fontWeight: '700', fontSize: 13 }}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {error ? <Text style={[styles.error, { color: theme.danger }]}>{error}</Text> : null}
      <PrimaryButton label="Comparer les prix" onPress={search} accessibilityLabel="Comparer les prix" />
    </View>
  );
}

function Segment({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.segment, { backgroundColor: selected ? theme.backgroundElement : 'transparent' }]}>
      <Text style={{ color: theme.text, fontWeight: selected ? '800' : '600', fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 24,
    padding: 16,
    gap: 12,
  },
  switch: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  segment: {
    flex: 1,
    minHeight: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swap: { fontSize: 14, fontWeight: '800' },
  dates: { flexDirection: 'row', gap: 10 },
  passengers: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fieldLabel: { fontSize: 13, fontWeight: '700' },
  passengerValue: { fontSize: 16, fontWeight: '700', marginTop: 2 },
  stepper: { flexDirection: 'row', gap: 8 },
  step: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepLabel: { fontSize: 22, fontWeight: '600', lineHeight: 24 },
  cabins: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cabin: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  error: { fontSize: 14, lineHeight: 20 },
});

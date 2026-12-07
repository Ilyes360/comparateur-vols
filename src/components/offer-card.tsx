import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatMinutes } from '@/domain/contract';
import type { FlightOffer } from '@/domain/contract';
import { dayOffset, formatPrice, formatTime, itineraryEnds, stopsLabel } from '@/domain/format';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  offer: FlightOffer;
  badge?: string;
  onPress: () => void;
};

export function OfferCard({ offer, badge, onPress }: Props) {
  const theme = useTheme();
  const outbound = itineraryEnds(offer.outbound);
  const inbound = offer.inbound ? itineraryEnds(offer.inbound) : null;
  if (!outbound.first || !outbound.last) return null;

  const offset = dayOffset(outbound.first.departureAt, outbound.last.arrivalAt);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${offer.airlineName}, ${formatPrice(offer.price, offer.currency)}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: theme.line,
          opacity: pressed ? 0.92 : 1,
        },
      ]}>
      <View style={styles.top}>
        <View style={styles.titles}>
          <Text style={[styles.airline, { color: theme.text }]} numberOfLines={1}>
            {offer.airlineName}
          </Text>
          {badge ? (
            <Text style={[styles.badge, { color: theme.accent, backgroundColor: theme.accentMuted }]}>{badge}</Text>
          ) : null}
        </View>
        <Text style={[styles.price, { color: theme.price }]}>{formatPrice(offer.price, offer.currency)}</Text>
      </View>

      <Text style={[styles.route, { color: theme.textSecondary }]}>
        {outbound.first.from} → {outbound.last.to}
      </Text>
      <Text style={[styles.times, { color: theme.text }]}>
        {formatTime(outbound.first.departureAt)} – {formatTime(outbound.last.arrivalAt)}
        {offset > 0 ? <Text style={{ color: theme.accent }}>{` +${offset}`}</Text> : null}
      </Text>
      <Text style={[styles.meta, { color: theme.textSecondary }]}>
        {formatMinutes(offer.outbound.durationMinutes)} · {stopsLabel(offer.outbound.stops)}
      </Text>
      {inbound?.first && inbound.last ? (
        <Text style={[styles.meta, { color: theme.textSecondary }]}>
          Retour {formatTime(inbound.first.departureAt)} – {formatTime(inbound.last.arrivalAt)} ·{' '}
          {stopsLabel(offer.inbound?.stops ?? 0)}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    gap: 4,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  titles: { flex: 1, gap: 6, alignItems: 'flex-start' },
  airline: { fontSize: 16, fontWeight: '700' },
  badge: {
    overflow: 'hidden',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
    fontSize: 12,
    fontWeight: '700',
  },
  price: { fontSize: 22, fontWeight: '800' },
  route: { marginTop: 8, fontSize: 13, fontWeight: '700', letterSpacing: 0.4 },
  times: { fontSize: 20, fontWeight: '700' },
  meta: { fontSize: 14 },
});

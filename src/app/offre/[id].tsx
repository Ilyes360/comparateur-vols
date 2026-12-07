import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/primary-button';
import { SourceNote } from '@/components/source-note';
import { StateMessage } from '@/components/state-message';
import { MaxContentWidth } from '@/constants/theme';
import { formatMinutes } from '@/domain/contract';
import type { FlightItinerary, FlightSearch, FlightSegment } from '@/domain/contract';
import { dayOffset, formatIsoDate, formatPrice, formatTime, stopsLabel } from '@/domain/format';
import { searchFromParams } from '@/domain/params';
import { useFlightSearch } from '@/hooks/use-flight-search';
import { useOnline } from '@/hooks/use-online';
import { useTheme } from '@/hooks/use-theme';
import { bookingUrl } from '@/lib/booking';

export default function OfferScreen() {
  const theme = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams();
  const id = typeof params.id === 'string' ? params.id : params.id?.[0];
  const validation = searchFromParams(params);
  const search = validation.ok ? validation.search : null;
  const query = useFlightSearch(search);
  const online = useOnline();
  const offer = query.data?.offers.find((item) => item.id === id);

  async function reserve(current: FlightSearch) {
    await WebBrowser.openBrowserAsync(bookingUrl(current));
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <Stack.Screen options={{ title: search ? `${search.origin} → ${search.destination}` : 'Offre' }} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.column}>
          {!validation.ok ? (
            <StateMessage title="Offre introuvable" message={validation.message} actionLabel="Retour" onAction={() => router.back()} />
          ) : !online && !query.data ? (
            <StateMessage
              announce
              title="Hors ligne"
              message="Le détail sera chargé dès que le réseau revient."
            />
          ) : query.isLoading || (query.isFetching && !query.data) ? (
            <View accessibilityRole="progressbar" accessibilityLabel="Chargement de l’offre" style={styles.loading}>
              <ActivityIndicator color={theme.accent} size="large" />
            </View>
          ) : query.isError ? (
            <StateMessage
              announce
              title="La recherche a échoué"
              message={query.error instanceof Error ? query.error.message : 'Réessayez dans un instant.'}
              actionLabel="Réessayer"
              onAction={() => query.refetch()}
            />
          ) : !offer || !search ? (
            <StateMessage
              title="Cette offre n’est plus là"
              message="Relancez la comparaison pour la retrouver."
              actionLabel="Retour aux résultats"
              onAction={() => router.back()}
            />
          ) : (
            <View style={styles.body}>
              <Text style={[styles.airline, { color: theme.textSecondary }]}>{offer.airlineName}</Text>
              <Text
                accessibilityLabel={`Prix ${formatPrice(offer.price, offer.currency)}`}
                style={[styles.price, { color: theme.price }]}>
                {formatPrice(offer.price, offer.currency)}
              </Text>
              <Text style={[styles.hint, { color: theme.textSecondary }]}>
                Prix total indicatif pour {search.adults > 1 ? `${search.adults} adultes` : '1 adulte'}.
              </Text>
              {query.data ? <SourceNote source={query.data.source} /> : null}
              <ItineraryBlock title="Aller" date={search.departureDate} itinerary={offer.outbound} />
              {offer.inbound && search.returnDate ? (
                <ItineraryBlock title="Retour" date={search.returnDate} itinerary={offer.inbound} />
              ) : null}
              <PrimaryButton label="Comparer pour réserver" onPress={() => reserve(search)} />
              <Text style={[styles.legal, { color: theme.textSecondary }]}>
                Ouvre Kayak avec ce trajet. Cette application compare les prix et ne vend pas de billets.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function ItineraryBlock({
  title,
  date,
  itinerary,
}: {
  title: string;
  date: string;
  itinerary: FlightItinerary;
}) {
  const theme = useTheme();

  return (
    <View style={[styles.block, { backgroundColor: theme.backgroundElement, borderColor: theme.line }]}>
      <View style={styles.blockHeader}>
        <Text style={[styles.blockTitle, { color: theme.text }]}>{title}</Text>
        <Text style={[styles.blockMeta, { color: theme.textSecondary }]}>{formatIsoDate(date)}</Text>
      </View>
      <Text style={[styles.blockMeta, { color: theme.textSecondary }]}>
        {formatMinutes(itinerary.durationMinutes)} · {stopsLabel(itinerary.stops)}
      </Text>
      <View style={styles.timeline}>
        {itinerary.segments.map((segment, index) => (
          <View key={`${segment.flightNumber}-${segment.departureAt}`}>
            {index > 0 ? <Layover previous={itinerary.segments[index - 1]} next={segment} /> : null}
            <SegmentRow segment={segment} />
          </View>
        ))}
      </View>
    </View>
  );
}

function SegmentRow({ segment }: { segment: FlightSegment }) {
  const theme = useTheme();
  const offset = dayOffset(segment.departureAt, segment.arrivalAt);

  return (
    <View style={styles.segment}>
      <View style={styles.rail}>
        <View style={[styles.dot, { backgroundColor: theme.accent }]} />
        <View style={[styles.line, { backgroundColor: theme.line }]} />
        <View style={[styles.dot, { backgroundColor: theme.accent }]} />
      </View>
      <View style={styles.segmentText}>
        <Text style={[styles.time, { color: theme.text }]}>
          {formatTime(segment.departureAt)} {segment.from}
        </Text>
        <Text style={[styles.flight, { color: theme.textSecondary }]}>
          {segment.flightNumber} · {segment.carrierName} · {formatMinutes(segment.durationMinutes)}
        </Text>
        <Text style={[styles.time, { color: theme.text }]}>
          {formatTime(segment.arrivalAt)} {segment.to}
          {offset > 0 ? <Text style={{ color: theme.accent }}>{` +${offset}`}</Text> : null}
        </Text>
      </View>
    </View>
  );
}

function Layover({ previous, next }: { previous: FlightSegment; next: FlightSegment }) {
  const theme = useTheme();
  const start = Date.parse(previous.arrivalAt.endsWith('Z') ? previous.arrivalAt : `${previous.arrivalAt}Z`);
  const end = Date.parse(next.departureAt.endsWith('Z') ? next.departureAt : `${next.departureAt}Z`);
  const minutes = Number.isFinite(start) && Number.isFinite(end) ? Math.max(0, Math.round((end - start) / 60000)) : 0;

  return (
    <Text style={[styles.layover, { color: theme.accent }]}>
      Escale à {previous.to} · {formatMinutes(minutes)}
    </Text>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center' },
  content: { alignItems: 'center', width: '100%' },
  column: { width: '100%', maxWidth: MaxContentWidth, padding: 20 },
  loading: { paddingVertical: 48, alignItems: 'center' },
  body: { gap: 14 },
  airline: { fontSize: 14, fontWeight: '700', letterSpacing: 0.3 },
  price: { fontSize: 40, fontWeight: '800' },
  hint: { fontSize: 14, marginTop: -6 },
  block: { borderWidth: 1, borderRadius: 18, padding: 16, gap: 8 },
  blockHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  blockTitle: { fontSize: 18, fontWeight: '800' },
  blockMeta: { fontSize: 14 },
  timeline: { gap: 8, marginTop: 4 },
  segment: { flexDirection: 'row', gap: 12 },
  rail: { alignItems: 'center', paddingTop: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  line: { width: 2, flex: 1, minHeight: 28, marginVertical: 4 },
  segmentText: { flex: 1, gap: 4, paddingBottom: 8 },
  time: { fontSize: 16, fontWeight: '700' },
  flight: { fontSize: 13 },
  layover: { fontSize: 13, fontWeight: '700', marginLeft: 20, marginVertical: 4 },
  legal: { fontSize: 13, lineHeight: 18 },
});

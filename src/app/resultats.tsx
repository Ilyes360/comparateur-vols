import { Stack, useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OfferCard } from '@/components/offer-card';
import { PrimaryButton } from '@/components/primary-button';
import { SourceNote } from '@/components/source-note';
import { StateMessage } from '@/components/state-message';
import { airportByCode } from '@/data/airports';
import type { FlightOffer, FlightSearch } from '@/domain/contract';
import { cabinLabel, formatIsoDate, passengerLabel, totalDuration } from '@/domain/format';
import { searchFromParams, searchToParams } from '@/domain/params';
import { useAuth } from '@/features/auth/auth-context';
import { useFlightSearch } from '@/hooks/use-flight-search';
import { useOnline } from '@/hooks/use-online';
import { createAlert } from '@/lib/auth-api';
import { notifyAlertSaved } from '@/lib/notify';
import { queryClient } from '@/lib/query-client';
import { MaxContentWidth } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type SortKey = 'price' | 'duration';

export default function ResultsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams();
  const validation = searchFromParams(params);
  const search = validation.ok ? validation.search : null;
  const query = useFlightSearch(search);
  const online = useOnline();
  const auth = useAuth();
  const insets = useSafeAreaInsets();
  const [sort, setSort] = useState<SortKey>('price');
  const [directOnly, setDirectOnly] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const offers = [...(query.data?.offers ?? [])]
    .filter((offer) => {
      if (!directOnly) return true;
      return offer.outbound.stops === 0 && (offer.inbound?.stops ?? 0) === 0;
    })
    .sort((left, right) =>
      sort === 'price' ? left.price - right.price : totalDuration(left) - totalDuration(right),
    );

  async function saveAlert() {
    if (!search) return;
    const token = auth.status === 'authenticated' || auth.status === 'unreachable' ? auth.token : null;
    if (!token) return;
    setSaving(true);
    setNotice('');
    try {
      await createAlert(token, search);
      await queryClient.invalidateQueries({ queryKey: ['alerts'] });
      const notified = await notifyAlertSaved('Alerte enregistrée', `${search.origin} → ${search.destination}`);
      setNotice(
        notified
          ? 'Alerte enregistrée. Une notification a été envoyée.'
          : 'Alerte enregistrée. Sur un téléphone, autorisez les notifications pour être prévenu.',
      );
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'L’alerte n’a pas pu être enregistrée.');
    } finally {
      setSaving(false);
    }
  }

  function openOffer(offer: FlightOffer) {
    if (!search) return;
    router.push({
      pathname: '/offre/[id]',
      params: { id: offer.id, ...searchToParams(search) },
    } as Href);
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <Stack.Screen options={{ title: search ? `${search.origin} → ${search.destination}` : 'Résultats' }} />
      <View style={styles.column}>
        {search ? <SearchSummary search={search} /> : null}
        {!validation.ok ? (
          <StateMessage title="Recherche incomplète" message={validation.message} actionLabel="Modifier" onAction={() => router.back()} />
        ) : !query.data && !online ? (
          <StateMessage
            announce
            title="Hors ligne"
            message="Les prix seront chargés dès que le réseau revient."
          />
        ) : query.isLoading || (query.isFetching && !query.data) ? (
          <View accessibilityRole="progressbar" accessibilityLabel="Comparaison des offres" style={styles.loading}>
            <ActivityIndicator color={theme.accent} size="large" />
            <Text style={[styles.loadingText, { color: theme.textSecondary }]}>Comparaison des offres…</Text>
          </View>
        ) : query.isError ? (
          <StateMessage
            announce
            title="La recherche a échoué"
            message={query.error instanceof Error ? query.error.message : 'Réessayez dans un instant.'}
            actionLabel="Réessayer"
            onAction={() => query.refetch()}
          />
        ) : (
          <FlatList
            data={offers}
            keyExtractor={(offer) => offer.id}
            style={styles.list}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={query.isRefetching}
                onRefresh={() => {
                  void query.refetch();
                }}
                tintColor={theme.accent}
                colors={[theme.accent]}
              />
            }
            ListHeaderComponent={
              <View style={styles.header}>
                {query.data ? <SourceNote source={query.data.source} /> : null}
                <View style={styles.filters}>
                  <FilterChip label="Prix" selected={sort === 'price'} onPress={() => setSort('price')} />
                  <FilterChip label="Durée" selected={sort === 'duration'} onPress={() => setSort('duration')} />
                  <FilterChip label="Direct" selected={directOnly} onPress={() => setDirectOnly((value) => !value)} />
                </View>
                <Text style={[styles.count, { color: theme.textSecondary }]}>
                  {offers.length} offre{offers.length > 1 ? 's' : ''}
                </Text>
              </View>
            }
            ListEmptyComponent={
              <StateMessage
                title={directOnly ? 'Aucun vol direct' : 'Aucune offre'}
                message={
                  directOnly
                    ? 'Aucune offre directe dans ces résultats.'
                    : 'Aucune offre pour ces dates. Essayez un autre jour ou une autre cabine.'
                }
                actionLabel={directOnly ? 'Voir toutes les offres' : undefined}
                onAction={directOnly ? () => setDirectOnly(false) : undefined}
              />
            }
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            renderItem={({ item, index }) => (
              <OfferCard
                offer={item}
                badge={index === 0 && sort === 'price' ? 'Le moins cher' : undefined}
                onPress={() => openOffer(item)}
              />
            )}
          />
        )}
        {validation.ok ? (
          <View
            style={[
              styles.footer,
              { borderTopColor: theme.line, backgroundColor: theme.background, paddingBottom: Math.max(insets.bottom, 12) },
            ]}>
            {notice ? (
              <Text accessibilityLiveRegion="polite" style={[styles.notice, { color: theme.text }]}>
                {notice}
              </Text>
            ) : (
              <Text style={[styles.notice, { color: theme.textSecondary }]}>
                L’alerte sera enregistrée sur votre compte.
              </Text>
            )}
            <PrimaryButton
              label={saving ? 'Enregistrement…' : 'Créer une alerte'}
              onPress={() => void saveAlert()}
              disabled={saving}
              accessibilityLabel="Créer une alerte pour ce trajet"
            />
          </View>
        ) : null}
      </View>
    </View>
  );
}

function SearchSummary({ search }: { search: FlightSearch }) {
  const theme = useTheme();
  const from = airportByCode(search.origin);
  const to = airportByCode(search.destination);
  const dates = search.returnDate
    ? `${formatIsoDate(search.departureDate)} – ${formatIsoDate(search.returnDate)}`
    : formatIsoDate(search.departureDate);

  return (
    <View style={styles.summary}>
      <Text style={[styles.summaryTitle, { color: theme.text }]}>
        {from?.city ?? search.origin} → {to?.city ?? search.destination}
      </Text>
      <Text style={[styles.summaryMeta, { color: theme.textSecondary }]}>
        {dates} · {passengerLabel(search.adults)} · {cabinLabel(search.travelClass)}
      </Text>
    </View>
  );
}

function FilterChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? theme.accent : theme.backgroundElement,
          borderColor: selected ? theme.accent : theme.line,
        },
      ]}>
      <Text style={{ color: selected ? theme.onAccent : theme.text, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  column: { flex: 1, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  summary: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4, gap: 2 },
  summaryTitle: { fontSize: 20, fontWeight: '800' },
  summaryMeta: { fontSize: 14 },
  loading: { padding: 32, alignItems: 'center', gap: 12 },
  loadingText: { fontSize: 15 },
  list: { flex: 1 },
  listContent: { paddingHorizontal: 20, paddingBottom: 32 },
  header: { gap: 12, paddingTop: 12, paddingBottom: 12 },
  filters: { flexDirection: 'row', width: '100%', gap: 8 },
  chip: {
    flexShrink: 1,
    minWidth: 0,
    minHeight: 44,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notice: { fontSize: 14, lineHeight: 20 },
  footer: { borderTopWidth: 1, paddingHorizontal: 20, paddingTop: 12, gap: 8 },
  count: { fontSize: 13, fontWeight: '700' },
  separator: { height: 10 },
});

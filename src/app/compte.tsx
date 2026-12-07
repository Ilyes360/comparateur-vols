import { Stack } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/primary-button';
import { StateMessage } from '@/components/state-message';
import { ThemeSwitch } from '@/components/theme-switch';
import { MaxContentWidth } from '@/constants/theme';
import { airportByCode } from '@/data/airports';
import { cabinLabel, formatIsoDate, passengerLabel } from '@/domain/format';
import { useAuth } from '@/features/auth/auth-context';
import { useOnline } from '@/hooks/use-online';
import { useTheme } from '@/hooks/use-theme';
import { deleteAlert, listAlerts, type PriceAlert } from '@/lib/auth-api';
import { useQuery, useQueryClient } from '@tanstack/react-query';

export default function AccountScreen() {
  const theme = useTheme();
  const auth = useAuth();
  const online = useOnline();
  const queryClient = useQueryClient();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [actionError, setActionError] = useState('');
  const token = auth.status === 'authenticated' ? auth.token : null;
  const alerts = useQuery({
    queryKey: ['alerts', token],
    queryFn: () => listAlerts(token as string),
    enabled: Boolean(token) && online,
  });

  async function removeAlert(alert: PriceAlert) {
    if (!token) return;
    setActionError('');
    try {
      await deleteAlert(token, alert.id);
      await queryClient.invalidateQueries({ queryKey: ['alerts', token] });
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'L’alerte n’a pas pu être supprimée.');
    }
  }

  async function removeAccount() {
    setActionError('');
    try {
      await auth.removeAccount();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Le compte n’a pas pu être supprimé.');
    }
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <Stack.Screen options={{ title: 'Compte' }} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.column}>
          <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
            Compte
          </Text>
          <Text style={[styles.label, { color: theme.textSecondary }]}>Apparence</Text>
          <ThemeSwitch />

          {auth.status === 'loading' ? (
            <View style={styles.loading} accessibilityRole="progressbar" accessibilityLabel="Chargement du compte">
              <ActivityIndicator color={theme.accent} size="large" />
            </View>
          ) : auth.status === 'unreachable' ? (
            <StateMessage
              announce
              title="Hors ligne"
              message="Le compte sera affiché dès que le réseau revient."
            />
          ) : auth.status === 'anonymous' ? (
            <View style={styles.block}>
              <Text style={[styles.body, { color: theme.text }]}>
                Connectez-vous pour retrouver vos alertes. Deux comptes de démonstration sont prêts : Alice et Bruno.
              </Text>
              <Text style={[styles.body, { color: theme.textSecondary }]}>
                Revenez à l’écran de connexion pour ouvrir un compte.
              </Text>
            </View>
          ) : (
            <View style={styles.block}>
              <Text style={[styles.email, { color: theme.text }]}>{auth.email}</Text>
              <Text accessibilityRole="header" style={[styles.section, { color: theme.text }]}>
                Alertes
              </Text>
              {!online && !alerts.data ? (
                <StateMessage announce title="Hors ligne" message="Les alertes seront chargées dès que le réseau revient." />
              ) : alerts.isLoading || (alerts.isFetching && !alerts.data) ? (
                <View style={styles.loading} accessibilityRole="progressbar" accessibilityLabel="Chargement des alertes">
                  <ActivityIndicator color={theme.accent} />
                  <Text style={{ color: theme.textSecondary }}>Chargement des alertes…</Text>
                </View>
              ) : alerts.isError ? (
                <StateMessage
                  announce
                  title="Les alertes n’ont pas pu être chargées"
                  message={alerts.error instanceof Error ? alerts.error.message : 'Réessayez dans un instant.'}
                  actionLabel="Réessayer"
                  onAction={() => alerts.refetch()}
                />
              ) : alerts.data && alerts.data.length === 0 ? (
                <StateMessage
                  title="Aucune alerte"
                  message="Sur les résultats, « Créer une alerte » enregistre ce trajet sur votre compte."
                />
              ) : (
                <View style={styles.alerts}>
                  {(alerts.data ?? []).map((alert) => (
                    <AlertCard key={alert.id} alert={alert} onDelete={() => removeAlert(alert)} />
                  ))}
                </View>
              )}
              {actionError ? (
                <Text accessibilityLiveRegion="polite" style={[styles.error, { color: theme.danger }]}>
                  {actionError}
                </Text>
              ) : null}
              <PrimaryButton
                label="Se déconnecter"
                onPress={() => {
                  void auth.logout();
                }}
              />
              {confirmDelete ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Confirmer la suppression du compte"
                  accessibilityHint="Efface le compte, la session et les alertes. Cette action est définitive."
                  onPress={() => void removeAccount()}
                  style={[styles.danger, { borderColor: theme.danger }]}>
                  <Text style={[styles.dangerLabel, { color: theme.danger }]}>Confirmer la suppression</Text>
                </Pressable>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Supprimer mon compte"
                  accessibilityHint="Demande une confirmation avant d’effacer le compte et ses alertes."
                  onPress={() => setConfirmDelete(true)}
                  style={[styles.danger, { borderColor: theme.line }]}>
                  <Text style={[styles.dangerLabel, { color: theme.danger }]}>Supprimer mon compte</Text>
                </Pressable>
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function AlertCard({ alert, onDelete }: { alert: PriceAlert; onDelete: () => void }) {
  const theme = useTheme();
  const from = airportByCode(alert.origin);
  const to = airportByCode(alert.destination);
  const dates = alert.returnDate
    ? `${formatIsoDate(alert.departureDate)} – ${formatIsoDate(alert.returnDate)}`
    : formatIsoDate(alert.departureDate);

  return (
    <View style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.line }]}>
      <Text style={[styles.cardTitle, { color: theme.text }]}>
        {from?.city ?? alert.origin} → {to?.city ?? alert.destination}
      </Text>
      <Text style={[styles.cardMeta, { color: theme.textSecondary }]}>
        {dates} · {passengerLabel(alert.adults)} · {cabinLabel(alert.travelClass)}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Supprimer l’alerte ${from?.city ?? alert.origin} vers ${to?.city ?? alert.destination}`}
        onPress={onDelete}
        style={styles.delete}>
        <Text style={[styles.deleteLabel, { color: theme.accent }]}>Supprimer</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1, alignSelf: 'stretch' },
  content: { flexGrow: 1, alignItems: 'center', paddingHorizontal: 20, paddingBottom: 40 },
  column: { width: '100%', maxWidth: MaxContentWidth, paddingTop: 20, gap: 12 },
  title: { fontSize: 32, fontWeight: '800' },
  label: { fontSize: 13, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 22 },
  email: { fontSize: 18, fontWeight: '700' },
  section: { fontSize: 20, fontWeight: '800', marginTop: 8 },
  block: { width: '100%', gap: 12 },
  loading: { paddingVertical: 24, alignItems: 'center', gap: 8 },
  alerts: { gap: 10 },
  card: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 4 },
  cardTitle: { fontSize: 17, fontWeight: '800' },
  cardMeta: { fontSize: 14 },
  delete: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  deleteLabel: { fontSize: 15, fontWeight: '700' },
  error: { fontSize: 14, lineHeight: 20 },
  danger: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerLabel: { fontSize: 15, fontWeight: '700' },
});

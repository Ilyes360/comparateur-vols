import { fireEvent, render, screen } from '@testing-library/react-native';

import { PrimaryButton } from '@/components/primary-button';
import { StateMessage } from '@/components/state-message';

jest.mock('@/hooks/use-theme', () => ({
  useTheme: () => ({
    text: '#1C1915',
    textSecondary: '#6E675F',
    accent: '#C4522A',
    onAccent: '#FFF8F4',
    background: '#F3EEE6',
    backgroundElement: '#FFFCF8',
    line: '#E6DDD2',
    danger: '#9B2C2C',
  }),
}));

test('le bouton principal expose son libellé et réagit au press', async () => {
  const onPress = jest.fn();
  await render(<PrimaryButton label="Comparer les prix" onPress={onPress} />);
  fireEvent.press(screen.getByRole('button', { name: 'Comparer les prix' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test('le message d’état affiche le titre, le texte et l’action', async () => {
  const onAction = jest.fn();
  await render(
    <StateMessage
      title="Hors ligne"
      message="Les prix seront chargés dès que le réseau revient."
      actionLabel="Réessayer"
      onAction={onAction}
    />,
  );
  expect(screen.getByText('Hors ligne')).toBeTruthy();
  expect(screen.getByText('Les prix seront chargés dès que le réseau revient.')).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: 'Réessayer' }));
  expect(onAction).toHaveBeenCalledTimes(1);
});

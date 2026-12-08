import { fireEvent, render, screen } from '@testing-library/react-native';

import { OutcomeDialog } from '@/components/outcome-dialog';

jest.mock('@/hooks/use-theme', () => ({
  useTheme: () => ({
    text: '#1C1915',
    textSecondary: '#6E675F',
    accent: '#C4522A',
    onAccent: '#FFF8F4',
    background: '#F3EEE6',
    backgroundElement: '#FFFCF8',
    line: '#E6DDD2',
    price: '#1E4A38',
    danger: '#9B2C2C',
  }),
}));

test('la fenêtre annonce un succès et se ferme', async () => {
  const onClose = jest.fn();
  await render(
    <OutcomeDialog
      outcome={{ ok: true, title: 'Aéroport trouvé', message: 'Paris (ORY) est sélectionné comme départ.' }}
      onClose={onClose}
    />,
  );
  expect(screen.getByText('Aéroport trouvé')).toBeTruthy();
  expect(screen.getByText('Paris (ORY) est sélectionné comme départ.')).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: 'OK' }));
  expect(onClose).toHaveBeenCalledTimes(1);
});

test('la fenêtre annonce un échec', async () => {
  await render(
    <OutcomeDialog
      outcome={{ ok: false, title: 'Échec', message: 'La localisation est refusée. Vous pouvez choisir l’aéroport à la main.' }}
      onClose={jest.fn()}
    />,
  );
  expect(screen.getByText('Échec')).toBeTruthy();
  expect(screen.getByText('La localisation est refusée. Vous pouvez choisir l’aéroport à la main.')).toBeTruthy();
});

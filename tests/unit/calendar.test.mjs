import assert from 'node:assert/strict';
import test from 'node:test';

import {
  alignReturnDate,
  longDate,
  monthCells,
  monthOf,
  monthTitle,
  nextMonthStartsAfter,
  previousMonthEndsBefore,
  shiftMonth,
} from '../../shared/calendar.mjs';

test('le calendrier commence le lundi et garde le jour choisi', () => {
  const cells = monthCells(2026, 11);
  assert.equal(cells[0], null);
  assert.deepEqual(cells[1], { day: 1, iso: '2026-12-01' });
  assert.equal(cells.find((cell) => cell?.day === 29)?.iso, '2026-12-29');
  assert.equal(cells.length % 7, 0);
  assert.equal(monthTitle(2026, 11), 'Décembre 2026');
  assert.equal(longDate('2026-12-01'), 'mardi 1 décembre 2026');
});

test('le mois précédent est fermé quand il est entièrement passé', () => {
  const december = monthOf('2026-12-29');
  assert.equal(previousMonthEndsBefore(december, '2026-12-08'), true);
  assert.equal(previousMonthEndsBefore(shiftMonth(december, 1), '2026-12-08'), false);
  assert.equal(nextMonthStartsAfter(december, '2028-12-08'), false);
});

test('le retour ne peut pas précéder le départ', () => {
  assert.equal(alignReturnDate('2026-12-30', '2026-12-29'), '2026-12-30');
  assert.equal(alignReturnDate('2026-12-30', '2027-01-05'), '2027-01-05');
});

import { describe, expect, test } from 'bun:test';

import { getWeeks } from './actions-under-test';
import { resetTestDatabase, seedWeek } from './test-database';

describe('getWeeks', () => {
  test('devuelve una lista vacía si no hay semanas', () => {
    resetTestDatabase();

    expect(getWeeks()).toEqual([]);
  });

  test('ordena de la más reciente a la más antigua', () => {
    resetTestDatabase();

    seedWeek('w-antigua', 'Antigua', '2026-10-05', '2026-10-11');
    seedWeek('w-reciente', 'Reciente', '2026-11-16', '2026-11-22');
    seedWeek('w-media', 'Media', '2026-11-02', '2026-11-08');

    expect(getWeeks().map((week) => week.name)).toEqual(['Reciente', 'Media', 'Antigua']);
  });

  test('a igualdad de inicio, pone primero la de fin más reciente', () => {
    resetTestDatabase();

    seedWeek('w-corta', 'Corta', '2026-11-09', '2026-11-10');
    seedWeek('w-larga', 'Larga', '2026-11-09', '2026-11-15');

    expect(getWeeks().map((week) => week.name)).toEqual(['Larga', 'Corta']);
  });
});

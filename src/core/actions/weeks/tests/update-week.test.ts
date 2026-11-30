import { describe, expect, test } from 'bun:test';

import { tryCatchSync } from '@/utils';

import { WeekNotFoundError, WeekValidationError } from '../errors';

import { createWeek, findWeekById, updateWeek } from './actions-under-test';
import { resetTestDatabase } from './test-database';

describe('updateWeek', () => {
  test('actualiza los campos que llegan en el input', () => {
    resetTestDatabase();

    const created = createWeek({
      name: 'Semana 2',
      startDate: '2026-11-09',
      endDate: '2026-11-15',
    });

    const updated = updateWeek(created.id, { name: 'Semana 2 - Carga' });

    expect(updated.name).toBe('Semana 2 - Carga');
    expect(findWeekById(created.id)?.name).toBe('Semana 2 - Carga');
  });

  test('conserva los campos que no llegan en el input', () => {
    resetTestDatabase();

    const created = createWeek({
      name: 'Semana 2',
      note: 'Nota inicial',
      startDate: '2026-11-09',
      endDate: '2026-11-15',
    });

    const updated = updateWeek(created.id, { name: 'Semana 2 - Carga' });

    expect(updated.note).toBe('Nota inicial');
    expect(updated.startDate).toBe('2026-11-09');
    expect(updated.endDate).toBe('2026-11-15');
  });

  test('un input vacío no cambia nada', () => {
    resetTestDatabase();

    const created = createWeek({
      name: 'Semana 2',
      startDate: '2026-11-09',
      endDate: '2026-11-15',
    });

    const updated = updateWeek(created.id, {});

    expect(updated.name).toBe('Semana 2');
  });

  test('puede vaciar la nota', () => {
    resetTestDatabase();

    const created = createWeek({
      name: 'Semana 2',
      note: 'Nota inicial',
      startDate: '2026-11-09',
      endDate: '2026-11-15',
    });

    const updated = updateWeek(created.id, { note: null });

    expect(updated.note).toBeNull();
  });

  test('valida el rango de fechas con la fecha que se conserva', () => {
    resetTestDatabase();

    const created = createWeek({
      name: 'Semana 2',
      startDate: '2026-11-09',
      endDate: '2026-11-15',
    });

    const [, error] = tryCatchSync(() => updateWeek(created.id, { startDate: '2026-11-20' }));

    expect(error).toBeInstanceOf(WeekValidationError);
    expect((error as WeekValidationError).field).toBe('endDate');
  });

  test('falla si el id no existe', () => {
    resetTestDatabase();

    const [, error] = tryCatchSync(() => updateWeek('no-existe', { name: 'Semana 2' }));

    expect(error).toBeInstanceOf(WeekNotFoundError);
  });
});

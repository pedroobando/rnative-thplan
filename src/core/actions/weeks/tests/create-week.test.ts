import { describe, expect, test } from 'bun:test';

import { tryCatchSync } from '@/utils';

import { WeekValidationError } from '../errors';

import { createWeek, findWeekById } from './actions-under-test';
import { resetTestDatabase } from './test-database';

describe('createWeek', () => {
  test('crea la semana y la devuelve', () => {
    resetTestDatabase();

    const created = createWeek({
      name: 'Semana 2 - Carga',
      startDate: '2026-11-09',
      endDate: '2026-11-15',
    });

    expect(created.name).toBe('Semana 2 - Carga');
    expect(created.startDate).toBe('2026-11-09');
    expect(created.endDate).toBe('2026-11-15');
    expect(findWeekById(created.id)).not.toBeNull();
  });

  test('guarda la nota cuando se pasa', () => {
    resetTestDatabase();

    const created = createWeek({
      name: 'Semana 3',
      note: 'Semana de competition',
      startDate: '2026-11-16',
      endDate: '2026-11-22',
    });

    expect(created.note).toBe('Semana de competition');
  });

  test('una nota vacía se guarda como null', () => {
    resetTestDatabase();

    const created = createWeek({
      name: 'Semana 4',
      note: '   ',
      startDate: '2026-11-23',
      endDate: '2026-11-29',
    });

    expect(created.note).toBeNull();
  });

  test('normaliza el nombre con trim', () => {
    resetTestDatabase();

    const created = createWeek({
      name: '  Semana 5  ',
      startDate: '2026-11-30',
      endDate: '2026-12-06',
    });

    expect(created.name).toBe('Semana 5');
  });

  test('rechaza un nombre vacío o demasiado corto', () => {
    resetTestDatabase();

    const [, error] = tryCatchSync(() =>
      createWeek({ name: '  ', startDate: '2026-11-09', endDate: '2026-11-15' }),
    );

    expect(error).toBeInstanceOf(WeekValidationError);
    expect((error as WeekValidationError).field).toBe('name');
  });

  test('rechaza una fecha con formato inválido', () => {
    resetTestDatabase();

    const [, error] = tryCatchSync(() =>
      createWeek({ name: 'Semana 2', startDate: '09/11/2026', endDate: '2026-11-15' }),
    );

    expect(error).toBeInstanceOf(WeekValidationError);
    expect((error as WeekValidationError).field).toBe('startDate');
  });

  test('rechaza una fecha que no existe en el calendario', () => {
    resetTestDatabase();

    const [, error] = tryCatchSync(() =>
      createWeek({ name: 'Semana 2', startDate: '2026-02-31', endDate: '2026-03-06' }),
    );

    expect(error).toBeInstanceOf(WeekValidationError);
    expect((error as WeekValidationError).field).toBe('startDate');
  });

  test('rechaza un rango de fechas invertido', () => {
    resetTestDatabase();

    const [, error] = tryCatchSync(() =>
      createWeek({ name: 'Semana 2', startDate: '2026-11-15', endDate: '2026-11-09' }),
    );

    expect(error).toBeInstanceOf(WeekValidationError);
    expect((error as WeekValidationError).field).toBe('endDate');
  });

  test('no inserta nada cuando la validación falla', () => {
    resetTestDatabase();

    tryCatchSync(() =>
      createWeek({ name: 'Semana 2', startDate: '2026-11-15', endDate: '2026-11-09' }),
    );

    expect(findWeekById('week-1')).toBeNull();
  });
});

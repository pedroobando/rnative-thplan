import { describe, expect, test } from 'bun:test';

import { tryCatchSync } from '@/utils';

import { WeekNotFoundError } from '../../weeks/errors';

import { WorkoutDayAlreadyExistsError, WorkoutValidationError } from '../errors';

import { createWorkoutDay, findWorkoutDayById } from './actions-under-test';
import { countRows, resetTestDatabase, seedWeek } from './test-database';

describe('createWorkoutDay', () => {
  test('crea el día dentro de la semana', () => {
    resetTestDatabase();
    seedWeek('week-1');

    const created = createWorkoutDay({ weekId: 'week-1', dayOfWeek: 1 });

    expect(created.weekId).toBe('week-1');
    expect(created.dayOfWeek).toBe(1);
    expect(created.dayType).toBe('training');
    expect(created.title).toBeNull();
    expect(created.workoutDate).toBeNull();
    expect(findWorkoutDayById(created.id)).not.toBeNull();
  });

  test('guarda la fecha, el tipo y el título', () => {
    resetTestDatabase();
    seedWeek('week-1');

    const created = createWorkoutDay({
      weekId: 'week-1',
      dayOfWeek: 3,
      workoutDate: '2026-11-11',
      dayType: 'rest',
      title: 'Descanso',
    });

    expect(created.workoutDate).toBe('2026-11-11');
    expect(created.dayType).toBe('rest');
    expect(created.title).toBe('Descanso');
  });

  test('falla si la semana no existe', () => {
    resetTestDatabase();

    const [, error] = tryCatchSync(() => createWorkoutDay({ weekId: 'no-existe', dayOfWeek: 1 }));

    expect(error).toBeInstanceOf(WeekNotFoundError);
  });

  test('no admite dos días con el mismo dayOfWeek en la misma semana', () => {
    resetTestDatabase();
    seedWeek('week-1');

    createWorkoutDay({ weekId: 'week-1', dayOfWeek: 1 });

    const [, error] = tryCatchSync(() =>
      createWorkoutDay({ weekId: 'week-1', dayOfWeek: 1 }),
    );

    expect(error).toBeInstanceOf(WorkoutDayAlreadyExistsError);
  });

  test('admite el mismo dayOfWeek en semanas distintas', () => {
    resetTestDatabase();
    seedWeek('week-1');
    seedWeek('week-2', 'Semana 2');

    createWorkoutDay({ weekId: 'week-1', dayOfWeek: 1 });

    expect(() => createWorkoutDay({ weekId: 'week-2', dayOfWeek: 1 })).not.toThrow();
  });

  test('rechaza un día de semana fuera de rango', () => {
    resetTestDatabase();
    seedWeek('week-1');

    const [, error] = tryCatchSync(() =>
      createWorkoutDay({ weekId: 'week-1', dayOfWeek: 8 }),
    );

    expect(error).toBeInstanceOf(WorkoutValidationError);
    expect((error as WorkoutValidationError).field).toBe('dayOfWeek');
  });

  test('rechaza un tipo de día inválido', () => {
    resetTestDatabase();
    seedWeek('week-1');

    const [, error] = tryCatchSync(() =>
      createWorkoutDay({ weekId: 'week-1', dayOfWeek: 1, dayType: 'competencia' }),
    );

    expect(error).toBeInstanceOf(WorkoutValidationError);
    expect((error as WorkoutValidationError).field).toBe('dayType');
  });

  test('rechaza una fecha inválida', () => {
    resetTestDatabase();
    seedWeek('week-1');

    const [, error] = tryCatchSync(() =>
      createWorkoutDay({ weekId: 'week-1', dayOfWeek: 1, workoutDate: '11-11-2026' }),
    );

    expect(error).toBeInstanceOf(WorkoutValidationError);
    expect((error as WorkoutValidationError).field).toBe('workoutDate');
  });

  test('el día creado se puede leer con sus bloques', () => {
    resetTestDatabase();
    seedWeek('week-1');

    const created = createWorkoutDay({ weekId: 'week-1', dayOfWeek: 2 });

    expect(findWorkoutDayById(created.id)?.dayOfWeek).toBe(2);
    expect(() => findWorkoutDayById('no-existe')).not.toThrow();
  });

  test('no inserta nada cuando la validación falla', () => {
    resetTestDatabase();
    seedWeek('week-1');

    tryCatchSync(() => createWorkoutDay({ weekId: 'week-1', dayOfWeek: 0 }));

    expect(countRows('workout_days')).toBe(0);
  });
});

import { describe, expect, test } from 'bun:test';

import { tryCatchSync } from '@/utils';

import { WorkoutDayAlreadyExistsError, WorkoutDayNotFoundError, WorkoutValidationError } from '../errors';

import { createWorkoutDay, updateWorkoutDay } from './actions-under-test';
import { resetTestDatabase, seedWeek } from './test-database';

describe('updateWorkoutDay', () => {
  test('actualiza los campos que llegan en el input', () => {
    resetTestDatabase();
    seedWeek('week-1');

    const created = createWorkoutDay({ weekId: 'week-1', dayOfWeek: 1 });

    const updated = updateWorkoutDay(created.id, {
      title: 'Fuerza y flexibilidad',
      dayType: 'race',
      workoutDate: '2026-01-05',
    });

    expect(updated.title).toBe('Fuerza y flexibilidad');
    expect(updated.dayType).toBe('race');
    expect(updated.workoutDate).toBe('2026-01-05');
  });

  test('conserva los campos que no llegan en el input', () => {
    resetTestDatabase();
    seedWeek('week-1');

    const created = createWorkoutDay({
      weekId: 'week-1',
      dayOfWeek: 1,
      title: 'Fuerza',
      dayType: 'rest',
    });

    const updated = updateWorkoutDay(created.id, { title: 'Fuerza y flexibility' });

    expect(updated.dayType).toBe('rest');
    expect(updated.dayOfWeek).toBe(1);
  });

  test('un input vacío no cambia nada', () => {
    resetTestDatabase();
    seedWeek('week-1');

    const created = createWorkoutDay({ weekId: 'week-1', dayOfWeek: 1 });

    const updated = updateWorkoutDay(created.id, {});

    expect(updated.dayOfWeek).toBe(1);
    expect(updated.dayType).toBe('training');
  });

  test('no admite mover el día a un dayOfWeek ya ocupado', () => {
    resetTestDatabase();
    seedWeek('week-1');

    createWorkoutDay({ weekId: 'week-1', dayOfWeek: 1 });
    const second = createWorkoutDay({ weekId: 'week-1', dayOfWeek: 2 });

    const [, error] = tryCatchSync(() => updateWorkoutDay(second.id, { dayOfWeek: 1 }));

    expect(error).toBeInstanceOf(WorkoutDayAlreadyExistsError);
  });

  test('permite guardar el mismo dayOfWeek que ya tiene', () => {
    resetTestDatabase();
    seedWeek('week-1');

    const created = createWorkoutDay({ weekId: 'week-1', dayOfWeek: 1 });

    const updated = updateWorkoutDay(created.id, { dayOfWeek: 1 });

    expect(updated.dayOfWeek).toBe(1);
  });

  test('rechaza un día de semana fuera de rango', () => {
    resetTestDatabase();
    seedWeek('week-1');

    const created = createWorkoutDay({ weekId: 'week-1', dayOfWeek: 1 });

    const [, error] = tryCatchSync(() => updateWorkoutDay(created.id, { dayOfWeek: 9 }));

    expect(error).toBeInstanceOf(WorkoutValidationError);
    expect((error as WorkoutValidationError).field).toBe('dayOfWeek');
  });

  test('falla si el id no existe', () => {
    resetTestDatabase();

    const [, error] = tryCatchSync(() => updateWorkoutDay('no-existe', { title: 'X' }));

    expect(error).toBeInstanceOf(WorkoutDayNotFoundError);
  });
});

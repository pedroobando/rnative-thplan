import { describe, expect, test } from 'bun:test';

import { tryCatchSync } from '@/utils';

import { WorkoutDayNotFoundError } from '../errors';

import { createWorkoutDay, deleteWorkoutDay, findWorkoutDayById } from './actions-under-test';
import {
  countRows,
  resetTestDatabase,
  seedExerciseType,
  seedWeek,
  seedWorkoutBlock,
  seedWorkoutDay,
} from './test-database';

describe('deleteWorkoutDay', () => {
  test('borra el día', () => {
    resetTestDatabase();
    seedWeek('week-1');

    const created = createWorkoutDay({ weekId: 'week-1', dayOfWeek: 1 });

    deleteWorkoutDay(created.id);

    expect(findWorkoutDayById(created.id)).toBeNull();
  });

  test('borra en cascada los bloques del día', () => {
    resetTestDatabase();

    seedExerciseType('ex-1');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');
    seedWorkoutBlock('block-1', 'day-1', 'ex-1');

    deleteWorkoutDay('day-1');

    expect(countRows('workout_blocks')).toBe(0);
    expect(countRows('workout_days')).toBe(0);
  });

  test('no borra los días de otras semanas', () => {
    resetTestDatabase();
    seedWeek('week-1');
    seedWeek('week-2', 'Semana 2');
    seedWorkoutDay('day-1', 'week-1');
    seedWorkoutDay('day-2', 'week-2');

    deleteWorkoutDay('day-1');

    expect(countRows('workout_days')).toBe(1);
  });

  test('falla si el id no existe', () => {
    resetTestDatabase();

    const [, error] = tryCatchSync(() => deleteWorkoutDay('no-existe'));

    expect(error).toBeInstanceOf(WorkoutDayNotFoundError);
  });
});

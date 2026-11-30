import { describe, expect, test } from 'bun:test';

import { tryCatchSync } from '@/utils';

import { WorkoutBlockNotFoundError } from '../errors';

import { createWorkoutBlock, deleteWorkoutBlock, findWorkoutBlockById } from './actions-under-test';
import { countRows, resetTestDatabase, seedExerciseType, seedWeek, seedWorkoutDay } from './test-database';

describe('deleteWorkoutBlock', () => {
  test('borra el bloque', () => {
    resetTestDatabase();
    seedExerciseType('ex-1');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');

    const created = createWorkoutBlock({ workoutDayId: 'day-1', exerciseTypeId: 'ex-1' });

    deleteWorkoutBlock(created.id);

    expect(findWorkoutBlockById(created.id)).toBeNull();
  });

  test('no borra los demás bloques del día', () => {
    resetTestDatabase();
    seedExerciseType('ex-1');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');

    const first = createWorkoutBlock({ workoutDayId: 'day-1', exerciseTypeId: 'ex-1' });
    createWorkoutBlock({ workoutDayId: 'day-1', exerciseTypeId: 'ex-1' });

    deleteWorkoutBlock(first.id);

    expect(countRows('workout_blocks')).toBe(1);
  });

  test('falla si el id no existe', () => {
    resetTestDatabase();

    const [, error] = tryCatchSync(() => deleteWorkoutBlock('no-existe'));

    expect(error).toBeInstanceOf(WorkoutBlockNotFoundError);
  });
});

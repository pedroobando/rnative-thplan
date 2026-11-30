import { describe, expect, test } from 'bun:test';

import { tryCatchSync } from '@/utils';

import { WorkoutDayNotFoundError, WorkoutValidationError } from '../errors';

import { createWorkoutBlock, getWorkoutBlockIds, reorderWorkoutBlocks } from './actions-under-test';
import { resetTestDatabase, seedExerciseType, seedWeek, seedWorkoutDay } from './test-database';

describe('reorderWorkoutBlocks', () => {
  test('aplica el orden nuevo a los bloques del día', () => {
    resetTestDatabase();
    seedExerciseType('ex-1');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');

    const first = createWorkoutBlock({ workoutDayId: 'day-1', exerciseTypeId: 'ex-1' });
    const second = createWorkoutBlock({ workoutDayId: 'day-1', exerciseTypeId: 'ex-1' });
    const third = createWorkoutBlock({ workoutDayId: 'day-1', exerciseTypeId: 'ex-1' });

    reorderWorkoutBlocks('day-1', [third.id, first.id, second.id]);

    expect(getWorkoutBlockIds('day-1')).toEqual([third.id, first.id, second.id]);
  });

  test('el orden empieza en 1 y es correlativo', () => {
    resetTestDatabase();
    seedExerciseType('ex-1');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');

    const first = createWorkoutBlock({ workoutDayId: 'day-1', exerciseTypeId: 'ex-1' });
    const second = createWorkoutBlock({ workoutDayId: 'day-1', exerciseTypeId: 'ex-1' });

    reorderWorkoutBlocks('day-1', [second.id, first.id]);

    expect(getWorkoutBlockIds('day-1')).toEqual([second.id, first.id]);
  });

  test('rechaza una lista con bloques de otro día', () => {
    resetTestDatabase();
    seedExerciseType('ex-1');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');
    seedWorkoutDay('day-2', 'week-1', 2);

    const first = createWorkoutBlock({ workoutDayId: 'day-1', exerciseTypeId: 'ex-1' });
    const other = createWorkoutBlock({ workoutDayId: 'day-2', exerciseTypeId: 'ex-1' });

    const [, error] = tryCatchSync(() => reorderWorkoutBlocks('day-1', [other.id]));

    expect(error).toBeInstanceOf(WorkoutValidationError);
    expect((error as WorkoutValidationError).field).toBe('stepOrder');
    expect(first.id).not.toBe(other.id);
  });

  test('rechaza una lista incompleta', () => {
    resetTestDatabase();
    seedExerciseType('ex-1');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');

    createWorkoutBlock({ workoutDayId: 'day-1', exerciseTypeId: 'ex-1' });
    const second = createWorkoutBlock({ workoutDayId: 'day-1', exerciseTypeId: 'ex-1' });

    const [, error] = tryCatchSync(() => reorderWorkoutBlocks('day-1', [second.id]));

    expect(error).toBeInstanceOf(WorkoutValidationError);
  });

  test('falla si el día no existe', () => {
    resetTestDatabase();

    const [, error] = tryCatchSync(() => reorderWorkoutBlocks('no-existe', []));

    expect(error).toBeInstanceOf(WorkoutDayNotFoundError);
  });
});

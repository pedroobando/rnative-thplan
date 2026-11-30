import { describe, expect, test } from 'bun:test';

import { tryCatchSync } from '@/utils';

import { ExerciseTypeNotFoundError } from '../../exercises/errors';

import { WorkoutDayNotFoundError } from '../errors';

import { createWorkoutBlock, getWorkoutBlockIds, replaceWorkoutDayBlocks } from './actions-under-test';
import { countRows, resetTestDatabase, seedExerciseType, seedWeek, seedWorkoutDay } from './test-database';

describe('replaceWorkoutDayBlocks', () => {
  test('sustituye los bloques del día por los nuevos', () => {
    resetTestDatabase();
    seedExerciseType('ex-1');
    seedExerciseType('ex-2');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');

    createWorkoutBlock({ workoutDayId: 'day-1', exerciseTypeId: 'ex-1' });

    const created = replaceWorkoutDayBlocks('day-1', [
      { exerciseTypeId: 'ex-1', repetitions: 3, workValue: 300, workUnit: 'm' },
      { exerciseTypeId: 'ex-2', repetitions: 1, workValue: 5, workUnit: 'min' },
    ]);

    expect(created).toHaveLength(2);
    expect(created[0].stepOrder).toBe(1);
    expect(created[1].stepOrder).toBe(2);
    expect(countRows('workout_blocks')).toBe(2);
  });

  test('respeta el orden de la lista', () => {
    resetTestDatabase();
    seedExerciseType('ex-1');
    seedExerciseType('ex-2');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');

    const created = replaceWorkoutDayBlocks('day-1', [
      { exerciseTypeId: 'ex-2' },
      { exerciseTypeId: 'ex-1' },
    ]);

    expect(created[0].exerciseTypeId).toBe('ex-2');
    expect(created[1].exerciseTypeId).toBe('ex-1');
    expect(getWorkoutBlockIds('day-1')).toEqual([created[0].id, created[1].id]);
  });

  test('una lista vacía deja el día sin bloques', () => {
    resetTestDatabase();
    seedExerciseType('ex-1');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');

    createWorkoutBlock({ workoutDayId: 'day-1', exerciseTypeId: 'ex-1' });

    const created = replaceWorkoutDayBlocks('day-1', []);

    expect(created).toHaveLength(0);
    expect(countRows('workout_blocks')).toBe(0);
  });

  test('si un bloque es inválido no se borra nada', () => {
    resetTestDatabase();
    seedExerciseType('ex-1');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');

    createWorkoutBlock({ workoutDayId: 'day-1', exerciseTypeId: 'ex-1' });

    const [, error] = tryCatchSync(() =>
      replaceWorkoutDayBlocks('day-1', [{ exerciseTypeId: 'no-existe' }]),
    );

    expect(error).toBeInstanceOf(ExerciseTypeNotFoundError);
    expect(countRows('workout_blocks')).toBe(1);
  });

  test('falla si el día no existe', () => {
    resetTestDatabase();

    const [, error] = tryCatchSync(() => replaceWorkoutDayBlocks('no-existe', []));

    expect(error).toBeInstanceOf(WorkoutDayNotFoundError);
  });
});

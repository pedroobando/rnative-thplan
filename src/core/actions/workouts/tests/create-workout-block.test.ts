import { describe, expect, test } from 'bun:test';

import { tryCatchSync } from '@/utils';

import { ExerciseTypeNotFoundError } from '../../exercises/errors';

import { WorkoutDayNotFoundError, WorkoutValidationError } from '../errors';

import { createWorkoutBlock, getNextStepOrder } from './actions-under-test';
import { resetTestDatabase, seedExerciseType, seedWeek, seedWorkoutDay } from './test-database';

describe('createWorkoutBlock', () => {
  test('crea el bloque con sus números', () => {
    resetTestDatabase();
    seedExerciseType('ex-1');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');

    const created = createWorkoutBlock({
      workoutDayId: 'day-1',
      exerciseTypeId: 'ex-1',
      repetitions: 3,
      workValue: 300,
      workUnit: 'm',
      targetPaceOrTime: '1:42 min',
      restValue: 1,
      restUnit: 'min',
      notes: 'Recuperación activa',
    });

    expect(created.exerciseTypeId).toBe('ex-1');
    expect(created.repetitions).toBe(3);
    expect(created.workValue).toBe(300);
    expect(created.workUnit).toBe('m');
    expect(created.targetPaceOrTime).toBe('1:42 min');
    expect(created.restValue).toBe(1);
    expect(created.restUnit).toBe('min');
    expect(created.notes).toBe('Recuperación activa');
  });

  test('si no se pasa stepOrder, el bloque se añade al final del día', () => {
    resetTestDatabase();
    seedExerciseType('ex-1');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');

    const first = createWorkoutBlock({ workoutDayId: 'day-1', exerciseTypeId: 'ex-1' });
    const second = createWorkoutBlock({ workoutDayId: 'day-1', exerciseTypeId: 'ex-1' });

    expect(first.stepOrder).toBe(1);
    expect(second.stepOrder).toBe(2);
    expect(getNextStepOrder('day-1')).toBe(3);
  });

  test('las repeticiones por defecto son 1', () => {
    resetTestDatabase();
    seedExerciseType('ex-1');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');

    const created = createWorkoutBlock({ workoutDayId: 'day-1', exerciseTypeId: 'ex-1' });

    expect(created.repetitions).toBe(1);
    expect(created.workValue).toBeNull();
    expect(created.workUnit).toBeNull();
  });

  test('falla si el día no existe', () => {
    resetTestDatabase();
    seedExerciseType('ex-1');

    const [, error] = tryCatchSync(() =>
      createWorkoutBlock({ workoutDayId: 'no-existe', exerciseTypeId: 'ex-1' }),
    );

    expect(error).toBeInstanceOf(WorkoutDayNotFoundError);
  });

  test('falla si el tipo de ejercicio no existe', () => {
    resetTestDatabase();
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');

    const [, error] = tryCatchSync(() =>
      createWorkoutBlock({ workoutDayId: 'day-1', exerciseTypeId: 'no-existe' }),
    );

    expect(error).toBeInstanceOf(ExerciseTypeNotFoundError);
  });

  test('rechaza un valor de trabajo negativo', () => {
    resetTestDatabase();
    seedExerciseType('ex-1');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');

    const [, error] = tryCatchSync(() =>
      createWorkoutBlock({
        workoutDayId: 'day-1',
        exerciseTypeId: 'ex-1',
        workValue: -10,
      }),
    );

    expect(error).toBeInstanceOf(WorkoutValidationError);
    expect((error as WorkoutValidationError).field).toBe('workValue');
  });

  test('rechaza una unidad de trabajo inválida', () => {
    resetTestDatabase();
    seedExerciseType('ex-1');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');

    const [, error] = tryCatchSync(() =>
      createWorkoutBlock({
        workoutDayId: 'day-1',
        exerciseTypeId: 'ex-1',
        workUnit: 'kilómetros',
      }),
    );

    expect(error).toBeInstanceOf(WorkoutValidationError);
    expect((error as WorkoutValidationError).field).toBe('workUnit');
  });

  test('rechaza unas repeticiones no enteras', () => {
    resetTestDatabase();
    seedExerciseType('ex-1');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');

    const [, error] = tryCatchSync(() =>
      createWorkoutBlock({
        workoutDayId: 'day-1',
        exerciseTypeId: 'ex-1',
        repetitions: 2.5,
      }),
    );

    expect(error).toBeInstanceOf(WorkoutValidationError);
    expect((error as WorkoutValidationError).field).toBe('repetitions');
  });
});

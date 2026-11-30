import { describe, expect, test } from 'bun:test';

import { tryCatchSync } from '@/utils';

import { WorkoutBlockNotFoundError, WorkoutValidationError } from '../errors';

import { createWorkoutBlock, updateWorkoutBlock } from './actions-under-test';
import { resetTestDatabase, seedExerciseType, seedWeek, seedWorkoutDay } from './test-database';

describe('updateWorkoutBlock', () => {
  test('actualiza los números del bloque', () => {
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
    });

    const updated = updateWorkoutBlock(created.id, {
      repetitions: 5,
      workValue: 400,
      workUnit: 'm',
      restValue: 2,
      restUnit: 'min',
      targetPaceOrTime: 'Z2',
    });

    expect(updated.repetitions).toBe(5);
    expect(updated.workValue).toBe(400);
    expect(updated.restValue).toBe(2);
    expect(updated.restUnit).toBe('min');
    expect(updated.targetPaceOrTime).toBe('Z2');
  });

  test('conserva los campos que no llegan en el input', () => {
    resetTestDatabase();
    seedExerciseType('ex-1');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');

    const created = createWorkoutBlock({
      workoutDayId: 'day-1',
      exerciseTypeId: 'ex-1',
      workValue: 300,
      workUnit: 'm',
      notes: 'Nota inicial',
    });

    const updated = updateWorkoutBlock(created.id, { repetitions: 4 });

    expect(updated.workValue).toBe(300);
    expect(updated.workUnit).toBe('m');
    expect(updated.notes).toBe('Nota inicial');
  });

  test('un input vacío no cambia nada', () => {
    resetTestDatabase();
    seedExerciseType('ex-1');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');

    const created = createWorkoutBlock({ workoutDayId: 'day-1', exerciseTypeId: 'ex-1' });

    const updated = updateWorkoutBlock(created.id, {});

    expect(updated.repetitions).toBe(1);
    expect(updated.stepOrder).toBe(created.stepOrder);
  });

  test('puede vaciar las notas', () => {
    resetTestDatabase();
    seedExerciseType('ex-1');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');

    const created = createWorkoutBlock({
      workoutDayId: 'day-1',
      exerciseTypeId: 'ex-1',
      notes: 'Nota inicial',
    });

    const updated = updateWorkoutBlock(created.id, { notes: null });

    expect(updated.notes).toBeNull();
  });

  test('rechaza un descanso negativo', () => {
    resetTestDatabase();
    seedExerciseType('ex-1');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');

    const created = createWorkoutBlock({ workoutDayId: 'day-1', exerciseTypeId: 'ex-1' });

    const [, error] = tryCatchSync(() => updateWorkoutBlock(created.id, { restValue: -1 }));

    expect(error).toBeInstanceOf(WorkoutValidationError);
    expect((error as WorkoutValidationError).field).toBe('restValue');
  });

  test('falla si el id no existe', () => {
    resetTestDatabase();

    const [, error] = tryCatchSync(() => updateWorkoutBlock('no-existe', { repetitions: 2 }));

    expect(error).toBeInstanceOf(WorkoutBlockNotFoundError);
  });
});

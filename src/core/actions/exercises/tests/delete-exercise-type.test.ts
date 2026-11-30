import { describe, expect, test } from 'bun:test';

import { tryCatchSync } from '@/utils';

import { ExerciseTypeInUseError, ExerciseTypeNotFoundError } from '../errors';

import {
  createExerciseType,
  deleteExerciseType,
  getExerciseTypes,
} from './actions-under-test';
import { resetTestDatabase, removeWorkoutBlocks, seedWorkoutBlockFor } from './test-database';

describe('deleteExerciseType', () => {
  test('borra el tipo del catálogo', () => {
    resetTestDatabase();
    const created = createExerciseType({ name: 'Calentamiento' });

    deleteExerciseType(created.id);

    expect(getExerciseTypes()).toHaveLength(0);
  });

  test('falla si el id no existe', () => {
    resetTestDatabase();

    expect(() => deleteExerciseType('no-existe')).toThrow(ExerciseTypeNotFoundError);
  });

  test('no borra un tipo que está en uso en un entrenamiento', () => {
    resetTestDatabase();
    const created = createExerciseType({ name: 'Calentamiento' });
    seedWorkoutBlockFor(created.id);

    const [, error] = tryCatchSync(() => deleteExerciseType(created.id));

    expect(error).toBeInstanceOf(ExerciseTypeInUseError);
    expect(getExerciseTypes()).toHaveLength(1);
  });

  test('borra el tipo si ya no está en uso', () => {
    resetTestDatabase();
    const created = createExerciseType({ name: 'Calentamiento' });
    seedWorkoutBlockFor(created.id);

    const [, error] = tryCatchSync(() => deleteExerciseType(created.id));
    expect(error).toBeInstanceOf(ExerciseTypeInUseError);

    removeWorkoutBlocks();

    deleteExerciseType(created.id);

    expect(getExerciseTypes()).toHaveLength(0);
  });
});

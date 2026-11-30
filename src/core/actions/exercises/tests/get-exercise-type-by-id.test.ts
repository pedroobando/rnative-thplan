import { describe, expect, test } from 'bun:test';

import { createExerciseType, getExerciseTypeById } from './actions-under-test';
import { deleteExerciseTypeRow, resetTestDatabase } from './test-database';

describe('getExerciseTypeById', () => {
  test('devuelve null si el id no existe', () => {
    resetTestDatabase();

    expect(getExerciseTypeById('no-existe')).toBeNull();
  });

  test('devuelve el tipo con ese id', () => {
    resetTestDatabase();
    const created = createExerciseType({ name: 'Calentamiento' });

    const found = getExerciseTypeById(created.id);

    expect(found).not.toBeNull();
    expect(found?.id).toBe(created.id);
    expect(found?.name).toBe('Calentamiento');
  });

  test('devuelve null tras borrar el tipo', () => {
    resetTestDatabase();
    const created = createExerciseType({ name: 'Calentamiento' });

    deleteExerciseTypeRow(created.id);

    expect(getExerciseTypeById(created.id)).toBeNull();
  });
});

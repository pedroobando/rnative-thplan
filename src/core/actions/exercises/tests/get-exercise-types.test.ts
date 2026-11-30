import { describe, expect, test } from 'bun:test';

import {
  createExerciseType,
  getExerciseTypes,
} from './actions-under-test';
import { resetTestDatabase } from './test-database';

describe('getExerciseTypes', () => {
  test('devuelve una lista vacía cuando no hay tipos', () => {
    resetTestDatabase();

    expect(getExerciseTypes()).toEqual([]);
  });

  test('devuelve todos los tipos del catálogo', () => {
    resetTestDatabase();
    createExerciseType({ name: 'Calentamiento' });
    createExerciseType({ name: 'Series' });

    expect(getExerciseTypes()).toHaveLength(2);
  });

  test('ordena por nombre ascendente', () => {
    resetTestDatabase();
    createExerciseType({ name: 'Series' });
    createExerciseType({ name: 'Calentamiento' });
    createExerciseType({ name: 'Descanso' });

    expect(getExerciseTypes().map((type) => type.name)).toEqual([
      'Calentamiento',
      'Descanso',
      'Series',
    ]);
  });

  test('expone todos los campos del tipo', () => {
    resetTestDatabase();
    const created = createExerciseType({
      name: 'Series',
      hasBreak: true,
      displayTemplate: '{work} / {pace}',
    });

    const [type] = getExerciseTypes();

    expect(type.id).toBe(created.id);
    expect(type.name).toBe('Series');
    expect(type.hasBreak).toBe(true);
    expect(type.displayTemplate).toBe('{work} / {pace}');
    expect(typeof type.createdAt).toBe('string');
  });
});

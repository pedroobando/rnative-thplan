import { describe, expect, test } from 'bun:test';

import { tryCatchSync } from '@/utils';

import {
  ExerciseTypeNameAlreadyExistsError,
  ExerciseTypeNotFoundError,
  ExerciseTypeValidationError,
} from '../errors';

import { createExerciseType, getExerciseTypes, updateExerciseType } from './actions-under-test';
import { resetTestDatabase } from './test-database';

describe('updateExerciseType', () => {
  test('actualiza el nombre', () => {
    resetTestDatabase();
    const created = createExerciseType({ name: 'Calentamiento' });

    const updated = updateExerciseType(created.id, { name: 'Calentamiento suave' });

    expect(updated.id).toBe(created.id);
    expect(updated.name).toBe('Calentamiento suave');
    expect(getExerciseTypes()[0]?.name).toBe('Calentamiento suave');
  });

  test('actualiza hasBreak y displayTemplate', () => {
    resetTestDatabase();
    const created = createExerciseType({ name: 'Series' });

    const updated = updateExerciseType(created.id, {
      hasBreak: true,
      displayTemplate: '{work}',
    });

    expect(updated.hasBreak).toBe(true);
    expect(updated.displayTemplate).toBe('{work}');
  });

  test('conserva los campos que no llegan en el input', () => {
    resetTestDatabase();
    const created = createExerciseType({
      name: 'Series',
      hasBreak: true,
      displayTemplate: '{work}',
    });

    const updated = updateExerciseType(created.id, { name: 'Series largas' });

    expect(updated.name).toBe('Series largas');
    expect(updated.hasBreak).toBe(true);
    expect(updated.displayTemplate).toBe('{work}');
  });

  test('un input vacío no cambia nada', () => {
    resetTestDatabase();
    const created = createExerciseType({ name: 'Series', hasBreak: true });

    const updated = updateExerciseType(created.id, {});

    expect(updated.name).toBe('Series');
    expect(updated.hasBreak).toBe(true);
  });

  test('normaliza el nombre con trim', () => {
    resetTestDatabase();
    const created = createExerciseType({ name: 'Series' });

    const updated = updateExerciseType(created.id, { name: '  Series  ' });

    expect(updated.name).toBe('Series');
  });

  test('puede borrar la plantilla enviando un string vacío', () => {
    resetTestDatabase();
    const created = createExerciseType({ name: 'Series', displayTemplate: '{work}' });

    const updated = updateExerciseType(created.id, { displayTemplate: '   ' });

    expect(updated.displayTemplate).toBeNull();
  });

  test('falla si el id no existe', () => {
    resetTestDatabase();

    expect(() => updateExerciseType('no-existe', { name: 'Series' })).toThrow(
      ExerciseTypeNotFoundError,
    );
  });

  test('falla si el nombre nuevo ya está en uso por otro tipo', () => {
    resetTestDatabase();
    createExerciseType({ name: 'Calentamiento' });
    const series = createExerciseType({ name: 'Series' });

    const [, error] = tryCatchSync(() => updateExerciseType(series.id, { name: 'Calentamiento' }));

    expect(error).toBeInstanceOf(ExerciseTypeNameAlreadyExistsError);
    expect(getExerciseTypes().find((type) => type.id === series.id)?.name).toBe('Series');
  });

  test('permite guardar el mismo nombre que ya tiene', () => {
    resetTestDatabase();
    const created = createExerciseType({ name: 'Series' });

    const updated = updateExerciseType(created.id, { name: 'Series' });

    expect(updated.name).toBe('Series');
  });

  test('rechaza un nombre inválido', () => {
    resetTestDatabase();
    const created = createExerciseType({ name: 'Series' });

    const [, error] = tryCatchSync(() => updateExerciseType(created.id, { name: 'A' }));

    expect(error).toBeInstanceOf(ExerciseTypeValidationError);
  });
});

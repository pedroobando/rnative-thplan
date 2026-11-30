import { describe, expect, test } from 'bun:test';

import { tryCatchSync } from '@/utils';

import { ExerciseTypeNameAlreadyExistsError, ExerciseTypeValidationError } from '../errors';

import { createExerciseType, getExerciseTypes } from './actions-under-test';
import { resetTestDatabase } from './test-database';

describe('createExerciseType', () => {
  test('crea el tipo y lo devuelve', () => {
    resetTestDatabase();

    const created = createExerciseType({ name: 'Calentamiento' });

    expect(created.name).toBe('Calentamiento');
    expect(getExerciseTypes()).toHaveLength(1);
  });

  test('genera un id único y no vacío', () => {
    resetTestDatabase();

    const first = createExerciseType({ name: 'Calentamiento' });
    const second = createExerciseType({ name: 'Series' });

    expect(first.id).toBeString();
    expect(first.id.length).toBeGreaterThan(0);
    expect(first.id).not.toBe(second.id);
  });

  test('aplica los valores por defecto: hasBreak false y sin plantilla', () => {
    resetTestDatabase();

    const created = createExerciseType({ name: 'Descanso' });

    expect(created.hasBreak).toBe(false);
    expect(created.displayTemplate).toBeNull();
  });

  test('guarda hasBreak y displayTemplate cuando se pasan', () => {
    resetTestDatabase();

    const created = createExerciseType({
      name: 'Series',
      hasBreak: true,
      displayTemplate: '{work} · {pace}',
    });

    expect(created.hasBreak).toBe(true);
    expect(created.displayTemplate).toBe('{work} · {pace}');
  });

  test('normaliza el nombre con trim', () => {
    resetTestDatabase();

    const created = createExerciseType({ name: '  Calentamiento  ' });

    expect(created.name).toBe('Calentamiento');
  });

  test('una plantilla vacía se guarda como null', () => {
    resetTestDatabase();

    const created = createExerciseType({ name: 'Series', displayTemplate: '   ' });

    expect(created.displayTemplate).toBeNull();
  });

  test('rechaza un nombre duplicado', () => {
    resetTestDatabase();
    createExerciseType({ name: 'Calentamiento' });

    expect(() => createExerciseType({ name: 'Calentamiento' })).toThrow(
      ExerciseTypeNameAlreadyExistsError,
    );
  });

  test('rechaza un nombre duplicado aunque cambie el formato', () => {
    resetTestDatabase();
    createExerciseType({ name: 'Calentamiento' });

    expect(() => createExerciseType({ name: '  calentamiento ' })).toThrow(
      ExerciseTypeNameAlreadyExistsError,
    );
  });

  test('no crea nada cuando el nombre está repetido', () => {
    resetTestDatabase();
    createExerciseType({ name: 'Calentamiento' });

    const [, error] = tryCatchSync(() => createExerciseType({ name: 'Calentamiento' }));

    expect(error).toBeInstanceOf(ExerciseTypeNameAlreadyExistsError);
    expect(getExerciseTypes()).toHaveLength(1);
  });

  test('rechaza un nombre demasiado corto', () => {
    resetTestDatabase();

    expect(() => createExerciseType({ name: 'A' })).toThrow(ExerciseTypeValidationError);
  });

  test('rechaza un nombre demasiado largo', () => {
    resetTestDatabase();

    expect(() => createExerciseType({ name: 'a'.repeat(61) })).toThrow(
      ExerciseTypeValidationError,
    );
  });

  test('el error de validación indica el campo', () => {
    resetTestDatabase();

    const [, error] = tryCatchSync(() => createExerciseType({ name: '' }));

    expect(error).toBeInstanceOf(ExerciseTypeValidationError);
    expect((error as ExerciseTypeValidationError).field).toBe('name');
  });
});

import { describe, expect, test } from 'bun:test';

import { tryCatchSync } from '@/utils';

import { ExerciseTypeValidationError } from '../errors';
import {
  validateDisplayTemplate,
  validateExerciseTypeName,
  validateHasBreak,
} from '../validation';

describe('validateExerciseTypeName', () => {
  test('devuelve el nombre sin espacios sobrantes', () => {
    expect(validateExerciseTypeName('  Calentamiento  ')).toBe('Calentamiento');
  });

  test('rechaza un nombre vacío', () => {
    const [, error] = tryCatchSync(() => validateExerciseTypeName('   '));

    expect(error).toBeInstanceOf(ExerciseTypeValidationError);
    expect((error as ExerciseTypeValidationError).field).toBe('name');
  });

  test('rechaza un nombre de un solo carácter', () => {
    expect(() => validateExerciseTypeName('A')).toThrow(ExerciseTypeValidationError);
  });

  test('rechaza un nombre de más de 60 caracteres', () => {
    expect(() => validateExerciseTypeName('a'.repeat(61))).toThrow(ExerciseTypeValidationError);
  });

  test('acepta un nombre de 2 y de 60 caracteres', () => {
    expect(validateExerciseTypeName('ab')).toBe('ab');
    expect(validateExerciseTypeName('a'.repeat(60))).toBe('a'.repeat(60));
  });
});

describe('validateDisplayTemplate', () => {
  test('devuelve la plantilla sin espacios sobrantes', () => {
    expect(validateDisplayTemplate('  {work}  ')).toBe('{work}');
  });

  test('convierte null, undefined y vacío en null', () => {
    expect(validateDisplayTemplate(null)).toBeNull();
    expect(validateDisplayTemplate(undefined)).toBeNull();
    expect(validateDisplayTemplate('   ')).toBeNull();
  });

  test('rechaza una plantilla demasiado larga', () => {
    const [, error] = tryCatchSync(() => validateDisplayTemplate('a'.repeat(201)));

    expect(error).toBeInstanceOf(ExerciseTypeValidationError);
    expect((error as ExerciseTypeValidationError).field).toBe('displayTemplate');
  });
});

describe('validateHasBreak', () => {
  test('devuelve true solo si el valor es true', () => {
    expect(validateHasBreak(true)).toBe(true);
    expect(validateHasBreak(false)).toBe(false);
    expect(validateHasBreak(null)).toBe(false);
    expect(validateHasBreak(undefined)).toBe(false);
  });
});

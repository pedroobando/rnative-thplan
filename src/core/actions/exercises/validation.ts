import { ExerciseTypeValidationError } from './errors';

/*
 * Validaciones puras del CRUD de tipos de ejercicio.
 * Lanza ExerciseTypeValidationError con el campo afectado y devuelve el valor
 * normalizado (trim). Los valores vacíos opcionales se reducen a null.
 */

export const EXERCISE_TYPE_NAME_MIN = 2;
export const EXERCISE_TYPE_NAME_MAX = 60;
/** Tope de la plantilla de presentación, para no guardarla como un blob. */
export const DISPLAY_TEMPLATE_MAX = 200;

/** Nombre del tipo de ejercicio: obligatorio, sin espacios sobrantes. */
export const validateExerciseTypeName = (value: string): string => {
  const name = value.trim();

  if (name.length < EXERCISE_TYPE_NAME_MIN || name.length > EXERCISE_TYPE_NAME_MAX) {
    throw new ExerciseTypeValidationError(
      'name',
      `El nombre debe tener entre ${EXERCISE_TYPE_NAME_MIN} y ${EXERCISE_TYPE_NAME_MAX} caracteres.`,
    );
  }

  return name;
};

/** Plantilla de presentación: opcional. Vacía o solo espacios -> null. */
export const validateDisplayTemplate = (value: string | null | undefined): string | null => {
  if (value === null || value === undefined) {
    return null;
  }

  const template = value.trim();

  if (!template) {
    return null;
  }

  if (template.length > DISPLAY_TEMPLATE_MAX) {
    throw new ExerciseTypeValidationError(
      'displayTemplate',
      `La plantilla no puede superar los ${DISPLAY_TEMPLATE_MAX} caracteres.`,
    );
  }

  return template;
};

/** Indica si el tipo de ejercicio debe incluir descanso después de cada serie. */
export const validateHasBreak = (value: boolean | null | undefined): boolean => {
  return value === true;
};

import { WorkoutValidationError } from './errors';

/*
 * Validaciones puras del CRUD de días y bloques de entrenamiento.
 * Lanza WorkoutValidationError con el campo afectado y devuelve el valor
 * normalizado. Los valores opcionales vacíos se reducen a null.
 */

/** Tipo de día admitido por `workout_days.day_type`. */
export const WORKOUT_DAY_TYPES = ['training', 'rest', 'race'] as const;
export type WorkoutDayType = (typeof WORKOUT_DAY_TYPES)[number];

/** Unidad de trabajo admitida por `workout_blocks.work_unit`. */
export const WORKOUT_WORK_UNITS = ['min', 'sec', 'm', 'km', 'reps'] as const;
export type WorkoutWorkUnit = (typeof WORKOUT_WORK_UNITS)[number];

/** Unidad de descanso admitida por `workout_blocks.rest_unit`. */
export const WORKOUT_REST_UNITS = ['min', 'sec'] as const;
export type WorkoutRestUnit = (typeof WORKOUT_REST_UNITS)[number];

/** Tope del título del día. */
export const WORKOUT_TITLE_MAX = 120;
/** Tope de las notas del bloque. */
export const WORKOUT_NOTES_MAX = 500;
/** Tope del ritmo o tiempo objetivo. */
export const WORKOUT_TARGET_PACE_MAX = 60;

/** Formato de fecha ISO corta: 'YYYY-MM-DD'. */
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Día de la semana: 1 (lunes) a 7 (domingo).
 */
export const validateDayOfWeek = (value: number): number => {
  if (!Number.isInteger(value) || value < 1 || value > 7) {
    throw new WorkoutValidationError('dayOfWeek', 'El día de la semana debe estar entre 1 y 7.');
  }

  return value;
};

/**
 * Fecha del entrenamiento: formato ISO 'YYYY-MM-DD'. Opcional.
 */
export const validateWorkoutDate = (value: string | null | undefined): string | null => {
  if (value === null || value === undefined) {
    return null;
  }

  const date = value.trim();

  if (!ISO_DATE_PATTERN.test(date)) {
    throw new WorkoutValidationError('workoutDate', 'La fecha debe tener el formato AAAA-MM-DD.');
  }

  const parsed = new Date(`${date}T00:00:00Z`);

  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new WorkoutValidationError('workoutDate', 'La fecha no es válida.');
  }

  return date;
};

/** Tipo de día: entrenamiento, descanso o carrera. */
export const validateDayType = (value: string | null | undefined): WorkoutDayType => {
  const dayType = value?.trim() ?? 'training';

  if (!WORKOUT_DAY_TYPES.includes(dayType as WorkoutDayType)) {
    throw new WorkoutValidationError('dayType', 'El tipo de día no es válido.');
  }

  return dayType as WorkoutDayType;
};

/** Título del día: opcional. Vacío o solo espacios -> null. */
export const validateDayTitle = (value: string | null | undefined): string | null => {
  if (value === null || value === undefined) {
    return null;
  }

  const title = value.trim();

  if (!title) {
    return null;
  }

  if (title.length > WORKOUT_TITLE_MAX) {
    throw new WorkoutValidationError(
      'title',
      `El título no puede superar los ${WORKOUT_TITLE_MAX} caracteres.`,
    );
  }

  return title;
};

/** Orden del bloque dentro del día: entero mayor o igual que 1. */
export const validateStepOrder = (value: number): number => {
  if (!Number.isInteger(value) || value < 1) {
    throw new WorkoutValidationError('stepOrder', 'El orden debe ser un número entero mayor que 0.');
  }

  return value;
};

/** Repeticiones: entero mayor o igual que 1. */
export const validateRepetitions = (value: number | null | undefined): number => {
  const repetitions = value ?? 1;

  if (!Number.isInteger(repetitions) || repetitions < 1) {
    throw new WorkoutValidationError(
      'repetitions',
      'Las repeticiones deben ser un número entero mayor que 0.',
    );
  }

  return repetitions;
};

/** Valor de trabajo: número positivo. Opcional (null). */
export const validateWorkValue = (value: number | null | undefined): number | null => {
  if (value === null || value === undefined) {
    return null;
  }

  if (!Number.isFinite(value) || value <= 0) {
    throw new WorkoutValidationError('workValue', 'El valor de trabajo debe ser un número mayor que 0.');
  }

  return value;
};

/** Unidad de trabajo: una de las admitidas. Opcional (null). */
export const validateWorkUnit = (
  value: string | null | undefined,
): WorkoutWorkUnit | null => {
  if (value === null || value === undefined) {
    return null;
  }

  const unit = value.trim();

  if (!WORKOUT_WORK_UNITS.includes(unit as WorkoutWorkUnit)) {
    throw new WorkoutValidationError('workUnit', 'La unidad de trabajo no es válida.');
  }

  return unit as WorkoutWorkUnit;
};

/** Valor de descanso: número mayor o igual que 0. Opcional (null). */
export const validateRestValue = (value: number | null | undefined): number | null => {
  if (value === null || value === undefined) {
    return null;
  }

  if (!Number.isFinite(value) || value < 0) {
    throw new WorkoutValidationError('restValue', 'El descanso debe ser un número mayor o igual que 0.');
  }

  return value;
};

/** Unidad de descanso: 'min' o 'sec'. Opcional (null). */
export const validateRestUnit = (
  value: string | null | undefined,
): WorkoutRestUnit | null => {
  if (value === null || value === undefined) {
    return null;
  }

  const unit = value.trim();

  if (!WORKOUT_REST_UNITS.includes(unit as WorkoutRestUnit)) {
    throw new WorkoutValidationError('restUnit', 'La unidad de descanso no es válida.');
  }

  return unit as WorkoutRestUnit;
};

/** Ritmo o tiempo objetivo ('Z2', '1:42 min'). Opcional. */
export const validateTargetPace = (value: string | null | undefined): string | null => {
  if (value === null || value === undefined) {
    return null;
  }

  const target = value.trim();

  if (!target) {
    return null;
  }

  if (target.length > WORKOUT_TARGET_PACE_MAX) {
    throw new WorkoutValidationError(
      'targetPaceOrTime',
      `El ritmo objetivo no puede superar los ${WORKOUT_TARGET_PACE_MAX} caracteres.`,
    );
  }

  return target;
};

/** Notas del bloque: opcional. Vacío o solo espacios -> null. */
export const validateBlockNotes = (value: string | null | undefined): string | null => {
  if (value === null || value === undefined) {
    return null;
  }

  const notes = value.trim();

  if (!notes) {
    return null;
  }

  if (notes.length > WORKOUT_NOTES_MAX) {
    throw new WorkoutValidationError(
      'notes',
      `Las notas no pueden superar los ${WORKOUT_NOTES_MAX} caracteres.`,
    );
  }

  return notes;
};

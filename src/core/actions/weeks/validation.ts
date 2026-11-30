import { WeekValidationError } from './errors';

/*
 * Validaciones puras del CRUD de semanas.
 * Lanza WeekValidationError con el campo afectado y devuelve el valor
 * normalizado (trim). Los valores opcionales vacíos se reducen a null.
 */

export const WEEK_NAME_MIN = 2;
export const WEEK_NAME_MAX = 80;
/** Tope de la nota, para no guardarla como un blob. */
export const WEEK_NOTE_MAX = 500;

/** Formato de fecha ISO corta: 'YYYY-MM-DD'. */
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Nombre de la semana: obligatorio, con longitud razonable. */
export const validateWeekName = (value: string): string => {
  const name = value.trim();

  if (name.length < WEEK_NAME_MIN || name.length > WEEK_NAME_MAX) {
    throw new WeekValidationError(
      'name',
      `El nombre debe tener entre ${WEEK_NAME_MIN} y ${WEEK_NAME_MAX} caracteres.`,
    );
  }

  return name;
};

/** Nota de la semana: opcional. Vacía o solo espacios -> null. */
export const validateWeekNote = (value: string | null | undefined): string | null => {
  if (value === null || value === undefined) {
    return null;
  }

  const note = value.trim();

  if (!note) {
    return null;
  }

  if (note.length > WEEK_NOTE_MAX) {
    throw new WeekValidationError(
      'note',
      `La nota no puede superar los ${WEEK_NOTE_MAX} caracteres.`,
    );
  }

  return note;
};

/**
 * Fecha de la semana: formato ISO 'YYYY-MM-DD' y fecha real (no 2026-13-45).
 */
export const validateWeekDate = (value: string, field: 'startDate' | 'endDate'): string => {
  const date = value.trim();

  if (!ISO_DATE_PATTERN.test(date)) {
    throw new WeekValidationError(field, 'La fecha debe tener el formato AAAA-MM-DD.');
  }

  const parsed = new Date(`${date}T00:00:00Z`);

  if (Number.isNaN(parsed.getTime())) {
    throw new WeekValidationError(field, 'La fecha no es válida.');
  }

  // `new Date('2026-02-31')` rueda al 3 de marzo: hay que compararlo con el original.
  if (parsed.toISOString().slice(0, 10) !== date) {
    throw new WeekValidationError(field, 'La fecha no es válida.');
  }

  return date;
};

/**
 * Rango de fechas de la semana: la fecha de fin no puede ser anterior a la de
 * inicio. Devuelve las dos fechas ya normalizadas.
 */
export const validateWeekDateRange = (
  startDate: string,
  endDate: string,
): { startDate: string; endDate: string } => {
  const start = validateWeekDate(startDate, 'startDate');
  const end = validateWeekDate(endDate, 'endDate');

  if (end < start) {
    throw new WeekValidationError(
      'endDate',
      'La fecha de fin no puede ser anterior a la fecha de inicio.',
    );
  }

  return { startDate: start, endDate: end };
};

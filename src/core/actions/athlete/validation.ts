import { ATHLETE_GOAL_VALUES, ATHLETE_SEX_VALUES } from '@/core/db/schemas';

import { AthleteValidationError } from './errors';
import type { AthleteGoal, AthleteSex } from './types';

/*
 * Validaciones puras. Lanzan AthleteValidationError con el campo afectado.
 * Se aplican tras normalizar (trim, email en minúsculas) para que el resultado
 * no dependa de espacios accidentales.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[0-9+\-() ]+$/;
const BIRTH_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const FULL_NAME_MIN = 2;
export const FULL_NAME_MAX = 100;
export const PHONE_MIN = 6;
export const PHONE_MAX = 20;
export const PASSWORD_MIN = 8;
/** Rango razonable de altura en centímetros. */
export const HEIGHT_CM_MIN = 50;
export const HEIGHT_CM_MAX = 250;
/** Rango razonable de peso en kilogramos. */
export const WEIGHT_KG_MIN = 20;
export const WEIGHT_KG_MAX = 400;
/** Tope de las notas libres, para no guardarlos como un blob. */
export const NOTES_MAX = 500;

export function validateFullName(value: string): string {
  const fullName = value.trim();

  if (fullName.length < FULL_NAME_MIN || fullName.length > FULL_NAME_MAX) {
    throw new AthleteValidationError(
      'fullName',
      `El nombre debe tener entre ${FULL_NAME_MIN} y ${FULL_NAME_MAX} caracteres.`,
    );
  }

  return fullName;
}

/** Devuelve el email normalizado (sin espacios y en minúsculas). */
export function validateEmail(value: string): string {
  const email = value.trim().toLowerCase();

  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    throw new AthleteValidationError('email', 'Introduce un email válido.');
  }

  return email;
}

export function validatePhone(value: string): string {
  const phone = value.trim();

  if (phone.length < PHONE_MIN || phone.length > PHONE_MAX || !PHONE_PATTERN.test(phone)) {
    throw new AthleteValidationError(
      'phone',
      `El teléfono debe tener entre ${PHONE_MIN} y ${PHONE_MAX} caracteres (dígitos, +, -, paréntesis o espacios).`,
    );
  }

  return phone;
}

/** Solo se valida en el alta: al editar el perfil no se cambia la contraseña. */
export function validatePassword(value: string): void {
  if (value.length < PASSWORD_MIN) {
    throw new AthleteValidationError(
      'password',
      `La contraseña debe tener al menos ${PASSWORD_MIN} caracteres.`,
    );
  }
}

/**
 * Fecha de nacimiento opcional. Vacía -> null. Si viene, debe ser una fecha
 * real del calendario en formato 'YYYY-MM-DD' y no puede ser futura.
 */
export function validateBirthDate(value: string | null | undefined, today = new Date()): string | null {
  const birthDate = value?.trim() ?? '';

  if (birthDate === '') {
    return null;
  }

  if (!BIRTH_DATE_PATTERN.test(birthDate)) {
    throw new AthleteValidationError('birthDate', 'La fecha debe tener formato AAAA-MM-DD.');
  }

  // Round-trip: descarta fechas inexistentes como 2024-02-30 (Date las desplazaría).
  const [year, month, day] = birthDate.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  const isRealDate =
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day;

  if (!isRealDate) {
    throw new AthleteValidationError('birthDate', 'La fecha no existe en el calendario.');
  }

  // Comparación de cadenas ISO: funciona porque 'YYYY-MM-DD' ordena cronológicamente.
  if (birthDate > toLocalIsoDate(today)) {
    throw new AthleteValidationError('birthDate', 'La fecha de nacimiento no puede ser futura.');
  }

  return birthDate;
}

/**
 * Sexo opcional con valor controlado. Vacío -> null; cualquier valor fuera
 * de la lista -> error de campo.
 */
export function validateSex(value: string | null | undefined): AthleteSex | null {
  const sex = value?.trim() ?? '';

  if (sex === '') {
    return null;
  }

  if (!ATHLETE_SEX_VALUES.includes(sex as AthleteSex)) {
    throw new AthleteValidationError('sex', 'Elige una de las opciones de sexo.');
  }

  return sex as AthleteSex;
}

/** Objetivo opcional con valor controlado. Vacío -> null. */
export function validateGoal(value: string | null | undefined): AthleteGoal | null {
  const goal = value?.trim() ?? '';

  if (goal === '') {
    return null;
  }

  if (!ATHLETE_GOAL_VALUES.includes(goal as AthleteGoal)) {
    throw new AthleteValidationError('goal', 'Elige una de las opciones de objetivo.');
  }

  return goal as AthleteGoal;
}

/**
 * Altura opcional en centímetros. Acepta el texto del input: si no es un
 * número entero dentro del rango, es un error del campo `heightCm`.
 */
export function validateHeightCm(
  value: string | number | null | undefined,
): number | null {
  const raw = value ?? '';

  if (typeof raw === 'number' ? Number.isNaN(raw) : raw.trim() === '') {
    return null;
  }

  const height = typeof raw === 'number' ? raw : Number(raw.trim());

  if (!Number.isInteger(height) || height < HEIGHT_CM_MIN || height > HEIGHT_CM_MAX) {
    throw new AthleteValidationError(
      'heightCm',
      `La altura debe ser un número entero entre ${HEIGHT_CM_MIN} y ${HEIGHT_CM_MAX} cm.`,
    );
  }

  return height;
}

/** Peso opcional en kilogramos. Acepta decimales dentro del rango. */
export function validateWeightKg(value: string | number | null | undefined): number | null {
  const raw = value ?? '';

  if (typeof raw === 'number' ? Number.isNaN(raw) : raw.trim() === '') {
    return null;
  }

  // El teclado decimal en español escribe ','; se acepta también para que el
  // placeholder '70,5' no induzca a un error de validación.
  const weight =
    typeof raw === 'number' ? raw : Number(raw.trim().replace(',', '.'));

  if (!Number.isFinite(weight) || weight < WEIGHT_KG_MIN || weight > WEIGHT_KG_MAX) {
    throw new AthleteValidationError(
      'weightKg',
      `El peso debe ser un número entre ${WEIGHT_KG_MIN} y ${WEIGHT_KG_MAX} kg.`,
    );
  }

  return weight;
}

/**
 * Ruta local de la imagen de perfil. Solo se acepta una ruta de archivo
 * (`file://`): una uri de caché o remota no sobrevive a un reinicio, así que
 * la acción que la produce se encarga de copiarla al directorio persistente.
 */
export function validateAvatarUri(value: string | null | undefined): string | null {
  const uri = value?.trim() ?? '';

  if (uri === '') {
    return null;
  }

  if (!uri.startsWith('file://')) {
    throw new AthleteValidationError(
      'avatarUri',
      'La imagen del avatar debe ser una ruta local del dispositivo.',
    );
  }

  return uri;
}

/** Notas libres opcionales, con un tope de longitud. */
export function validateNotes(value: string | null | undefined): string | null {
  const notes = value?.trim() ?? '';

  if (notes === '') {
    return null;
  }

  if (notes.length > NOTES_MAX) {
    throw new AthleteValidationError(
      'notes',
      `Las notas no pueden superar los ${NOTES_MAX} caracteres.`,
    );
  }

  return notes;
}

/** Fecha local 'YYYY-MM-DD' (no UTC: el usuario compara con su día de calendario). */
function toLocalIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

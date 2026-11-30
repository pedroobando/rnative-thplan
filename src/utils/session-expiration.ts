/**
 * Lógica pura de expiración de la sesión.
 *
 * Vive aparte de `core/actions/athlete/session.ts` porque ahí se usa
 * `expo-secure-store`, que es nativo y no se puede cargar en `bun test`. Aquí
 * solo hay funciones puras sobre un registro de sesión, así que son testeables
 * sin Expo.
 */

import { tryCatchSync } from './try-catch';

/** Registro de sesión guardado en SecureStore. */
export type SessionRecord = {
  /** Token aleatorio que marca la sesión como abierta. */
  token: string;
  /** Fecha de expiración en milisegundos desde epoch. */
  expiresAt: number;
};

/**
 * Crea un registro de sesión que caduca en `ttlMs` milisegundos.
 *
 * El TTL es absoluto: no se renueva al usar la app, así que la sesión caduca
 * exactamente `ttlMs` después de iniciarse.
 */
export const createSessionRecord = (token: string, ttlMs: number, now: number = Date.now()): SessionRecord => {
  return { token, expiresAt: now + ttlMs };
};

/**
 * Interpreta el contenido guardado en SecureStore.
 *
 * Devuelve null si el valor no es un registro válido (por ejemplo, tokens
 * antiguos que solo guardaban el token en hexadecimal) o si la sesión ya
 * caducó. En ambos casos la sesión se considera cerrada.
 */
export const parseSessionRecord = (raw: string | null, now: number = Date.now()): SessionRecord | null => {
  if (!raw) {
    return null;
  }

  const [parsed, parseError] = tryCatchSync<unknown>(() => JSON.parse(raw));

  if (parseError) {
    // Formato antiguo (token en hexadecimal plano) o dato corrupto: se
    // invalida y el usuario vuelve a hacer login.
    return null;
  }

  if (typeof parsed !== 'object' || parsed === null) {
    return null;
  }

  const { token, expiresAt } = parsed as Partial<SessionRecord>;

  if (typeof token !== 'string' || token.length === 0 || typeof expiresAt !== 'number') {
    return null;
  }

  return isSessionExpired({ token, expiresAt }, now) ? null : { token, expiresAt };
};

/** Indica si la sesión ya pasó su fecha de expiración. */
export const isSessionExpired = (record: SessionRecord, now: number = Date.now()): boolean => {
  return now >= record.expiresAt;
};

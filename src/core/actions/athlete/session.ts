import * as SecureStore from 'expo-secure-store';

import { SESSION_TTL_MS } from '@/constants';
import { generateSessionToken } from '@/core/security';
import {
  createSessionRecord,
  parseSessionRecord,
  type SessionRecord,
  tryCatch,
  tryCatchSync,
} from '@/utils';

/**
 * Sesión persistente del atleta.
 *
 * Solo se guarda un token aleatorio: NUNCA la contraseña ni su hash. El
 * token no es una credencial (no protege nada por sí solo), solo es la marca
 * de "en este dispositivo había una sesión abierta", para que el usuario no
 * tenga que escribir la contraseña otra vez al reabrir la app.
 *
 * La sesión caduca: se guarda junto al token la fecha de expiración
 * (`SESSION_TTL_MS`, 7 días). Es un TTL absoluto, no se renueva al usar la app.
 *
 * SecureStore no está disponible en web y puede fallar por el motivo que sea,
 * así que todas las operaciones están envueltas: si fallan, la app degrada a
 * sesión en memoria (login manual) en lugar de romperse.
 */

/** Clave bajo la que se guarda la sesión. Solo admite [A-Za-z0-9._-]. */
const SESSION_KEY = 'athlete-session';

/**
 * Lee el token de sesión.
 *
 * Es síncrono a propósito: el gate de rutas necesita el estado de sesión en
 * el primer render, antes de que sea posible hacer un `await`.
 *
 * Devuelve null si no hay sesión, si ya caducó, si el dato guardado no es
 * válido o si SecureStore no está disponible (web, error nativo...).
 */
export const readSessionToken = (): string | null => {
  return readSessionRecord()?.token ?? null;
};

/**
 * Lee el registro de sesión completo (token y fecha de expiración).
 *
 * Devuelve null si no hay sesión válida. Se usa para saber cuándo caduca la
 * sesión (por ejemplo, para avisar al usuario).
 */
export const readSessionRecord = (): SessionRecord | null => {
  const [raw, error] = tryCatchSync(() => SecureStore.getItem(SESSION_KEY));

  // SecureStore no disponible (web) o error al leer: sesión en memoria.
  if (error) {
    return null;
  }

  const record = parseSessionRecord(raw);

  // Sesión caducada o dato inválido (p. ej. token antiguo sin fecha): se
  // limpia para no volver a comprobarlo en cada arranque.
  if (!record) {
    if (raw) {
      clearSessionToken();
    }

    return null;
  }

  return record;
};

/**
 * Escribe una sesión nueva: token aleatorio y fecha de expiración.
 *
 * Devuelve true si se guardó, false si SecureStore falló (en ese caso la
 * sesión solo vive en memoria, pero la app sigue funcionando).
 */
export const writeSessionToken = (): boolean => {
  const record = createSessionRecord(generateSessionToken(), SESSION_TTL_MS);

  const [, error] = tryCatchSync(() => {
    SecureStore.setItem(SESSION_KEY, JSON.stringify(record));
  });

  return error === null;
};

/**
 * Borra la sesión.
 *
 * SecureStore solo ofrece borrado asíncrono (`deleteItemAsync`), pero el
 * estado de sesión se actualiza de forma síncrona. Por eso primero se deja
 * la clave vacía (invalida el token al instante) y luego se borra la entrada
 * en segundo plano.
 */
export const clearSessionToken = (): void => {
  // Sin SecureStore no hay nada que borrar.
  tryCatchSync(() => {
    SecureStore.setItem(SESSION_KEY, '');
  });

  // El borrado real es cosmético: el token ya está invalidado, y `tryCatch`
  // nunca rechaza, así que no hay nada que manejar aquí.
  void tryCatch(new Promise<void>((resolve) => resolve(SecureStore.deleteItemAsync(SESSION_KEY))));
};

import * as SecureStore from 'expo-secure-store';

import { generateSessionToken } from '@/core/security';
import { tryCatch, tryCatchSync } from '@/utils';

/**
 * Sesión persistente del atleta.
 *
 * Solo se guarda un token aleatorio: NUNCA la contraseña ni su hash. El
 * token no es una credencial (no protege nada por sí solo), solo es la marca
 * de "en este dispositivo había una sesión abierta", para que el usuario no
 * tenga que escribir la contraseña otra vez al reabrir la app.
 *
 * SecureStore no está disponible en web y puede fallar por el motivo que sea,
 * así que todas las operaciones están envueltas: si fallan, la app degrada a
 * sesión en memoria (login manual) en lugar de romperse.
 */

/** Clave bajo la que se guarda el token. Solo admite [A-Za-z0-9._-]. */
const SESSION_KEY = 'athlete-session';

/**
 * Lee el token de sesión.
 *
 * Es síncrono a propósito: el gate de rutas necesita el estado de sesión en
 * el primer render, antes de que sea posible hacer un `await`.
 *
 * Devuelve null si no hay token, si la clave está vacía o si SecureStore no
 * está disponible (web, error nativo...).
 */
export const readSessionToken = (): string | null => {
  const [token, error] = tryCatchSync(() => SecureStore.getItem(SESSION_KEY));

  // SecureStore no disponible (web) o error al leer: sesión en memoria.
  if (error) {
    return null;
  }

  return token && token.length > 0 ? token : null;
};

/**
 * Escribe un token de sesión nuevo.
 *
 * Devuelve true si se guardó, false si SecureStore falló (en ese caso la
 * sesión solo vive en memoria, pero la app sigue funcionando).
 */
export const writeSessionToken = (): boolean => {
  const [, error] = tryCatchSync(() => {
    SecureStore.setItem(SESSION_KEY, generateSessionToken());
  });

  return error === null;
};

/**
 * Borra el token de sesión.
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

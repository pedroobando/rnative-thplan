import { getRandomBytes } from 'expo-crypto';

/**
 * Token de sesión de la app.
 *
 * Es un valor aleatorio que solo sirve como marca de "hay sesión abierta":
 * no es una credencial y no protege nada por sí solo. Se guarda cifrado en
 * SecureStore para que el usuario no tenga que volver a escribir su
 * contraseña al reabrir la app.
 *
 * Va en un módulo aparte porque `expo-crypto` es nativo: así
 * `password-hash.ts` sigue siendo testeable con `bun test` sin cargar Expo.
 * `getRandomBytes` es síncrona en expo-crypto (SDK 58).
 */

/** Bytes de entropía del token. 32 bytes = 256 bits, más que suficiente. */
export const SESSION_TOKEN_BYTES = 32;

/** Token aleatorio en hexadecimal. */
export const generateSessionToken = (): string => {
  const bytes = getRandomBytes(SESSION_TOKEN_BYTES);

  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
};

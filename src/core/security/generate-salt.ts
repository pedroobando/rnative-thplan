import { getRandomBytes } from 'expo-crypto';

import { PASSWORD_SALT_BYTES } from './password-hash';

/**
 * Salt aleatorio criptográficamente seguro para `hashPassword`.
 *
 * Va en un módulo aparte porque `expo-crypto` es nativo: así `password-hash.ts`
 * sigue siendo testeable con `bun test` sin cargar Expo.
 * `getRandomBytes` es síncrona en expo-crypto (SDK 58).
 */
export const generateSalt = (): Uint8Array => {
  return getRandomBytes(PASSWORD_SALT_BYTES);
};

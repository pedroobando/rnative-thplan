import { pbkdf2 } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, hexToBytes } from '@noble/hashes/utils.js';

/**
 * Hash de contraseñas con PBKDF2-HMAC-SHA256 (JS puro, sin módulos nativos).
 *
 * Un SHA-256 directo es demasiado rápido para contraseñas: un atacante con
 * una GPU prueba miles de millones por segundo. PBKDF2 repite la función
 * miles de veces para encarecer cada intento.
 *
 * Formato almacenado (autocontenido, así cambiar las iteraciones en el
 * futuro no invalida los hashes antiguos):
 *   pbkdf2_sha256$<iteraciones>$<saltHex>$<hashHex>
 *
 * Este módulo no depende de Expo: el salt se recibe como parámetro para poder
 * testearlo con `bun test`. El salt aleatorio lo genera `generateSalt`.
 */

/** Iteraciones de PBKDF2. Constante exportada para tests y futuras migraciones. */
export const PASSWORD_HASH_ITERATIONS = 100_000;

/**
 * Tope de iteraciones aceptadas al leer un hash almacenado.
 *
 * El hash llega de la base de datos, así que en teoría alguien podría
 * manipulatinglo. Sin este tope, un registro corrupto con iteraciones
 * enormes bloquearía el hilo JS durante horas. Si se supera, el hash se
 * considera inválido (credencial incorrecta).
 */
export const PASSWORD_HASH_MAX_ITERATIONS = 1_000_000;

/** Tamaño del salt en bytes (128 bits). */
export const PASSWORD_SALT_BYTES = 16;

const ALGORITHM = 'pbkdf2_sha256';
const KEY_LENGTH_BYTES = 32;
const SEPARATOR = '$';
const HEX_PATTERN = /^(?:[0-9a-f]{2})+$/i;

/** Campos ya decodificados de un hash almacenado. */
type ParsedPasswordHash = {
  iterations: number;
  salt: Uint8Array;
  hash: Uint8Array;
};

const derive = (password: string, salt: Uint8Array, iterations: number, length: number) => {
  return pbkdf2(sha256, password, salt, { c: iterations, dkLen: length });
};

/**
 * Genera el hash listo para guardar. El salt debe ser aleatorio y único por
 * contraseña (ver `generateSalt`); por eso se pasa como parámetro.
 */
export const hashPassword = (password: string, salt: Uint8Array): string => {
  const hash = derive(password, salt, PASSWORD_HASH_ITERATIONS, KEY_LENGTH_BYTES);

  return [
    ALGORITHM,
    String(PASSWORD_HASH_ITERATIONS),
    bytesToHex(salt),
    bytesToHex(hash),
  ].join(SEPARATOR);
};

/**
 * Comprueba una contraseña contra un hash almacenado.
 *
 * Devuelve false si el formato es inválido en lugar de lanzar: un registro
 * corrupto debe verse como "credenciales incorrectas", no tumbar la app.
 */
export const verifyPassword = (password: string, stored: string): boolean => {
  const parsed = parsePasswordHash(stored);

  if (!parsed) {
    return false;
  }

  const actual = derive(password, parsed.salt, parsed.iterations, parsed.hash.length);

  return constantTimeEqual(actual, parsed.hash);
};

const parsePasswordHash = (stored: string): ParsedPasswordHash | null => {
  const parts = stored.split(SEPARATOR);

  if (parts.length !== 4) {
    return null;
  }

  const [algorithm, iterationsText, saltHex, hashHex] = parts;

  if (algorithm !== ALGORITHM || !/^\d+$/.test(iterationsText)) {
    return null;
  }

  const iterations = Number(iterationsText);

  if (!Number.isSafeInteger(iterations) || iterations < 1) {
    return null;
  }

  // Un hash manipulado con iteraciones enormes congelaría el hilo JS.
  if (iterations > PASSWORD_HASH_MAX_ITERATIONS) {
    return null;
  }

  if (!HEX_PATTERN.test(saltHex) || !HEX_PATTERN.test(hashHex)) {
    return null;
  }

  return {
    iterations,
    salt: hexToBytes(saltHex),
    hash: hexToBytes(hashHex),
  };
};

/**
 * Comparación en tiempo constante: recorre siempre todos los bytes y no sale
 * en el primero distinto, así el tiempo no revela cuántos bytes coinciden.
 * La longitud no es secreta (la fija el formato), por eso se compara antes.
 */
const constantTimeEqual = (a: Uint8Array, b: Uint8Array): boolean => {
  if (a.length !== b.length) {
    return false;
  }

  let diff = 0;

  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }

  return diff === 0;
};

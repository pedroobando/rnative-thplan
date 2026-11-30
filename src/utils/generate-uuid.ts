/**
 * Generador de identificadores únicos (UUID v4) para las filas de la base de
 * datos.
 *
 * Por qué no `crypto.randomUUID()`: Hermes, el motor de JavaScript de React
 * Native, no define `globalThis.crypto`, así que esa llamada falla con un
 * `ReferenceError` en tiempo de ejecución. Este generador es JavaScript puro:
 * funciona igual en la app, en Node (drizzle-kit) y en web.
 *
 * La entropía usa `crypto.getRandomValues()` cuando está disponible (Node y
 * web) y cae a `Math.random()` en Hermes. Los ids son claves primarias de una
 * base de datos local: necesitan unicidad, no secreto.
 */

/** Lee un byte aleatorio de 0 a 255. */
const randomByte = (): number => {
  const cryptoApi = (globalThis as { crypto?: { getRandomValues?: (array: Uint8Array) => Uint8Array } })
    .crypto;

  if (cryptoApi?.getRandomValues) {
    const buffer = new Uint8Array(1);
    cryptoApi.getRandomValues(buffer);
    return buffer[0];
  }

  return Math.floor(Math.random() * 256);
};

/** Genera un UUID v4 en formato canónico (8-4-4-4-12). */
export const generateUuid = (): string => {
  const bytes = Array.from({ length: 16 }, () => randomByte());

  // La versión (4) y la variante (RFC 4122) son fijas para un UUID v4.
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = bytes.map((byte) => byte.toString(16).padStart(2, '0'));

  return [
    hex.slice(0, 4).join(''),
    hex.slice(4, 6).join(''),
    hex.slice(6, 8).join(''),
    hex.slice(8, 10).join(''),
    hex.slice(10, 16).join(''),
  ].join('-');
};

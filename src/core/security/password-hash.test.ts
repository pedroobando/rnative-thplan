import { describe, expect, test } from 'bun:test';

import { hashPassword, PASSWORD_HASH_ITERATIONS, verifyPassword } from './password-hash';

// Salt fijo solo para los tests: en producción siempre es aleatorio.
const SALT = new Uint8Array(16).fill(7);
const OTHER_SALT = new Uint8Array(16).fill(9);

describe('hashPassword / verifyPassword', () => {
  test('verifica la contraseña correcta', () => {
    const stored = hashPassword('contraseña-segura', SALT);

    expect(verifyPassword('contraseña-segura', stored)).toBe(true);
  });

  test('rechaza una contraseña incorrecta', () => {
    const stored = hashPassword('contraseña-segura', SALT);

    expect(verifyPassword('contraseña-insegura', stored)).toBe(false);
  });

  test('no guarda la contraseña en claro', () => {
    const stored = hashPassword('contraseña-segura', SALT);

    expect(stored.includes('contraseña-segura')).toBe(false);
  });

  test('guarda el formato pbkdf2_sha256$<iteraciones>$<salt>$<hash>', () => {
    const [algorithm, iterations, salt, hash] = hashPassword('abcdefgh', SALT).split('$');

    expect(algorithm).toBe('pbkdf2_sha256');
    expect(iterations).toBe(String(PASSWORD_HASH_ITERATIONS));
    expect(salt).toBe('07'.repeat(16));
    expect(hash).toHaveLength(64);
  });

  test('dos hashes de la misma contraseña difieren si el salt difiere', () => {
    const first = hashPassword('misma-contraseña', SALT);
    const second = hashPassword('misma-contraseña', OTHER_SALT);

    expect(first).not.toBe(second);
    expect(verifyPassword('misma-contraseña', first)).toBe(true);
    expect(verifyPassword('misma-contraseña', second)).toBe(true);
  });
});

describe('verifyPassword con formato inválido', () => {
  const invalid = [
    '',
    'texto-plano',
    'sha256$100000$00$00',
    'pbkdf2_sha256$abc$00$00',
    'pbkdf2_sha256$0$00$00',
    'pbkdf2_sha256$100000$zz$00',
    'pbkdf2_sha256$100000$00',
    'pbkdf2_sha256$100000$$00',
  ];

  test.each(invalid)('devuelve false para %p', (stored) => {
    expect(verifyPassword('cualquiera', stored)).toBe(false);
  });
});

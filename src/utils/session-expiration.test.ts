import { describe, expect, test } from 'bun:test';

import {
  createSessionRecord,
  isSessionExpired,
  parseSessionRecord,
} from './session-expiration';

const NOW = 1_700_000_000_000;
const TTL = 7 * 24 * 60 * 60 * 1000;

describe('createSessionRecord', () => {
  test('caduca exactamente en ttlMs', () => {
    const record = createSessionRecord('abc', TTL, NOW);

    expect(record.expiresAt).toBe(NOW + TTL);
    expect(isSessionExpired(record, NOW + TTL - 1)).toBe(false);
    expect(isSessionExpired(record, NOW + TTL)).toBe(true);
  });
});

describe('parseSessionRecord', () => {
  test('devuelve el registro cuando la sesión sigue viva', () => {
    const record = createSessionRecord('abc', TTL, NOW);

    expect(parseSessionRecord(JSON.stringify(record), NOW)).toEqual(record);
  });

  test('devuelve null si la sesión caducó', () => {
    const record = createSessionRecord('abc', TTL, NOW);

    expect(parseSessionRecord(JSON.stringify(record), NOW + TTL)).toBeNull();
  });

  test('devuelve null con un token antiguo en hexadecimal plano', () => {
    expect(parseSessionRecord('a1b2c3d4', NOW)).toBeNull();
  });

  test('devuelve null con valores vacíos o corruptos', () => {
    expect(parseSessionRecord(null, NOW)).toBeNull();
    expect(parseSessionRecord('', NOW)).toBeNull();
    expect(parseSessionRecord('no es json', NOW)).toBeNull();
    expect(parseSessionRecord(JSON.stringify({ token: '', expiresAt: NOW + TTL }), NOW)).toBeNull();
    expect(parseSessionRecord(JSON.stringify({ token: 'abc' }), NOW)).toBeNull();
  });
});

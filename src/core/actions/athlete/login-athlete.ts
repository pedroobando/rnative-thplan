import { verifyPassword } from '@/core/security';
import { tryCatchSync } from '@/utils';

import { readAthleteRow, toProfile } from './athlete-row';
import { AthleteNotFoundError, InvalidCredentialsError } from './errors';
import type { AthleteProfile } from './types';
import { validateEmail } from './validation';

/**
 * Comprueba email y contraseña contra el único atleta del dispositivo.
 *
 * Distingue "no hay atleta" (`AthleteNotFoundError`) de "credenciales
 * incorrectas" (`InvalidCredentialsError`). La UI de login debe mostrar el
 * mismo mensaje para ambos.
 *
 * Siempre se ejecuta `verifyPassword`, incluso si el email no coincide: así el
 * tiempo de respuesta no revela si el email es el correcto.
 */
export const loginAthlete = (email: string, password: string): AthleteProfile => {
  const row = readAthleteRow();

  if (!row) {
    throw new AthleteNotFoundError();
  }

  // Un email mal formado no puede coincidir con el guardado, pero validar aquí
  // evita comparar basura; si falla, es credencial incorrecta, no error de campo.
  const [validEmail] = tryCatchSync(() => validateEmail(email));
  const normalizedEmail = validEmail ?? '';

  const emailMatches = normalizedEmail === row.email;
  const passwordMatches = verifyPassword(password, row.passwordHash);

  if (!emailMatches || !passwordMatches) {
    throw new InvalidCredentialsError();
  }

  return toProfile(row);
};

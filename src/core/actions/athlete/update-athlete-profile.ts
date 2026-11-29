import { eq } from 'drizzle-orm';

import { db } from '@/core/db/connections/client';
import { athlete } from '@/core/db/schemas';

import { ATHLETE_ID, nowExpression, readAthleteRow, toProfile } from './athlete-row';
import { removeAvatarImage } from './avatar';
import { AthleteNotFoundError } from './errors';
import type { AthleteProfile, UpdateAthleteProfileInput } from './types';
import {
  validateAvatarUri,
  validateBirthDate,
  validateEmail,
  validateFullName,
  validateGoal,
  validateHeightCm,
  validateNotes,
  validatePhone,
  validateSex,
  validateWeightKg,
} from './validation';

/**
 * Actualiza los datos editables del perfil. No toca la contraseña: cambiarla
 * requeriría la anterior y es una acción aparte.
 */
export const updateAthleteProfile = (input: UpdateAthleteProfileInput): AthleteProfile => {
  const previousRow = readAthleteRow();

  if (!previousRow) {
    throw new AthleteNotFoundError();
  }

  const fullName = validateFullName(input.fullName);
  const email = validateEmail(input.email);
  const phone = validatePhone(input.phone);
  const birthDate = validateBirthDate(input.birthDate);
  const sex = validateSex(input.sex);
  const heightCm = validateHeightCm(input.heightCm);
  const weightKg = validateWeightKg(input.weightKg);
  const goal = validateGoal(input.goal);
  const avatarUri = validateAvatarUri(input.avatarUri);
  const notes = validateNotes(input.notes);

  db.update(athlete)
    .set({
      fullName,
      email,
      phone,
      birthDate,
      sex,
      heightCm,
      weightKg,
      goal,
      avatarUri,
      notes,
      updatedAt: nowExpression,
    })
    .where(eq(athlete.id, ATHLETE_ID))
    .run();

  const row = readAthleteRow();

  if (!row) {
    throw new AthleteNotFoundError();
  }

  // El avatar anterior se borra SOLO después de guardar con éxito: borrarlo
  // antes dejaría la BD apuntando a un archivo que ya no existe.
  if (previousRow.avatarUri && previousRow.avatarUri !== avatarUri) {
    removeAvatarImage(previousRow.avatarUri);
  }

  return toProfile(row);
};

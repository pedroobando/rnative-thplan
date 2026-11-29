import { asc, eq } from 'drizzle-orm';

import { db } from '@/core/db/connections/client';
import { workoutBlocks, workoutDays } from '@/core/db/schemas';
import type { PlanDay } from '@/core/actions/weeks/types';

/**
 * Lee un día de entrenamiento con sus bloques (y el tipo de ejercicio de cada
 * uno). Devuelve null si el id no existe.
 *
 * Igual que `getWeeksPlan`, la consulta es síncrona (`.sync()`) y el orden de
 * los bloques se fuerza en la query y en memoria.
 */
export const getWorkoutDay = (dayId: string): PlanDay | null => {
  const day = db.query.workoutDays
    .findFirst({
      where: eq(workoutDays.id, dayId),
      with: {
        blocks: {
          orderBy: asc(workoutBlocks.stepOrder),
          with: { exerciseType: true },
        },
      },
    })
    .sync();

  if (!day) {
    return null;
  }

  return {
    ...day,
    blocks: [...day.blocks].sort((a, b) => a.stepOrder - b.stepOrder),
  };
};

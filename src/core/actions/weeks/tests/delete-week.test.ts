import { describe, expect, test } from 'bun:test';

import { tryCatchSync } from '@/utils';

import { WeekNotFoundError } from '../errors';

import { createWeek, deleteWeek, findWeekById } from './actions-under-test';
import {
  countRows,
  resetTestDatabase,
  seedExerciseType,
  seedWeek,
  seedWorkoutBlock,
  seedWorkoutDay,
} from './test-database';

describe('deleteWeek', () => {
  test('borra la semana', () => {
    resetTestDatabase();

    const created = createWeek({
      name: 'Semana 2',
      startDate: '2026-11-09',
      endDate: '2026-11-15',
    });

    deleteWeek(created.id);

    expect(findWeekById(created.id)).toBeNull();
  });

  test('borra en cascada los días y los bloques', () => {
    resetTestDatabase();

    seedExerciseType('ex-1');
    seedWeek('week-1');
    seedWorkoutDay('day-1', 'week-1');
    seedWorkoutBlock('block-1', 'day-1', 'ex-1');

    deleteWeek('week-1');

    expect(countRows('workout_days')).toBe(0);
    expect(countRows('workout_blocks')).toBe(0);
  });

  test('falla si el id no existe', () => {
    resetTestDatabase();

    const [, error] = tryCatchSync(() => deleteWeek('no-existe'));

    expect(error).toBeInstanceOf(WeekNotFoundError);
  });
});

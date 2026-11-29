import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  AthleteNotFoundError,
  AthleteValidationError,
  type UpdateAthleteProfileInput,
} from '@/core/actions';
import { useAuth } from '@/hooks/use-auth';

import { GENERIC_ERROR_MESSAGE } from './error-feedback';
import type { AthleteFieldErrors } from './use-register-athlete';

export type UseAthleteProfileResult = {
  /** Valores actuales del perfil, para precargar el formulario de edición. */
  initialValues: UpdateAthleteProfileInput;
  save: (values: UpdateAthleteProfileInput) => void;
  saving: boolean;
  error: string | null;
  fieldErrors: AthleteFieldErrors;
};

/** Edición del perfil del atleta en sesión. */
export function useAthleteProfile(): UseAthleteProfileResult {
  const { athlete, updateProfile } = useAuth();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<AthleteFieldErrors>({});

  const initialValues = useMemo<UpdateAthleteProfileInput>(
    () => ({
      fullName: athlete?.fullName ?? '',
      email: athlete?.email ?? '',
      phone: athlete?.phone ?? '',
      birthDate: athlete?.birthDate ?? null,
      sex: athlete?.sex ?? null,
      heightCm: athlete?.heightCm ?? null,
      weightKg: athlete?.weightKg ?? null,
      goal: athlete?.goal ?? null,
      avatarUri: athlete?.avatarUri ?? null,
      notes: athlete?.notes ?? null,
    }),
    [athlete],
  );

  // El guardado escribe en SQLite: se aplaza un tick para que se vea el estado
  // de guardado. El timer se cancela si la pantalla se desmonta antes.
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    },
    [],
  );

  const save = useCallback(
    (values: UpdateAthleteProfileInput) => {
      setSaving(true);
      setError(null);
      setFieldErrors({});

      timerRef.current = setTimeout(() => {
        timerRef.current = null;

        try {
          updateProfile(values);
        } catch (cause) {
          if (cause instanceof AthleteValidationError) {
            setFieldErrors({ [cause.field]: cause.message });
          } else if (cause instanceof AthleteNotFoundError) {
            setError(cause.message);
          } else {
            // Error interno: no se muestra su mensaje en crudo.
            setError(GENERIC_ERROR_MESSAGE);
          }
        } finally {
          setSaving(false);
        }
      }, 0);
    },
    [updateProfile],
  );

  return { initialValues, save, saving, error, fieldErrors };
}

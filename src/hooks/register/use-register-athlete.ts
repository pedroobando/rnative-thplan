import { useCallback, useEffect, useRef, useState } from 'react';

import {
  type AthleteField,
  AthleteAlreadyExistsError,
  AthleteValidationError,
  type RegisterAthleteInput,
} from '@/core/actions';
import { tryCatchSync } from '@/utils';
import { useAuth } from '@/hooks/shared/use-auth';

import { GENERIC_ERROR_MESSAGE } from '@/constants/error-messages';

export type AthleteFieldErrors = Partial<Record<AthleteField, string>>;

export type UseRegisterAthleteResult = {
  submit: (values: RegisterAthleteInput) => void;
  submitting: boolean;
  /** Error general (p. ej. ya existe un atleta). */
  error: string | null;
  /** Error por campo, para marcar el input concreto. */
  fieldErrors: AthleteFieldErrors;
};

/** Alta del atleta. Traduce los errores de validación a errores por campo. */
export const useRegisterAthlete = (): UseRegisterAthleteResult => {
  const { register } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<AthleteFieldErrors>({});

  // El alta hashea la contraseña, que es un trabajo bloqueante: se aplaza un
  // tick para que se vea el estado de envío. El timer se cancela al desmontar.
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

  const submit = useCallback(
    (values: RegisterAthleteInput) => {
      setSubmitting(true);
      setError(null);
      setFieldErrors({});

      timerRef.current = setTimeout(() => {
        timerRef.current = null;

        const [, cause] = tryCatchSync(() => {
          register(values);
        });

        if (cause instanceof AthleteValidationError) {
          setFieldErrors({ [cause.field]: cause.message });
        } else if (cause instanceof AthleteAlreadyExistsError) {
          setError(cause.message);
        } else if (cause) {
          // Error interno: no se muestra su mensaje en crudo.
          setError(GENERIC_ERROR_MESSAGE);
        }

        setSubmitting(false);
      }, 0);
    },
    [register],
  );

  return { submit, submitting, error, fieldErrors };
};

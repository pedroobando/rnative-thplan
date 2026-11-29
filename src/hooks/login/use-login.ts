import { useCallback, useEffect, useRef, useState } from 'react';

import { AthleteNotFoundError, InvalidCredentialsError } from '@/core/actions';
import { tryCatchSync } from '@/utils';
import { useAuth } from '@/hooks/shared/use-auth';

import { GENERIC_ERROR_MESSAGE } from '@/constants/error-messages';

/**
 * Mensaje único para "no hay atleta" y "credenciales incorrectas": así la UI
 * no revela qué parte falló.
 */
export const LOGIN_ERROR_MESSAGE = 'Email o contraseña incorrectos.';

export type UseLoginResult = {
  /** Intenta abrir sesión. Al tener éxito, el gate de rutas redirige solo. */
  submit: (email: string, password: string) => void;
  submitting: boolean;
  error: string | null;
};

/** Formulario de login. No navega: el cambio de `status` dispara la redirección. */
export const useLogin = (): UseLoginResult => {
  const { signIn } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // El trabajo real es síncrono (el hash es bloqueante), así que se aplaza un
  // tick para que el render muestre primero el estado de envío. El timer se
  // guarda para poder cancelarlo si la pantalla se desmonta antes.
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
    (email: string, password: string) => {
      setSubmitting(true);
      setError(null);

      timerRef.current = setTimeout(() => {
        timerRef.current = null;

        const [, cause] = tryCatchSync(() => {
          signIn(email, password);
        });

        if (cause instanceof InvalidCredentialsError || cause instanceof AthleteNotFoundError) {
          setError(LOGIN_ERROR_MESSAGE);
        } else if (cause) {
          // Error interno: no se muestra su mensaje en crudo.
          setError(GENERIC_ERROR_MESSAGE);
        }

        setSubmitting(false);
      }, 0);
    },
    [signIn],
  );

  return { submit, submitting, error };
};

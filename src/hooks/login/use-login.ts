import { useCallback, useEffect, useRef, useState } from 'react';

import { AthleteNotFoundError, InvalidCredentialsError } from '@/core/actions';
import { tryCatchSync } from '@/utils';
import { useAuth } from '@/hooks/shared/use-auth';

import { GENERIC_ERROR_MESSAGE, LOGIN_ERROR_MESSAGE } from '@/constants/error-messages';

export type UseLoginResult = {
  /** Email introducido por el usuario. */
  email: string;
  /** Contraseña introducida por el usuario. */
  password: string;
  /** Cambia el email del formulario. */
  setEmail: (email: string) => void;
  /** Cambia la contraseña del formulario. */
  setPassword: (password: string) => void;
  /** Intenta abrir sesión con los valores del formulario. */
  submit: () => void;
  submitting: boolean;
  error: string | null;
};

/** Formulario de login. No navega: el cambio de `status` dispara la redirección. */
export const useLogin = (): UseLoginResult => {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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

  const submit = useCallback(() => {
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
  }, [email, password, signIn]);

  return { email, password, setEmail, setPassword, submit, submitting, error };
};

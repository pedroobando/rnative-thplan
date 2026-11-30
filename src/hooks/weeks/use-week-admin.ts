import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import {
  createWeek,
  deleteWeek,
  type Week,
  WeekNotFoundError,
  WeekValidationError,
  getWeeks,
  updateWeek,
} from '@/core/actions';
import { GENERIC_ERROR_MESSAGE } from '@/constants/error-messages';
import { useWeeksStore } from '@/store';
import { toLocalIsoDate, tryCatchSync } from '@/utils';

/** Errores por campo que devuelve la capa de acciones. */
export type WeekFieldErrors = Partial<
  Record<'name' | 'note' | 'startDate' | 'endDate', string>
>;

/** Valores del formulario de alta/edición de una semana. */
export type WeekFormValues = {
  name: string;
  note: string;
  /** Fecha de inicio en ISO corto ('2026-11-09'). */
  startDate: string;
  /** Fecha de fin en ISO corto ('2026-11-09'). */
  endDate: string;
};

/** Modo del formulario: alta, edición o cerrado. */
export type WeekFormMode = 'create' | 'edit' | null;

export type UseWeekAdminResult = {
  /** Semanas del plan, de la más reciente a la más antigua. */
  weeks: Week[];
  /**
   * Id de la semana elegida para editar sus días (la de la pestaña "Días").
   * Vive en el store para que se conserve al cambiar de pestaña.
   */
  selectedWeekId: string | null;
  /** Elige la semana cuyos días se editan en la pestaña "Días". */
  selectWeek: (weekId: string) => void;
  /** true mientras se lee la lista. */
  loading: boolean;
  /** Mensaje del último error de lectura, o null si no hay error. */
  error: string | null;
  /** Vuelve a leer la lista. */
  reload: () => void;
  /** true mientras se guarda o se borra. */
  submitting: boolean;
  /** Error general de la última operación (no ligado a un campo). */
  operationError: string | null;
  /** Errores por campo de la última operación. */
  fieldErrors: WeekFieldErrors;
  /** Modo del formulario: 'create', 'edit' o null si está cerrado. */
  formMode: WeekFormMode;
  /** Id de la semana en edición, o null si el formulario está en alta. */
  editingId: string | null;
  /** Valores actuales del formulario. */
  values: WeekFormValues;
  /** Cambia los valores del formulario. */
  setValues: (values: WeekFormValues) => void;
  /** Abre el formulario en modo alta. */
  openCreate: () => void;
  /** Abre el formulario en modo edición con los datos de la semana indicada. */
  openEdit: (week: Week) => void;
  /** Cierra el formulario (sin guardar) y limpia los errores. */
  closeForm: () => void;
  /** Guarda el formulario: crea o actualiza según el modo. */
  submitForm: () => Promise<void>;
  /** Borra una semana. Resuelve a true si se borró. */
  remove: (id: string) => Promise<boolean>;
  /** Limpia los errores de la última operación. */
  clearErrors: () => void;
};

/** Resultado tipado de una operación: nunca lanza. */
type OperationResult<T> = { ok: true; value: T } | { ok: false; error: unknown };

/** Días que dura una semana (de lunes a domingo). */
const WEEK_DAYS = 7;

/** Fecha de hoy en ISO corto. */
const today = (): string => toLocalIsoDate(new Date());

/** Fecha de hoy + N días, en ISO corto. */
const todayPlus = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + days);

  return toLocalIsoDate(date);
};

/** Valores iniciales del formulario: la semana que empieza hoy. */
const defaultValues = (): WeekFormValues => ({
  name: '',
  note: '',
  startDate: today(),
  endDate: todayPlus(WEEK_DAYS - 1),
});

/** Convierte los valores del formulario en la entrada de la capa de acciones. */
const toInput = (values: WeekFormValues) => ({
  name: values.name,
  // La nota vacía se guarda como null: en la base de datos no hay diferencia
  // entre "" y null, pero así el listado no muestra un hueco.
  note: values.note.trim() === '' ? null : values.note,
  startDate: values.startDate,
  endDate: values.endDate,
});

/** Orden del listado: de la más reciente a la más antigua. */
const byStartDateDesc = (a: Week, b: Week): number => {
  if (a.startDate !== b.startDate) {
    return a.startDate < b.startDate ? 1 : -1;
  }

  return a.endDate < b.endDate ? 1 : -1;
};

/**
 * Gestión de las semanas (microciclos): listado, alta, edición y borrado.
 *
 * Es el estado de la pantalla de la pestaña "Semana": el listado y el
 * formulario viven aquí con `useState`, así que no hace falta un store. La
 * lectura se repite al enfocar la pantalla para que una semana creada o
 * editada aparezca al volver.
 */
export const useWeekAdmin = (): UseWeekAdminResult => {
  const [weeks, setWeeks] = useState<Week[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [operationError, setOperationError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<WeekFieldErrors>({});

  const [formMode, setFormMode] = useState<WeekFormMode>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [values, setValues] = useState<WeekFormValues>(defaultValues);

  // La semana elegida para editar sus días: vive en el store (así se conserva
  // al cambiar de pestaña y la elige la pantalla de la pestaña "Días").
  const selectedWeekId = useWeeksStore((state) => state.selectedWeekId);
  const selectWeek = useWeeksStore((state) => state.selectWeek);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);

    const [data, cause] = tryCatchSync<Week[], unknown>(() => getWeeks());

    if (cause) {
      setWeeks([]);
      setError(cause instanceof Error ? cause.message : 'Error desconocido.');
      setLoading(false);
      return;
    }

    setWeeks(data ?? []);
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      // Se aplaza un tick: el primer render muestra el estado de carga y no
      // hay un setState síncrono dentro del efecto.
      const timer = setTimeout(() => {
        load();
      }, 0);

      return () => clearTimeout(timer);
    }, [load]),
  );

  // Los timers se cancelan al desmontar para no escribir en un estado que ya
  // no existe.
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

  const clearErrors = useCallback(() => {
    setOperationError(null);
    setFieldErrors({});
  }, []);

  /** Aplica el error de una operación: por campo si es de dominio, genérico si no. */
  const applyError = useCallback((cause: unknown) => {
    if (cause instanceof WeekValidationError) {
      setFieldErrors({ [cause.field]: cause.message });
      return;
    }

    if (cause instanceof WeekNotFoundError) {
      setOperationError(cause.message);
      return;
    }

    // Error interno (SQLite, etc.): no se muestra su mensaje en crudo.
    setOperationError(GENERIC_ERROR_MESSAGE);
  }, []);

  /**
   * Ejecuta una operación tras un tick (el guardado bloquea) y resuelve a
   * `true` solo si la operación fue bien.
   */
  const run = useCallback(
    (operation: () => OperationResult<unknown>) =>
      new Promise<boolean>((resolve) => {
        setSubmitting(true);
        setOperationError(null);
        setFieldErrors({});

        timerRef.current = setTimeout(() => {
          timerRef.current = null;

          const result = operation();

          if (!result.ok) {
            applyError(result.error);
          }

          setSubmitting(false);
          resolve(result.ok);
        }, 0);
      }),
    [applyError],
  );

  const openCreate = useCallback(() => {
    clearErrors();
    setEditingId(null);
    setValues(defaultValues());
    setFormMode('create');
  }, [clearErrors]);

  const openEdit = useCallback(
    (week: Week) => {
      clearErrors();
      setEditingId(week.id);
      setValues({
        name: week.name,
        note: week.note ?? '',
        startDate: week.startDate,
        endDate: week.endDate,
      });
      setFormMode('edit');
    },
    [clearErrors],
  );

  const closeForm = useCallback(() => {
    if (submitting) {
      return;
    }

    clearErrors();
    setFormMode(null);
    setEditingId(null);
    setValues(defaultValues());
  }, [clearErrors, submitting]);

  const submitForm = useCallback(async () => {
    const operation =
      formMode === 'edit' && editingId
        ? run((): OperationResult<Week> => {
            const [updated, cause] = tryCatchSync<Week, unknown>(() =>
              updateWeek(editingId, toInput(values)),
            );

            if (cause || !updated) {
              return {
                ok: false,
                error: cause ?? new Error('No se pudo guardar la semana.'),
              };
            }

            setWeeks((prev) =>
              [...prev.map((week) => (week.id === updated.id ? updated : week))].sort(
                byStartDateDesc,
              ),
            );

            return { ok: true, value: updated };
          })
        : run((): OperationResult<Week> => {
            const [created, cause] = tryCatchSync<Week, unknown>(() =>
              createWeek(toInput(values)),
            );

            if (cause || !created) {
              return {
                ok: false,
                error: cause ?? new Error('No se pudo crear la semana.'),
              };
            }

            setWeeks((prev) => [...prev, created].sort(byStartDateDesc));

            return { ok: true, value: created };
          });

    const saved = await operation;

    if (saved) {
      closeForm();
    }
  }, [closeForm, editingId, formMode, run, values]);

  const remove = useCallback(
    (id: string) =>
      run((): OperationResult<null> => {
        const [, cause] = tryCatchSync<void, unknown>(() => deleteWeek(id));

        if (cause) {
          return { ok: false, error: cause };
        }

        setWeeks((prev) => prev.filter((week) => week.id !== id));

        return { ok: true, value: null };
      }),
    [run],
  );

  return {
    weeks,
    selectedWeekId,
    selectWeek,
    loading,
    error,
    reload: load,
    submitting,
    operationError,
    fieldErrors,
    formMode,
    editingId,
    values,
    setValues,
    openCreate,
    openEdit,
    closeForm,
    submitForm,
    remove,
    clearErrors,
  };
};

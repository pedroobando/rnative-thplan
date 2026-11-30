import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import {
  createExerciseType,
  deleteExerciseType,
  type ExerciseType,
  type ExerciseTypeField,
  ExerciseTypeInUseError,
  ExerciseTypeNameAlreadyExistsError,
  ExerciseTypeNotFoundError,
  ExerciseTypeValidationError,
  getExerciseTypes,
  updateExerciseType,
} from '@/core/actions';
import { GENERIC_ERROR_MESSAGE } from '@/constants/error-messages';
import { tryCatchSync } from '@/utils';

/** Errores por campo que devuelve la capa de acciones. */
export type ExerciseTypeFieldErrors = Partial<Record<ExerciseTypeField, string>>;

/** Valores del formulario de alta/edición, tal y como los escribe el usuario. */
export type ExerciseTypeFormValues = {
  name: string;
  hasBreak: boolean;
  displayTemplate: string;
};

/** Tipo de fila del catálogo, reexportado para las pantallas. */
export type { ExerciseType };

/** Modo del formulario: alta, edición o cerrado. */
export type ExerciseTypeFormMode = 'create' | 'edit' | null;

/** Valores vacíos del formulario (alta o tras cerrar). */
const EMPTY_VALUES: ExerciseTypeFormValues = {
  name: '',
  hasBreak: false,
  displayTemplate: '',
};

export type UseExerciseTypesResult = {
  /** Tipos de ejercicio del catálogo, ordenados por nombre. */
  items: ExerciseType[];
  /** true mientras se lee el catálogo. */
  loading: boolean;
  /** Mensaje del último error de lectura, o null si no hay error. */
  error: string | null;
  /** Vuelve a leer el catálogo. */
  reload: () => void;
  /** Crea un tipo de ejercicio. Resuelve a true si se guardó. */
  create: (values: ExerciseTypeFormValues) => Promise<boolean>;
  /** Edita un tipo de ejercicio. Resuelve a true si se guardó. */
  update: (id: string, values: ExerciseTypeFormValues) => Promise<boolean>;
  /** Borra un tipo de ejercicio. Resuelve a true si se borró. */
  remove: (id: string) => Promise<boolean>;
  /** true mientras se guarda o se borra. */
  submitting: boolean;
  /** Error general de la última operación (no ligado a un campo). */
  operationError: string | null;
  /** Errores por campo de la última operación. */
  fieldErrors: ExerciseTypeFieldErrors;
  /** Limpia los errores de la última operación. */
  clearErrors: () => void;
  /** Modo del formulario: 'create', 'edit' o null si está cerrado. */
  formMode: ExerciseTypeFormMode;
  /** Id del tipo de ejercicio en edición, o null si el formulario está en alta. */
  editingId: string | null;
  /** Valores actuales del formulario. */
  values: ExerciseTypeFormValues;
  /** Cambia los valores del formulario. */
  setValues: (values: ExerciseTypeFormValues) => void;
  /** Abre el formulario en modo alta. */
  openCreate: () => void;
  /** Abre el formulario en modo edición con los datos del tipo indicado. */
  openEdit: (item: ExerciseType) => void;
  /** Cierra el formulario (sin guardar) y limpia los errores. */
  closeForm: () => void;
  /** Guarda el formulario: crea o actualiza según el modo. */
  submitForm: () => Promise<void>;
};

/** Resultado tipado de una operación del catálogo: nunca lanza. */
type OperationResult<T> = { ok: true; value: T } | { ok: false; error: unknown };

/** Convierte los valores del formulario en la entrada de la capa de acciones. */
const toInput = (values: ExerciseTypeFormValues) => ({
  name: values.name,
  hasBreak: values.hasBreak,
  // La plantilla vacía se guarda como null: en la base de datos no hay
  // diferencia entre "" y null, pero así el listado no muestra un hueco.
  displayTemplate: values.displayTemplate.trim() === '' ? null : values.displayTemplate,
});

/** Ordena el catálogo por nombre (sin distinguir mayúsculas). */
const byName = (a: ExerciseType, b: ExerciseType): number =>
  a.name.localeCompare(b.name, 'es', { sensitivity: 'base' });

/**
 * Catálogo de tipos de ejercicio: lectura, alta, edición y borrado.
 *
 * El estado (`items`, `loading`, `error`) vive en este hook con `useState`; solo
 * lo usa la pantalla de tipos de ejercicio, así que no hace falta un store global.
 * El hook llama directamente a `core/actions`, decide cuándo leer (al enfocar la
 * pantalla) y traduce los errores de dominio a errores por campo para que el
 * formulario pueda marcarlos.
 */
export const useExerciseTypes = (): UseExerciseTypesResult => {
  const [items, setItems] = useState<ExerciseType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [operationError, setOperationError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ExerciseTypeFieldErrors>({});

  // Estado del formulario de alta/edición: vive en el hook (no en la
  // pantalla) para que la pantalla solo pinte y la lógica quede en un sitio.
  const [formMode, setFormMode] = useState<ExerciseTypeFormMode>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [values, setValues] = useState<ExerciseTypeFormValues>(EMPTY_VALUES);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);

    const [data, cause] = tryCatchSync<ExerciseType[], unknown>(() => getExerciseTypes());

    if (cause) {
      setItems([]);
      setError(cause instanceof Error ? cause.message : 'Error desconocido.');
      setLoading(false);
      return;
    }

    setItems([...(data ?? [])].sort(byName));
    setLoading(false);
  }, []);

  // La lectura se hace al enfocar la pantalla: si el catálogo cambia en la
  // base de datos, la lista se actualiza al volver sin reiniciar la app.
  useFocusEffect(
    useCallback(() => {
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
    if (cause instanceof ExerciseTypeValidationError) {
      setFieldErrors({ [cause.field]: cause.message });
      return;
    }

    if (cause instanceof ExerciseTypeNameAlreadyExistsError) {
      setFieldErrors({ name: cause.message });
      return;
    }

    if (
      cause instanceof ExerciseTypeNotFoundError ||
      cause instanceof ExerciseTypeInUseError
    ) {
      setOperationError(cause.message);
      return;
    }

    // Error interno (SQLite, etc.): no se muestra su mensaje en crudo.
    setOperationError(GENERIC_ERROR_MESSAGE);
  }, []);

  /**
   * Ejecuta una operación del catálogo tras un tick (el guardado bloquea) y
   * resuelve a `true` solo si la operación fue bien.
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

  const create = useCallback(
    (values: ExerciseTypeFormValues) =>
      run((): OperationResult<ExerciseType> => {
        const [created, cause] = tryCatchSync<ExerciseType, unknown>(() =>
          createExerciseType(toInput(values)),
        );

        if (cause || !created) {
          return {
            ok: false,
            error: cause ?? new Error('No se pudo crear el tipo de ejercicio.'),
          };
        }

        setItems((prev) => [...prev, created].sort(byName));

        return { ok: true, value: created };
      }),
    [run],
  );

  const update = useCallback(
    (id: string, values: ExerciseTypeFormValues) =>
      run((): OperationResult<ExerciseType> => {
        const [updated, cause] = tryCatchSync<ExerciseType, unknown>(() =>
          updateExerciseType(id, toInput(values)),
        );

        if (cause || !updated) {
          return {
            ok: false,
            error: cause ?? new Error('No se pudo guardar el tipo de ejercicio.'),
          };
        }

        setItems((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)).sort(byName),
        );

        return { ok: true, value: updated };
      }),
    [run],
  );

  const remove = useCallback(
    (id: string) =>
      run((): OperationResult<null> => {
        const [, cause] = tryCatchSync<void, unknown>(() => deleteExerciseType(id));

        if (cause) {
          return { ok: false, error: cause };
        }

        setItems((prev) => prev.filter((item) => item.id !== id));

        return { ok: true, value: null };
      }),
    [run],
  );

  const openCreate = useCallback(() => {
    clearErrors();
    setEditingId(null);
    setValues(EMPTY_VALUES);
    setFormMode('create');
  }, [clearErrors]);

  const openEdit = useCallback(
    (item: ExerciseType) => {
      clearErrors();
      setEditingId(item.id);
      setValues({
        name: item.name,
        hasBreak: item.hasBreak,
        displayTemplate: item.displayTemplate ?? '',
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
    setValues(EMPTY_VALUES);
  }, [clearErrors, submitting]);

  const submitForm = useCallback(async () => {
    if (formMode === 'edit' && editingId) {
      const saved = await update(editingId, values);

      if (saved) {
        closeForm();
      }
      return;
    }

    const created = await create(values);

    if (created) {
      closeForm();
    }
  }, [closeForm, create, editingId, formMode, update, values]);

  return {
    items,
    loading,
    error,
    reload: load,
    create,
    update,
    remove,
    submitting,
    operationError,
    fieldErrors,
    clearErrors,
    formMode,
    editingId,
    values,
    setValues,
    openCreate,
    openEdit,
    closeForm,
    submitForm,
  };
};

import { useCallback, useMemo, useState } from 'react';

import {
  createWorkoutDay,
  deleteWorkoutDay,
  type PlanDay,
  type PlanWeek,
  updateWorkoutDay,
  WeekNotFoundError,
  WorkoutDay,
  WorkoutDayAlreadyExistsError,
  WorkoutDayNotFoundError,
  WorkoutValidationError,
} from '@/core/actions';
import { GENERIC_ERROR_MESSAGE } from '@/constants/error-messages';
import { useWeeksPlan } from '@/hooks/weeks/use-weeks-plan';
import { type DayType, tryCatchSync } from '@/utils';

/** Errores por campo que devuelve la capa de acciones. */
export type DayFieldErrors = Partial<
  Record<'dayOfWeek' | 'workoutDate' | 'dayType' | 'title', string>
>;

/** Valores del formulario de alta/edición de un día de entrenamiento. */
export type DayFormValues = {
  /** 1 (lunes) a 7 (domingo). */
  dayOfWeek: number;
  /** Fecha concreta del entrenamiento en ISO corto ('2026-11-09'), o null. */
  workoutDate: string | null;
  /** 'training', 'rest' o 'race'. */
  dayType: DayType;
  /** Título descriptivo del día. */
  title: string;
};

/** Modo del formulario: alta, edición o cerrado. */
export type DayFormMode = 'create' | 'edit' | null;

export type UseDayAdminResult = {
  /** Semanas del plan (para elegir en cuál se editan los días). */
  weeks: PlanWeek[];
  /** Semana visible (la elegida por el usuario o, por defecto, la más reciente). */
  selectedWeek: PlanWeek | null;
  /** Id de la semana visible. */
  selectedWeekId: string | null;
  /** Cambia la semana visible. */
  selectWeek: (weekId: string) => void;
  /** Días de entrenamiento de la semana visible, ordenados por día de la semana. */
  days: PlanDay[];
  /** true mientras se lee el plan. */
  loading: boolean;
  /** Mensaje del último error de lectura, o null si no hay error. */
  error: string | null;
  /** Vuelve a leer el plan. */
  reload: () => void;
  /** true mientras se guarda o se borra. */
  submitting: boolean;
  /** Error general de la última operación (no ligado a un campo). */
  operationError: string | null;
  /** Errores por campo de la última operación. */
  fieldErrors: DayFieldErrors;
  /** Modo del formulario: 'create', 'edit' o null si está cerrado. */
  formMode: DayFormMode;
  /** Id del día en edición, o null si el formulario está en alta. */
  editingId: string | null;
  /** Valores actuales del formulario. */
  values: DayFormValues;
  /** Cambia los valores del formulario. */
  setValues: (values: DayFormValues) => void;
  /** Abre el formulario en modo alta. */
  openCreate: () => void;
  /** Abre el formulario en modo edición con los datos del día indicado. */
  openEdit: (day: PlanDay) => void;
  /** Cierra el formulario (sin guardar) y limpia los errores. */
  closeForm: () => void;
  /** Guarda el formulario: crea o actualiza según el modo. */
  submitForm: () => Promise<void>;
  /** Borra un día de entrenamiento. Resuelve a true si se borró. */
  remove: (id: string) => Promise<boolean>;
  /** Limpia los errores de la última operación. */
  clearErrors: () => void;
};

/** Resultado tipado de una operación: nunca lanza. */
type OperationResult<T> = { ok: true; value: T } | { ok: false; error: unknown };

/** Días de la semana: de lunes a domingo. */
const WEEK_DAYS = 7;

/** Valores iniciales del formulario: lunes, entrenamiento, sin fecha ni título. */
const defaultValues = (): DayFormValues => ({
  dayOfWeek: 1,
  workoutDate: null,
  dayType: 'training',
  title: '',
});

/**
 * Primer día de la semana libre en la semana visible.
 *
 * Una semana solo puede tener un día por cada día de la semana, así que al
 * crear uno se ofrece el primero que esté libre.
 */
const firstFreeDayOfWeek = (days: PlanDay[]): number => {
  const taken = new Set(days.map((day) => day.dayOfWeek));

  for (let day = 1; day <= WEEK_DAYS; day += 1) {
    if (!taken.has(day)) {
      return day;
    }
  }

  return 1;
};

/**
 * Gestión de los días de entrenamiento de una semana: listado, alta, edición
 * y borrado.
 *
 * Es el estado de la pantalla de la pestaña "Días". El contexto del plan
 * (semanas y semana visible) viene de `useWeeksPlan()`, que lo tiene en el
 * store: así la semana elegida se conserva al cambiar de pestaña y los días
 * que se crean o editan se ven al instante en el plan.
 */
export const useDayAdmin = (): UseDayAdminResult => {
  const {
    weeks,
    selectedWeek,
    selectedWeekId,
    selectWeek,
    loading,
    error,
    reload,
  } = useWeeksPlan();

  const [submitting, setSubmitting] = useState(false);
  const [operationError, setOperationError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<DayFieldErrors>({});

  const [formMode, setFormMode] = useState<DayFormMode>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [values, setValues] = useState<DayFormValues>(defaultValues);

  const days = useMemo(() => selectedWeek?.days ?? [], [selectedWeek]);

  const clearErrors = useCallback(() => {
    setOperationError(null);
    setFieldErrors({});
  }, []);

  /** Aplica el error de una operación: por campo si es de dominio, genérico si no. */
  const applyError = useCallback((cause: unknown) => {
    if (cause instanceof WorkoutValidationError) {
      if (
        cause.field === 'dayOfWeek' ||
        cause.field === 'workoutDate' ||
        cause.field === 'dayType' ||
        cause.field === 'title'
      ) {
        setFieldErrors({ [cause.field]: cause.message });
        return;
      }
    }

    // La semana ya tiene un día para ese día de la semana: el error es del
    // campo que se está editando.
    if (cause instanceof WorkoutDayAlreadyExistsError) {
      setFieldErrors({ dayOfWeek: cause.message });
      return;
    }

    if (cause instanceof WorkoutDayNotFoundError || cause instanceof WeekNotFoundError) {
      setOperationError(cause.message);
      return;
    }

    // Error interno (SQLite, etc.): no se muestra su mensaje en crudo.
    setOperationError(GENERIC_ERROR_MESSAGE);
  }, []);

  /**
   * Ejecuta una operación y resuelve a `true` solo si fue bien.
   *
   * Las acciones son síncronas (el driver de SQLite lo es), pero se envuelven
   * en una promesa para que la pantalla pueda usar el mismo patrón que en el
   * resto de formularios.
   */
  const run = useCallback(
    (operation: () => OperationResult<unknown>) =>
      new Promise<boolean>((resolve) => {
        setSubmitting(true);
        setOperationError(null);
        setFieldErrors({});

        const result = operation();

        if (!result.ok) {
          applyError(result.error);
        }

        setSubmitting(false);
        resolve(result.ok);
      }),
    [applyError],
  );

  const openCreate = useCallback(() => {
    clearErrors();
    setEditingId(null);
    setValues({ ...defaultValues(), dayOfWeek: firstFreeDayOfWeek(days) });
    setFormMode('create');
  }, [clearErrors, days]);

  const openEdit = useCallback(
    (day: PlanDay) => {
      clearErrors();
      setEditingId(day.id);
      setValues({
        dayOfWeek: day.dayOfWeek,
        workoutDate: day.workoutDate,
        dayType: day.dayType,
        title: day.title ?? '',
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
    if (!selectedWeek) {
      setOperationError('Elige una semana antes de crear un día.');
      return;
    }

    const input = {
      dayOfWeek: values.dayOfWeek,
      workoutDate: values.workoutDate,
      dayType: values.dayType,
      // La nota vacía se guarda como null: en la base de datos no hay
      // diferencia entre "" y null, pero así el listado no muestra un hueco.
      title: values.title.trim() === '' ? null : values.title,
    };

    const operation =
      formMode === 'edit' && editingId
        ? run((): OperationResult<WorkoutDay> => {
            const [updated, cause] = tryCatchSync<WorkoutDay, unknown>(() =>
              updateWorkoutDay(editingId, input),
            );

            if (cause || !updated) {
              return {
                ok: false,
                error: cause ?? new Error('No se pudo guardar el día.'),
              };
            }

            return { ok: true, value: updated };
          })
        : run((): OperationResult<WorkoutDay> => {
            const [created, cause] = tryCatchSync<WorkoutDay, unknown>(() =>
              createWorkoutDay({ weekId: selectedWeek.id, ...input }),
            );

            if (cause || !created) {
              return {
                ok: false,
                error: cause ?? new Error('No se pudo crear el día.'),
              };
            }

            return { ok: true, value: created };
          });

    const saved = await operation;

    if (saved) {
      // Se relee el plan para que el día aparezca en la lista (y en el plan).
      reload();
      closeForm();
    }
  }, [closeForm, editingId, formMode, reload, run, selectedWeek, values]);

  const remove = useCallback(
    async (id: string) => {
      const ok = await run((): OperationResult<null> => {
        const [, cause] = tryCatchSync<void, unknown>(() => deleteWorkoutDay(id));

        if (cause) {
          return { ok: false, error: cause };
        }

        return { ok: true, value: null };
      });

      if (ok) {
        // Se relee el plan para que el día desaparezca de la lista.
        reload();
      }

      return ok;
    },
    [reload, run],
  );

  return {
    weeks,
    selectedWeek,
    selectedWeekId,
    selectWeek,
    days,
    loading,
    error,
    reload,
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

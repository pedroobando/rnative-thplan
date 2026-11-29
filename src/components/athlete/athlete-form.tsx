import type { ReactNode } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { AthleteAvatarPicker } from '@/components/athlete/athlete-avatar-picker';
import { ThemedInput } from '@/components/themed/themed-input';
import { ThemedPress } from '@/components/themed/themed-press';
import { ThemedText } from '@/components/themed/themed-text';
import { OptionSelector } from '@/components/ui/option-selector';
import type { AthleteFieldErrors } from '@/hooks';

/** Valores tal y como los escribe el usuario (cadenas; la acción normaliza). */
export type AthleteFormValues = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  birthDate: string;
  sex: string;
  heightCm: string;
  weightKg: string;
  goal: string;
  avatarUri: string | null;
  notes: string;
};

export type AthleteFormProps = {
  /** `register`: pide contraseña. `edit`: no muestra la contraseña. */
  mode: 'register' | 'edit';
  /** Valores iniciales. En edición, los datos actuales del perfil. */
  defaultValues?: Partial<AthleteFormValues>;
  /** Errores por campo que devuelve la acción de validación. */
  fieldErrors?: AthleteFieldErrors;
  /** Error general del formulario (no ligado a un campo). */
  error?: string | null;
  submitting: boolean;
  /** Texto del botón de envío. */
  submitLabel: string;
  onSubmit: (values: AthleteFormValues) => void;
};

const EMPTY_VALUES: AthleteFormValues = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  birthDate: '',
  sex: '',
  heightCm: '',
  weightKg: '',
  goal: '',
  avatarUri: null,
  notes: '',
};

/**
 * Opciones de `sex` con su etiqueta legible.
 *
 * La opción vacía ("Sin especificar") existe porque el campo es opcional: sin
 * ella no se podría volver a dejar el campo en blanco una vez escolhido.
 */
const SEX_OPTIONS = [
  { value: '', label: 'Sin especificar' },
  { value: 'female', label: 'Femenino' },
  { value: 'male', label: 'Masculino' },
  { value: 'other', label: 'Otro' },
  { value: 'prefer_not_to_say', label: 'Prefiero no decirlo' },
];

/** Opciones de `goal` con su etiqueta legible. */
const GOAL_OPTIONS = [
  { value: '', label: 'Sin especificar' },
  { value: 'lose_weight', label: 'Perder peso' },
  { value: 'gain_mass', label: 'Ganar masa' },
  { value: 'endurance', label: 'Resistencia' },
  { value: 'marathon', label: 'Maratón' },
  { value: 'general_health', label: 'Salud general' },
  { value: 'other', label: 'Otro' },
];

/**
 * Encabezado de una sección del formulario.
 *
 * Los campos están agrupados por secciones porque un bloque plano de inputs
 * es difícil de escanear en pantalla estrecha.
 */
const FormSection = ({ title, children }: { title: string; children: ReactNode }) => {
  return (
    <View style={styles.section}>
      <ThemedText type="smallBold">{title}</ThemedText>
      {children}
    </View>
  );
};

/**
 * Formulario de atleta (alta y edición). Es presentacional: no sabe nada de la
 * base de datos ni de la sesión. No hay validación en cliente a propósito: las
 * reglas viven solo en la capa de acciones y llegan como `fieldErrors`.
 */
export const AthleteForm = ({
  mode,
  defaultValues,
  fieldErrors = {},
  error,
  submitting,
  submitLabel,
  onSubmit,
}: AthleteFormProps) => {
  const { control, handleSubmit } = useForm<AthleteFormValues>({
    defaultValues: { ...EMPTY_VALUES, ...defaultValues },
  });

  const isRegister = mode === 'register';

  return (
    <View style={styles.form}>
      <FormSection title="Datos personales">
        <Controller
          control={control}
          name="fullName"
          render={({ field: { onChange, onBlur, value } }) => (
            <ThemedInput
              label="Nombre completo"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              autoComplete="name"
              textContentType="name"
              error={fieldErrors.fullName}
              editable={!submitting}
            />
          )}
        />

        <Controller
          control={control}
          name="sex"
          render={({ field: { onChange, value } }) => (
            <OptionSelector
              label="Sexo"
              options={SEX_OPTIONS}
              value={value}
              onChange={onChange}
              error={fieldErrors.sex}
              disabled={submitting}
            />
          )}
        />

        <Controller
          control={control}
          name="birthDate"
          render={({ field: { onChange, onBlur, value } }) => (
            <ThemedInput
              label="Fecha de nacimiento (opcional)"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder="AAAA-MM-DD"
              keyboardType="numbers-and-punctuation"
              autoCapitalize="none"
              autoCorrect={false}
              helperText="Formato AAAA-MM-DD"
              error={fieldErrors.birthDate}
              editable={!submitting}
            />
          )}
        />
      </FormSection>

      <FormSection title="Contacto">
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <ThemedInput
              label="Email"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              error={fieldErrors.email}
              editable={!submitting}
            />
          )}
        />

        <Controller
          control={control}
          name="phone"
          render={({ field: { onChange, onBlur, value } }) => (
            <ThemedInput
              label="Teléfono"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              keyboardType="phone-pad"
              autoComplete="tel"
              textContentType="telephoneNumber"
              error={fieldErrors.phone}
              editable={!submitting}
            />
          )}
        />
      </FormSection>

      {isRegister ? (
        <FormSection title="Acceso">
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <ThemedInput
                label="Contraseña"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                helperText="Mínimo 8 caracteres"
                error={fieldErrors.password}
                editable={!submitting}
              />
            )}
          />
        </FormSection>
      ) : null}

      <FormSection title="Datos físicos">
        <Controller
          control={control}
          name="heightCm"
          render={({ field: { onChange, onBlur, value } }) => (
            <ThemedInput
              label="Altura (cm)"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder="175"
              keyboardType="number-pad"
              helperText="Opcional"
              error={fieldErrors.heightCm}
              editable={!submitting}
            />
          )}
        />

        <Controller
          control={control}
          name="weightKg"
          render={({ field: { onChange, onBlur, value } }) => (
            <ThemedInput
              label="Peso (kg)"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder="70,5"
              keyboardType="decimal-pad"
              helperText="Opcional"
              error={fieldErrors.weightKg}
              editable={!submitting}
            />
          )}
        />
      </FormSection>

      <FormSection title="Objetivo">
        <Controller
          control={control}
          name="goal"
          render={({ field: { onChange, value } }) => (
            <OptionSelector
              label="Objetivo principal"
              options={GOAL_OPTIONS}
              value={value}
              onChange={onChange}
              error={fieldErrors.goal}
              disabled={submitting}
            />
          )}
        />
      </FormSection>

      <FormSection title="Avatar y notas">
        <Controller
          control={control}
          name="avatarUri"
          render={({ field: { onChange, value } }) => (
            <AthleteAvatarPicker
              value={value}
              onChange={onChange}
              error={fieldErrors.avatarUri}
              disabled={submitting}
            />
          )}
        />

        <Controller
          control={control}
          name="notes"
          render={({ field: { onChange, onBlur, value } }) => (
            <ThemedInput
              label="Notas (opcional)"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder="Lesiones, preferencias, contexto..."
              multiline
              numberOfLines={4}
              style={styles.multiline}
              error={fieldErrors.notes}
              editable={!submitting}
            />
          )}
        />
      </FormSection>

      {error ? (
        <ThemedText type="small" themeColor="danger" accessibilityRole="alert">
          {error}
        </ThemedText>
      ) : null}

      <ThemedPress
        type="primary"
        onPress={() => void handleSubmit(onSubmit)()}
        disabled={submitting}
        accessibilityRole="button"
        accessibilityLabel={submitLabel}
        accessibilityState={{ disabled: submitting, busy: submitting }}>
        {/* Sin color explícito: `ThemedPress` da el color que contrasta con
            el relleno `primary` (el token `background` no se lee en oscuro). */}
        <ThemedText type="semiBold">{submitting ? 'Guardando…' : submitLabel}</ThemedText>
      </ThemedPress>
    </View>
  );
};

const styles = StyleSheet.create({
  form: {
    gap: 20,
  },
  section: {
    gap: 12,
  },
  multiline: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
});

import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';

import { AthleteForm, ThemedText, ThemedView } from '@/components';
import { useRegisterAthlete } from '@/hooks';

export default function RegisterScreen() {
  const { submit, submitting, error, fieldErrors } = useRegisterAthlete();

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ThemedView style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ThemedText type="title">Crear tu perfil</ThemedText>
          <ThemedText type="small" style={styles.muted}>
            Este dispositivo tendrá un único perfil de atleta. Todos los campos salvo el
            nombre, el email, el teléfono y la contraseña son opcionales.
          </ThemedText>

          <AthleteForm
            mode="register"
            submitting={submitting}
            error={error}
            fieldErrors={fieldErrors}
            submitLabel="Crear perfil"
            onSubmit={(values) =>
              submit({
                fullName: values.fullName,
                email: values.email,
                phone: values.phone,
                password: values.password,
                birthDate: values.birthDate.trim() || null,
                sex: values.sex || null,
                heightCm: values.heightCm.trim() || null,
                weightKg: values.weightKg.trim() || null,
                goal: values.goal || null,
                avatarUri: values.avatarUri,
                notes: values.notes.trim() || null,
              })
            }
          />
        </ScrollView>
      </ThemedView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: 24,
    gap: 16,
  },
  muted: {
    opacity: 0.7,
  },
});

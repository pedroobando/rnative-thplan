import { ScrollView, StyleSheet } from 'react-native';

import { AthleteForm, ThemedPress, ThemedText, ThemedView } from '@/components';
import { useAthleteProfile, useAuth } from '@/hooks';

export default function ProfileScreen() {
  const { initialValues, save, saving, error, fieldErrors } = useAthleteProfile();
  const { signOut } = useAuth();

  return (
    <ThemedView style={styles.flex}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ThemedText type="subtitle">Mi perfil</ThemedText>
        <ThemedText type="small" style={styles.muted}>
          La contraseña no se cambia desde aquí.
        </ThemedText>

        <AthleteForm
          mode="edit"
          defaultValues={{
            fullName: initialValues.fullName,
            email: initialValues.email,
            phone: initialValues.phone,
            birthDate: initialValues.birthDate ?? '',
            sex: initialValues.sex ?? '',
            heightCm: initialValues.heightCm === null ? '' : String(initialValues.heightCm),
            weightKg: initialValues.weightKg === null ? '' : String(initialValues.weightKg),
            goal: initialValues.goal ?? '',
            avatarUri: initialValues.avatarUri ?? null,
            notes: initialValues.notes ?? '',
          }}
          submitting={saving}
          error={error}
          fieldErrors={fieldErrors}
          submitLabel="Guardar cambios"
          onSubmit={(values) =>
            save({
              fullName: values.fullName,
              email: values.email,
              phone: values.phone,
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

        <ThemedPress
          type="default"
          onPress={signOut}
          accessibilityRole="button"
          accessibilityLabel="Cerrar sesión">
          <ThemedText type="semiBold">Cerrar sesión</ThemedText>
        </ThemedPress>
      </ScrollView>
    </ThemedView>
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

import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';

import {
  ThemedInput,
  ThemedPasswordInput,
  ThemedPress,
  ThemedText,
  ThemedView,
} from '@/components';
import { useLogin } from '@/hooks';

export default function LoginScreen() {
  const { submit, submitting, error } = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ThemedView style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled">
          <ThemedText type="title">Iniciar sesión</ThemedText>
          <ThemedText type="small" themeColor="text" style={styles.muted}>
            Introduce el email y la contraseña con los que te registraste.
          </ThemedText>

          <ThemedInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            editable={!submitting}
          />

          <ThemedPasswordInput
            label="Contraseña"
            value={password}
            onChangeText={setPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="password"
            textContentType="password"
            editable={!submitting}
          />

          {error ? (
            <ThemedText type="small" themeColor="danger" accessibilityRole="alert">
              {error}
            </ThemedText>
          ) : null}

          <ThemedPress
            type="primary"
            onPress={() => submit(email, password)}
            disabled={submitting}
            accessibilityRole="button"
            accessibilityLabel="Entrar"
            accessibilityState={{ disabled: submitting, busy: submitting }}>
            {/* Sin color explícito: `ThemedPress` da el color que contrasta
                con el relleno `primary` (el token `background` no se lee en
                modo oscuro). */}
            <ThemedText type="semiBold">{submitting ? 'Entrando…' : 'Entrar'}</ThemedText>
          </ThemedPress>

          {/* Sin recuperación: la contraseña solo se guarda como hash y no hay servidor. */}
          <ThemedText type="small" style={styles.muted}>
            Esta app no tiene recuperación de contraseña. Si la olvidas, no podrás entrar
            con este perfil.
          </ThemedText>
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
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  muted: {
    opacity: 0.7,
  },
});

import { Stack, useRouter } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { type AuthMode, validateAuthForm } from '@/utils/authValidation';
import { NOT_CONFIGURED_MESSAGE, supabase } from '../../utils/supabase';

export default function SignupScreen() {
  const headerHeight = useHeaderHeight();
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('signup');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  // Synchronous guard blocks double taps before React commits `submitting = true`.
  const submittingRef = useRef(false);

  const handleModeSwitch = (nextMode: AuthMode) => {
    if (nextMode === mode || submittingRef.current) return;
    setMode(nextMode);
    // Clear sensitive password fields and stale messages when switching modes.
    setPassword('');
    setConfirmPassword('');
    setError('');
    setNotice('');
  };

  const handleSubmit = async () => {
    if (submittingRef.current) return;
    setError('');
    setNotice('');

    const validated = validateAuthForm({
      mode,
      fullName,
      email,
      password,
      confirmPassword,
    });

    if (!validated.ok) {
      setError(validated.error);
      return;
    }

    if (!supabase) {
      setError(NOT_CONFIGURED_MESSAGE);
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      const response =
        validated.mode === 'signup'
          ? await supabase.auth.signUp({
              email: validated.email,
              password: validated.password,
              options: {
                data: {
                  full_name: validated.fullName,
                },
              },
            })
          : await supabase.auth.signInWithPassword({
              email: validated.email,
              password: validated.password,
            });

      if (response.error) {
        setError(response.error.message);
        return;
      }

      // Only a real session grants access; a user without a session means email
      // confirmation (or another server gate) is still pending.
      if (!response.data.session) {
        setPassword('');
        setConfirmPassword('');
        setNotice(
          validated.mode === 'signup'
            ? 'Account created, but no session is active yet. If email confirmation is enabled, confirm your email before signing in.'
            : 'No active session was returned. Please try signing in again.',
        );
        return;
      }

      setPassword('');
      setConfirmPassword('');
      router.replace('/profile');
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Network error. Please check your connection and retry.',
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Stack.Screen options={{ title: mode === 'signup' ? 'Create Account' : 'Sign In' }} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior="padding"
        keyboardVerticalOffset={headerHeight}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled">
          <Text style={styles.brand}>CampusStore Account</Text>
          <Text style={styles.subtitle}>
            {mode === 'signup'
              ? 'Create a student account to view your profile.'
              : 'Sign in with your CampusStore email and password.'}
          </Text>

          <View style={styles.modeSwitch} accessibilityRole="tablist">
            <Pressable
              style={[styles.modeBtn, mode === 'signup' && styles.modeBtnActive]}
              onPress={() => handleModeSwitch('signup')}
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === 'signup' }}>
              <Text style={[styles.modeText, mode === 'signup' && styles.modeTextActive]}>
                Sign Up
              </Text>
            </Pressable>
            <Pressable
              style={[styles.modeBtn, mode === 'signin' && styles.modeBtnActive]}
              onPress={() => handleModeSwitch('signin')}
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === 'signin' }}>
              <Text style={[styles.modeText, mode === 'signin' && styles.modeTextActive]}>
                Sign In
              </Text>
            </Pressable>
          </View>

          {mode === 'signup' && (
            <View style={styles.field}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Your full name"
                placeholderTextColor="#94A3B8"
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
                autoComplete="name"
                textContentType="name"
                returnKeyType="next"
              />
            </View>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="student@campus.edu"
              placeholderTextColor="#94A3B8"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder={mode === 'signup' ? 'At least 8 characters' : 'Enter your password'}
              placeholderTextColor="#94A3B8"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              textContentType={mode === 'signup' ? 'newPassword' : 'password'}
              returnKeyType={mode === 'signup' ? 'next' : 'done'}
              onSubmitEditing={mode === 'signin' ? handleSubmit : undefined}
            />
          </View>

          {mode === 'signup' && (
            <View style={styles.field}>
              <Text style={styles.label}>Confirm Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Re-enter your password"
                placeholderTextColor="#94A3B8"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
              />
            </View>
          )}

          {error.length > 0 && (
            <View style={styles.errorBox} accessibilityRole="alert">
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {notice.length > 0 && (
            <View style={styles.noticeBox} accessibilityLiveRegion="polite">
              <Text style={styles.noticeText}>{notice}</Text>
            </View>
          )}

          <Pressable
            style={({ pressed }) => [
              styles.submitBtn,
              submitting && styles.submitBtnDisabled,
              pressed && !submitting && styles.submitBtnPressed,
            ]}
            onPress={handleSubmit}
            disabled={submitting}
            accessibilityRole="button"
            accessibilityState={{ disabled: submitting, busy: submitting }}
            accessibilityLabel={mode === 'signup' ? 'Create account' : 'Sign in'}>
            {submitting ? (
              <View style={styles.submitLoadingRow}>
                <ActivityIndicator color="#FFFFFF" size="small" />
                <Text style={styles.submitText}>
                  {mode === 'signup' ? 'Creating account...' : 'Signing in...'}
                </Text>
              </View>
            ) : (
              <Text style={styles.submitText}>
                {mode === 'signup' ? 'Create Account' : 'Sign In'}
              </Text>
            )}
          </Pressable>

          <Pressable
            style={styles.backBtn}
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Back to store">
            <Text style={styles.backText}>← Back to CampusStore</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  brand: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1E3A8A',
  },
  subtitle: {
    fontSize: 14,
    color: '#475569',
    marginTop: 6,
    lineHeight: 20,
  },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 12,
    padding: 4,
    marginTop: 20,
    marginBottom: 16,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
  },
  modeBtnActive: {
    backgroundColor: '#FFFFFF',
  },
  modeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  modeTextActive: {
    color: '#1E3A8A',
    fontWeight: '700',
  },
  field: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#0F172A',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#B91C1C',
  },
  noticeBox: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  noticeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E3A8A',
  },
  submitBtn: {
    backgroundColor: '#1E3A8A',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  submitBtnPressed: {
    backgroundColor: '#1D4ED8',
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitLoadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  submitText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  backBtn: {
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 6,
  },
  backText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
});

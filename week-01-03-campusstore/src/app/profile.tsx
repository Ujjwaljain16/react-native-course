import type { User } from '@supabase/supabase-js';
import { Stack, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NOT_CONFIGURED_MESSAGE, supabase } from '../../utils/supabase';

type ProfileState =
  | { kind: 'loading' }
  | { kind: 'unconfigured'; message: string }
  | { kind: 'network_error'; message: string }
  | { kind: 'auth_error'; message: string }
  | { kind: 'authenticated'; user: User };

function getDisplayName(user: User): string {
  const rawName: unknown = user.user_metadata?.full_name;
  if (typeof rawName === 'string' && rawName.trim().length > 0) {
    return rawName.trim();
  }
  return 'CampusStore Student';
}

function getInitials(displayName: string, email: string | undefined): string {
  const parts = displayName.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  if (parts.length === 1 && parts[0].length > 0) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  if (email && email.length > 0) {
    return email[0].toUpperCase();
  }
  return 'CS';
}

function formatCreatedDate(isoDate: string | undefined): string {
  if (!isoDate) return 'Unavailable';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return 'Unavailable';
  return parsed.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function isLikelyNetworkError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes('network') ||
    lower.includes('fetch') ||
    lower.includes('timeout') ||
    lower.includes('offline') ||
    lower.includes('unknownhost')
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const [state, setState] = useState<ProfileState>(
    supabase
      ? { kind: 'loading' }
      : { kind: 'unconfigured', message: NOT_CONFIGURED_MESSAGE },
  );
  const [retryToken, setRetryToken] = useState(0);

  const handleRetry = useCallback(() => {
    setState({ kind: 'loading' });
    setRetryToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    let active = true;

    async function verifyAndLoad() {
      const sessionResult = await client.auth.getSession();
      if (!active) return;

      if (sessionResult.error) {
        const message = sessionResult.error.message;
        setState(
          isLikelyNetworkError(message)
            ? { kind: 'network_error', message }
            : { kind: 'auth_error', message },
        );
        return;
      }

      if (!sessionResult.data.session) {
        // No active session — replace route without flashing private content.
        router.replace('/signup');
        return;
      }

      // Confirm identity server-side instead of trusting cached session data alone.
      const userResult = await client.auth.getUser();
      if (!active) return;

      if (userResult.error || !userResult.data.user) {
        const message = userResult.error?.message ?? 'Your session is no longer valid.';
        setState(
          isLikelyNetworkError(message)
            ? { kind: 'network_error', message }
            : { kind: 'auth_error', message },
        );
        return;
      }

      setState({ kind: 'authenticated', user: userResult.data.user });
    }

    verifyAndLoad().catch((err: unknown) => {
      if (!active) return;
      setState({
        kind: 'network_error',
        message:
          err instanceof Error
            ? err.message
            : 'Unable to reach the authentication server. Check your connection.',
      });
    });

    return () => {
      active = false;
    };
  }, [router, retryToken]);

  if (state.kind === 'loading') {
    return (
      <SafeAreaView style={styles.centered} edges={['bottom']}>
        <Stack.Screen options={{ title: 'Profile' }} />
        <ActivityIndicator size="large" color="#1E3A8A" />
        <Text style={styles.loadingText}>Checking your session...</Text>
      </SafeAreaView>
    );
  }

  if (state.kind === 'unconfigured') {
    return (
      <SafeAreaView style={styles.centered} edges={['bottom']}>
        <Stack.Screen options={{ title: 'Profile' }} />
        <Text style={styles.stateIcon}>⚠️</Text>
        <Text style={styles.errorTitle}>Supabase not configured</Text>
        <Text style={styles.errorText}>{state.message}</Text>
      </SafeAreaView>
    );
  }

  if (state.kind === 'network_error') {
    return (
      <SafeAreaView style={styles.centered} edges={['bottom']}>
        <Stack.Screen options={{ title: 'Profile' }} />
        <Text style={styles.stateIcon}>📡</Text>
        <Text style={styles.errorTitle}>Couldn&apos;t load profile</Text>
        <Text style={styles.errorText}>{state.message}</Text>
        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.primaryBtnPressed]}
          onPress={handleRetry}
          accessibilityRole="button"
          accessibilityLabel="Retry loading profile">
          <Text style={styles.primaryBtnText}>Retry</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  if (state.kind === 'auth_error') {
    return (
      <SafeAreaView style={styles.centered} edges={['bottom']}>
        <Stack.Screen options={{ title: 'Profile' }} />
        <Text style={styles.stateIcon}>🔒</Text>
        <Text style={styles.errorTitle}>Session expired</Text>
        <Text style={styles.errorText}>{state.message}</Text>
        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.primaryBtnPressed]}
          onPress={() => router.replace('/signup')}
          accessibilityRole="button"
          accessibilityLabel="Go to sign in">
          <Text style={styles.primaryBtnText}>Sign In Again</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const displayName = getDisplayName(state.user);
  const email = state.user.email ?? 'Unavailable';
  const initials = getInitials(displayName, state.user.email);
  const joinedDate = formatCreatedDate(state.user.created_at);

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Stack.Screen options={{ title: 'Profile' }} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heroCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.email}>{email}</Text>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Account email</Text>
            <Text style={styles.infoValue}>{email}</Text>
          </View>
          <View style={[styles.infoRow, styles.infoRowLast]}>
            <Text style={styles.infoLabel}>Member since</Text>
            <Text style={styles.infoValue}>{joinedDate}</Text>
          </View>
        </View>

        <Text style={styles.securityNote}>
          Display name comes from user metadata and is shown for convenience only —
          it is never trusted for database permissions or authorization.
        </Text>

        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.primaryBtnPressed]}
          onPress={() => router.replace('/')}
          accessibilityRole="button"
          accessibilityLabel="Back to home">
          <Text style={styles.primaryBtnText}>Back to Home</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 20,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F8FAFC',
  },
  loadingText: {
    fontSize: 14,
    color: '#475569',
    marginTop: 12,
  },
  stateIcon: {
    fontSize: 44,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#991B1B',
    marginTop: 12,
  },
  errorText: {
    fontSize: 14,
    color: '#7F1D1D',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  heroCard: {
    backgroundColor: '#1E3A8A',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1E293B',
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 14,
  },
  email: {
    fontSize: 14,
    color: '#BFDBFE',
    marginTop: 4,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 18,
    paddingHorizontal: 16,
  },
  infoRow: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  infoRowLast: {
    borderBottomWidth: 0,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: 15,
    color: '#0F172A',
    marginTop: 4,
  },
  securityNote: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 18,
    marginTop: 14,
  },
  primaryBtn: {
    backgroundColor: '#1E3A8A',
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 20,
  },
  primaryBtnPressed: {
    backgroundColor: '#1D4ED8',
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

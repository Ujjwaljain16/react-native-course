import { Stack } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCart } from '@/context/CartContext';

// Placeholder route for A13; full interactive cart list is implemented in A14.
export default function CartScreen() {
  const { totalItems, totalAmount } = useCart();

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Stack.Screen options={{ title: 'Your Cart' }} />
      <Text style={styles.title}>Cart Summary</Text>
      <Text style={styles.subtitle}>
        {totalItems} {totalItems === 1 ? 'item' : 'items'} · ₹{totalAmount.toFixed(2)}
      </Text>
      <Text style={styles.note}>Full cart controls coming in Assignment 14.</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F8FAFC',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E3A8A',
    marginTop: 8,
  },
  note: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 12,
    textAlign: 'center',
  },
});

import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useCart } from '@/context/CartContext';

export const FLOATING_CART_BAR_CLEARANCE = 88;

export default function FloatingCartBar() {
  const router = useRouter();
  const { totalItems, totalAmount } = useCart();

  if (totalItems === 0) return null;

  const itemLabel = totalItems === 1 ? '1 item' : `${totalItems} items`;
  const formattedTotal = `₹${totalAmount.toFixed(2)}`;

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <Pressable
        style={({ pressed }) => [styles.bar, pressed && styles.barPressed]}
        onPress={() => router.push('/cart')}
        accessibilityRole="button"
        accessibilityLabel={`View cart, ${itemLabel}, total ${formattedTotal}`}>
        <View>
          <Text style={styles.count}>{itemLabel}</Text>
          <Text style={styles.total}>{formattedTotal}</Text>
        </View>
        <Text style={styles.cta}>View Cart →</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 12,
  },
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1E3A8A',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  barPressed: {
    backgroundColor: '#1D4ED8',
  },
  count: {
    fontSize: 12,
    fontWeight: '600',
    color: '#BFDBFE',
  },
  total: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 1,
  },
  cta: {
    fontSize: 15,
    fontWeight: '700',
    color: '#F59E0B',
  },
});

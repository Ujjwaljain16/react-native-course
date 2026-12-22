import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

type CartItemRowProps = {
  item: CartItem;
  onIncrement: (product: Product) => void;
  onDecrement: (productId: string) => void;
  onRemove: (productId: string) => void;
};

export default function CartItemRow({
  item,
  onIncrement,
  onDecrement,
  onRemove,
}: CartItemRowProps) {
  const { product, count } = item;
  const lineTotal = product.price * count;

  return (
    <View style={styles.row}>
      <Image source={{ uri: product.image }} style={styles.image} />

      <View style={styles.details}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.meta}>
          {product.quantity} · ₹{product.price.toFixed(2)} each
        </Text>

        <View style={styles.actions}>
          <View
            style={styles.stepper}
            accessibilityLabel={`${product.name} quantity selector, ${count} selected`}>
            <Pressable
              style={({ pressed }) => [styles.stepperBtn, pressed && styles.stepperBtnPressed]}
              onPress={() => onDecrement(product.id)}
              accessibilityRole="button"
              accessibilityLabel={`Decrease quantity of ${product.name}`}
              hitSlop={4}>
              <Text style={styles.stepperBtnText}>−</Text>
            </Pressable>
            <Text style={styles.stepperCount}>{count}</Text>
            <Pressable
              style={({ pressed }) => [styles.stepperBtn, pressed && styles.stepperBtnPressed]}
              onPress={() => onIncrement(product)}
              accessibilityRole="button"
              accessibilityLabel={`Increase quantity of ${product.name}`}
              hitSlop={4}>
              <Text style={styles.stepperBtnText}>+</Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => onRemove(product.id)}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${product.name} from cart`}
            hitSlop={6}>
            <Text style={styles.removeText}>Remove</Text>
          </Pressable>
        </View>
      </View>

      <Text style={styles.lineTotal}>₹{lineTotal.toFixed(2)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
  },
  image: {
    width: 68,
    height: 68,
    borderRadius: 10,
    backgroundColor: '#E2E8F0',
  },
  details: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  meta: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 10,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E3A8A',
    borderRadius: 8,
    overflow: 'hidden',
  },
  stepperBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtnPressed: {
    backgroundColor: '#1D4ED8',
  },
  stepperBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 18,
  },
  stepperCount: {
    minWidth: 22,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  removeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#B91C1C',
  },
  lineTotal: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
});

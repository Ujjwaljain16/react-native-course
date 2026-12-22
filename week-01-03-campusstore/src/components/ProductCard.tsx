import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
  count: number;
  onAdd: (product: Product) => void;
  onDecrement: (productId: string) => void;
};

export default function ProductCard({ product, count, onAdd, onDecrement }: ProductCardProps) {
  return (
    <View style={styles.card}>
      <Image source={{ uri: product.image }} style={styles.image} />
      <Text style={styles.name} numberOfLines={2}>
        {product.name}
      </Text>
      <Text style={styles.quantity}>{product.quantity}</Text>

      <View style={styles.footer}>
        <Text style={styles.price} numberOfLines={1}>
          ₹{product.price}
        </Text>
        {count === 0 ? (
          <Pressable
            style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}
            onPress={() => onAdd(product)}
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name}`}>
            <Text style={styles.addText}>ADD</Text>
          </Pressable>
        ) : (
          <View
            style={styles.stepper}
            accessibilityLabel={`${product.name} quantity selector, ${count} in basket`}>
            <Pressable
              style={({ pressed }) => [styles.stepperBtn, pressed && styles.stepperBtnPressed]}
              onPress={() => onDecrement(product.id)}
              accessibilityRole="button"
              accessibilityLabel={`Decrease quantity of ${product.name}`}
              hitSlop={4}>
              <Text style={styles.stepperBtnText}>−</Text>
            </Pressable>
            <Text
              style={styles.stepperCount}
              accessibilityLabel={`${count} ${count === 1 ? 'unit' : 'units'} of ${product.name}`}>
              {count}
            </Text>
            <Pressable
              style={({ pressed }) => [styles.stepperBtn, pressed && styles.stepperBtnPressed]}
              onPress={() => onAdd(product)}
              accessibilityRole="button"
              accessibilityLabel={`Increase quantity of ${product.name}`}
              hitSlop={4}>
              <Text style={styles.stepperBtnText}>+</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 10,
  },
  image: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 10,
    backgroundColor: '#E2E8F0',
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginTop: 8,
    minHeight: 36,
  },
  quantity: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    flexShrink: 1,
  },
  addButton: {
    borderWidth: 1.5,
    borderColor: '#1E3A8A',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  addButtonPressed: {
    backgroundColor: '#DBEAFE',
  },
  addText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E3A8A',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E3A8A',
    borderRadius: 8,
    overflow: 'hidden',
  },
  stepperBtn: {
    paddingHorizontal: 9,
    paddingVertical: 5,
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
    lineHeight: 17,
  },
  stepperCount: {
    minWidth: 18,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

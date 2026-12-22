import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
  count?: number;
  onAdd: (product: Product) => void;
};

export default function ProductCard({ product, count = 0, onAdd }: ProductCardProps) {
  return (
    <View style={styles.card}>
      <Image source={{ uri: product.image }} style={styles.image} />
      <Text style={styles.name} numberOfLines={2}>
        {product.name}
      </Text>
      <Text style={styles.quantity}>{product.quantity}</Text>

      <View style={styles.footer}>
        <Text style={styles.price}>₹{product.price}</Text>
        <Pressable
          style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}
          onPress={() => onAdd(product)}
          accessibilityRole="button"
          accessibilityLabel={`Add ${product.name}`}>
          <Text style={styles.addText}>{count > 0 ? `ADD (${count})` : 'ADD'}</Text>
        </Pressable>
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
    marginTop: 10,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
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
});

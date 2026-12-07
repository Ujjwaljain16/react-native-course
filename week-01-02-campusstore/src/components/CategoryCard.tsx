import { Image, Pressable, StyleSheet, Text } from 'react-native';

import type { Category } from '@/data/categories';

type CategoryCardProps = {
  category: Category;
  onPress: (category: Category) => void;
};

export default function CategoryCard({ category, onPress }: CategoryCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={() => onPress(category)}
      accessibilityRole="button"
      accessibilityLabel={`Browse ${category.name}`}>
      <Image source={{ uri: category.image }} style={styles.image} />
      <Text style={styles.name} numberOfLines={1}>
        {category.name}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  cardPressed: {
    opacity: 0.7,
  },
  image: {
    width: '100%',
    aspectRatio: 1.4,
    backgroundColor: '#E2E8F0',
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});

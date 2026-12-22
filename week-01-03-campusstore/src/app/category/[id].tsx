import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import { useCart } from '@/context/CartContext';
import type { Category } from '@/types/category';
import type { Product } from '@/types/product';
import { NOT_CONFIGURED_MESSAGE, supabase } from '../../../utils/supabase';

// What one finished load produced. Tagged with the route id it belongs to, so
// a result for a previous category is never shown for the current one.
type LoadResult = {
  forId: string;
  category: Category | null;
  products: Product[];
  error: string;
};

type GridCell = { key: string; product: Product | null };

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { cartItems, addToCart, decrementQuantity, getProductCount } = useCart();
  const tempTotalCount = cartItems.reduce((sum, item) => sum + item.count, 0);
  // A non-numeric id can't match a bigint primary key; treat it as not found
  // instead of sending a query that Postgres would reject with a type error.
  const isValidId = typeof id === 'string' && /^\d+$/.test(id);

  const [result, setResult] = useState<LoadResult | null>(null);

  useEffect(() => {
    if (!supabase || !isValidId) return;
    const client = supabase;
    let active = true;

    async function load() {
      const [categoryResult, productResult] = await Promise.all([
        client.from('category').select('id,name,image').eq('id', id).maybeSingle(),
        client
          .from('products')
          .select('id,name,image,category_id,quantity,price')
          .eq('category_id', id)
          .order('id', { ascending: true }),
      ]);
      if (!active) return;

      if (categoryResult.error || productResult.error) {
        const message = categoryResult.error
          ? `Category: ${categoryResult.error.message}`
          : `Products: ${productResult.error?.message}`;
        setResult({ forId: id, category: null, products: [], error: message });
        return;
      }

      const row = categoryResult.data;
      setResult({
        forId: id,
        category: row ? { id: String(row.id), name: row.name, image: row.image } : null,
        products: (productResult.data ?? []).map((item) => ({
          id: String(item.id),
          name: item.name,
          image: item.image,
          category_id: String(item.category_id),
          quantity: item.quantity,
          price: Number(item.price),
        })),
        error: '',
      });
    }

    load().catch((err: unknown) => {
      if (active) {
        setResult({
          forId: id,
          category: null,
          products: [],
          error: err instanceof Error ? err.message : 'Network request failed',
        });
      }
    });

    return () => {
      active = false;
    };
  }, [id, isValidId]);

  const handleAdd = (product: Product) => {
    addToCart(product);
  };

  if (!supabase) {
    return <ErrorState message={NOT_CONFIGURED_MESSAGE} />;
  }

  if (!isValidId) {
    return <NotFound id={id} />;
  }

  const current = result?.forId === id ? result : null;

  if (!current) {
    return (
      <SafeAreaView style={styles.centered} edges={['bottom']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <ActivityIndicator size="large" color="#1E3A8A" />
        <Text style={styles.loadingText}>Loading products...</Text>
      </SafeAreaView>
    );
  }

  if (current.error) {
    return <ErrorState message={current.error} />;
  }

  if (!current.category) {
    return <NotFound id={id} />;
  }

  const category = current.category;
  const categoryProducts = current.products;

  // The spacer exists only in the UI list, so an odd last card keeps half
  // width. It is never a product and never counted.
  const gridItems: GridCell[] = categoryProducts.map((product) => ({
    key: `product-${product.id}`,
    product,
  }));
  if (gridItems.length % 2 !== 0) {
    gridItems.push({ key: 'empty-cell', product: null });
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Stack.Screen options={{ title: category.name }} />

      <FlatList
        data={gridItems}
        keyExtractor={(item) => item.key}
        numColumns={2}
        renderItem={({ item }) => (
          <View style={styles.cell}>
            {item.product && (
              <ProductCard
                product={item.product}
                count={getProductCount(item.product.id)}
                onAdd={handleAdd}
                onDecrement={decrementQuantity}
              />
            )}
          </View>
        )}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>{category.name}</Text>
            <Text style={styles.count}>
              {categoryProducts.length} {categoryProducts.length === 1 ? 'item' : 'items'}
            </Text>
            <Text style={styles.tempCartNote}>
              Basket (A11 check): {tempTotalCount} {tempTotalCount === 1 ? 'unit' : 'units'} across{' '}
              {cartItems.length} {cartItems.length === 1 ? 'row' : 'rows'}
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyTitle}>Nothing here yet</Text>
            <Text style={styles.emptyText}>
              {category.name} is a real category, but the campus store hasn&apos;t
              stocked anything in it yet. Check back soon!
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function NotFound({ id }: { id: string | undefined }) {
  return (
    <SafeAreaView style={styles.notFound} edges={['bottom']}>
      <Stack.Screen options={{ title: 'Category' }} />
      <Text style={styles.notFoundIcon}>🚫</Text>
      <Text style={styles.notFoundTitle}>Category not found</Text>
      <Text style={styles.notFoundText}>
        There&apos;s no category with ID &quot;{id}&quot;. Go back and pick one
        from the home screen.
      </Text>
    </SafeAreaView>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <SafeAreaView style={styles.centered} edges={['bottom']}>
      <Stack.Screen options={{ title: 'Category' }} />
      <Text style={styles.notFoundIcon}>⚠️</Text>
      <Text style={styles.errorTitle}>Couldn&apos;t load this category</Text>
      <Text style={styles.errorText}>{message}</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  list: {
    padding: 16,
    flexGrow: 1,
  },
  row: {
    gap: 12,
    marginBottom: 12,
  },
  // flex: 1 + minWidth: 0 splits each row evenly; the spacer cell fills the
  // second slot of an odd last row so the real card doesn't stretch.
  cell: {
    flex: 1,
    minWidth: 0,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
  },
  count: {
    fontSize: 14,
    color: '#475569',
    marginTop: 4,
  },
  tempCartNote: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E3A8A',
    marginTop: 6,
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
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#B91C1C',
    marginTop: 12,
  },
  errorText: {
    fontSize: 14,
    color: '#7F1D1D',
    textAlign: 'center',
    marginTop: 8,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyIcon: {
    fontSize: 48,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 12,
  },
  emptyText: {
    fontSize: 14,
    color: '#475569',
    textAlign: 'center',
    marginTop: 6,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#FEF2F2',
  },
  notFoundIcon: {
    fontSize: 48,
  },
  notFoundTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#991B1B',
    marginTop: 12,
  },
  notFoundText: {
    fontSize: 14,
    color: '#7F1D1D',
    textAlign: 'center',
    marginTop: 8,
  },
});

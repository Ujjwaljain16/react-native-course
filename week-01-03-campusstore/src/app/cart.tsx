import { Stack, useRouter } from 'expo-router';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CartItemRow from '@/components/CartItemRow';
import { useCart } from '@/context/CartContext';

function CartRowSeparator() {
  return <View style={styles.separator} />;
}

export default function CartScreen() {
  const router = useRouter();
  const {
    cartItems,
    totalItems,
    totalAmount,
    addToCart,
    decrementQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const handleClearPress = () => {
    Alert.alert(
      'Clear cart?',
      `Remove all ${totalItems} ${totalItems === 1 ? 'item' : 'items'} from your basket?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear Cart', style: 'destructive', onPress: clearCart },
      ],
    );
  };

  if (cartItems.length === 0) {
    return (
      <SafeAreaView style={styles.emptyContainer} edges={['bottom']}>
        <Stack.Screen options={{ title: 'Your Cart' }} />
        <Text style={styles.emptyIcon}>🛒</Text>
        <Text style={styles.emptyTitle}>Your basket is empty</Text>
        <Text style={styles.emptyText}>
          Add stationery, snacks, bottles or study gear from the catalogue to review
          them here.
        </Text>
        <Pressable
          style={({ pressed }) => [styles.shopButton, pressed && styles.shopButtonPressed]}
          onPress={() => router.replace('/')}
          accessibilityRole="button"
          accessibilityLabel="Start shopping on home screen">
          <Text style={styles.shopButtonText}>Start Shopping</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Stack.Screen options={{ title: 'Your Cart' }} />

      <FlatList
        data={cartItems}
        keyExtractor={(item) => item.product.id}
        renderItem={({ item }) => (
          <CartItemRow
            item={item}
            onIncrement={addToCart}
            onDecrement={decrementQuantity}
            onRemove={removeFromCart}
          />
        )}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={CartRowSeparator}
        ListHeaderComponent={
          <View style={styles.headerRow}>
            <Text style={styles.headerSummary}>
              {totalItems} {totalItems === 1 ? 'unit' : 'units'} · {cartItems.length}{' '}
              {cartItems.length === 1 ? 'product' : 'products'}
            </Text>
            <Pressable
              onPress={handleClearPress}
              accessibilityRole="button"
              accessibilityLabel="Clear all items from cart"
              hitSlop={6}>
              <Text style={styles.clearText}>Clear Cart</Text>
            </Pressable>
          </View>
        }
        ListFooterComponent={
          <View style={styles.footerCard}>
            <View style={styles.footerRow}>
              <Text style={styles.footerLabel}>Items selected</Text>
              <Text style={styles.footerValue}>{totalItems}</Text>
            </View>
            <View style={[styles.footerRow, styles.footerTotalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>₹{totalAmount.toFixed(2)}</Text>
            </View>
            <Text style={styles.memoryNote}>
              Basket is kept in memory only and resets when the app fully restarts.
            </Text>
          </View>
        }
      />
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
  },
  separator: {
    height: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  headerSummary: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  clearText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#B91C1C',
  },
  footerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    marginTop: 18,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerLabel: {
    fontSize: 14,
    color: '#475569',
  },
  footerValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  footerTotalRow: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1E3A8A',
  },
  memoryNote: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 10,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F8FAFC',
  },
  emptyIcon: {
    fontSize: 48,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 12,
  },
  emptyText: {
    fontSize: 14,
    color: '#475569',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
  shopButton: {
    backgroundColor: '#1E3A8A',
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 12,
    marginTop: 20,
  },
  shopButtonPressed: {
    backgroundColor: '#1D4ED8',
  },
  shopButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

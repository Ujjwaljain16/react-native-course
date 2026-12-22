import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CategoryCard from '@/components/CategoryCard';
import FloatingCartBar, { FLOATING_CART_BAR_CLEARANCE } from '@/components/FloatingCartBar';
import { useCart } from '@/context/CartContext';
import type { Category } from '@/types/category';
import { NOT_CONFIGURED_MESSAGE, supabase } from '../../../utils/supabase';

export default function HomeScreen() {
  const router = useRouter();
  const { totalItems } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const trimmedQuery = searchQuery.trim();

  const [categories, setCategories] = useState<Category[]>([]);
  // Missing config is known before the first render, so start in the error state.
  const [loading, setLoading] = useState(supabase !== null);
  const [error, setError] = useState(supabase ? '' : NOT_CONFIGURED_MESSAGE);

  useEffect(() => {
    if (!supabase) return;

    // Ignore a response that arrives after the screen has unmounted.
    let active = true;

    supabase
      .from('category')
      .select('id,name,image')
      .order('id', { ascending: true })
      .then(({ data, error: requestError }) => {
        if (!active) return;
        if (requestError) {
          setError(requestError.message);
        } else {
          setCategories(
            (data ?? []).map((row) => ({ id: String(row.id), name: row.name, image: row.image })),
          );
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCategoryPress = (category: Category) => {
    router.push({
      pathname: '/category/[id]',
      params: { id: category.id },
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.brand}>CampusStore</Text>
            <Text style={styles.tagline}>Ready for your next class</Text>
          </View>
          <View style={styles.headerActions}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Open till 11 PM</Text>
            </View>
            <Pressable
              style={({ pressed }) => [styles.accountBtn, pressed && styles.accountBtnPressed]}
              onPress={() => router.push('/profile')}
              accessibilityRole="button"
              accessibilityLabel="Open profile screen">
              <Text style={styles.accountBtnText}>👤</Text>
            </Pressable>
          </View>
        </View>
        <Text style={styles.location}>📍 Hostel Block C, Main Campus</Text>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          totalItems > 0 && styles.scrollContentWithCart,
        ]}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search notebooks, snacks, bottles..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <Pressable
              onPress={() => setSearchQuery('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search">
              <Text style={styles.clearText}>✕</Text>
            </Pressable>
          )}
        </View>

        {trimmedQuery.length > 0 && (
          <Text style={styles.searchPreview}>Searching for: {trimmedQuery}</Text>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionText}>
            Everything a student needs between lectures, labs and late-night
            study sessions: stationery, snacks, study gear, bottles and room
            essentials, all from the campus store.
          </Text>
        </View>

        {loading ? (
          <View style={styles.stateBox}>
            <ActivityIndicator color="#1E3A8A" />
            <Text style={styles.stateText}>Loading categories...</Text>
          </View>
        ) : error ? (
          <View style={[styles.stateBox, styles.errorBox]}>
            <Text style={styles.errorTitle}>Couldn&apos;t load categories</Text>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : categories.length === 0 ? (
          <View style={styles.stateBox}>
            <Text style={styles.stateEmoji}>📭</Text>
            <Text style={styles.stateText}>No categories in the catalogue yet.</Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                onPress={handleCategoryPress}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <FloatingCartBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  accountBtn: {
    backgroundColor: '#1E40AF',
    borderWidth: 1,
    borderColor: '#60A5FA',
    borderRadius: 999,
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountBtnPressed: {
    opacity: 0.75,
  },
  accountBtnText: {
    fontSize: 16,
  },
  brand: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  tagline: {
    fontSize: 14,
    color: '#BFDBFE',
    marginTop: 2,
  },
  badge: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E293B',
  },
  location: {
    fontSize: 14,
    color: '#FFFFFF',
    marginTop: 12,
  },
  scrollContent: {
    padding: 20,
  },
  scrollContentWithCart: {
    paddingBottom: 20 + FLOATING_CART_BAR_CLEARANCE,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 12,
    color: '#0F172A',
  },
  clearText: {
    fontSize: 16,
    color: '#64748B',
    paddingHorizontal: 6,
  },
  searchPreview: {
    fontSize: 14,
    color: '#1E3A8A',
    fontWeight: '600',
    marginTop: 10,
  },
  section: {
    marginTop: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
  },
  sectionText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#475569',
    marginTop: 6,
  },
  stateBox: {
    alignItems: 'center',
    gap: 8,
    marginTop: 24,
    padding: 20,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  stateEmoji: {
    fontSize: 32,
  },
  stateText: {
    fontSize: 14,
    color: '#475569',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#B91C1C',
  },
  errorText: {
    fontSize: 13,
    color: '#7F1D1D',
    textAlign: 'center',
  },
});

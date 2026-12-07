import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { supabase } from '../../../utils/supabase';

const storeInfo = [
  { label: 'Location', value: 'Ground floor, Hostel Block C' },
  { label: 'Hours', value: '8 AM – 11 PM, every day' },
  { label: 'Pickup', value: 'Show your student ID at the counter' },
];

export default function ExploreScreen() {
  // null = not loaded (or failed); the stat shows a dash instead of a wrong number.
  const [counts, setCounts] = useState<{ categories: number; products: number } | null>(null);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    // head: true asks only for the row count, not the rows themselves.
    Promise.all([
      supabase.from('category').select('id', { count: 'exact', head: true }),
      supabase.from('products').select('id', { count: 'exact', head: true }),
    ]).then(([categoryResult, productResult]) => {
      if (!active || categoryResult.error || productResult.error) return;
      setCounts({
        categories: categoryResult.count ?? 0,
        products: productResult.count ?? 0,
      });
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>About CampusStore</Text>
        <Text style={styles.intro}>
          Your on-campus shop for everything between lectures and late-night study
          sessions. Browse what&apos;s in stock before you walk over.
        </Text>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{counts ? counts.categories : '–'}</Text>
            <Text style={styles.statLabel}>categories</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{counts ? counts.products : '–'}</Text>
            <Text style={styles.statLabel}>products</Text>
          </View>
        </View>

        <View style={styles.card}>
          {storeInfo.map((item) => (
            <View key={item.label} style={styles.infoRow}>
              <Text style={styles.infoLabel}>{item.label}</Text>
              <Text style={styles.infoValue}>{item.value}</Text>
            </View>
          ))}
        </View>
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
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1E3A8A',
  },
  intro: {
    fontSize: 15,
    lineHeight: 22,
    color: '#475569',
    marginTop: 8,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  stat: {
    flex: 1,
    backgroundColor: '#1E3A8A',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '800',
    color: '#F59E0B',
  },
  statLabel: {
    fontSize: 13,
    color: '#BFDBFE',
    marginTop: 2,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 20,
    paddingHorizontal: 16,
  },
  infoRow: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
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
});

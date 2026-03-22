import { StyleSheet, Text, View } from 'react-native';

import { CategoryTotal } from '../types';
import { formatCurrency } from '../utils/finance';

interface CategoryBreakdownProps {
  data: CategoryTotal[];
  currencyCode: string;
}

export function CategoryBreakdown({ data, currencyCode }: CategoryBreakdownProps) {
  const topCategories = data.slice(0, 5);
  const total = topCategories.reduce((sum, item) => sum + item.total, 0);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Expense Breakdown</Text>
      <Text style={styles.subtitle}>Top categories for the selected month</Text>
      {topCategories.length === 0 ? (
        <Text style={styles.emptyText}>Add expense transactions to generate the category chart.</Text>
      ) : (
        topCategories.map((item) => {
          const ratio = total === 0 ? 0 : item.total / total;

          return (
            <View key={item.category} style={styles.row}>
              <View style={styles.rowHeader}>
                <Text style={styles.category}>{item.category}</Text>
                <Text style={styles.amount}>{formatCurrency(item.total, currencyCode)}</Text>
              </View>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${Math.max(ratio * 100, 8)}%` }]} />
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#0f172a',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
  },
  subtitle: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 4,
    marginBottom: 18,
  },
  emptyText: {
    fontSize: 14,
    color: '#94a3b8',
  },
  row: {
    marginBottom: 14,
  },
  rowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  category: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  amount: {
    fontSize: 13,
    color: '#64748b',
  },
  track: {
    width: '100%',
    height: 10,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#8b5cf6',
  },
});

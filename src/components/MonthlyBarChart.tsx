import { StyleSheet, Text, View } from 'react-native';

import { MonthlyTotals } from '../types';
import { formatCurrency } from '../utils/finance';

interface MonthlyBarChartProps {
  data: MonthlyTotals[];
  selectedMonthKey: string;
  currencyCode: string;
}

export function MonthlyBarChart({ data, selectedMonthKey, currencyCode }: MonthlyBarChartProps) {
  const chartData = data.slice(-4);
  const maxValue = Math.max(
    1,
    ...chartData.map((item) => Math.max(item.income, item.expense)),
  );

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Cash Flow</Text>
      <Text style={styles.subtitle}>Income vs expenses across recent months</Text>
      <View style={styles.chartRow}>
        {chartData.map((item) => {
          const incomeHeight = Math.max(14, (item.income / maxValue) * 140);
          const expenseHeight = Math.max(14, (item.expense / maxValue) * 140);
          const isActive = item.monthKey === selectedMonthKey;

          return (
            <View key={item.monthKey} style={styles.group}>
              <View style={styles.barsWrap}>
                <View
                  style={[
                    styles.bar,
                    styles.incomeBar,
                    { height: incomeHeight },
                    isActive ? styles.activeBar : null,
                  ]}
                />
                <View
                  style={[
                    styles.bar,
                    styles.expenseBar,
                    { height: expenseHeight },
                    isActive ? styles.activeBar : null,
                  ]}
                />
              </View>
              <Text style={[styles.monthLabel, isActive ? styles.activeLabel : null]}>{item.label}</Text>
              <Text style={styles.totalLabel}>{formatCurrency(item.income - item.expense, currencyCode)}</Text>
            </View>
          );
        })}
      </View>
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.incomeBar]} />
          <Text style={styles.legendText}>Income</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.expenseBar]} />
          <Text style={styles.legendText}>Expense</Text>
        </View>
      </View>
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
  chartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  group: {
    flex: 1,
    alignItems: 'center',
  },
  barsWrap: {
    height: 150,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  bar: {
    width: 14,
    borderRadius: 999,
    marginHorizontal: 4,
  },
  incomeBar: {
    backgroundColor: '#22c55e',
  },
  expenseBar: {
    backgroundColor: '#ef4444',
  },
  activeBar: {
    opacity: 1,
  },
  monthLabel: {
    marginTop: 10,
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  activeLabel: {
    color: '#0f172a',
  },
  totalLabel: {
    marginTop: 4,
    fontSize: 11,
    color: '#94a3b8',
  },
  legendRow: {
    flexDirection: 'row',
    marginTop: 18,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 18,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    marginRight: 8,
  },
  legendText: {
    fontSize: 12,
    color: '#64748b',
  },
});

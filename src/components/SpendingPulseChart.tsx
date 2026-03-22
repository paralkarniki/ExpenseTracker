import { useEffect, useMemo } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';

import { formatCurrency } from '../utils/finance';

interface DailyExpensePoint {
  label: string;
  total: number;
}

interface SpendingPulseChartProps {
  data: DailyExpensePoint[];
  windowDays: number;
  budget: number;
  budgetStep: number;
  onIncreaseBudget: () => void;
  onDecreaseBudget: () => void;
  monthExpense: number;
  remaining: number;
  currencyCode: string;
}

const COPY = {
  title: 'Spend Pulse',
  subtitle: 'Quick trend of daily expenses and budget pace',
  spentLabel: 'Spent this month',
  budgetLeftLabel: 'Budget left',
  increaseLabel: 'Budget',
};

export function SpendingPulseChart({
  data,
  windowDays,
  budget,
  budgetStep,
  onIncreaseBudget,
  onDecreaseBudget,
  monthExpense,
  remaining,
  currencyCode,
}: SpendingPulseChartProps) {
  const maxValue = Math.max(1, ...data.map((item) => item.total));
  const animations = useMemo(
    () => data.map(() => new Animated.Value(0)),
    [data.length],
  );

  useEffect(() => {
    animations.forEach((value) => value.setValue(0));

    Animated.stagger(
      70,
      animations.map((value) =>
        Animated.timing(value, {
          toValue: 1,
          duration: 450,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ),
    ).start();
  }, [animations, data]);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{`${windowDays}-Day ${COPY.title}`}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeLabel}>Budget {formatCurrency(budget, currencyCode)}</Text>
        </View>
      </View>
      <Text style={styles.subtitle}>{COPY.subtitle}</Text>

      <View style={styles.chartRow}>
        {data.map((point, index) => {
          const animation = animations[index] ?? new Animated.Value(1);

          return (
            <View key={point.label} style={styles.barGroup}>
              <View style={styles.barTrack}>
                <Animated.View
                  style={[
                    styles.barFill,
                    { height: `${Math.max((point.total / maxValue) * 100, 4)}%` },
                    {
                      opacity: animation,
                      transform: [
                        {
                          translateY: animation.interpolate({
                            inputRange: [0, 1],
                            outputRange: [14, 0],
                          }),
                        },
                      ],
                    },
                  ]}
                />
              </View>
              <Text style={styles.barLabel}>{point.label}</Text>
            </View>
          );
        })}
      </View>

      <View style={styles.footerRow}>
        <View>
          <Text style={styles.metaLabel}>{COPY.spentLabel}</Text>
          <Text style={styles.metaValue}>{formatCurrency(monthExpense, currencyCode)}</Text>
        </View>
        <View>
          <Text style={styles.metaLabel}>{COPY.budgetLeftLabel}</Text>
          <Text style={styles.metaValue}>{formatCurrency(remaining, currencyCode)}</Text>
        </View>
      </View>

      <View style={styles.actionsRow}>
        <Pressable onPress={onDecreaseBudget} style={styles.actionButton}>
          <Text style={styles.actionText}>{`-${budgetStep}`}</Text>
        </Pressable>
        <Pressable onPress={onIncreaseBudget} style={styles.actionButtonPrimary}>
          <Text style={styles.actionTextPrimary}>{`+${budgetStep} ${COPY.increaseLabel}`}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#0f172a',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
  },
  badge: {
    backgroundColor: '#dbeafe',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  badgeLabel: {
    color: '#1d4ed8',
    fontWeight: '700',
    fontSize: 12,
  },
  subtitle: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 4,
    marginBottom: 14,
  },
  chartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
  },
  barGroup: {
    width: '13%',
    alignItems: 'center',
  },
  barTrack: {
    width: '100%',
    height: 90,
    justifyContent: 'flex-end',
    backgroundColor: '#e2e8f0',
    borderRadius: 999,
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    backgroundColor: '#8b5cf6',
    borderRadius: 999,
  },
  barLabel: {
    marginTop: 8,
    fontSize: 10,
    color: '#64748b',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  metaLabel: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 4,
  },
  metaValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  actionButton: {
    width: '35%',
    backgroundColor: '#e2e8f0',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  actionButtonPrimary: {
    width: '62%',
    backgroundColor: '#2563eb',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  actionText: {
    color: '#1f2937',
    fontWeight: '700',
  },
  actionTextPrimary: {
    color: '#ffffff',
    fontWeight: '700',
  },
});

import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

interface InsightPanelProps {
  score: number;
  savingsRate: number;
  expenseRatio: number;
  balance: string;
}

const getScoreTone = (score: number) => {
  if (score >= 80) {
    return { label: 'Excellent', color: '#16a34a' };
  }

  if (score >= 60) {
    return { label: 'Healthy', color: '#2563eb' };
  }

  if (score >= 40) {
    return { label: 'Watchlist', color: '#f59e0b' };
  }

  return { label: 'Needs Attention', color: '#ef4444' };
};

export function InsightPanel({ score, savingsRate, expenseRatio, balance }: InsightPanelProps) {
  const tone = getScoreTone(score);
  const [trackWidth, setTrackWidth] = useState(0);
  const scoreProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(scoreProgress, {
      toValue: Math.max(0, Math.min(1, score / 100)),
      duration: 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [score, scoreProgress]);

  const animatedWidth = scoreProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, trackWidth],
  });

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Money Health</Text>
        <View style={[styles.badge, { backgroundColor: `${tone.color}22` }]}>
          <Text style={[styles.badgeLabel, { color: tone.color }]}>{tone.label}</Text>
        </View>
      </View>

      <Text style={styles.scoreValue}>{score}/100</Text>
      <View style={styles.track} onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}>
        <Animated.View style={[styles.fill, { width: animatedWidth, backgroundColor: tone.color }]} />
      </View>

      <View style={styles.metricRow}>
        <View style={styles.metricPill}>
          <Text style={styles.metricLabel}>Savings</Text>
          <Text style={styles.metricValue}>{savingsRate}%</Text>
        </View>
        <View style={styles.metricPill}>
          <Text style={styles.metricLabel}>Spend/Income</Text>
          <Text style={styles.metricValue}>{expenseRatio}%</Text>
        </View>
        <View style={styles.metricPill}>
          <Text style={styles.metricLabel}>Balance</Text>
          <Text style={styles.metricValue}>{balance}</Text>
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
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  badgeLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  scoreValue: {
    fontSize: 32,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 12,
    marginBottom: 10,
  },
  track: {
    width: '100%',
    height: 12,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  metricPill: {
    width: '31%',
    backgroundColor: '#f8fafc',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  metricLabel: {
    fontSize: 11,
    color: '#64748b',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0f172a',
  },
});

import { StyleSheet, Text, View } from 'react-native';

interface SummaryCardProps {
  label: string;
  value: string;
  accent: string;
  helper: string;
}

export function SummaryCard({ label, value, accent, helper }: SummaryCardProps) {
  return (
    <View style={styles.card}>
      <View style={[styles.accent, { backgroundColor: accent }]} />
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.helper}>{helper}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    width: '48%',
    marginBottom: 12,
    shadowColor: '#0f172a',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  accent: {
    width: 40,
    height: 4,
    borderRadius: 999,
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 6,
  },
  value: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 6,
  },
  helper: {
    fontSize: 12,
    color: '#94a3b8',
  },
});

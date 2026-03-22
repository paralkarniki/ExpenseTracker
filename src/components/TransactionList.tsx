import { StyleSheet, Text, View } from 'react-native';

import { Transaction } from '../types';
import { formatCurrency } from '../utils/finance';

interface TransactionListProps {
  transactions: Transaction[];
  currencyCode: string;
}

export function TransactionList({ transactions, currencyCode }: TransactionListProps) {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Recent Activity</Text>
        <View style={styles.headerIconWrap}>
          <Text style={styles.headerIcon}>🧾</Text>
        </View>
      </View>
      <Text style={styles.subtitle}>Latest entries for the selected month</Text>
      {transactions.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyEmojiCircle}>
            <Text style={styles.emptyEmoji}>•</Text>
          </View>
          <Text style={styles.emptyText}>No transactions yet for this month.</Text>
          <Text style={styles.emptyHint}>Add your first entry to see activity here.</Text>
        </View>
      ) : (
        transactions.slice(0, 6).map((transaction) => (
          <View key={transaction.id} style={styles.item}>
            <View>
              <Text style={styles.itemTitle}>{transaction.title}</Text>
              <View style={styles.metaRow}>
                <Text style={styles.itemMeta}>{transaction.category} • {transaction.date}</Text>
                {transaction.type === 'expense' ? (
                  <View
                    style={[
                      styles.kindChip,
                      (transaction.expenseKind ?? 'variable') === 'fixed' ? styles.kindChipFixed : styles.kindChipVariable,
                    ]}
                  >
                    <Text
                      style={[
                        styles.kindChipText,
                        (transaction.expenseKind ?? 'variable') === 'fixed'
                          ? styles.kindChipTextFixed
                          : styles.kindChipTextVariable,
                      ]}
                    >
                      {(transaction.expenseKind ?? 'variable') === 'fixed' ? 'Fixed' : 'Variable'}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
            <Text
              style={[
                styles.amount,
                transaction.type === 'income' ? styles.incomeAmount : styles.expenseAmount,
              ]}
            >
              {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount, currencyCode)}
            </Text>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 20,
    marginBottom: 28,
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIcon: {
    fontSize: 16,
  },
  subtitle: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 4,
    marginBottom: 18,
  },
  emptyWrap: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  emptyEmojiCircle: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: '#eef2ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emptyEmoji: {
    fontSize: 22,
  },
  emptyText: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
  },
  emptyHint: {
    marginTop: 4,
    fontSize: 12,
    color: '#cbd5e1',
    textAlign: 'center',
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#eef2f7',
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0f172a',
  },
  itemMeta: {
    marginTop: 4,
    fontSize: 12,
    color: '#64748b',
  },
  metaRow: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  kindChip: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
  },
  kindChipFixed: {
    backgroundColor: '#dbeafe',
    borderColor: '#93c5fd',
  },
  kindChipVariable: {
    backgroundColor: '#f3e8ff',
    borderColor: '#d8b4fe',
  },
  kindChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  kindChipTextFixed: {
    color: '#1e3a8a',
  },
  kindChipTextVariable: {
    color: '#6b21a8',
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
  },
  incomeAmount: {
    color: '#16a34a',
  },
  expenseAmount: {
    color: '#dc2626',
  },
});

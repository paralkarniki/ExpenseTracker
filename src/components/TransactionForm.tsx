import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';

import { ExpenseKind, Transaction, TransactionCategory, TransactionType } from '../types';

const expenseKindOptions = [
  { key: 'fixed' as ExpenseKind, label: 'Fixed' },
  { key: 'variable' as ExpenseKind, label: 'Variable' },
];

const fixedExpenseKeywords = [
  'rent',
  'insurance',
  'electricity',
  'water',
  'internet',
  'car payment',
  'savings',
];

const isAutoFixedExpense = (title: string, category: TransactionCategory) => {
  const normalizedTitle = title.trim().toLowerCase();
  const isKeywordMatch = fixedExpenseKeywords.some((keyword) => normalizedTitle.includes(keyword));
  const isSavingsCategory = category === 'Savings';

  return isKeywordMatch || isSavingsCategory;
};

const categoriesByType: Record<TransactionType, TransactionCategory[]> = {
  income: ['Salary', 'Freelance', 'Other'],
  expense: ['Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Savings', 'Other'],
};

interface TransactionFormProps {
  onAddTransaction: (transaction: Omit<Transaction, 'id' | 'accountId'>) => void;
}

export function TransactionForm({ onAddTransaction }: TransactionFormProps) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [expenseKind, setExpenseKind] = useState<ExpenseKind>('variable');
  const [category, setCategory] = useState<TransactionCategory>('Food');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const categories = useMemo(() => categoriesByType[type], [type]);
  const defaultCategoryForType = (nextType: TransactionType): TransactionCategory =>
    categoriesByType[nextType][0] ?? 'Other';

  const resetForm = (nextType: TransactionType = type) => {
    setTitle('');
    setAmount('');
    setDate(new Date().toISOString().slice(0, 10));
    setCategory(defaultCategoryForType(nextType));
    setExpenseKind('variable');
  };

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    setCategory(defaultCategoryForType(nextType));
  };

  const handleSubmit = () => {
    const parsedAmount = Number(amount) || 0;
    const safeTitle = title.trim() || 'Untitled';
    const safeDate = date.trim() || new Date().toISOString().slice(0, 10);

    const resolvedExpenseKind =
      type === 'expense'
        ? (isAutoFixedExpense(safeTitle, category) ? 'fixed' : expenseKind)
        : undefined;

    onAddTransaction({
      title: safeTitle,
      amount: parsedAmount,
      type,
      expenseKind: resolvedExpenseKind,
      category,
      date: safeDate,
    });

    resetForm();
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Add Transaction</Text>
      <Text style={styles.subtitle}>Capture income and expenses in seconds</Text>

      <View style={styles.segmentRow}>
        {(['expense', 'income'] as TransactionType[]).map((item) => (
          <Pressable
            key={item}
            onPress={() => handleTypeChange(item)}
            style={[styles.segmentButton, type === item ? styles.segmentButtonActive : null]}
          >
            <Text style={[styles.segmentLabel, type === item ? styles.segmentLabelActive : null]}>
              {item === 'income' ? 'Income' : 'Expense'}
            </Text>
          </Pressable>
        ))}
      </View>

      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Title"
        placeholderTextColor="#94a3b8"
        style={styles.input}
      />
      <TextInput
        value={amount}
        onChangeText={setAmount}
        placeholder="Amount"
        placeholderTextColor="#94a3b8"
        keyboardType="decimal-pad"
        style={styles.input}
      />
      <TextInput
        value={date}
        onChangeText={setDate}
        placeholder="YYYY-MM-DD"
        placeholderTextColor="#94a3b8"
        style={styles.input}
      />

      {type === 'expense' ? (
        <>
          <Text style={styles.fieldLabel}>Expense Type</Text>
          <View style={styles.pickerWrap}>
            <Picker
              selectedValue={expenseKind}
              onValueChange={(value) => setExpenseKind(value as ExpenseKind)}
              style={styles.picker}
              dropdownIconColor="#334155"
            >
              {expenseKindOptions.map((item) => (
                <Picker.Item key={item.key} label={item.label} value={item.key} />
              ))}
            </Picker>
          </View>
        </>
      ) : null}

      <Text style={styles.fieldLabel}>Category</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
        {categories.map((item: TransactionCategory) => (
          <Pressable
            key={item}
            onPress={() => setCategory(item)}
            style={[styles.categoryChip, category === item ? styles.categoryChipActive : null]}
          >
            <Text style={[styles.categoryChipLabel, category === item ? styles.categoryChipLabelActive : null]}>
              {item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <Pressable onPress={handleSubmit} style={styles.submitButton}>
        <Text style={styles.submitLabel}>Save transaction</Text>
      </Pressable>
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
  segmentRow: {
    flexDirection: 'row',
    backgroundColor: '#e2e8f0',
    borderRadius: 16,
    padding: 4,
    marginBottom: 14,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  segmentButtonActive: {
    backgroundColor: '#0f172a',
  },
  segmentLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  segmentLabelActive: {
    color: '#f8fafc',
  },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#0f172a',
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 10,
  },
  pickerWrap: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    backgroundColor: '#f8fafc',
    marginBottom: 12,
    overflow: 'hidden',
  },
  picker: {
    color: '#0f172a',
  },
  categoryRow: {
    paddingBottom: 6,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#eff6ff',
    marginRight: 10,
    marginBottom: 8,
  },
  categoryChipActive: {
    backgroundColor: '#2563eb',
  },
  categoryChipLabel: {
    color: '#1d4ed8',
    fontWeight: '600',
  },
  categoryChipLabelActive: {
    color: '#ffffff',
  },
  submitButton: {
    marginTop: 14,
    backgroundColor: '#8b5cf6',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  submitLabel: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
});

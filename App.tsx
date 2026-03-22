import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

import { CategoryBreakdown } from './src/components/CategoryBreakdown';
import { InsightPanel } from './src/components/InsightPanel';
import { MonthlyBarChart } from './src/components/MonthlyBarChart';
import { SpendingPulseChart } from './src/components/SpendingPulseChart';
import { SummaryCard } from './src/components/SummaryCard';
import { TransactionForm } from './src/components/TransactionForm';
import { TransactionList } from './src/components/TransactionList';
import { sampleAccounts } from './src/data/sampleAccounts';
import { sampleTransactions } from './src/data/sampleTransactions';
import { sampleUsers } from './src/data/sampleUsers';
import {
  APP_PAGE_TABS,
  AppPage,
  BUDGET_ADJUSTMENT_STEP,
  DEFAULT_CURRENCY_CODE,
  DEFAULT_MONTHLY_BUDGET,
  DEFAULT_SIGNUP_ACCOUNT_NAME,
  DEMO_LOGIN_EMAIL,
  DEMO_LOGIN_PASSWORD,
  MIN_MONTHLY_BUDGET,
  SPENDING_PULSE_WINDOW_DAYS,
} from './src/config/appConfig';
import { Account, AuthUser, Transaction } from './src/types';
import {
  formatCurrency,
  getBalance,
  getCategoryTotals,
  getCurrentMonthKey,
  getExpenseRatio,
  getExpenseTotal,
  getFinancialHealthScore,
  getIncomeTotal,
  getMonthLabel,
  getMonthlyTotals,
  getMonthlyTransactions,
  getRecentDailyExpenses,
  getSavingsRate,
  normalizeCurrencyCode,
  sortTransactions,
} from './src/utils/finance';
import {
  clearStoredSessionUserId,
  loadStoredAccounts,
  loadStoredFocusItems,
  loadStoredSessionUserId,
  loadStoredTransactions,
  loadStoredUsers,
  saveStoredAccounts,
  saveStoredFocusItems,
  saveStoredSessionUserId,
  saveStoredTransactions,
  saveStoredUsers,
} from './src/utils/authStorage';
import { loadBackendState, saveBackendState } from './src/services/backendApi';

export default function App() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isAuthBootstrapping, setIsAuthBootstrapping] = useState(true);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [signupAccountName, setSignupAccountName] = useState(DEFAULT_SIGNUP_ACCOUNT_NAME);
  const [signupInstitution, setSignupInstitution] = useState('');
  const [signupOpeningBalance, setSignupOpeningBalance] = useState('0');
  const [signupCurrencyCode, setSignupCurrencyCode] = useState(DEFAULT_CURRENCY_CODE);
  const [activePage, setActivePage] = useState<AppPage>('home');
  const [transactions, setTransactions] = useState<Transaction[]>(sortTransactions(sampleTransactions));
  const [selectedMonthKey, setSelectedMonthKey] = useState(getCurrentMonthKey());
  const [monthlyBudgetTarget, setMonthlyBudgetTarget] = useState(DEFAULT_MONTHLY_BUDGET);
  const [currencyCode, setCurrencyCode] = useState(DEFAULT_CURRENCY_CODE);
  const [cashFlowItems, setCashFlowItems] = useState<string[]>([]);
  const [trendsItems, setTrendsItems] = useState<string[]>([]);
  const [goalsItems, setGoalsItems] = useState<string[]>([]);
  const [focusTarget, setFocusTarget] = useState<'cashFlow' | 'trends' | 'goals'>('cashFlow');
  const [focusInput, setFocusInput] = useState('');
  const [fixedExpenseTitleInput, setFixedExpenseTitleInput] = useState('');
  const [fixedExpenseAmountInput, setFixedExpenseAmountInput] = useState('');
  const [transactionsView, setTransactionsView] = useState<'add' | 'history'>('add');
  const [selectedAuthFeature, setSelectedAuthFeature] = useState<'track' | 'insights' | 'export'>('track');

  const currentUser = useMemo(
    () => users.find((user) => user.id === currentUserId),
    [currentUserId, users],
  );
  const pageTabIcons: Record<AppPage, string> = {
    home: '🏠',
    analytics: '📊',
    transactions: '🧾',
    account: '👤',
  };
  const authFeatureContent: Record<'track' | 'insights' | 'export', { title: string; subtitle: string; bullets: string[] }> = {
    track: {
      title: 'Track your cash flow',
      subtitle: 'Add income and expenses quickly with clean monthly views.',
      bullets: ['Fast income and expense entry', 'Category-based tracking', 'Simple monthly rollups'],
    },
    insights: {
      title: 'Understand spending trends',
      subtitle: 'See where money goes and keep your budget under control.',
      bullets: ['Clear monthly summaries', 'Category breakdown charts', 'Budget progress tracking'],
    },
    export: {
      title: 'Export and share reports',
      subtitle: 'Download transactions when you need backups or reporting.',
      bullets: ['CSV export ready for Excel', 'Account-level reporting', 'Portable monthly history'],
    },
  };
  const selectedAuthContent = authFeatureContent[selectedAuthFeature];

  useEffect(() => {
    const bootstrapAuth = async () => {
      try {
        const [storedUsers, storedAccounts, storedSessionUserId, storedTransactions, storedFocusItems, backendState] = await Promise.all([
          loadStoredUsers(),
          loadStoredAccounts(),
          loadStoredSessionUserId(),
          loadStoredTransactions(),
          loadStoredFocusItems(),
          loadBackendState(),
        ]);

        const sourceUsers = backendState?.users.length ? backendState.users : storedUsers;
        const sourceAccounts = backendState?.accounts.length ? backendState.accounts : storedAccounts;
        const sourceTransactions = backendState?.transactions.length ? backendState.transactions : storedTransactions;
        const sourceFocusItems = backendState?.focusItems ?? storedFocusItems;
        const sourceSessionUserId = backendState?.sessionUserId ?? storedSessionUserId;

        const userMap = new Map<string, AuthUser>();
        sourceUsers.forEach((storedUser) => userMap.set(storedUser.id, storedUser));
        sampleUsers.forEach((seedUser) => userMap.set(seedUser.id, seedUser));
        const nextUsers = Array.from(userMap.values());

        const accountMap = new Map<string, Account>();
        sourceAccounts.forEach((storedAccount) => accountMap.set(storedAccount.id, storedAccount));
        sampleAccounts.forEach((seedAccount) => accountMap.set(seedAccount.id, seedAccount));
        const nextAccounts = Array.from(accountMap.values());

        setUsers(nextUsers);
        setAccounts(nextAccounts);
        setTransactions(sortTransactions(sourceTransactions.length > 0 ? sourceTransactions : sampleTransactions));
        setCashFlowItems(sourceFocusItems.cashFlowItems ?? []);
        setTrendsItems(sourceFocusItems.trendsItems ?? []);
        setGoalsItems(sourceFocusItems.goalsItems ?? []);

        if (nextUsers.length !== storedUsers.length || nextAccounts.length !== storedAccounts.length) {
          await Promise.all([
            saveStoredUsers(nextUsers),
            saveStoredAccounts(nextAccounts),
          ]);
        }

        const sessionExists = nextUsers.some((user: AuthUser) => user.id === sourceSessionUserId);
        setCurrentUserId(sessionExists ? sourceSessionUserId : null);
      } catch {
        setUsers(sampleUsers);
        setAccounts(sampleAccounts);
        setTransactions(sortTransactions(sampleTransactions));
        setCashFlowItems([]);
        setTrendsItems([]);
        setGoalsItems([]);
        setCurrentUserId(null);
      } finally {
        setIsAuthBootstrapping(false);
      }
    };

    bootstrapAuth();
  }, []);

  useEffect(() => {
    if (isAuthBootstrapping) {
      return;
    }

    const persistTransactions = async () => {
      try {
        await saveStoredTransactions(transactions);
      } catch {
      }
    };

    persistTransactions();
  }, [isAuthBootstrapping, transactions]);

  useEffect(() => {
    if (isAuthBootstrapping) {
      return;
    }

    const persistFocusItems = async () => {
      try {
        await saveStoredFocusItems({
          cashFlowItems,
          trendsItems,
          goalsItems,
        });
      } catch {
      }
    };

    persistFocusItems();
  }, [cashFlowItems, goalsItems, isAuthBootstrapping, trendsItems]);

  useEffect(() => {
    if (isAuthBootstrapping) {
      return;
    }

    const syncBackend = async () => {
      await saveBackendState({
        users,
        accounts,
        transactions,
        focusItems: {
          cashFlowItems,
          trendsItems,
          goalsItems,
        },
        sessionUserId: currentUserId,
      });
    };

    syncBackend();
  }, [
    accounts,
    cashFlowItems,
    currentUserId,
    goalsItems,
    isAuthBootstrapping,
    transactions,
    trendsItems,
    users,
  ]);

  const availableAccounts = useMemo(
    () => (currentUser ? accounts.filter((account) => account.userId === currentUser.id) : []),
    [accounts, currentUser],
  );

  useEffect(() => {
    if (!currentUser) {
      setSelectedAccountId('');
      return;
    }

    setSelectedAccountId(currentUser.accountId);
  }, [currentUser]);

  const selectedAccount = useMemo(
    () => availableAccounts.find((account) => account.id === selectedAccountId) ?? availableAccounts[0],
    [availableAccounts, selectedAccountId],
  );
  const accountTransactions = useMemo(
    () => transactions.filter((transaction) => transaction.accountId === selectedAccount?.id),
    [selectedAccount?.id, transactions],
  );

  useEffect(() => {
    if (!selectedAccount) {
      return;
    }

    const normalized = normalizeCurrencyCode(selectedAccount.currencyCode);
    setCurrencyCode(normalized || DEFAULT_CURRENCY_CODE);
  }, [selectedAccount]);

  const monthlyTotals = useMemo(() => getMonthlyTotals(accountTransactions), [accountTransactions]);
  const availableMonths = useMemo(
    () => [...monthlyTotals].sort((a, b) => b.monthKey.localeCompare(a.monthKey)),
    [monthlyTotals],
  );
  const activeMonth =
    availableMonths.find((item: { monthKey: string }) => item.monthKey === selectedMonthKey)?.monthKey ??
    availableMonths[0]?.monthKey ??
    getCurrentMonthKey();
  const monthTransactions = useMemo(
    () => sortTransactions(getMonthlyTransactions(accountTransactions, activeMonth)),
    [accountTransactions, activeMonth],
  );
  const monthIncome = useMemo(() => getIncomeTotal(monthTransactions), [monthTransactions]);
  const monthExpense = useMemo(() => getExpenseTotal(monthTransactions), [monthTransactions]);
  const monthBalance = useMemo(() => getBalance(monthTransactions), [monthTransactions]);
  const monthSavingsRate = useMemo(() => getSavingsRate(monthTransactions), [monthTransactions]);
  const monthExpenseRatio = useMemo(() => getExpenseRatio(monthTransactions), [monthTransactions]);
  const healthScore = useMemo(() => getFinancialHealthScore(monthTransactions), [monthTransactions]);
  const monthCategories = useMemo(() => getCategoryTotals(monthTransactions), [monthTransactions]);
  const dailyExpenseData = useMemo(
    () => getRecentDailyExpenses(monthTransactions, activeMonth, SPENDING_PULSE_WINDOW_DAYS),
    [activeMonth, monthTransactions],
  );
  const accountMoney = useMemo(() => {
    if (!selectedAccount) {
      return 0;
    }

    return selectedAccount.openingBalance + getBalance(accountTransactions);
  }, [accountTransactions, selectedAccount]);
  const budgetRemaining = monthExpense <= monthlyBudgetTarget ? monthlyBudgetTarget - monthExpense : 0;
  const budgetUsedPercent = monthlyBudgetTarget === 0
    ? 0
    : Math.min(100, Math.round((monthExpense / monthlyBudgetTarget) * 100));
  const isBudgetGoalReached = monthExpense <= monthlyBudgetTarget;
  const topCategory = monthCategories[0]?.category ?? 'No expenses yet';
  const transactionCountLabel = `${monthTransactions.length} transactions`;
  const avgDailySpend = dailyExpenseData.length === 0
    ? 0
    : Math.round(dailyExpenseData.reduce((sum, item) => sum + item.total, 0) / dailyExpenseData.length);
  const largestExpense = monthTransactions
    .filter((item) => item.type === 'expense')
    .reduce((max, item) => Math.max(max, item.amount), 0);
  const activeDays = dailyExpenseData.filter((item) => item.total > 0).length;
  const fixedExpenseTotal = monthTransactions
    .filter((item) => item.type === 'expense' && item.expenseKind === 'fixed')
    .reduce((sum, item) => sum + item.amount, 0);
  const fixedExpenseRows = useMemo(
    () => monthTransactions.filter((item) => item.type === 'expense' && item.expenseKind === 'fixed'),
    [monthTransactions],
  );
  const variableExpenseTotal = monthTransactions
    .filter((item) => item.type === 'expense' && (item.expenseKind ?? 'variable') === 'variable')
    .reduce((sum, item) => sum + item.amount, 0);
  const fixedExpensePercent = monthExpense === 0 ? 0 : Math.round((fixedExpenseTotal / monthExpense) * 100);
  const variableExpensePercent = monthExpense === 0 ? 0 : Math.round((variableExpenseTotal / monthExpense) * 100);

  const handleAddTransaction = (transaction: Omit<Transaction, 'id' | 'accountId'>) => {
    if (!selectedAccount) {
      return;
    }

    const nextDate = transaction.date?.trim() || new Date().toISOString().slice(0, 10);

    const nextTransaction: Transaction = {
      ...transaction,
      date: nextDate,
      id: `transaction-${Date.now()}`,
      accountId: selectedAccount.id,
    };

    setTransactions((current: Transaction[]) => sortTransactions([nextTransaction, ...current]));
    setSelectedMonthKey(nextDate.slice(0, 7));
  };

  const handleAddFixedExpenseRow = () => {
    if (!selectedAccount) {
      return;
    }

    const title = fixedExpenseTitleInput.trim() || 'Fixed Expense';
    const amount = Number(fixedExpenseAmountInput) || 0;

    const fixedDate = `${activeMonth}-01`;

    const nextTransaction: Transaction = {
      id: `transaction-${Date.now()}`,
      accountId: selectedAccount.id,
      title,
      amount,
      type: 'expense',
      expenseKind: 'fixed',
      category: 'Bills',
      date: fixedDate,
    };

    setTransactions((current: Transaction[]) => sortTransactions([nextTransaction, ...current]));
    setSelectedMonthKey(activeMonth);
    setFixedExpenseTitleInput('');
    setFixedExpenseAmountInput('');
  };

  const addFocusItem = (target: 'cashFlow' | 'trends' | 'goals', value?: string) => {
    const nextValue = (value ?? focusInput).trim();

    if (!nextValue) {
      return;
    }

    if (target === 'cashFlow') {
      setCashFlowItems((current) => {
        if (current.some((item) => item.toLowerCase() === nextValue.toLowerCase())) {
          return current;
        }

        return [...current, nextValue];
      });
      if (!value) {
        setFocusInput('');
      }
      return;
    }

    if (target === 'trends') {
      setTrendsItems((current) => {
        if (current.some((item) => item.toLowerCase() === nextValue.toLowerCase())) {
          return current;
        }

        return [...current, nextValue];
      });
      if (!value) {
        setFocusInput('');
      }
      return;
    }

    setGoalsItems((current) => {
      if (current.some((item) => item.toLowerCase() === nextValue.toLowerCase())) {
        return current;
      }

      return [...current, nextValue];
    });
    if (!value) {
      setFocusInput('');
    }
  };

  const removeFocusItem = (target: 'cashFlow' | 'trends' | 'goals', itemToRemove: string) => {
    if (target === 'cashFlow') {
      setCashFlowItems((current) => current.filter((item) => item !== itemToRemove));
      return;
    }

    if (target === 'trends') {
      setTrendsItems((current) => current.filter((item) => item !== itemToRemove));
      return;
    }

    setGoalsItems((current) => current.filter((item) => item !== itemToRemove));
  };

  const saveAuthStateToBackend = async (
    sessionUserId: string | null,
    nextUsers: AuthUser[] = users,
    nextAccounts: Account[] = accounts,
  ) => {
    await saveBackendState({
      users: nextUsers,
      accounts: nextAccounts,
      transactions,
      focusItems: {
        cashFlowItems,
        trendsItems,
        goalsItems,
      },
      sessionUserId,
    });
  };

  const handleLogin = async () => {
    const email = loginEmail.trim().toLowerCase();
    const password = loginPassword.trim();

    let matchedUser = users.find((user) => {
      const userEmailMatches = user.email.toLowerCase() === email;
      const linkedAccount = accounts.find((account) => account.id === user.accountId);
      const accountEmailMatches = linkedAccount?.userEmail.toLowerCase() === email;

      return (userEmailMatches || accountEmailMatches) && user.password === password;
    });

    let usersForSave = users;
    let accountsForSave = accounts;

    if (!matchedUser && email === DEMO_LOGIN_EMAIL && password === DEMO_LOGIN_PASSWORD) {
      const seedUser = sampleUsers[0];
      const seedAccount = sampleAccounts[0];

      if (seedUser && seedAccount) {
        const nextUsers = [
          ...users.filter((user) => user.id !== seedUser.id),
          seedUser,
        ];
        const nextAccounts = [
          ...accounts.filter((account) => account.id !== seedAccount.id),
          seedAccount,
        ];

        usersForSave = nextUsers;
        accountsForSave = nextAccounts;

        setUsers(nextUsers);
        setAccounts(nextAccounts);
        await Promise.all([
          saveStoredUsers(nextUsers),
          saveStoredAccounts(nextAccounts),
        ]);

        matchedUser = seedUser;
      }
    }

    if (!matchedUser) {
      Alert.alert('Login failed', 'Incorrect email or password.');
      return;
    }

    setCurrentUserId(matchedUser.id);
    await saveStoredSessionUserId(matchedUser.id);
    await saveAuthStateToBackend(matchedUser.id, usersForSave, accountsForSave);
    setActivePage('home');
    setLoginPassword('');
  };

  const handleSignup = async () => {
    const timestamp = Date.now();
    const name = signupName.trim() || 'User';
    const email = signupEmail.trim().toLowerCase() || `user-${timestamp}@local.app`;
    const password = signupPassword.trim() || 'password123';
    const accountName = signupAccountName.trim() || DEFAULT_SIGNUP_ACCOUNT_NAME;
    const institution = signupInstitution.trim() || 'Bank';
    const openingBalance = Number(signupOpeningBalance) || 0;
    const normalizedCurrency = normalizeCurrencyCode(signupCurrencyCode) || DEFAULT_CURRENCY_CODE;

    const newUserId = `user-${timestamp}`;
    const newAccountId = `acc-${timestamp}`;

    const newAccount: Account = {
      id: newAccountId,
      userId: newUserId,
      userName: name,
      userEmail: email,
      accountName,
      institution,
      openingBalance,
      currencyCode: normalizedCurrency,
    };

    const newUser: AuthUser = {
      id: newUserId,
      name,
      email,
      password,
      accountId: newAccountId,
    };

    const nextAccounts = [...accounts, newAccount];
    const nextUsers = [...users, newUser];

    setAccounts(nextAccounts);
    setUsers(nextUsers);
    setCurrentUserId(newUserId);
    setActivePage('home');
    setAuthMode('login');
    setCurrencyCode(normalizedCurrency);
    setSignupPassword('');
    setSignupConfirmPassword('');

    await Promise.all([
      saveStoredAccounts(nextAccounts),
      saveStoredUsers(nextUsers),
      saveStoredSessionUserId(newUserId),
    ]);

    await saveAuthStateToBackend(newUserId, nextUsers, nextAccounts);
  };

  const handleSignout = async () => {
    setCurrentUserId(null);
    setActivePage('home');
    setSelectedAccountId('');
    setLoginPassword('');
    await clearStoredSessionUserId();
    await saveAuthStateToBackend(null);
  };

  const handleDownloadTransactions = async () => {
    if (monthTransactions.length === 0) {
      Alert.alert('No data', 'Add transactions before exporting.');
      return;
    }

    const header = ['Date', 'Type', 'Expense Type', 'Category', 'Title', 'Amount', 'Currency', 'Account'];
    const rows = monthTransactions.map((transaction) => {
      const safeTitle = transaction.title.replace(/"/g, '""');
      return [
        transaction.date,
        transaction.type,
        transaction.type === 'expense' ? transaction.expenseKind ?? 'variable' : '',
        transaction.category,
        `"${safeTitle}"`,
        String(transaction.amount),
        currencyCode,
        selectedAccount?.accountName ?? '',
      ].join(',');
    });

    const csv = [header.join(','), ...rows].join('\n');
    const fileName = `transactions-${activeMonth}.csv`;

    if (Platform.OS === 'web') {
      Alert.alert('Export not available on web', 'Use the mobile app to export transactions as CSV.');
      return;
    }

    const directory = FileSystem.cacheDirectory ?? FileSystem.documentDirectory;
    if (!directory) {
      Alert.alert('Export failed', 'Unable to access file storage.');
      return;
    }

    const fileUri = `${directory}${fileName}`;
    await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: FileSystem.EncodingType.UTF8 });

    const canShare = await Sharing.isAvailableAsync();
    if (!canShare) {
      Alert.alert('Export saved', `CSV file saved to: ${fileUri}`);
      return;
    }

    await Sharing.shareAsync(fileUri, {
      mimeType: 'text/csv',
      dialogTitle: 'Export transactions',
      UTI: 'public.comma-separated-values-text',
    });
  };

  if (isAuthBootstrapping) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color="#38bdf8" />
          <Text style={styles.loaderText}>Loading your account...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!currentUser) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ExpoStatusBar style="light" />
        <StatusBar barStyle="light-content" />
        <ScrollView style={styles.screen} contentContainerStyle={styles.authContent}>
          <View style={styles.authHero}>
            <View style={styles.authHeroGlowTop} />
            <View style={styles.authHeroGlowBottom} />
            <Text style={styles.eyebrow}>Expense Tracker</Text>
            <Text style={styles.authTitle}>{selectedAuthContent.title}</Text>
            <Text style={styles.authSubtitle}>{selectedAuthContent.subtitle}</Text>

            <View style={styles.authImageFrame}>
              <Image source={require('./src/img/finance.png')} style={styles.authHeroImage} resizeMode="cover" />
            </View>

            <View style={styles.authBadgeRow}>
              <Pressable
                onPress={() => setSelectedAuthFeature('track')}
                style={[styles.authBadge, selectedAuthFeature === 'track' ? styles.authBadgeActive : null]}
              >
                <Text style={[styles.authBadgeText, selectedAuthFeature === 'track' ? styles.authBadgeTextActive : null]}>Track</Text>
              </Pressable>
              <Pressable
                onPress={() => setSelectedAuthFeature('insights')}
                style={[styles.authBadge, selectedAuthFeature === 'insights' ? styles.authBadgeActive : null]}
              >
                <Text style={[styles.authBadgeText, selectedAuthFeature === 'insights' ? styles.authBadgeTextActive : null]}>Insights</Text>
              </Pressable>
              <Pressable
                onPress={() => setSelectedAuthFeature('export')}
                style={[styles.authBadge, selectedAuthFeature === 'export' ? styles.authBadgeActive : null]}
              >
                <Text style={[styles.authBadgeText, selectedAuthFeature === 'export' ? styles.authBadgeTextActive : null]}>Export</Text>
              </Pressable>
            </View>

            <View style={styles.authPreviewList}>
              {selectedAuthContent.bullets.map((item) => (
                <Text key={item} style={styles.authPreviewItem}>• {item}</Text>
              ))}
            </View>
          </View>

          <View style={styles.authCard}>
            <View style={styles.authCardHeaderSimple}>
              <Text style={styles.authCardTitle}>{authMode === 'login' ? 'Sign in' : 'Create account'}</Text>
              <Text style={styles.authCardSubtitle}>Use your details to continue</Text>
            </View>

            <View style={styles.authSwitchRow}>
              <Pressable
                style={[styles.authSwitchButton, authMode === 'login' ? styles.authSwitchButtonActive : null]}
                onPress={() => setAuthMode('login')}
              >
                <Text style={[styles.authSwitchLabel, authMode === 'login' ? styles.authSwitchLabelActive : null]}>Login</Text>
              </Pressable>
              <Pressable
                style={[styles.authSwitchButton, authMode === 'signup' ? styles.authSwitchButtonActive : null]}
                onPress={() => setAuthMode('signup')}
              >
                <Text style={[styles.authSwitchLabel, authMode === 'signup' ? styles.authSwitchLabelActive : null]}>Signup</Text>
              </Pressable>
            </View>

            <Text style={styles.authModeHint}>
              {authMode === 'login' ? 'Enter your account details to sign in.' : 'Create your profile and start tracking.'}
            </Text>

            {authMode === 'login' ? (
              <>
                <TextInput
                  value={loginEmail}
                  onChangeText={setLoginEmail}
                  placeholder="Email"
                  placeholderTextColor="#94a3b8"
                  autoCapitalize="none"
                  style={styles.authInput}
                />
                <TextInput
                  value={loginPassword}
                  onChangeText={setLoginPassword}
                  placeholder="Password"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry
                  style={styles.authInput}
                />
                <Pressable style={styles.authPrimaryButton} onPress={handleLogin}>
                  <Text style={styles.authPrimaryLabel}>Sign in</Text>
                </Pressable>
                <Pressable
                  style={styles.authDemoButton}
                  onPress={() => {
                    setLoginEmail(DEMO_LOGIN_EMAIL);
                    setLoginPassword(DEMO_LOGIN_PASSWORD);
                  }}
                >
                  <Text style={styles.authDemoButtonLabel}>Use demo account</Text>
                </Pressable>
                <Text style={styles.authHint}>Demo: {DEMO_LOGIN_EMAIL}</Text>
              </>
            ) : (
              <>
                <TextInput
                  value={signupName}
                  onChangeText={setSignupName}
                  placeholder="Full name"
                  placeholderTextColor="#94a3b8"
                  style={styles.authInput}
                />
                <TextInput
                  value={signupEmail}
                  onChangeText={setSignupEmail}
                  placeholder="Email"
                  placeholderTextColor="#94a3b8"
                  autoCapitalize="none"
                  style={styles.authInput}
                />
                <TextInput
                  value={signupPassword}
                  onChangeText={setSignupPassword}
                  placeholder="Password (min 6 chars)"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry
                  style={styles.authInput}
                />
                <TextInput
                  value={signupConfirmPassword}
                  onChangeText={setSignupConfirmPassword}
                  placeholder="Confirm password"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry
                  style={styles.authInput}
                />
                <TextInput
                  value={signupAccountName}
                  onChangeText={setSignupAccountName}
                  placeholder="Account name"
                  placeholderTextColor="#94a3b8"
                  style={styles.authInput}
                />
                <TextInput
                  value={signupInstitution}
                  onChangeText={setSignupInstitution}
                  placeholder="Bank / Institution"
                  placeholderTextColor="#94a3b8"
                  style={styles.authInput}
                />
                <View style={styles.authInlineRow}>
                  <TextInput
                    value={signupOpeningBalance}
                    onChangeText={setSignupOpeningBalance}
                    placeholder="Opening balance"
                    placeholderTextColor="#94a3b8"
                    keyboardType="decimal-pad"
                    style={[styles.authInput, styles.authInlineInput]}
                  />
                  <TextInput
                    value={signupCurrencyCode}
                    onChangeText={setSignupCurrencyCode}
                    placeholder="CAD"
                    placeholderTextColor="#94a3b8"
                    autoCapitalize="characters"
                    maxLength={3}
                    style={[styles.authInput, styles.authInlineInput]}
                  />
                </View>
                <Pressable style={styles.authPrimaryButton} onPress={handleSignup}>
                  <Text style={styles.authPrimaryLabel}>Create account</Text>
                </Pressable>
              </>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ExpoStatusBar style="light" />
      <StatusBar barStyle="light-content" />
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroGlowOne} />
          <View style={styles.heroGlowTwo} />
          <View style={styles.heroTopRow}>
            <Text style={styles.userWelcome}>Hi, {currentUser.name}</Text>
            <Pressable style={styles.signoutButton} onPress={handleSignout}>
              <Text style={styles.signoutLabel}>Sign out</Text>
            </Pressable>
          </View>
          <Text style={styles.eyebrow}>Expense Tracker</Text>
          <Text style={styles.title}>Track income, expenses, and monthly trends.</Text>
          <Text style={styles.subtitle}>
            Track your money month by month.
          </Text>

          <View style={styles.heroFocusRow}>
            <Text style={styles.heroFocusItem}>💰 Cash Flow • {cashFlowItems.length}</Text>
            <Text style={styles.heroFocusItem}>📈 Trends • {trendsItems.length}</Text>
            <Text style={styles.heroFocusItem}>🎯 Goals • {goalsItems.length}</Text>
          </View>

          <View style={styles.heroPillRow}>
            <View style={styles.heroPill}>
              <Text style={styles.heroPillLabel}>Selected Month</Text>
              <Text style={styles.heroPillValue}>{getMonthLabel(activeMonth)}</Text>
            </View>
            <View style={styles.heroPill}>
              <Text style={styles.heroPillLabel}>Net Balance</Text>
              <Text style={styles.heroPillValue}>{formatCurrency(monthBalance, currencyCode)}</Text>
            </View>
          </View>

          <View style={styles.accountCard}>
            <Text style={styles.accountLabel}>Account & User</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.accountTabsRow}>
              {availableAccounts.map((account) => (
                <Pressable
                  key={account.id}
                  onPress={() => setSelectedAccountId(account.id)}
                  style={[styles.accountTab, selectedAccount?.id === account.id ? styles.accountTabActive : null]}
                >
                  <Text style={[styles.accountTabTitle, selectedAccount?.id === account.id ? styles.accountTabTitleActive : null]}>
                    {account.accountName}
                  </Text>
                  <Text style={[styles.accountTabMeta, selectedAccount?.id === account.id ? styles.accountTabMetaActive : null]}>
                    {account.userName}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            {selectedAccount ? (
              <View style={styles.accountDetailRow}>
                <View>
                  <Text style={styles.accountDetailText}>{selectedAccount.userName}</Text>
                  <Text style={styles.accountDetailSubtext}>{selectedAccount.userEmail}</Text>
                  <Text style={styles.accountDetailSubtext}>{selectedAccount.institution}</Text>
                </View>
                <View>
                  <Text style={styles.accountMoneyLabel}>Account Money</Text>
                  <Text style={styles.accountMoneyValue}>{formatCurrency(accountMoney, currencyCode)}</Text>
                </View>
              </View>
            ) : null}
          </View>

        </View>

        <View style={styles.pageTabsRow}>
          {APP_PAGE_TABS.map((tab) => (
            <Pressable
              key={tab.key}
              onPress={() => setActivePage(tab.key)}
              style={[styles.pageTab, activePage === tab.key ? styles.pageTabActive : null]}
            >
              <Text style={styles.pageTabIcon}>{pageTabIcons[tab.key]}</Text>
              <Text style={[styles.pageTabLabel, activePage === tab.key ? styles.pageTabLabelActive : null]}>
                {tab.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.pageSectionHeaderWrap}>
          <Text style={styles.pageSectionHeader}>Monthly Focus</Text>
        </View>
        <View style={styles.monthTabsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.monthTabs}>
            {availableMonths.map((item: { monthKey: string }) => (
              <Pressable
                key={item.monthKey}
                onPress={() => setSelectedMonthKey(item.monthKey)}
                style={[styles.monthTab, activeMonth === item.monthKey ? styles.monthTabActive : null]}
              >
                <Text style={[styles.monthTabLabel, activeMonth === item.monthKey ? styles.monthTabLabelActive : null]}>
                  {getMonthLabel(item.monthKey)}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {activePage === 'home' ? (
          <>
            <View style={styles.summaryGrid}>
              <SummaryCard
                label="Income"
                value={formatCurrency(monthIncome, currencyCode)}
                accent="#22c55e"
                helper="Money added this month"
              />
              <SummaryCard
                label="Expenses"
                value={formatCurrency(monthExpense, currencyCode)}
                accent="#ef4444"
                helper="Outgoing this month"
              />
              <SummaryCard
                label="Balance"
                value={formatCurrency(monthBalance, currencyCode)}
                accent="#2563eb"
                helper="Income minus expenses"
              />
              <SummaryCard
                label="Savings Rate"
                value={`${monthSavingsRate}%`}
                accent="#8b5cf6"
                helper="Share of income retained"
              />
            </View>

            <View style={styles.goalCard}>
              <View style={styles.goalHeaderRow}>
                <Text style={styles.goalTitle}>Budget Goal Tracker</Text>
                <Text style={styles.goalBadge}>{isBudgetGoalReached ? 'On Track 🎉' : 'Watch Spend'}</Text>
              </View>
              <Text style={styles.goalSubtitle}>
                Remaining this month: {formatCurrency(budgetRemaining, currencyCode)}
              </Text>
              <View style={styles.goalTrack}>
                <View style={[styles.goalFill, { width: `${Math.max(budgetUsedPercent, 4)}%` }]} />
              </View>
              <View style={styles.goalFooterRow}>
                <Text style={styles.goalFooterText}>Used: {formatCurrency(monthExpense, currencyCode)}</Text>
                <Text style={styles.goalFooterText}>Budget: {formatCurrency(monthlyBudgetTarget, currencyCode)}</Text>
              </View>
            </View>

            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Monthly Snapshot</Text>
              <Text style={styles.sectionSubTitle}>Key insights at a glance</Text>
              <View style={styles.profileRow}>
                <Text style={styles.profileLabel}>Health Score</Text>
                <Text style={styles.profileValue}>{healthScore}/100</Text>
              </View>
              <View style={styles.profileRow}>
                <Text style={styles.profileLabel}>Savings Rate</Text>
                <Text style={styles.profileValue}>{monthSavingsRate}%</Text>
              </View>
              <View style={styles.profileRow}>
                <Text style={styles.profileLabel}>Top Expense Category</Text>
                <Text style={styles.profileValue}>{topCategory}</Text>
              </View>
              <View style={styles.profileRow}>
                <Text style={styles.profileLabel}>Monthly Volume</Text>
                <Text style={styles.profileValue}>{transactionCountLabel}</Text>
              </View>
            </View>

            <View style={styles.linkCardsRow}>
              <Pressable style={styles.linkCard} onPress={() => setActivePage('analytics')}>
                <Text style={styles.linkCardTitle}>Analytics</Text>
                <Text style={styles.linkCardHint}>Charts and trends</Text>
              </Pressable>
              <Pressable style={styles.linkCard} onPress={() => setActivePage('transactions')}>
                <Text style={styles.linkCardTitle}>Transactions</Text>
                <Text style={styles.linkCardHint}>Add and review activity</Text>
              </Pressable>
              <Pressable style={styles.linkCard} onPress={() => setActivePage('account')}>
                <Text style={styles.linkCardTitle}>Account</Text>
                <Text style={styles.linkCardHint}>Profile and balance</Text>
              </Pressable>
            </View>
          </>
        ) : null}

        {activePage === 'analytics' ? (
          <>
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Fixed vs Variable Analysis</Text>
              <Text style={styles.sectionSubTitle}>Breakdown of your monthly expense mix</Text>

              <View style={styles.mixRow}>
                <View style={styles.mixItem}>
                  <Text style={styles.mixLabel}>Fixed Expenses</Text>
                  <Text style={styles.mixValue}>{formatCurrency(fixedExpenseTotal, currencyCode)}</Text>
                  <Text style={styles.mixPercent}>{fixedExpensePercent}% of expenses</Text>
                </View>
                <View style={styles.mixItem}>
                  <Text style={styles.mixLabel}>Variable Expenses</Text>
                  <Text style={styles.mixValue}>{formatCurrency(variableExpenseTotal, currencyCode)}</Text>
                  <Text style={styles.mixPercent}>{variableExpensePercent}% of expenses</Text>
                </View>
              </View>

              <View style={styles.mixTrack}>
                <View style={[styles.mixFixedFill, { width: `${Math.max(fixedExpensePercent, monthExpense ? 4 : 0)}%` }]} />
                <View style={[styles.mixVariableFill, { width: `${Math.max(variableExpensePercent, monthExpense ? 4 : 0)}%` }]} />
              </View>
            </View>

            <InsightPanel
              score={healthScore}
              savingsRate={monthSavingsRate}
              expenseRatio={monthExpenseRatio}
              balance={formatCurrency(monthBalance, currencyCode)}
            />

            <SpendingPulseChart
              data={dailyExpenseData}
              windowDays={SPENDING_PULSE_WINDOW_DAYS}
              budget={monthlyBudgetTarget}
              budgetStep={BUDGET_ADJUSTMENT_STEP}
              onDecreaseBudget={() =>
                setMonthlyBudgetTarget((current) => Math.max(MIN_MONTHLY_BUDGET, current - BUDGET_ADJUSTMENT_STEP))
              }
              onIncreaseBudget={() => setMonthlyBudgetTarget((current) => current + BUDGET_ADJUSTMENT_STEP)}
              monthExpense={monthExpense}
              remaining={budgetRemaining}
              currencyCode={currencyCode}
            />

            <MonthlyBarChart data={monthlyTotals} selectedMonthKey={activeMonth} currencyCode={currencyCode} />
            <CategoryBreakdown data={monthCategories} currencyCode={currencyCode} />
          </>
        ) : null}

        {activePage === 'transactions' ? (
          <>
            <View style={styles.transactionsHeroCard}>
              <View style={styles.transactionsHeroTopRow}>
                <View>
                  <Text style={styles.transactionsHeroTitle}>Transactions</Text>
                  <Text style={styles.transactionsHeroSubTitle}>Add entries, review this month, and export anytime.</Text>
                </View>
                <View style={styles.transactionsHeroBadge}>
                  <Text style={styles.transactionsHeroBadgeText}>{getMonthLabel(activeMonth)}</Text>
                </View>
              </View>

              <View style={styles.transactionsStatsRow}>
                <View style={[styles.transactionsStatCard, styles.transactionsStatCardFixed]}>
                  <Text style={styles.transactionsStatLabel}>Fixed</Text>
                  <Text style={styles.transactionsStatValue}>{formatCurrency(fixedExpenseTotal, currencyCode)}</Text>
                </View>
                <View style={[styles.transactionsStatCard, styles.transactionsStatCardVariable]}>
                  <Text style={styles.transactionsStatLabel}>Variable</Text>
                  <Text style={styles.transactionsStatValue}>{formatCurrency(variableExpenseTotal, currencyCode)}</Text>
                </View>
                <View style={styles.transactionsStatCard}>
                  <Text style={styles.transactionsStatLabel}>Entries</Text>
                  <Text style={styles.transactionsStatValue}>{monthTransactions.length}</Text>
                </View>
              </View>

              <Pressable style={styles.downloadButton} onPress={handleDownloadTransactions}>
                <Text style={styles.downloadButtonLabel}>⬇ Download CSV</Text>
              </Pressable>

              <View style={styles.transactionsViewSwitchRow}>
                <Pressable
                  onPress={() => setTransactionsView('add')}
                  style={[
                    styles.transactionsViewSwitchButton,
                    transactionsView === 'add' ? styles.transactionsViewSwitchButtonActive : null,
                  ]}
                >
                  <Text
                    style={[
                      styles.transactionsViewSwitchLabel,
                      transactionsView === 'add' ? styles.transactionsViewSwitchLabelActive : null,
                    ]}
                  >
                    Add
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setTransactionsView('history')}
                  style={[
                    styles.transactionsViewSwitchButton,
                    transactionsView === 'history' ? styles.transactionsViewSwitchButtonActive : null,
                  ]}
                >
                  <Text
                    style={[
                      styles.transactionsViewSwitchLabel,
                      transactionsView === 'history' ? styles.transactionsViewSwitchLabelActive : null,
                    ]}
                  >
                    History
                  </Text>
                </Pressable>
              </View>
            </View>

            {transactionsView === 'add' ? (
              <>
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>Fixed Expenses Table</Text>
                  <Text style={styles.sectionSubTitle}>Add fixed expense amounts for {getMonthLabel(activeMonth)}.</Text>

                  <View style={styles.tableHeaderRow}>
                    <Text style={[styles.tableHeaderCell, styles.tableHeaderName]}>Name</Text>
                    <Text style={[styles.tableHeaderCell, styles.tableHeaderAmount]}>Amount</Text>
                    <Text style={[styles.tableHeaderCell, styles.tableHeaderDate]}>Date</Text>
                  </View>

                  <View style={styles.tableInputRow}>
                    <TextInput
                      value={fixedExpenseTitleInput}
                      onChangeText={setFixedExpenseTitleInput}
                      placeholder="e.g. Rent"
                      placeholderTextColor="#94a3b8"
                      style={[styles.tableInputCell, styles.tableHeaderName]}
                    />
                    <TextInput
                      value={fixedExpenseAmountInput}
                      onChangeText={setFixedExpenseAmountInput}
                      placeholder="0"
                      placeholderTextColor="#94a3b8"
                      keyboardType="decimal-pad"
                      style={[styles.tableInputCell, styles.tableHeaderAmount]}
                    />
                    <Text style={[styles.tableDateValue, styles.tableHeaderDate]}>{`${activeMonth}-01`}</Text>
                  </View>

                  <Pressable style={styles.tableAddButton} onPress={handleAddFixedExpenseRow}>
                    <Text style={styles.tableAddButtonLabel}>Add Fixed Expense</Text>
                  </Pressable>

                  {fixedExpenseRows.length === 0 ? (
                    <Text style={styles.tableEmptyText}>No fixed expenses added for this month.</Text>
                  ) : (
                    fixedExpenseRows.slice(0, 8).map((item) => (
                      <View key={item.id} style={styles.tableDataRow}>
                        <Text style={[styles.tableDataCell, styles.tableHeaderName]} numberOfLines={1}>{item.title}</Text>
                        <Text style={[styles.tableDataCell, styles.tableHeaderAmount]}>{formatCurrency(item.amount, currencyCode)}</Text>
                        <Text style={[styles.tableDataCell, styles.tableHeaderDate]}>{item.date}</Text>
                      </View>
                    ))
                  )}
                </View>

                <TransactionForm onAddTransaction={handleAddTransaction} />
              </>
            ) : (
              <TransactionList transactions={monthTransactions} currencyCode={currencyCode} />
            )}
          </>
        ) : null}

        {activePage === 'account' ? (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Account Overview</Text>
            <Text style={styles.sectionSubTitle}>Your current profile and account details</Text>

            <View style={styles.profileRow}>
              <Text style={styles.profileLabel}>User</Text>
              <Text style={styles.profileValue}>{currentUser.name}</Text>
            </View>
            <View style={styles.profileRow}>
              <Text style={styles.profileLabel}>Email</Text>
              <Text style={styles.profileValue}>{currentUser.email}</Text>
            </View>
            <View style={styles.profileRow}>
              <Text style={styles.profileLabel}>Institution</Text>
              <Text style={styles.profileValue}>{selectedAccount?.institution ?? '-'}</Text>
            </View>
            <View style={styles.profileRow}>
              <Text style={styles.profileLabel}>Account Money</Text>
              <Text style={styles.profileValue}>{formatCurrency(accountMoney, currencyCode)}</Text>
            </View>

            <Text style={styles.sectionSubHeader}>Focus Items</Text>
            <View style={styles.focusTargetRow}>
              <Pressable
                style={[styles.focusTargetChip, focusTarget === 'cashFlow' ? styles.focusTargetChipActive : null]}
                onPress={() => setFocusTarget('cashFlow')}
              >
                <Text style={[styles.focusTargetChipText, focusTarget === 'cashFlow' ? styles.focusTargetChipTextActive : null]}>
                  💰 Cash Flow
                </Text>
              </Pressable>
              <Pressable
                style={[styles.focusTargetChip, focusTarget === 'trends' ? styles.focusTargetChipActive : null]}
                onPress={() => setFocusTarget('trends')}
              >
                <Text style={[styles.focusTargetChipText, focusTarget === 'trends' ? styles.focusTargetChipTextActive : null]}>
                  📈 Trends
                </Text>
              </Pressable>
              <Pressable
                style={[styles.focusTargetChip, focusTarget === 'goals' ? styles.focusTargetChipActive : null]}
                onPress={() => setFocusTarget('goals')}
              >
                <Text style={[styles.focusTargetChipText, focusTarget === 'goals' ? styles.focusTargetChipTextActive : null]}>
                  🎯 Goals
                </Text>
              </Pressable>
            </View>

            <View style={styles.focusAddRow}>
              <TextInput
                value={focusInput}
                onChangeText={setFocusInput}
                placeholder={`Add item to ${focusTarget === 'cashFlow' ? 'Cash Flow' : focusTarget === 'trends' ? 'Trends' : 'Goals'}`}
                placeholderTextColor="#94a3b8"
                style={styles.focusAddInput}
                onSubmitEditing={() => addFocusItem(focusTarget)}
              />
              <Pressable style={styles.focusAddButton} onPress={() => addFocusItem(focusTarget)}>
                <Text style={styles.focusAddButtonLabel}>Add</Text>
              </Pressable>
            </View>

            <View style={styles.focusItemsWrap}>
              {(focusTarget === 'cashFlow' ? ['Salary', 'Bills', 'Subscriptions'] : focusTarget === 'trends' ? ['Spending up', 'Groceries', 'Dining'] : ['Save 20%', 'Emergency fund', 'Vacation']).map((suggestion) => (
                <Pressable key={`${focusTarget}-${suggestion}`} onPress={() => addFocusItem(focusTarget, suggestion)} style={styles.focusSuggestionChip}>
                  <Text style={styles.focusSuggestionChipText}>+ {suggestion}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.focusGroupTitle}>💰 Cash Flow</Text>
            <View style={styles.focusItemsWrap}>
              {cashFlowItems.length === 0 ? <Text style={styles.focusEmptyText}>No items yet</Text> : null}
              {cashFlowItems.map((item) => (
                <Pressable key={`cash-${item}`} style={styles.focusItemChip} onPress={() => removeFocusItem('cashFlow', item)}>
                  <Text style={styles.focusItemChipText}>{item} ✕</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.focusGroupTitle}>📈 Trends</Text>
            <View style={styles.focusItemsWrap}>
              {trendsItems.length === 0 ? <Text style={styles.focusEmptyText}>No items yet</Text> : null}
              {trendsItems.map((item) => (
                <Pressable key={`trend-${item}`} style={styles.focusItemChip} onPress={() => removeFocusItem('trends', item)}>
                  <Text style={styles.focusItemChipText}>{item} ✕</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.focusGroupTitle}>🎯 Goals</Text>
            <View style={styles.focusItemsWrap}>
              {goalsItems.length === 0 ? <Text style={styles.focusEmptyText}>No items yet</Text> : null}
              {goalsItems.map((item) => (
                <Pressable key={`goal-${item}`} style={styles.focusItemChip} onPress={() => removeFocusItem('goals', item)}>
                  <Text style={styles.focusItemChipText}>{item} ✕</Text>
                </Pressable>
              ))}
            </View>

            <Pressable style={styles.signoutSecondaryButton} onPress={handleSignout}>
              <Text style={styles.signoutSecondaryLabel}>Sign out</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  loaderWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderText: {
    marginTop: 12,
    color: '#cbd5e1',
    fontSize: 14,
    fontWeight: '600',
  },
  screen: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    paddingBottom: 40,
  },
  authContent: {
    paddingBottom: 40,
  },
  authHero: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 18,
    overflow: 'hidden',
  },
  authTitle: {
    color: '#f8fafc',
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '800',
    marginBottom: 8,
  },
  authSubtitle: {
    color: '#cbd5e1',
    fontSize: 14,
    lineHeight: 20,
  },
  authHeroGlowTop: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 999,
    backgroundColor: 'rgba(56, 189, 248, 0.18)',
    right: -70,
    top: -50,
  },
  authHeroGlowBottom: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 999,
    backgroundColor: 'rgba(139, 92, 246, 0.18)',
    left: -60,
    bottom: -70,
  },
  authBadgeRow: {
    marginTop: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  authImageFrame: {
    marginTop: 12,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  authPreviewCard: {
    marginTop: 10,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    padding: 10,
  },
  authHeroImage: {
    height: 156,
    width: '100%',
    backgroundColor: '#f8fafc',
  },
  authBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  authBadgeText: {
    color: '#e2e8f0',
    fontSize: 11,
    fontWeight: '700',
  },
  authBadgeActive: {
    backgroundColor: '#ffffff',
  },
  authBadgeTextActive: {
    color: '#0f172a',
  },
  authPreviewList: {
    marginTop: 10,
    paddingHorizontal: 2,
    gap: 4,
  },
  authPreviewItem: {
    color: '#dbeafe',
    fontSize: 12,
    fontWeight: '600',
  },
  authCard: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    marginHorizontal: 20,
    marginTop: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#0f172a',
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  authCardHeaderSimple: {
    marginBottom: 14,
  },
  authCardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  authCardIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  authCardIcon: {
    fontSize: 18,
  },
  authCardIconImage: {
    width: 34,
    height: 34,
    borderRadius: 999,
  },
  authCardTitle: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '800',
  },
  authCardSubtitle: {
    marginTop: 2,
    color: '#64748b',
    fontSize: 12,
  },
  authSwitchRow: {
    flexDirection: 'row',
    backgroundColor: '#e2e8f0',
    borderRadius: 14,
    padding: 4,
    marginBottom: 10,
  },
  authSwitchButton: {
    flex: 1,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  authSwitchButtonActive: {
    backgroundColor: '#0f172a',
  },
  authSwitchLabel: {
    color: '#475569',
    fontWeight: '700',
  },
  authSwitchLabelActive: {
    color: '#f8fafc',
  },
  authModeHint: {
    marginBottom: 12,
    color: '#64748b',
    fontSize: 12,
  },
  authInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 10,
    color: '#0f172a',
  },
  authInlineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  authInlineInput: {
    width: '48%',
  },
  authPrimaryButton: {
    backgroundColor: '#2563eb',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    marginTop: 6,
    shadowColor: '#2563eb',
    shadowOpacity: 0.28,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  authPrimaryLabel: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
  authHint: {
    marginTop: 12,
    color: '#64748b',
    fontSize: 12,
  },
  authDemoButton: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#bfdbfe',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    backgroundColor: '#eff6ff',
  },
  authDemoButtonLabel: {
    color: '#1d4ed8',
    fontWeight: '700',
    fontSize: 13,
  },
  hero: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
    overflow: 'hidden',
  },
  heroGlowOne: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 999,
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
    right: -60,
    top: -40,
  },
  heroGlowTwo: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 999,
    backgroundColor: 'rgba(139, 92, 246, 0.16)',
    left: -40,
    bottom: -50,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  userWelcome: {
    color: '#cbd5e1',
    fontSize: 13,
    fontWeight: '700',
  },
  signoutButton: {
    backgroundColor: 'rgba(248,250,252,0.15)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  signoutLabel: {
    color: '#f8fafc',
    fontSize: 12,
    fontWeight: '700',
  },
  eyebrow: {
    color: '#38bdf8',
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
  },
  title: {
    color: '#f8fafc',
    fontSize: 30,
    lineHeight: 38,
    fontWeight: '800',
    marginBottom: 10,
  },
  subtitle: {
    color: '#cbd5e1',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 18,
  },
  heroFocusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  heroFocusItem: {
    color: '#dbeafe',
    fontSize: 12,
    fontWeight: '700',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  sectionSubHeader: {
    marginTop: 16,
    marginBottom: 8,
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '800',
  },
  focusAddRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  focusTargetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  focusTargetChip: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#ffffff',
  },
  focusTargetChipActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  focusTargetChipText: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '700',
  },
  focusTargetChipTextActive: {
    color: '#ffffff',
  },
  focusAddInput: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#0f172a',
  },
  focusAddButton: {
    backgroundColor: '#2563eb',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  focusAddButtonLabel: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 12,
  },
  focusItemsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  focusSuggestionChip: {
    backgroundColor: '#eff6ff',
    borderColor: '#bfdbfe',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  focusSuggestionChipText: {
    color: '#1d4ed8',
    fontSize: 12,
    fontWeight: '700',
  },
  focusGroupTitle: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 6,
  },
  focusItemChip: {
    backgroundColor: '#e2e8f0',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  focusItemChipText: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '700',
  },
  focusEmptyText: {
    color: '#64748b',
    fontSize: 12,
  },
  heroIllustrationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  heroIllustrationBadge: {
    width: '31%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },
  heroIllustrationEmoji: {
    fontSize: 18,
    marginBottom: 4,
  },
  heroIllustrationText: {
    color: '#e2e8f0',
    fontSize: 11,
    fontWeight: '700',
  },
  heroPillRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  heroStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  heroStatCard: {
    width: '31%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  heroStatLabel: {
    color: '#cbd5e1',
    fontSize: 11,
  },
  heroStatValue: {
    marginTop: 4,
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  heroPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 18,
    padding: 14,
    width: '48%',
  },
  heroPillLabel: {
    color: '#cbd5e1',
    fontSize: 12,
    marginBottom: 6,
  },
  heroPillValue: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: '700',
  },
  accountCard: {
    marginTop: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 18,
    padding: 12,
  },
  accountLabel: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 10,
  },
  accountTabsRow: {
    paddingBottom: 6,
  },
  accountTab: {
    backgroundColor: 'rgba(226,232,240,0.2)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginRight: 10,
  },
  accountTabActive: {
    backgroundColor: '#2563eb',
  },
  accountTabTitle: {
    color: '#f1f5f9',
    fontSize: 13,
    fontWeight: '700',
  },
  accountTabTitleActive: {
    color: '#ffffff',
  },
  accountTabMeta: {
    color: '#cbd5e1',
    fontSize: 11,
    marginTop: 2,
  },
  accountTabMetaActive: {
    color: '#dbeafe',
  },
  accountDetailRow: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  accountDetailText: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: '700',
  },
  accountDetailSubtext: {
    color: '#cbd5e1',
    fontSize: 12,
    marginTop: 2,
  },
  accountMoneyLabel: {
    color: '#cbd5e1',
    fontSize: 11,
    textAlign: 'right',
  },
  accountMoneyValue: {
    color: '#22c55e',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 2,
  },
  monthTabs: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  pageTabsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  pageTab: {
    width: '24%',
    backgroundColor: '#e2e8f0',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  pageTabActive: {
    backgroundColor: '#2563eb',
  },
  pageTabLabel: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '700',
  },
  pageTabIcon: {
    fontSize: 14,
    marginBottom: 2,
  },
  pageTabLabelActive: {
    color: '#ffffff',
  },
  pageSectionHeaderWrap: {
    paddingHorizontal: 20,
    marginTop: 14,
    marginBottom: 8,
  },
  pageSectionHeader: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  monthTabsContainer: {
    marginHorizontal: 20,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    shadowColor: '#0f172a',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  monthTab: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
    marginRight: 10,
  },
  monthTabActive: {
    backgroundColor: '#2563eb',
  },
  monthTabLabel: {
    color: '#334155',
    fontWeight: '600',
  },
  monthTabLabelActive: {
    color: '#ffffff',
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  miniCardsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  miniCard: {
    width: '31.5%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 12,
    shadowColor: '#0f172a',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  miniCardLabel: {
    color: '#64748b',
    fontSize: 11,
    marginBottom: 6,
  },
  miniCardValue: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '800',
  },
  goalCard: {
    backgroundColor: '#ffffff',
    borderRadius: 22,
    padding: 18,
    marginHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#0f172a',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  goalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  goalTitle: {
    color: '#0f172a',
    fontSize: 17,
    fontWeight: '700',
  },
  goalBadge: {
    backgroundColor: '#dcfce7',
    color: '#166534',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 11,
    fontWeight: '700',
  },
  goalSubtitle: {
    color: '#64748b',
    fontSize: 13,
    marginTop: 8,
    marginBottom: 12,
  },
  goalTrack: {
    width: '100%',
    height: 10,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
    overflow: 'hidden',
  },
  goalFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#2563eb',
  },
  goalFooterRow: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  goalFooterText: {
    color: '#64748b',
    fontSize: 12,
  },
  dashboardCard: {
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
  dashboardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  dashboardTitle: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '700',
  },
  dashboardBadge: {
    color: '#1d4ed8',
    backgroundColor: '#dbeafe',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 11,
    fontWeight: '700',
  },
  kpiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  kpiCard: {
    width: '48%',
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 12,
  },
  kpiLabel: {
    color: '#64748b',
    fontSize: 12,
  },
  kpiValue: {
    color: '#0f172a',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 4,
  },
  kpiHint: {
    color: '#94a3b8',
    fontSize: 11,
    marginTop: 4,
  },
  kpiTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
    marginTop: 8,
    overflow: 'hidden',
  },
  kpiFill: {
    height: '100%',
    backgroundColor: '#8b5cf6',
    borderRadius: 999,
  },
  dashboardInsightRow: {
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dashboardInsightLabel: {
    color: '#64748b',
    fontSize: 12,
  },
  dashboardInsightValue: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '700',
  },
  linkCardsRow: {
    paddingHorizontal: 20,
    marginBottom: 22,
  },
  linkCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  linkCardTitle: {
    color: '#0f172a',
    fontWeight: '700',
    fontSize: 14,
  },
  linkCardHint: {
    marginTop: 4,
    color: '#64748b',
    fontSize: 12,
  },
  sectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 24,
    shadowColor: '#0f172a',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  sectionTitle: {
    color: '#0f172a',
    fontSize: 20,
    fontWeight: '800',
  },
  sectionSubTitle: {
    color: '#64748b',
    fontSize: 13,
    marginTop: 4,
    marginBottom: 14,
  },
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eef2f7',
  },
  profileLabel: {
    color: '#64748b',
    fontSize: 13,
  },
  profileValue: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '700',
  },
  mixRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  mixItem: {
    width: '48%',
    backgroundColor: '#f8fafc',
    borderRadius: 14,
    padding: 12,
  },
  mixLabel: {
    color: '#64748b',
    fontSize: 12,
  },
  mixValue: {
    color: '#0f172a',
    fontSize: 16,
    fontWeight: '800',
    marginTop: 4,
  },
  mixPercent: {
    color: '#94a3b8',
    fontSize: 11,
    marginTop: 3,
  },
  mixTrack: {
    height: 12,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
    overflow: 'hidden',
    flexDirection: 'row',
  },
  mixFixedFill: {
    height: '100%',
    backgroundColor: '#2563eb',
  },
  mixVariableFill: {
    height: '100%',
    backgroundColor: '#8b5cf6',
  },
  signoutSecondaryButton: {
    marginTop: 16,
    backgroundColor: '#0f172a',
    borderRadius: 14,
    alignItems: 'center',
    paddingVertical: 12,
  },
  signoutSecondaryLabel: {
    color: '#ffffff',
    fontWeight: '700',
  },
  transactionsHeroCard: {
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
  transactionsHeroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  transactionsHeroTitle: {
    color: '#0f172a',
    fontSize: 20,
    fontWeight: '800',
  },
  transactionsHeroSubTitle: {
    marginTop: 4,
    color: '#64748b',
    fontSize: 13,
  },
  transactionsHeroBadge: {
    backgroundColor: '#dbeafe',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  transactionsHeroBadgeText: {
    color: '#1e3a8a',
    fontSize: 11,
    fontWeight: '700',
  },
  transactionsStatsRow: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  transactionsStatCard: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  transactionsStatCardFixed: {
    backgroundColor: '#eff6ff',
    borderColor: '#bfdbfe',
  },
  transactionsStatCardVariable: {
    backgroundColor: '#faf5ff',
    borderColor: '#e9d5ff',
  },
  transactionsStatLabel: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '600',
  },
  transactionsStatValue: {
    marginTop: 4,
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '800',
  },
  transactionsViewSwitchRow: {
    marginTop: 10,
    flexDirection: 'row',
    backgroundColor: '#e2e8f0',
    borderRadius: 12,
    padding: 4,
  },
  transactionsViewSwitchButton: {
    flex: 1,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  transactionsViewSwitchButtonActive: {
    backgroundColor: '#0f172a',
  },
  transactionsViewSwitchLabel: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '700',
  },
  transactionsViewSwitchLabelActive: {
    color: '#f8fafc',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  tableHeaderCell: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '700',
  },
  tableHeaderName: {
    flex: 1.4,
  },
  tableHeaderAmount: {
    flex: 1,
  },
  tableHeaderDate: {
    flex: 1,
    textAlign: 'right',
  },
  tableInputRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tableInputCell: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    color: '#0f172a',
    fontSize: 13,
  },
  tableDateValue: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '600',
  },
  tableAddButton: {
    marginTop: 10,
    backgroundColor: '#2563eb',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  tableAddButtonLabel: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  tableEmptyText: {
    marginTop: 10,
    color: '#64748b',
    fontSize: 12,
  },
  tableDataRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#eef2f7',
  },
  tableDataCell: {
    color: '#0f172a',
    fontSize: 12,
    fontWeight: '600',
  },
  downloadButton: {
    marginTop: 12,
    backgroundColor: '#16a34a',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  downloadButtonLabel: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
  currencyCard: {
    marginTop: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 18,
    padding: 12,
  },
  currencyTitle: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 10,
  },
  currencyQuickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  currencyChip: {
    backgroundColor: 'rgba(226,232,240,0.25)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  currencyChipActive: {
    backgroundColor: '#2563eb',
  },
  currencyChipLabel: {
    color: '#e2e8f0',
    fontSize: 12,
    fontWeight: '700',
  },
  currencyChipLabelActive: {
    color: '#ffffff',
  },
  currencyInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  currencyInput: {
    width: '58%',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0f172a',
    fontWeight: '700',
  },
  currencyApplyButton: {
    width: '38%',
    backgroundColor: '#8b5cf6',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  currencyApplyLabel: {
    color: '#ffffff',
    fontWeight: '700',
  },
});

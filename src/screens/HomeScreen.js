import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Dimensions, RefreshControl, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useBudget } from '../context/BudgetContext';
import { formatCurrency, formatDate } from '../utils/helpers';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const { theme, isDark, toggleTheme } = useTheme();
  const {
    totalIncome, totalExpense, balance,
    monthlyBudget, transactions, deleteTransaction,
  } = useBudget();
  const [refreshing, setRefreshing] = useState(false);

  const budgetUsed = monthlyBudget > 0 ? (totalExpense / monthlyBudget) * 100 : 0;
  const recentTx = transactions.slice(0, 5);

  const onRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  };

  const confirmDelete = (id) => {
    Alert.alert('Delete Transaction', 'Are you sure you want to delete this?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteTransaction(id) },
    ]);
  };

  const s = styles(theme);

  return (
    <View style={s.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.accent} />}
      >
        {/* Header */}
        <LinearGradient colors={theme.cardGradient} style={s.header}>
          <View style={s.headerTop}>
            <View>
              <Text style={s.greeting}>My Budget</Text>
              <Text style={s.subtitle}>Track every rupee 💰</Text>
            </View>
            <View style={s.headerActions}>
              <TouchableOpacity onPress={toggleTheme} style={s.iconBtn}>
                <Feather name={isDark ? 'sun' : 'moon'} size={20} color={theme.text} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={s.iconBtn}>
                <Feather name="settings" size={20} color={theme.text} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Balance Card */}
          <LinearGradient colors={['#e94560', '#533483']} style={s.balanceCard}>
            <Text style={s.balanceLabel}>Total Balance</Text>
            <Text style={[s.balanceAmount, { color: balance >= 0 ? '#00d9a3' : '#ff6b6b' }]}>
              {formatCurrency(balance)}
            </Text>
            <View style={s.balanceRow}>
              <View style={s.balanceItem}>
                <View style={s.balanceIconWrap}>
                  <Feather name="arrow-down-circle" size={16} color="#00d9a3" />
                </View>
                <View>
                  <Text style={s.balanceItemLabel}>Income</Text>
                  <Text style={[s.balanceItemAmount, { color: '#00d9a3' }]}>{formatCurrency(totalIncome)}</Text>
                </View>
              </View>
              <View style={s.divider} />
              <View style={s.balanceItem}>
                <View style={s.balanceIconWrap}>
                  <Feather name="arrow-up-circle" size={16} color="#ff6b6b" />
                </View>
                <View>
                  <Text style={s.balanceItemLabel}>Expense</Text>
                  <Text style={[s.balanceItemAmount, { color: '#ff6b6b' }]}>{formatCurrency(totalExpense)}</Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </LinearGradient>

        {/* Budget Progress */}
        {monthlyBudget > 0 && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Monthly Budget</Text>
            <View style={s.card}>
              <View style={s.budgetRow}>
                <Text style={s.budgetLabel}>Spent: {formatCurrency(totalExpense)}</Text>
                <Text style={[s.budgetLabel, { color: budgetUsed > 90 ? theme.accent : theme.accentGreen }]}>
                  {budgetUsed.toFixed(0)}%
                </Text>
              </View>
              <View style={s.progressBg}>
                <View
                  style={[
                    s.progressBar,
                    {
                      width: `${Math.min(budgetUsed, 100)}%`,
                      backgroundColor: budgetUsed > 90 ? theme.accent : budgetUsed > 70 ? theme.accentYellow : theme.accentGreen,
                    },
                  ]}
                />
              </View>
              <Text style={s.budgetRemaining}>
                {budgetUsed >= 100
                  ? `⚠️ Over budget by ${formatCurrency(totalExpense - monthlyBudget)}`
                  : `${formatCurrency(monthlyBudget - totalExpense)} remaining`}
              </Text>
            </View>
          </View>
        )}

        {/* Quick Actions */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Quick Add</Text>
          <View style={s.quickActions}>
            <TouchableOpacity
              style={[s.quickBtn, { backgroundColor: theme.accentGreen + '22' }]}
              onPress={() => navigation.navigate('AddTransaction', { type: 'income' })}
            >
              <LinearGradient colors={theme.incomeGradient} style={s.quickBtnIcon}>
                <Feather name="plus" size={20} color="#fff" />
              </LinearGradient>
              <Text style={[s.quickBtnText, { color: theme.accentGreen }]}>Add Income</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[s.quickBtn, { backgroundColor: theme.accent + '22' }]}
              onPress={() => navigation.navigate('AddTransaction', { type: 'expense' })}
            >
              <LinearGradient colors={theme.expenseGradient} style={s.quickBtnIcon}>
                <Feather name="minus" size={20} color="#fff" />
              </LinearGradient>
              <Text style={[s.quickBtnText, { color: theme.accent }]}>Add Expense</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[s.quickBtn, { backgroundColor: theme.accentBlue + '22' }]}
              onPress={() => navigation.navigate('Stats')}
            >
              <LinearGradient colors={theme.savingsGradient} style={s.quickBtnIcon}>
                <Feather name="bar-chart-2" size={20} color="#fff" />
              </LinearGradient>
              <Text style={[s.quickBtnText, { color: theme.accentBlue }]}>Stats</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Transactions */}
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Recent Transactions</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Transactions')}>
              <Text style={[s.seeAll, { color: theme.accent }]}>See All</Text>
            </TouchableOpacity>
          </View>

          {recentTx.length === 0 ? (
            <View style={s.empty}>
              <Feather name="inbox" size={48} color={theme.textMuted} />
              <Text style={s.emptyText}>No transactions yet</Text>
              <Text style={s.emptySubtext}>Add your first income or expense</Text>
            </View>
          ) : (
            recentTx.map((tx) => (
              <TransactionItem key={tx.id} tx={tx} theme={theme} onDelete={confirmDelete} />
            ))
          )}
        </View>
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={s.fab}
        onPress={() => navigation.navigate('AddTransaction', {})}
      >
        <LinearGradient colors={['#e94560', '#533483']} style={s.fabGradient}>
          <Feather name="plus" size={28} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

function TransactionItem({ tx, theme, onDelete }) {
  const s = itemStyles(theme);
  const isIncome = tx.type === 'income';

  return (
    <View style={s.item}>
      <View style={[s.iconWrap, { backgroundColor: (isIncome ? '#00d9a3' : '#e94560') + '22' }]}>
        <Feather
          name={isIncome ? 'arrow-down-left' : 'arrow-up-right'}
          size={18}
          color={isIncome ? '#00d9a3' : '#e94560'}
        />
      </View>
      <View style={s.info}>
        <Text style={s.title} numberOfLines={1}>{tx.note || tx.category}</Text>
        <Text style={s.date}>{formatDate(tx.date)}</Text>
      </View>
      <View style={s.right}>
        <Text style={[s.amount, { color: isIncome ? '#00d9a3' : '#e94560' }]}>
          {isIncome ? '+' : '-'}{formatCurrency(tx.amount)}
        </Text>
        <TouchableOpacity onPress={() => onDelete(tx.id)} style={s.deleteBtn}>
          <Feather name="trash-2" size={14} color={theme.textMuted} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bg },
  header: { paddingTop: 55, paddingBottom: 20, paddingHorizontal: 20 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { fontSize: 28, fontWeight: '800', color: theme.text, letterSpacing: -0.5 },
  subtitle: { fontSize: 14, color: theme.textSecondary, marginTop: 2 },
  headerActions: { flexDirection: 'row', gap: 12 },
  iconBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: theme.bgInput, alignItems: 'center', justifyContent: 'center',
  },
  balanceCard: {
    borderRadius: 20, padding: 24,
    shadowColor: '#e94560', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3, shadowRadius: 16, elevation: 8,
  },
  balanceLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginBottom: 8 },
  balanceAmount: { fontSize: 38, fontWeight: '900', marginBottom: 24, letterSpacing: -1 },
  balanceRow: { flexDirection: 'row', alignItems: 'center' },
  balanceItem: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  balanceIconWrap: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center',
  },
  balanceItemLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 12 },
  balanceItemAmount: { fontSize: 16, fontWeight: '700' },
  divider: { width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.2)', marginHorizontal: 16 },
  section: { paddingHorizontal: 20, marginTop: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: theme.text, marginBottom: 12 },
  seeAll: { fontSize: 14, fontWeight: '600' },
  card: {
    backgroundColor: theme.bgCard, borderRadius: 16, padding: 16,
    shadowColor: theme.shadow, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1, shadowRadius: 12, elevation: 4,
  },
  budgetRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  budgetLabel: { fontSize: 14, color: theme.textSecondary, fontWeight: '500' },
  progressBg: { height: 8, backgroundColor: theme.bgInput, borderRadius: 4, overflow: 'hidden' },
  progressBar: { height: '100%', borderRadius: 4 },
  budgetRemaining: { fontSize: 13, color: theme.textSecondary, marginTop: 8 },
  quickActions: { flexDirection: 'row', gap: 12 },
  quickBtn: {
    flex: 1, alignItems: 'center', padding: 16,
    borderRadius: 16, gap: 10,
  },
  quickBtnIcon: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
  },
  quickBtnText: { fontSize: 12, fontWeight: '700' },
  empty: { alignItems: 'center', padding: 40, gap: 8 },
  emptyText: { fontSize: 16, fontWeight: '600', color: theme.textSecondary },
  emptySubtext: { fontSize: 13, color: theme.textMuted },
  fab: {
    position: 'absolute', bottom: 30, right: 24,
    width: 60, height: 60, borderRadius: 30,
    shadowColor: '#e94560', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4, shadowRadius: 16, elevation: 10,
  },
  fabGradient: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
});

const itemStyles = (theme) => StyleSheet.create({
  item: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: theme.bgCard, borderRadius: 14,
    padding: 14, marginBottom: 10,
    shadowColor: theme.shadow, shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  iconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  info: { flex: 1 },
  title: { fontSize: 15, fontWeight: '600', color: theme.text },
  date: { fontSize: 12, color: theme.textMuted, marginTop: 2 },
  right: { alignItems: 'flex-end', gap: 4 },
  amount: { fontSize: 15, fontWeight: '700' },
  deleteBtn: { padding: 4 },
});

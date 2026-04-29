import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useBudget } from '../context/BudgetContext';
import { formatCurrency } from '../utils/helpers';

const { width } = Dimensions.get('window');

export default function StatsScreen({ navigation }) {
  const { theme } = useTheme();
  const { totalIncome, totalExpense, balance, getCategoryTotals, getMonthlyData, transactions } = useBudget();
  const [activeTab, setActiveTab] = useState('overview');

  const expenseCats = getCategoryTotals('expense');
  const incomeCats = getCategoryTotals('income');
  const monthlyData = getMonthlyData();
  const maxMonthly = Math.max(...monthlyData.map((m) => Math.max(m.income, m.expense)), 1);

  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

  const s = styles(theme);

  return (
    <View style={s.container}>
      <LinearGradient colors={theme.cardGradient} style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <Feather name="arrow-left" size={22} color={theme.text} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Statistics</Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      {/* Tabs */}
      <View style={s.tabs}>
        {['overview', 'expenses', 'income'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[s.tab, activeTab === tab && s.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[s.tabText, activeTab === tab && s.tabTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'overview' && (
          <>
            {/* Summary Cards */}
            <View style={s.summaryRow}>
              <LinearGradient colors={theme.incomeGradient} style={[s.summaryCard, { flex: 1 }]}>
                <Feather name="trending-up" size={20} color="#fff" />
                <Text style={s.summaryLabel}>Income</Text>
                <Text style={s.summaryAmount}>{formatCurrency(totalIncome)}</Text>
              </LinearGradient>
              <LinearGradient colors={theme.expenseGradient} style={[s.summaryCard, { flex: 1 }]}>
                <Feather name="trending-down" size={20} color="#fff" />
                <Text style={s.summaryLabel}>Expense</Text>
                <Text style={s.summaryAmount}>{formatCurrency(totalExpense)}</Text>
              </LinearGradient>
            </View>

            {/* Savings Rate */}
            <View style={s.card}>
              <Text style={s.cardTitle}>Savings Rate</Text>
              <View style={s.savingsRow}>
                <Text style={[s.savingsRate, { color: savingsRate >= 0 ? theme.accentGreen : theme.accent }]}>
                  {savingsRate.toFixed(1)}%
                </Text>
                <Text style={s.savingsLabel}>of income saved</Text>
              </View>
              <View style={s.progressBg}>
                <View
                  style={[
                    s.progressBar,
                    {
                      width: `${Math.max(0, Math.min(savingsRate, 100))}%`,
                      backgroundColor: savingsRate >= 20 ? theme.accentGreen : savingsRate >= 0 ? theme.accentYellow : theme.accent,
                    },
                  ]}
                />
              </View>
              <Text style={s.savingsHint}>
                {savingsRate >= 20 ? '🎉 Great savings habit!' : savingsRate >= 0 ? '📈 Try to save more' : '⚠️ Spending more than earning'}
              </Text>
            </View>

            {/* Monthly Bar Chart */}
            <View style={s.card}>
              <Text style={s.cardTitle}>Last 6 Months</Text>
              <View style={s.chart}>
                {monthlyData.map((month, i) => (
                  <View key={i} style={s.barGroup}>
                    <View style={s.bars}>
                      <View
                        style={[s.bar, s.incomeBar, { height: Math.max((month.income / maxMonthly) * 120, month.income > 0 ? 4 : 0) }]}
                      />
                      <View
                        style={[s.bar, s.expenseBar, { height: Math.max((month.expense / maxMonthly) * 120, month.expense > 0 ? 4 : 0) }]}
                      />
                    </View>
                    <Text style={s.barLabel}>{month.label}</Text>
                  </View>
                ))}
              </View>
              <View style={s.legend}>
                <View style={s.legendItem}>
                  <View style={[s.legendDot, { backgroundColor: theme.accentGreen }]} />
                  <Text style={s.legendText}>Income</Text>
                </View>
                <View style={s.legendItem}>
                  <View style={[s.legendDot, { backgroundColor: theme.accent }]} />
                  <Text style={s.legendText}>Expense</Text>
                </View>
              </View>
            </View>

            {/* Total Transactions */}
            <View style={[s.card, { flexDirection: 'row', alignItems: 'center', gap: 16 }]}>
              <LinearGradient colors={theme.savingsGradient} style={s.txIconWrap}>
                <Feather name="list" size={22} color="#fff" />
              </LinearGradient>
              <View>
                <Text style={s.cardTitle}>Total Transactions</Text>
                <Text style={[s.summaryAmount, { color: theme.text, fontSize: 28 }]}>{transactions.length}</Text>
              </View>
            </View>
          </>
        )}

        {activeTab === 'expenses' && (
          <CategoryList categories={expenseCats} total={totalExpense} theme={theme} type="expense" s={s} />
        )}

        {activeTab === 'income' && (
          <CategoryList categories={incomeCats} total={totalIncome} theme={theme} type="income" s={s} />
        )}
      </ScrollView>
    </View>
  );
}

function CategoryList({ categories, total, theme, type, s }) {
  if (categories.length === 0) {
    return (
      <View style={s.empty}>
        <Feather name="pie-chart" size={48} color={theme.textMuted} />
        <Text style={s.emptyText}>No {type} data yet</Text>
      </View>
    );
  }
  return (
    <View style={s.card}>
      {categories.map((cat) => {
        const pct = total > 0 ? (cat.total / total) * 100 : 0;
        return (
          <View key={cat.id} style={s.catRow}>
            <View style={[s.catIcon, { backgroundColor: cat.color + '22' }]}>
              <Feather name={cat.icon} size={16} color={cat.color} />
            </View>
            <View style={s.catInfo}>
              <View style={s.catTop}>
                <Text style={s.catLabel}>{cat.label}</Text>
                <Text style={[s.catAmount, { color: cat.color }]}>{formatCurrency(cat.total)}</Text>
              </View>
              <View style={s.catProgress}>
                <View style={[s.catBar, { width: `${pct}%`, backgroundColor: cat.color }]} />
              </View>
              <Text style={s.catPct}>{pct.toFixed(1)}%</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 55, paddingBottom: 16, paddingHorizontal: 20,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: theme.bgInput, alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: theme.text },
  tabs: {
    flexDirection: 'row', backgroundColor: theme.bgCard,
    margin: 16, borderRadius: 16, padding: 6,
  },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  tabActive: { backgroundColor: theme.accent },
  tabText: { fontSize: 13, fontWeight: '600', color: theme.textSecondary },
  tabTextActive: { color: '#fff' },
  content: { padding: 16, paddingBottom: 40 },
  summaryRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  summaryCard: { borderRadius: 16, padding: 16, gap: 6 },
  summaryLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  summaryAmount: { color: '#fff', fontSize: 20, fontWeight: '800' },
  card: {
    backgroundColor: theme.bgCard, borderRadius: 16, padding: 18,
    marginBottom: 16,
    shadowColor: theme.shadow, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1, shadowRadius: 12, elevation: 4,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: theme.text, marginBottom: 14 },
  savingsRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginBottom: 12 },
  savingsRate: { fontSize: 40, fontWeight: '900' },
  savingsLabel: { fontSize: 14, color: theme.textSecondary },
  progressBg: { height: 10, backgroundColor: theme.bgInput, borderRadius: 5, overflow: 'hidden', marginBottom: 10 },
  progressBar: { height: '100%', borderRadius: 5 },
  savingsHint: { fontSize: 13, color: theme.textSecondary },
  chart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 140, marginBottom: 12 },
  barGroup: { flex: 1, alignItems: 'center', gap: 6 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  bar: { width: 10, borderRadius: 5, minHeight: 0 },
  incomeBar: { backgroundColor: theme.accentGreen },
  expenseBar: { backgroundColor: theme.accent },
  barLabel: { fontSize: 10, color: theme.textMuted },
  legend: { flexDirection: 'row', gap: 20, justifyContent: 'center' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12, color: theme.textSecondary },
  txIconWrap: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  catRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 16 },
  catIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  catInfo: { flex: 1 },
  catTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  catLabel: { fontSize: 14, fontWeight: '600', color: theme.text },
  catAmount: { fontSize: 14, fontWeight: '700' },
  catProgress: { height: 6, backgroundColor: theme.bgInput, borderRadius: 3, overflow: 'hidden', marginBottom: 4 },
  catBar: { height: '100%', borderRadius: 3 },
  catPct: { fontSize: 11, color: theme.textMuted },
  empty: { alignItems: 'center', padding: 60, gap: 12 },
  emptyText: { fontSize: 16, color: theme.textMuted },
});

import React, { useState, useMemo } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Alert, TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useBudget, CATEGORIES } from '../context/BudgetContext';
import { formatCurrency, formatDate } from '../utils/helpers';

const FILTERS = ['All', 'Income', 'Expense'];

export default function TransactionsScreen({ navigation }) {
  const { theme } = useTheme();
  const { transactions, deleteTransaction } = useBudget();
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const allCategories = [...CATEGORIES.income, ...CATEGORIES.expense];

  const getCategoryInfo = (catId) => allCategories.find((c) => c.id === catId) || { icon: 'circle', color: '#888', label: catId };

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      const matchType = filter === 'All' || tx.type === filter.toLowerCase();
      const matchSearch =
        !search ||
        tx.note?.toLowerCase().includes(search.toLowerCase()) ||
        tx.category?.toLowerCase().includes(search.toLowerCase());
      return matchType && matchSearch;
    });
  }, [transactions, filter, search]);

  const confirmDelete = (id) => {
    Alert.alert('Delete', 'Delete this transaction?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteTransaction(id) },
    ]);
  };

  const s = styles(theme);

  const renderItem = ({ item: tx }) => {
    const cat = getCategoryInfo(tx.category);
    const isIncome = tx.type === 'income';
    return (
      <View style={s.item}>
        <View style={[s.iconWrap, { backgroundColor: cat.color + '22' }]}>
          <Feather name={cat.icon} size={18} color={cat.color} />
        </View>
        <View style={s.info}>
          <Text style={s.title} numberOfLines={1}>{tx.note || cat.label}</Text>
          <Text style={s.meta}>{cat.label} · {formatDate(tx.date)}</Text>
        </View>
        <View style={s.right}>
          <Text style={[s.amount, { color: isIncome ? '#00d9a3' : '#e94560' }]}>
            {isIncome ? '+' : '-'}{formatCurrency(tx.amount)}
          </Text>
          <TouchableOpacity onPress={() => confirmDelete(tx.id)} style={s.deleteBtn}>
            <Feather name="trash-2" size={15} color={theme.textMuted} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={s.container}>
      <LinearGradient colors={theme.cardGradient} style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <Feather name="arrow-left" size={22} color={theme.text} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Transactions</Text>
        <Text style={s.count}>{filtered.length}</Text>
      </LinearGradient>

      {/* Search */}
      <View style={s.searchWrap}>
        <Feather name="search" size={16} color={theme.textMuted} />
        <TextInput
          style={s.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search transactions..."
          placeholderTextColor={theme.textMuted}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Feather name="x" size={16} color={theme.textMuted} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Filter Tabs */}
      <View style={s.filters}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            style={[s.filterBtn, filter === f && s.filterBtnActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[s.filterText, filter === f && s.filterTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={s.list}
        ListEmptyComponent={
          <View style={s.empty}>
            <Feather name="inbox" size={48} color={theme.textMuted} />
            <Text style={s.emptyText}>No transactions found</Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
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
  count: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: theme.accent, textAlign: 'center', lineHeight: 40,
    color: '#fff', fontWeight: '700', fontSize: 14,
    overflow: 'hidden',
  },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: theme.bgCard, margin: 16, borderRadius: 14, paddingHorizontal: 16,
  },
  searchInput: { flex: 1, fontSize: 15, color: theme.text, paddingVertical: 14 },
  filters: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 8 },
  filterBtn: {
    paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20,
    backgroundColor: theme.bgCard, borderWidth: 1, borderColor: theme.border,
  },
  filterBtnActive: { backgroundColor: theme.accent, borderColor: theme.accent },
  filterText: { fontSize: 14, fontWeight: '600', color: theme.textSecondary },
  filterTextActive: { color: '#fff' },
  list: { padding: 16, paddingBottom: 40 },
  item: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: theme.bgCard, borderRadius: 14, padding: 14, marginBottom: 10,
    shadowColor: theme.shadow, shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  iconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  info: { flex: 1 },
  title: { fontSize: 15, fontWeight: '600', color: theme.text },
  meta: { fontSize: 12, color: theme.textMuted, marginTop: 2 },
  right: { alignItems: 'flex-end', gap: 6 },
  amount: { fontSize: 15, fontWeight: '700' },
  deleteBtn: { padding: 4 },
  empty: { alignItems: 'center', paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 16, color: theme.textMuted },
});

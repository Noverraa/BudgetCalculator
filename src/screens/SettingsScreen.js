import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, TextInput, Alert, Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useBudget } from '../context/BudgetContext';
import { formatCurrency } from '../utils/helpers';

export default function SettingsScreen({ navigation }) {
  const { theme, isDark, toggleTheme } = useTheme();
  const { monthlyBudget, updateBudget, clearAll, transactions, totalIncome, totalExpense } = useBudget();
  const [budgetInput, setBudgetInput] = useState(monthlyBudget ? monthlyBudget.toString() : '');
  const [saved, setSaved] = useState(false);

  const handleSaveBudget = async () => {
    const val = parseFloat(budgetInput);
    if (isNaN(val) || val < 0) {
      Alert.alert('Invalid', 'Enter a valid budget amount.');
      return;
    }
    await updateBudget(val);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClearAll = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete ALL transactions and settings. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            await clearAll();
            Alert.alert('Done', 'All data has been cleared.');
          },
        },
      ]
    );
  };

  const s = styles(theme);

  return (
    <View style={s.container}>
      <LinearGradient colors={theme.cardGradient} style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <Feather name="arrow-left" size={22} color={theme.text} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Settings</Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {/* Appearance */}
        <Text style={s.sectionLabel}>Appearance</Text>
        <View style={s.card}>
          <View style={s.settingRow}>
            <View style={s.settingLeft}>
              <View style={[s.settingIcon, { backgroundColor: theme.accentSecondary + '33' }]}>
                <Feather name={isDark ? 'moon' : 'sun'} size={18} color={theme.accentSecondary} />
              </View>
              <View>
                <Text style={s.settingTitle}>Dark Mode</Text>
                <Text style={s.settingSubtitle}>{isDark ? 'Currently dark' : 'Currently light'}</Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: theme.border, true: theme.accent }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* Budget Limit */}
        <Text style={s.sectionLabel}>Monthly Budget</Text>
        <View style={s.card}>
          <Text style={s.settingSubtitle}>Set your monthly spending limit</Text>
          <View style={s.budgetInputWrap}>
            <Text style={s.currencySign}>₹</Text>
            <TextInput
              style={s.budgetInput}
              value={budgetInput}
              onChangeText={setBudgetInput}
              placeholder="Enter amount"
              placeholderTextColor={theme.textMuted}
              keyboardType="decimal-pad"
            />
          </View>
          <TouchableOpacity onPress={handleSaveBudget} style={s.saveWrap}>
            <LinearGradient colors={['#e94560', '#533483']} style={s.saveBtn}>
              <Feather name={saved ? 'check' : 'save'} size={16} color="#fff" />
              <Text style={s.saveBtnText}>{saved ? 'Saved!' : 'Save Budget'}</Text>
            </LinearGradient>
          </TouchableOpacity>
          {monthlyBudget > 0 && (
            <Text style={s.currentBudget}>Current: {formatCurrency(monthlyBudget)}/month</Text>
          )}
        </View>

        {/* Summary */}
        <Text style={s.sectionLabel}>Summary</Text>
        <View style={s.card}>
          {[
            { label: 'Total Transactions', value: transactions.length, icon: 'list' },
            { label: 'Total Income', value: formatCurrency(totalIncome), icon: 'arrow-down-circle', color: '#00d9a3' },
            { label: 'Total Expenses', value: formatCurrency(totalExpense), icon: 'arrow-up-circle', color: '#e94560' },
          ].map((item, i) => (
            <View key={i} style={[s.summaryRow, i < 2 && s.summaryBorder]}>
              <View style={s.settingLeft}>
                <Feather name={item.icon} size={18} color={item.color || theme.textSecondary} />
                <Text style={s.settingTitle}>{item.label}</Text>
              </View>
              <Text style={[s.summaryValue, item.color && { color: item.color }]}>{item.value}</Text>
            </View>
          ))}
        </View>

        {/* Danger Zone */}
        <Text style={[s.sectionLabel, { color: theme.accent }]}>Danger Zone</Text>
        <View style={[s.card, { borderWidth: 1, borderColor: theme.accent + '44' }]}>
          <TouchableOpacity style={s.dangerBtn} onPress={handleClearAll}>
            <View style={[s.settingIcon, { backgroundColor: theme.accent + '22' }]}>
              <Feather name="trash-2" size={18} color={theme.accent} />
            </View>
            <View>
              <Text style={[s.settingTitle, { color: theme.accent }]}>Clear All Data</Text>
              <Text style={s.settingSubtitle}>Delete all transactions & settings</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View style={s.appInfo}>
          <Text style={s.appInfoText}>Budget Calculator v1.0.0</Text>
          <Text style={s.appInfoText}>Built with Expo Go ❤️</Text>
        </View>
      </ScrollView>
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
  content: { padding: 16, paddingBottom: 40 },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: theme.textMuted, marginBottom: 10, marginLeft: 4, letterSpacing: 0.5, textTransform: 'uppercase' },
  card: {
    backgroundColor: theme.bgCard, borderRadius: 16, padding: 16, marginBottom: 24,
    shadowColor: theme.shadow, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1, shadowRadius: 12, elevation: 4,
  },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  settingTitle: { fontSize: 15, fontWeight: '600', color: theme.text },
  settingSubtitle: { fontSize: 12, color: theme.textMuted, marginTop: 2 },
  budgetInputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: theme.bgInput, borderRadius: 12, paddingHorizontal: 16, marginTop: 12, marginBottom: 12,
  },
  currencySign: { fontSize: 22, color: theme.textSecondary, marginRight: 8 },
  budgetInput: { flex: 1, fontSize: 22, color: theme.text, fontWeight: '700', paddingVertical: 14 },
  saveWrap: { borderRadius: 12, overflow: 'hidden' },
  saveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 14,
  },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  currentBudget: { fontSize: 13, color: theme.textMuted, textAlign: 'center', marginTop: 10 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 },
  summaryBorder: { borderBottomWidth: 1, borderBottomColor: theme.border },
  summaryValue: { fontSize: 15, fontWeight: '700', color: theme.text },
  dangerBtn: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  appInfo: { alignItems: 'center', gap: 4, marginTop: 8 },
  appInfoText: { fontSize: 13, color: theme.textMuted },
});

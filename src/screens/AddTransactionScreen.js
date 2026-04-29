import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useBudget, CATEGORIES } from '../context/BudgetContext';
import { formatCurrency } from '../utils/helpers';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AddTransactionScreen({ navigation, route }) {
  const { theme } = useTheme();
  const { addTransaction } = useBudget();
  const defaultType = route.params?.type || 'expense';

  const [type, setType] = useState(defaultType);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(false);

  const categories = CATEGORIES[type];

  const handleAdd = async () => {
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount greater than 0.');
      return;
    }
    if (!category) {
      Alert.alert('Select Category', 'Please select a category.');
      return;
    }
    setLoading(true);
    try {
      await addTransaction({
        type,
        amount: parseFloat(amount),
        category,
        note: note.trim(),
      });
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', 'Failed to add transaction.');
    } finally {
      setLoading(false);
    }
  };

  const s = styles(theme);

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Header */}
      <LinearGradient colors={theme.cardGradient} style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <Feather name="arrow-left" size={22} color={theme.text} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Add Transaction</Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        {/* Type Selector */}
        <View style={s.typeRow}>
          <TouchableOpacity
            style={[s.typeBtn, type === 'income' && { backgroundColor: '#00d9a3' }]}
            onPress={() => { setType('income'); setCategory(''); }}
          >
            <Feather name="arrow-down-circle" size={18} color={type === 'income' ? '#fff' : theme.textSecondary} />
            <Text style={[s.typeBtnText, type === 'income' && { color: '#fff' }]}>Income</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.typeBtn, type === 'expense' && { backgroundColor: '#e94560' }]}
            onPress={() => { setType('expense'); setCategory(''); }}
          >
            <Feather name="arrow-up-circle" size={18} color={type === 'expense' ? '#fff' : theme.textSecondary} />
            <Text style={[s.typeBtnText, type === 'expense' && { color: '#fff' }]}>Expense</Text>
          </TouchableOpacity>
        </View>

        {/* Amount Input */}
        <View style={s.amountContainer}>
          <Text style={s.amountCurrency}>₹</Text>
          <TextInput
            style={s.amountInput}
            value={amount}
            onChangeText={setAmount}
            placeholder="0.00"
            placeholderTextColor={theme.textMuted}
            keyboardType="decimal-pad"
            autoFocus
          />
        </View>
        {amount && !isNaN(parseFloat(amount)) && (
          <Text style={s.amountPreview}>{formatCurrency(parseFloat(amount))}</Text>
        )}

        {/* Note */}
        <View style={s.inputWrap}>
          <Feather name="edit-3" size={18} color={theme.textMuted} style={s.inputIcon} />
          <TextInput
            style={s.input}
            value={note}
            onChangeText={setNote}
            placeholder="Add a note (optional)"
            placeholderTextColor={theme.textMuted}
          />
        </View>

        {/* Categories */}
        <Text style={s.sectionLabel}>Category</Text>
        <View style={s.categories}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[
                s.catBtn,
                category === cat.id && { borderColor: cat.color, backgroundColor: cat.color + '22' },
              ]}
              onPress={() => setCategory(cat.id)}
            >
              <View style={[s.catIcon, { backgroundColor: cat.color + '33' }]}>
                <Feather name={cat.icon} size={18} color={cat.color} />
              </View>
              <Text style={[s.catLabel, { color: category === cat.id ? cat.color : theme.textSecondary }]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Submit */}
        <TouchableOpacity onPress={handleAdd} disabled={loading} style={s.submitWrap}>
          <LinearGradient
            colors={type === 'income' ? ['#00d9a3', '#00b894'] : ['#e94560', '#533483']}
            style={s.submitBtn}
          >
            <Feather name="check" size={22} color="#fff" />
            <Text style={s.submitText}>{loading ? 'Saving...' : 'Add Transaction'}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const CAT_BTN_WIDTH = (SCREEN_WIDTH - 60) / 3;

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
  content: { padding: 20, paddingBottom: 40 },
  typeRow: {
    flexDirection: 'row', backgroundColor: theme.bgCard,
    borderRadius: 16, padding: 6, gap: 6, marginBottom: 24,
  },
  typeBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 12, borderRadius: 12,
  },
  typeBtnText: { fontSize: 15, fontWeight: '700', color: theme.textSecondary },
  amountContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: theme.bgCard, borderRadius: 20, paddingHorizontal: 24,
    marginBottom: 8,
  },
  amountCurrency: { fontSize: 36, fontWeight: '300', color: theme.textSecondary, marginRight: 8 },
  amountInput: {
    flex: 1, fontSize: 48, fontWeight: '800', color: theme.text,
    paddingVertical: 20, letterSpacing: -1,
  },
  amountPreview: { textAlign: 'center', color: theme.textMuted, fontSize: 14, marginBottom: 16 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: theme.bgCard, borderRadius: 14,
    paddingHorizontal: 16, marginBottom: 24,
  },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, fontSize: 15, color: theme.text, paddingVertical: 16 },
  sectionLabel: { fontSize: 16, fontWeight: '700', color: theme.text, marginBottom: 14 },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 32 },
  catBtn: {
    width: CAT_BTN_WIDTH,
    alignItems: 'center', padding: 14, borderRadius: 14,
    backgroundColor: theme.bgCard, borderWidth: 2, borderColor: 'transparent', gap: 8,
  },
  catIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  catLabel: { fontSize: 11, fontWeight: '600', textAlign: 'center' },
  submitWrap: { borderRadius: 18, overflow: 'hidden' },
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, paddingVertical: 18,
  },
  submitText: { color: '#fff', fontSize: 17, fontWeight: '800' },
});

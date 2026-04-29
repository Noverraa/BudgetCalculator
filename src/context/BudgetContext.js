import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@budget_data';
const BUDGET_KEY = '@budget_limit';

const BudgetContext = createContext();

const generateId = () => Math.random().toString(36).substr(2, 9) + Date.now().toString(36);

export const CATEGORIES = {
  income: [
    { id: 'salary', label: 'Salary', icon: 'briefcase', color: '#00d9a3' },
    { id: 'freelance', label: 'Freelance', icon: 'laptop', color: '#4facfe' },
    { id: 'investment', label: 'Investment', icon: 'trending-up', color: '#a29bfe' },
    { id: 'gift', label: 'Gift', icon: 'gift', color: '#fd79a8' },
    { id: 'other_income', label: 'Other', icon: 'plus-circle', color: '#fdcb6e' },
  ],
  expense: [
    { id: 'food', label: 'Food', icon: 'coffee', color: '#e17055' },
    { id: 'transport', label: 'Transport', icon: 'truck', color: '#74b9ff' },
    { id: 'shopping', label: 'Shopping', icon: 'shopping-bag', color: '#fd79a8' },
    { id: 'bills', label: 'Bills', icon: 'file-text', color: '#fdcb6e' },
    { id: 'health', label: 'Health', icon: 'heart', color: '#ff7675' },
    { id: 'entertainment', label: 'Entertainment', icon: 'music', color: '#a29bfe' },
    { id: 'education', label: 'Education', icon: 'book', color: '#55efc4' },
    { id: 'rent', label: 'Rent', icon: 'home', color: '#81ecec' },
    { id: 'other_expense', label: 'Other', icon: 'more-horizontal', color: '#b2bec3' },
  ],
};

export const BudgetProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  const [monthlyBudget, setMonthlyBudget] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [txData, budgetData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEY),
        AsyncStorage.getItem(BUDGET_KEY),
      ]);
      if (txData) setTransactions(JSON.parse(txData));
      if (budgetData) setMonthlyBudget(parseFloat(budgetData));
    } catch (e) {
      console.error('Load error:', e);
    } finally {
      setLoading(false);
    }
  };

  const saveTransactions = async (data) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  };

  const addTransaction = async (transaction) => {
    const newTx = {
      id: generateId(),
      ...transaction,
      date: new Date().toISOString(),
    };
    const updated = [newTx, ...transactions];
    setTransactions(updated);
    await saveTransactions(updated);
    return newTx;
  };

  const deleteTransaction = async (id) => {
    const updated = transactions.filter((t) => t.id !== id);
    setTransactions(updated);
    await saveTransactions(updated);
  };

  const updateTransaction = async (id, data) => {
    const updated = transactions.map((t) => (t.id === id ? { ...t, ...data } : t));
    setTransactions(updated);
    await saveTransactions(updated);
  };

  const updateBudget = async (amount) => {
    setMonthlyBudget(amount);
    try {
      await AsyncStorage.setItem(BUDGET_KEY, amount.toString());
    } catch (e) {}
  };

  const clearAll = async () => {
    setTransactions([]);
    setMonthlyBudget(0);
    try {
      await AsyncStorage.multiRemove([STORAGE_KEY, BUDGET_KEY]);
    } catch (e) {}
  };

  // Computed values
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  const getThisMonthTransactions = () => {
    const now = new Date();
    return transactions.filter((t) => {
      const d = new Date(t.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
  };

  const getCategoryTotals = (type) => {
    const cats = CATEGORIES[type];
    return cats.map((cat) => ({
      ...cat,
      total: transactions
        .filter((t) => t.type === type && t.category === cat.id)
        .reduce((sum, t) => sum + t.amount, 0),
    })).filter((c) => c.total > 0);
  };

  const getMonthlyData = () => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const label = d.toLocaleString('default', { month: 'short' });
      const monthTx = transactions.filter((t) => {
        const td = new Date(t.date);
        return td.getMonth() === d.getMonth() && td.getFullYear() === d.getFullYear();
      });
      months.push({
        label,
        income: monthTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
        expense: monthTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
      });
    }
    return months;
  };

  return (
    <BudgetContext.Provider
      value={{
        transactions,
        monthlyBudget,
        loading,
        totalIncome,
        totalExpense,
        balance,
        addTransaction,
        deleteTransaction,
        updateTransaction,
        updateBudget,
        clearAll,
        getThisMonthTransactions,
        getCategoryTotals,
        getMonthlyData,
        CATEGORIES,
      }}
    >
      {children}
    </BudgetContext.Provider>
  );
};

export const useBudget = () => useContext(BudgetContext);

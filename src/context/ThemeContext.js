import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_KEY = '@budget_theme';

export const themes = {
  dark: {
    mode: 'dark',
    bg: '#0f0f1a',
    bgSecondary: '#1a1a2e',
    bgCard: '#16213e',
    bgInput: '#0f3460',
    accent: '#e94560',
    accentSecondary: '#533483',
    accentGreen: '#00d9a3',
    accentYellow: '#f5a623',
    accentBlue: '#4facfe',
    text: '#ffffff',
    textSecondary: '#a0aec0',
    textMuted: '#4a5568',
    border: '#2d3748',
    shadow: '#000000',
    gradient: ['#1a1a2e', '#16213e'],
    cardGradient: ['#16213e', '#0f3460'],
    incomeGradient: ['#00d9a3', '#00b894'],
    expenseGradient: ['#e94560', '#c0392b'],
    savingsGradient: ['#4facfe', '#00f2fe'],
  },
  light: {
    mode: 'light',
    bg: '#f0f4f8',
    bgSecondary: '#ffffff',
    bgCard: '#ffffff',
    bgInput: '#edf2f7',
    accent: '#e94560',
    accentSecondary: '#7c3aed',
    accentGreen: '#00b894',
    accentYellow: '#f59e0b',
    accentBlue: '#3b82f6',
    text: '#1a202c',
    textSecondary: '#4a5568',
    textMuted: '#a0aec0',
    border: '#e2e8f0',
    shadow: '#a0aec040',
    gradient: ['#f0f4f8', '#e2e8f0'],
    cardGradient: ['#ffffff', '#f7fafc'],
    incomeGradient: ['#00b894', '#00cec9'],
    expenseGradient: ['#e94560', '#fd79a8'],
    savingsGradient: ['#3b82f6', '#60a5fa'],
  },
};

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(true);
  const theme = isDark ? themes.dark : themes.light;

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const saved = await AsyncStorage.getItem(THEME_KEY);
      if (saved !== null) setIsDark(JSON.parse(saved));
    } catch (e) {}
  };

  const toggleTheme = async () => {
    const next = !isDark;
    setIsDark(next);
    try {
      await AsyncStorage.setItem(THEME_KEY, JSON.stringify(next));
    } catch (e) {}
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme doit être utilisé avec ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);
  const [loading, setLoading] = useState(true);

  // Charger la préférence de thème au démarrage
  useEffect(() => {
    const loadThemePreference = async () => {
      try {
        const saved = await AsyncStorage.getItem('theme_mode');
        if (saved !== null) {
          setIsDark(saved === 'dark');
        }
      } catch (e) {
        console.error('Erreur chargement thème:', e);
      } finally {
        setLoading(false);
      }
    };

    loadThemePreference();
  }, []);

  const toggleTheme = async () => {
    try {
      const newMode = !isDark;
      setIsDark(newMode);
      await AsyncStorage.setItem('theme_mode', newMode ? 'dark' : 'light');
    } catch (e) {
      console.error('Erreur sauvegarde thème:', e);
    }
  };

  const theme = {
    isDark,
    colors: isDark ? darkColors : lightColors,
    toggleTheme,
  };

  return (
    <ThemeContext.Provider value={theme}>
      {!loading && children}
    </ThemeContext.Provider>
  );
};

const lightColors = {
  background: '#fafafa',
  surface: '#ffffff',
  card: '#f0f0f0',
  text: '#000000',
  textSecondary: '#333333',
  border: 'rgba(0,0,0,0.1)',
  primary: '#2563eb',
  primaryLight: 'rgba(37, 99, 235, 0.95)',
  danger: '#ef4444',
  header: '#ffffff',
  headerText: '#000000',
};

const darkColors = {
  background: '#0f172a',
  surface: '#1e293b',
  card: 'rgba(255,255,255,0.08)',
  text: '#ffffff',
  textSecondary: '#ffffff',
  border: 'rgba(255,255,255,0.1)',
  primary: '#3b82f6',
  primaryLight: 'rgba(37, 99, 235, 0.95)',
  danger: '#ef4444',
  header: '#1e293b',
  headerText: '#ffffff',
};

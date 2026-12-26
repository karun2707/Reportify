import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import translation files
import en from '../../locales/en.json';
import es from '../../locales/es.json';
import fr from '../../locales/fr.json';

// Define available languages
export const languages = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
];

// Default language
const DEFAULT_LANGUAGE = 'en';

// Translation resources
const resources = {
  en: {
    translation: en,
  },
  es: {
    translation: es,
  },
  fr: {
    translation: fr,
  },
};

// Initialize i18n
i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: DEFAULT_LANGUAGE,
    fallbackLng: DEFAULT_LANGUAGE,
    interpolation: {
      escapeValue: false, // React already safes from XSS
    },
    react: {
      useSuspense: false, // Prevents suspense errors in React Native
    },
  });

// Load saved language from AsyncStorage
const loadLanguage = async () => {
  try {
    const savedLanguage = await AsyncStorage.getItem('app_language');
    if (savedLanguage && languages.find(lang => lang.code === savedLanguage)) {
      await i18n.changeLanguage(savedLanguage);
    } else {
      // Detect device language
      const deviceLanguage = navigator.language.split('-')[0];
      if (languages.find(lang => lang.code === deviceLanguage)) {
        await i18n.changeLanguage(deviceLanguage);
        await AsyncStorage.setItem('app_language', deviceLanguage);
      }
    }
  } catch (error) {
    console.warn('Error loading language:', error);
  }
};

// Save language preference
export const saveLanguage = async (languageCode) => {
  try {
    await AsyncStorage.setItem('app_language', languageCode);
    await i18n.changeLanguage(languageCode);
  } catch (error) {
    console.warn('Error saving language:', error);
  }
};

// Initialize language on app start
loadLanguage();

export default i18n;
import { Slot } from 'expo-router';
import AuthProvider from './context/AuthContext';
import DataProvider from './context/DataContext';
import './services/i18n';

export default function RootLayout() {
  return (
    // Wrap the entire app in the providers (DataProvider wraps AuthProvider)
    <DataProvider>
      <AuthProvider>
        {/* Slot renders the current page */}
        <Slot />
      </AuthProvider>
    </DataProvider>
  );
}
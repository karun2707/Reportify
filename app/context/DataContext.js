import * as Network from 'expo-network';
import { createContext, useContext, useEffect, useState } from 'react';
import apiService from '../services/apiService';
import { cacheService } from '../services/cacheService';
import { createDataLayer } from '../data/createDataLayer';
import errorService from '../services/errorService';
import { offlineSyncService } from '../services/offlineSyncService';
import { validationService } from '../services/validationService';

const DataContext = createContext();

// Thin React adapter over the framework-agnostic data layer. This component owns
// only React concerns — connectivity state and the provider wiring — and defers
// all data access to createDataLayer, which is injected the app's real services
// and a live view of the online flag.
export default function DataProvider({ children }) {
  const [loading] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const checkNetworkStatus = async () => {
      try {
        const networkState = await Network.getNetworkStateAsync();
        setIsOnline(networkState.isConnected);
        await offlineSyncService.setOfflineStatus(!networkState.isConnected);
      } catch (error) {
        console.warn('Error checking network status:', error);
      }
    };

    checkNetworkStatus();
  }, []);

  const dataLayer = createDataLayer({
    apiService,
    cacheService,
    errorService,
    offlineSyncService,
    validationService,
    getIsOnline: () => isOnline,
  });

  const value = { loading, isOnline, ...dataLayer };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

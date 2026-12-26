import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, RefreshControl, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { performanceService } from '../services/performanceService';

const COLORS = {
  primary: '#374151',
  accent: '#f97316',
  gray50: '#f8fafc',
  gray100: '#f1f5f9',
  gray200: '#e2e8f0',
  gray400: '#94a3b8',
  gray600: '#475569',
  gray900: '#0f172a',
  white: '#ffffff',
  blue100: '#dbeafe',
  green100: '#dcfce7',
  green600: '#16a34a',
  orange100: '#ffedd5',
  red600: '#dc2626',
  yellow100: '#fef9c3',
  yellow600: '#ca8a04',
};

const PerformanceDashboardScreen = () => {
  const [metrics, setMetrics] = useState({});
  const [logs, setLogs] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadPerformanceData();
  }, []);

  const loadPerformanceData = async () => {
    try {
      // Get metrics summary
      const summary = performanceService.getMetricsSummary();
      setMetrics(summary);
      
      // Get recent logs
      const recentLogs = await performanceService.storage.getLogs();
      // Get last 50 logs
      const lastLogs = recentLogs.slice(-50).reverse();
      setLogs(lastLogs);
    } catch (error) {
      console.warn('Error loading performance data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPerformanceData();
    setRefreshing(false);
  };

  const handleClearMetrics = () => {
    Alert.alert(
      'Clear Metrics',
      'Are you sure you want to clear all performance metrics?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            performanceService.clearMetrics();
            loadPerformanceData();
            performanceService.logger.info('Performance metrics cleared by user');
          }
        }
      ]
    );
  };

  const handleClearLogs = () => {
    Alert.alert(
      'Clear Logs',
      'Are you sure you want to clear all performance logs?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              await performanceService.storage.clearLogs();
              setLogs([]);
              performanceService.logger.info('Performance logs cleared by user');
            } catch (error) {
              console.warn('Error clearing logs:', error);
              Alert.alert('Error', 'Failed to clear logs');
            }
          }
        }
      ]
    );
  };

  const handleExportLogs = async () => {
    try {
      const logData = await performanceService.storage.exportLogs();
      // In a real app, you would save this to a file or share it
      Alert.alert(
        'Logs Exported',
        `Exported ${logs.length} log entries. In a production app, this would be saved to a file.`,
        [{ text: 'OK' }]
      );
      performanceService.logger.info('Performance logs exported by user');
    } catch (error) {
      console.warn('Error exporting logs:', error);
      Alert.alert('Error', 'Failed to export logs');
    }
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const getLogLevelColor = (level) => {
    switch (level) {
      case 'ERROR': return COLORS.red600;
      case 'WARN': return COLORS.yellow600;
      case 'INFO': return COLORS.blue100;
      case 'DEBUG': return COLORS.gray400;
      default: return COLORS.gray600;
    }
  };

  const renderOverview = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Performance Overview</Text>
      
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{metrics.totalApiCalls || 0}</Text>
          <Text style={styles.statLabel}>API Calls</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{metrics.totalComponentMounts || 0}</Text>
          <Text style={styles.statLabel}>Component Mounts</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{metrics.totalUserInteractions || 0}</Text>
          <Text style={styles.statLabel}>User Interactions</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{metrics.totalNetworkRequests || 0}</Text>
          <Text style={styles.statLabel}>Network Requests</Text>
        </View>
      </View>
      
      <View style={styles.metricsContainer}>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Avg API Call Duration:</Text>
          <Text style={styles.metricValue}>
            {metrics.averageApiCallDuration ? `${metrics.averageApiCallDuration.toFixed(2)}ms` : 'N/A'}
          </Text>
        </View>
        
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Avg Component Mount Time:</Text>
          <Text style={styles.metricValue}>
            {metrics.averageComponentMountTime ? `${metrics.averageComponentMountTime.toFixed(2)}ms` : 'N/A'}
          </Text>
        </View>
        
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>API Error Rate:</Text>
          <Text style={[
            styles.metricValue,
            metrics.errorRate > 5 ? styles.metricValueError : 
            metrics.errorRate > 1 ? styles.metricValueWarning : 
            styles.metricValueSuccess
          ]}>
            {metrics.errorRate ? `${metrics.errorRate.toFixed(2)}%` : '0%'}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderLogs = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Recent Logs</Text>
      
      <View style={styles.logsContainer}>
        {logs.length === 0 ? (
          <Text style={styles.noLogsText}>No logs available</Text>
        ) : (
          logs.map((log, index) => (
            <View key={index} style={styles.logItem}>
              <View style={styles.logHeader}>
                <Text style={[
                  styles.logLevel,
                  { color: getLogLevelColor(log.level) }
                ]}>
                  {log.level}
                </Text>
                <Text style={styles.logTimestamp}>
                  {formatTimestamp(log.timestamp)}
                </Text>
              </View>
              <Text style={styles.logMessage}>{log.message}</Text>
              {log.data && Object.keys(log.data).length > 0 && (
                <Text style={styles.logData}>
                  {JSON.stringify(log.data, null, 2)}
                </Text>
              )}
            </View>
          ))
        )}
      </View>
    </View>
  );

  const renderActions = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Actions</Text>
      
      <View style={styles.actionsContainer}>
        <TouchableOpacity style={styles.actionButton} onPress={handleClearMetrics}>
          <Text style={styles.actionButtonText}>Clear Metrics</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton} onPress={handleClearLogs}>
          <Text style={styles.actionButtonText}>Clear Logs</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton} onPress={handleExportLogs}>
          <Text style={styles.actionButtonText}>Export Logs</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen
        options={{
          title: 'Performance Dashboard',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.white,
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      />

      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'overview' && styles.activeTab]}
          onPress={() => setActiveTab('overview')}
        >
          <Text style={[styles.tabText, activeTab === 'overview' && styles.activeTabText]}>
            Overview
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'logs' && styles.activeTab]}
          onPress={() => setActiveTab('logs')}
        >
          <Text style={[styles.tabText, activeTab === 'logs' && styles.activeTabText]}>
            Logs
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'logs' && renderLogs()}
        {renderActions()}
        
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>Performance Monitoring</Text>
          <Text style={styles.infoText}>
            This dashboard shows performance metrics and logs collected by the 
            performance monitoring service. Use this information to identify 
            performance bottlenecks and optimize the application.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.gray50,
  },
  container: {
    flex: 1,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  tab: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: COLORS.accent,
  },
  tabText: {
    fontSize: 16,
    color: COLORS.gray600,
  },
  activeTabText: {
    color: COLORS.accent,
    fontWeight: '600',
  },
  section: {
    margin: 16,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    width: '48%',
    backgroundColor: COLORS.gray50,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: COLORS.gray600,
    textAlign: 'center',
  },
  metricsContainer: {
    backgroundColor: COLORS.gray50,
    borderRadius: 8,
    padding: 16,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  metricLabel: {
    fontSize: 16,
    color: COLORS.gray900,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  metricValueSuccess: {
    color: COLORS.green600,
  },
  metricValueWarning: {
    color: COLORS.yellow600,
  },
  metricValueError: {
    color: COLORS.red600,
  },
  logsContainer: {
    maxHeight: 400,
  },
  logItem: {
    backgroundColor: COLORS.gray50,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  logLevel: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  logTimestamp: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  logMessage: {
    fontSize: 14,
    color: COLORS.gray900,
    marginBottom: 4,
  },
  logData: {
    fontSize: 12,
    color: COLORS.gray600,
    fontFamily: 'monospace',
  },
  noLogsText: {
    textAlign: 'center',
    color: COLORS.gray600,
    padding: 20,
  },
  actionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    padding: 12,
    margin: 4,
    minWidth: 120,
    alignItems: 'center',
  },
  actionButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
  },
  infoSection: {
    margin: 16,
    backgroundColor: COLORS.blue100,
    borderRadius: 12,
    padding: 16,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.gray900,
    lineHeight: 20,
  },
});

export default PerformanceDashboardScreen;
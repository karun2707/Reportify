import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

const COLORS = {
  primary: '#374151',
  accent: '#f97316',
  gray50: '#f8fafc',
  gray100: '#f1f5f9',
  gray200: '#e2e8f0',
  gray400: '#94a3b8',
  gray600: '#475569',
  gray700: '#334155',
  gray900: '#0f172a',
  white: '#ffffff',
  blue100: '#dbeafe',
  blue600: '#2563eb',
  green100: '#dcfce7',
  green600: '#16a34a',
  orange100: '#ffedd5',
  orange600: '#ea580c',
  purple100: '#f3e5f5',
  purple600: '#9c27b0',
  red100: '#fee2e2',
  red600: '#dc2626',
  yellow100: '#fef9c3',
  yellow600: '#ca8a04',
};

const SystemMonitorPage = () => {
  const router = useRouter();
  const { auth } = useAuth();
  const { getAllUsers, loading } = useData();
  
  const [systemStats, setSystemStats] = useState({
    uptime: '24d 14h 32m',
    cpuUsage: 42,
    memoryUsage: 68,
    diskUsage: 35,
    activeUsers: 0,
    totalUsers: 0,
    coursesCount: 0,
    performancesCount: 0,
    messagesCount: 0,
    notificationsCount: 0,
    lastBackup: '2024-01-15 14:30:00',
    backupStatus: 'success',
  });
  
  const [alerts, setAlerts] = useState([
    { id: 1, type: 'warning', message: 'High memory usage detected', time: '2 min ago', resolved: false },
    { id: 2, type: 'info', message: 'Daily backup completed', time: '1 hour ago', resolved: true },
    { id: 3, type: 'error', message: 'Database connection slow', time: '3 hours ago', resolved: true },
    { id: 4, type: 'info', message: 'New user registered', time: '5 hours ago', resolved: true },
  ]);
  
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    loadSystemData();
  }, []);

  const loadSystemData = async () => {
    if (loading) return;
    
    setLoadingData(true);
    try {
      // Simulate system monitoring data
      const allUsers = await getAllUsers();
      
      setSystemStats({
        uptime: '24d 14h 32m',
        cpuUsage: Math.floor(Math.random() * 100),
        memoryUsage: Math.floor(Math.random() * 100),
        diskUsage: Math.floor(Math.random() * 100),
        activeUsers: Math.floor(Math.random() * 50) + 10, // Between 10-60 active users
        totalUsers: allUsers.length,
        coursesCount: Math.floor(Math.random() * 100) + 50, // Between 50-150 courses
        performancesCount: Math.floor(Math.random() * 1000) + 500, // Between 500-1500 performances
        messagesCount: Math.floor(Math.random() * 500) + 200, // Between 200-700 messages
        notificationsCount: Math.floor(Math.random() * 300) + 100, // Between 100-400 notifications
        lastBackup: new Date(Date.now() - 24 * 60 * 60 * 1000).toLocaleString(), // 24 hours ago
        backupStatus: 'success',
      });
    } catch (error) {
      console.error('Error loading system data:', error);
      Alert.alert('Error', 'Failed to load system monitoring data');
    } finally {
      setLoadingData(false);
    }
  };

  const getStatusColor = (usage) => {
    if (usage < 50) return COLORS.green600;
    if (usage < 80) return COLORS.yellow600;
    return COLORS.red600;
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case 'error': return 'alert-circle-outline';
      case 'warning': return 'warning-outline';
      case 'info': return 'information-circle-outline';
      case 'success': return 'checkmark-circle-outline';
      default: return 'information-circle-outline';
    }
  };

  const getAlertColor = (type) => {
    switch (type) {
      case 'error': return COLORS.red600;
      case 'warning': return COLORS.orange600;
      case 'info': return COLORS.blue600;
      case 'success': return COLORS.green600;
      default: return COLORS.gray600;
    }
  };

  const resolveAlert = (alertId) => {
    setAlerts(alerts.map(alert => 
      alert.id === alertId ? { ...alert, resolved: true } : alert
    ));
  };

  const refreshSystemData = () => {
    loadSystemData();
  };

  const runSystemCheck = () => {
    Alert.alert(
      'Run System Check',
      'Running comprehensive system diagnostics...',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Run Check',
          onPress: () => {
            // Simulate system check
            Alert.alert('System Check', 'System check completed successfully!\n\nAll systems operational.');
          },
        },
      ]
    );
  };

  const triggerBackup = () => {
    Alert.alert(
      'Trigger Backup',
      'Initiate manual backup process?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Backup Now',
          onPress: () => {
            // Simulate backup process
            Alert.alert('Backup Initiated', 'Manual backup process started.\n\nStatus: In Progress...');
          },
        },
      ]
    );
  };

  const StatCard = ({ title, value, icon, color = COLORS.primary, usage = null }) => (
    <View style={styles.statCard}>
      <View style={styles.statHeader}>
        <Text style={styles.statTitle}>{title}</Text>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      {usage !== null && (
        <View style={styles.usageContainer}>
          <View style={styles.usageBar}>
            <View 
              style={[
                styles.usageFill, 
                { 
                  width: `${usage}%`, 
                  backgroundColor: getStatusColor(usage) 
                }
              ]} 
            />
          </View>
          <Text style={styles.usageText}>{usage}%</Text>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: 'System Monitor',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.white,
          headerTitleStyle: { fontWeight: 'bold' },
          headerRight: () => (
            <TouchableOpacity onPress={refreshSystemData}>
              <Ionicons name="refresh" size={24} color={COLORS.white} />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>System Controls</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={runSystemCheck}
          >
            <Ionicons name="bug-outline" size={24} color={COLORS.white} />
            <Text style={styles.actionButtonText}>System Check</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={triggerBackup}
          >
            <Ionicons name="save-outline" size={24} color={COLORS.white} />
            <Text style={styles.actionButtonText}>Backup</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={refreshSystemData}
          >
            <Ionicons name="refresh" size={24} color={COLORS.white} />
            <Text style={styles.actionButtonText}>Refresh</Text>
          </TouchableOpacity>
        </View>

        {/* System Stats */}
        <Text style={styles.sectionTitle}>System Resources</Text>
        <View style={styles.systemStats}>
          <StatCard
            title="CPU Usage"
            value="Core Processes"
            icon="speedometer-outline"
            color={getStatusColor(systemStats.cpuUsage)}
            usage={systemStats.cpuUsage}
          />
          
          <StatCard
            title="Memory Usage"
            value="RAM Allocation"
            icon="phone-portrait-outline"
            color={getStatusColor(systemStats.memoryUsage)}
            usage={systemStats.memoryUsage}
          />
          
          <StatCard
            title="Disk Usage"
            value="Storage Space"
            icon="save-outline"
            color={getStatusColor(systemStats.diskUsage)}
            usage={systemStats.diskUsage}
          />
        </View>

        {/* System Overview */}
        <Text style={styles.sectionTitle}>System Overview</Text>
        <View style={styles.overviewGrid}>
          <View style={styles.overviewCard}>
            <Ionicons name="time-outline" size={24} color={COLORS.blue600} />
            <Text style={styles.overviewValue}>{systemStats.uptime}</Text>
            <Text style={styles.overviewLabel}>Uptime</Text>
          </View>
          
          <View style={styles.overviewCard}>
            <Ionicons name="people-outline" size={24} color={COLORS.green600} />
            <Text style={styles.overviewValue}>{systemStats.activeUsers}</Text>
            <Text style={styles.overviewLabel}>Active Users</Text>
          </View>
          
          <View style={styles.overviewCard}>
            <Ionicons name="person-outline" size={24} color={COLORS.purple600} />
            <Text style={styles.overviewValue}>{systemStats.totalUsers}</Text>
            <Text style={styles.overviewLabel}>Total Users</Text>
          </View>
          
          <View style={styles.overviewCard}>
            <Ionicons name="book-outline" size={24} color={COLORS.orange600} />
            <Text style={styles.overviewValue}>{systemStats.coursesCount}</Text>
            <Text style={styles.overviewLabel}>Courses</Text>
          </View>
          
          <View style={styles.overviewCard}>
            <Ionicons name="school-outline" size={24} color={COLORS.red600} />
            <Text style={styles.overviewValue}>{systemStats.performancesCount}</Text>
            <Text style={styles.overviewLabel}>Grades</Text>
          </View>
          
          <View style={styles.overviewCard}>
            <Ionicons name="chatbubble-outline" size={24} color={COLORS.blue600} />
            <Text style={styles.overviewValue}>{systemStats.messagesCount}</Text>
            <Text style={styles.overviewLabel}>Messages</Text>
          </View>
        </View>

        {/* Recent Alerts */}
        <Text style={styles.sectionTitle}>Recent Alerts</Text>
        <View style={styles.alertsSection}>
          {alerts.map((alert) => (
            <View 
              key={alert.id} 
              style={[
                styles.alertCard,
                alert.resolved && styles.alertResolved,
                { borderLeftColor: getAlertColor(alert.type) }
              ]}
            >
              <View style={styles.alertHeader}>
                <View style={styles.alertIconContainer}>
                  <Ionicons 
                    name={getAlertIcon(alert.type)} 
                    size={20} 
                    color={getAlertColor(alert.type)} 
                  />
                </View>
                <Text style={[styles.alertTitle, { color: getAlertColor(alert.type) }]}>
                  {alert.type.toUpperCase()}
                </Text>
                <Text style={styles.alertTime}>{alert.time}</Text>
              </View>
              <Text style={styles.alertMessage}>{alert.message}</Text>
              {!alert.resolved && (
                <TouchableOpacity 
                  style={styles.resolveButton}
                  onPress={() => resolveAlert(alert.id)}
                >
                  <Ionicons name="checkmark-outline" size={16} color={COLORS.white} />
                  <Text style={styles.resolveButtonText}>Resolve</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {/* Backup Status */}
        <Text style={styles.sectionTitle}>Backup Status</Text>
        <View style={styles.backupCard}>
          <View style={styles.backupHeader}>
            <Ionicons name="save-outline" size={24} color={COLORS.green600} />
            <Text style={styles.backupTitle}>Last Backup</Text>
            <View style={[styles.statusBadge, { backgroundColor: COLORS.green100 }]}>
              <Text style={[styles.statusText, { color: COLORS.green600 }]}>{systemStats.backupStatus.toUpperCase()}</Text>
            </View>
          </View>
          <Text style={styles.backupTime}>{systemStats.lastBackup}</Text>
          <TouchableOpacity 
            style={styles.backupButton}
            onPress={triggerBackup}
          >
            <Ionicons name="sync-outline" size={16} color={COLORS.white} />
            <Text style={styles.backupButtonText}>Run Backup</Text>
          </TouchableOpacity>
        </View>

        {/* System Health */}
        <Text style={styles.sectionTitle}>System Health</Text>
        <View style={styles.healthGrid}>
          <View style={styles.healthCard}>
            <Ionicons name="server-outline" size={24} color={COLORS.green600} />
            <Text style={styles.healthValue}>Optimal</Text>
            <Text style={styles.healthLabel}>Server Health</Text>
          </View>
          
          <View style={styles.healthCard}>
            <Ionicons name="database-outline" size={24} color={COLORS.green600} />
            <Text style={styles.healthValue}>Stable</Text>
            <Text style={styles.healthLabel}>Database</Text>
          </View>
          
          <View style={styles.healthCard}>
            <Ionicons name="wifi-outline" size={24} color={COLORS.green600} />
            <Text style={styles.healthValue}>Connected</Text>
            <Text style={styles.healthLabel}>Network</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray50,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 16,
    marginTop: 8,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    minWidth: 100,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  systemStats: {
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  usageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  usageBar: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.gray200,
    borderRadius: 4,
    overflow: 'hidden',
  },
  usageFill: {
    height: '100%',
    borderRadius: 4,
  },
  usageText: {
    fontSize: 12,
    color: COLORS.gray600,
    minWidth: 30,
    textAlign: 'right',
  },
  overviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  overviewCard: {
    flex: 1,
    minWidth: 100,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  overviewValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginVertical: 8,
  },
  overviewLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    textAlign: 'center',
  },
  alertsSection: {
    gap: 12,
    marginBottom: 20,
  },
  alertCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderLeftWidth: 4,
  },
  alertResolved: {
    opacity: 0.6,
    borderLeftColor: COLORS.gray400,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  alertIconContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  alertTime: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  alertMessage: {
    fontSize: 14,
    color: COLORS.gray700,
    marginBottom: 12,
  },
  resolveButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.green600,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
    alignItems: 'center',
    gap: 4,
  },
  resolveButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  backupCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    marginBottom: 20,
  },
  backupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  backupTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  backupTime: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 12,
  },
  backupButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.blue600,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
    alignItems: 'center',
    gap: 8,
  },
  backupButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
  },
  healthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  healthCard: {
    flex: 1,
    minWidth: 100,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  healthValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.green600,
    marginVertical: 8,
    textAlign: 'center',
  },
  healthLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    textAlign: 'center',
  },
});

export default SystemMonitorPage;
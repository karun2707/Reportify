import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';

const COLORS = {
  primary: '#2196F3',
  secondary: '#FF9800',
  success: '#4CAF50',
  danger: '#F44336',
  warning: '#FFC107',
  info: '#03A9F4',
  gray100: '#F5F5F5',
  gray200: '#EEEEEE',
  gray300: '#E0E0E0',
  gray400: '#BDBDBD',
  gray500: '#9E9E9E',
  gray600: '#757575',
  gray700: '#616161',
  gray800: '#424242',
  gray900: '#212121',
  white: '#FFFFFF',
  black: '#000000',
};

const ApiConnectionItem = ({ name, status, type, lastSync, onTest, onDelete }) => (
  <View style={styles.connectionItem}>
    <View style={styles.connectionInfo}>
      <View style={[styles.connectionIcon, { backgroundColor: status === 'active' ? COLORS.success + '20' : COLORS.danger + '20' }]}>
        <Ionicons 
          name={type === 'rest' ? 'code' : 
               type === 'graphql' ? 'git-branch' : 
               type === 'soap' ? 'construct' : 'link'} 
          size={20} 
          color={status === 'active' ? COLORS.success : COLORS.danger} 
        />
      </View>
      <View style={styles.connectionText}>
        <Text style={styles.connectionName}>{name}</Text>
        <Text style={styles.connectionType}>{type.toUpperCase()} API</Text>
        <Text style={styles.connectionLastSync}>Last sync: {lastSync}</Text>
      </View>
    </View>
    <View style={styles.connectionActions}>
      <TouchableOpacity style={styles.testButton} onPress={onTest}>
        <Ionicons name="play" size={16} color={COLORS.white} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
        <Ionicons name="trash" size={16} color={COLORS.white} />
      </TouchableOpacity>
    </View>
  </View>
);

const IntegrationSetting = ({ title, subtitle, value, onValueChange, type = 'switch' }) => (
  <View style={styles.settingItem}>
    <View style={styles.settingInfo}>
      <Text style={styles.settingTitle}>{title}</Text>
      <Text style={styles.settingSubtitle}>{subtitle}</Text>
    </View>
    {type === 'switch' ? (
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: COLORS.gray400, true: COLORS.primary }}
        thumbColor={value ? COLORS.white : COLORS.white}
      />
    ) : (
      <TextInput
        style={styles.settingInput}
        value={value}
        onChangeText={onValueChange}
        placeholder="Enter value"
      />
    )}
  </View>
);

export default function ApiIntegrationScreen() {
  const [connections, setConnections] = useState([
    { id: '1', name: 'Student Information System', status: 'active', type: 'rest', lastSync: '2 min ago' },
    { id: '2', name: 'Library Management', status: 'inactive', type: 'soap', lastSync: '1 day ago' },
    { id: '3', name: 'Finance System', status: 'active', type: 'rest', lastSync: '5 min ago' },
    { id: '4', name: 'Attendance Tracker', status: 'error', type: 'graphql', lastSync: '2 hours ago' },
  ]);

  const [newConnection, setNewConnection] = useState({
    name: '',
    type: 'rest',
    url: '',
    apiKey: '',
    username: '',
    password: ''
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [activeTab, setActiveTab] = useState('connections');

  const handleTestConnection = (connectionId) => {
    Alert.alert(
      'Test Connection',
      'Testing connection to the API...',
      [{ text: 'OK' }]
    );
  };

  const handleDeleteConnection = (connectionId) => {
    Alert.alert(
      'Delete Connection',
      'Are you sure you want to delete this API connection?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setConnections(connections.filter(conn => conn.id !== connectionId));
          }
        }
      ]
    );
  };

  const handleAddConnection = () => {
    if (!newConnection.name || !newConnection.url) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const newConn = {
      id: (connections.length + 1).toString(),
      name: newConnection.name,
      status: 'inactive',
      type: newConnection.type,
      lastSync: 'Never'
    };

    setConnections([...connections, newConn]);
    setNewConnection({
      name: '',
      type: 'rest',
      url: '',
      apiKey: '',
      username: '',
      password: ''
    });
    setShowAddForm(false);
  };

  const renderConnections = () => (
    <View>
      <TouchableOpacity 
        style={styles.addButton}
        onPress={() => setShowAddForm(!showAddForm)}
      >
        <Ionicons name="add" size={20} color={COLORS.white} />
        <Text style={styles.addButtonText}>Add New Connection</Text>
      </TouchableOpacity>

      {showAddForm && (
        <View style={styles.addForm}>
          <TextInput
            style={styles.input}
            placeholder="Connection Name"
            value={newConnection.name}
            onChangeText={(text) => setNewConnection({...newConnection, name: text})}
          />
          
          <View style={styles.row}>
            <View style={styles.halfInput}>
              <Text style={styles.label}>API Type</Text>
              <View style={styles.picker}>
                <TouchableOpacity 
                  style={styles.pickerButton}
                  onPress={() => setNewConnection({...newConnection, type: newConnection.type === 'rest' ? 'graphql' : 'rest'})}
                >
                  <Text style={styles.pickerText}>{newConnection.type.toUpperCase()}</Text>
                </TouchableOpacity>
              </View>
            </View>
            
            <View style={styles.halfInput}>
              <Text style={styles.label}>Authentication</Text>
              <View style={styles.picker}>
                <TouchableOpacity style={styles.pickerButton}>
                  <Text style={styles.pickerText}>API Key</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
          
          <TextInput
            style={styles.input}
            placeholder="API Endpoint URL"
            value={newConnection.url}
            onChangeText={(text) => setNewConnection({...newConnection, url: text})}
          />
          
          <TextInput
            style={styles.input}
            placeholder="API Key"
            value={newConnection.apiKey}
            onChangeText={(text) => setNewConnection({...newConnection, apiKey: text})}
            secureTextEntry
          />
          
          <View style={styles.formActions}>
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={() => setShowAddForm(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.confirmButton}
              onPress={handleAddConnection}
            >
              <Text style={styles.confirmButtonText}>Add Connection</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {connections.map(connection => (
        <ApiConnectionItem
          key={connection.id}
          name={connection.name}
          status={connection.status}
          type={connection.type}
          lastSync={connection.lastSync}
          onTest={() => handleTestConnection(connection.id)}
          onDelete={() => handleDeleteConnection(connection.id)}
        />
      ))}
    </View>
  );

  const renderEndpoints = () => (
    <View>
      <View style={styles.endpointItem}>
        <View style={styles.endpointInfo}>
          <Text style={styles.endpointMethod}>GET</Text>
          <Text style={styles.endpointPath}>/api/students</Text>
        </View>
        <Text style={styles.endpointDescription}>Retrieve student information</Text>
      </View>
      
      <View style={styles.endpointItem}>
        <View style={styles.endpointInfo}>
          <Text style={styles.endpointMethod}>POST</Text>
          <Text style={styles.endpointPath}>/api/grades</Text>
        </View>
        <Text style={styles.endpointDescription}>Submit grade information</Text>
      </View>
      
      <View style={styles.endpointItem}>
        <View style={styles.endpointInfo}>
          <Text style={styles.endpointMethod}>PUT</Text>
          <Text style={styles.endpointPath}>/api/attendance</Text>
        </View>
        <Text style={styles.endpointDescription}>Update attendance records</Text>
      </View>
      
      <View style={styles.endpointItem}>
        <View style={styles.endpointInfo}>
          <Text style={styles.endpointMethod}>DELETE</Text>
          <Text style={styles.endpointPath}>/api/enrollments</Text>
        </View>
        <Text style={styles.endpointDescription}>Remove enrollment record</Text>
      </View>
    </View>
  );

  const renderDocumentation = () => (
    <View>
      <View style={styles.docSection}>
        <Text style={styles.docTitle}>API Documentation</Text>
        <Text style={styles.docContent}>
          Welcome to the Reportify API documentation. Our RESTful API allows you to integrate with our platform and access various educational data points.
        </Text>
      </View>
      
      <View style={styles.docSection}>
        <Text style={styles.docTitle}>Authentication</Text>
        <Text style={styles.docContent}>
          All API requests require authentication using an API key. Include your API key in the Authorization header of each request.
        </Text>
      </View>
      
      <View style={styles.docSection}>
        <Text style={styles.docTitle}>Rate Limits</Text>
        <Text style={styles.docContent}>
          API requests are limited to 1000 per hour per API key. Exceeding this limit will result in a 429 response code.
        </Text>
      </View>
      
      <View style={styles.docSection}>
        <Text style={styles.docTitle}>Base URL</Text>
        <Text style={styles.docContent}>
          https://api.reportify.edu/v1
        </Text>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>API Integration</Text>
        <Text style={styles.headerSubtitle}>Manage API connections and integrations</Text>
      </View>
      
      <View style={styles.tabs}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'connections' && styles.activeTab]}
          onPress={() => setActiveTab('connections')}
        >
          <Ionicons 
            name="link" 
            size={20} 
            color={activeTab === 'connections' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'connections' && styles.activeTabText]}>
            Connections
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'endpoints' && styles.activeTab]}
          onPress={() => setActiveTab('endpoints')}
        >
          <Ionicons 
            name="code" 
            size={20} 
            color={activeTab === 'endpoints' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'endpoints' && styles.activeTabText]}>
            Endpoints
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'docs' && styles.activeTab]}
          onPress={() => setActiveTab('docs')}
        >
          <Ionicons 
            name="document-text" 
            size={20} 
            color={activeTab === 'docs' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'docs' && styles.activeTabText]}>
            Docs
          </Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.section}>
        {activeTab === 'connections' && renderConnections()}
        {activeTab === 'endpoints' && renderEndpoints()}
        {activeTab === 'docs' && renderDocumentation()}
      </View>
      
      <View style={styles.statusSection}>
        <Text style={styles.sectionTitle}>API Status</Text>
        
        <View style={styles.statusItem}>
          <View style={styles.statusIcon}>
            <Ionicons name="server" size={24} color={COLORS.success} />
          </View>
          <View style={styles.statusInfo}>
            <Text style={styles.statusTitle}>API Server</Text>
            <Text style={styles.statusValue}>Operational</Text>
          </View>
        </View>
        
        <View style={styles.statusItem}>
          <View style={styles.statusIcon}>
            <Ionicons name="sync" size={24} color={COLORS.warning} />
          </View>
          <View style={styles.statusInfo}>
            <Text style={styles.statusTitle}>Sync Status</Text>
            <Text style={styles.statusValue}>Running</Text>
          </View>
        </View>
        
        <View style={styles.statusItem}>
          <View style={styles.statusIcon}>
            <Ionicons name="stats-chart" size={24} color={COLORS.info} />
          </View>
          <View style={styles.statusInfo}>
            <Text style={styles.statusTitle}>Requests Today</Text>
            <Text style={styles.statusValue}>1,245</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.refreshButton}>
          <Ionicons name="refresh" size={20} color={COLORS.white} />
          <Text style={styles.buttonText}>Refresh All</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.exportButton}>
          <Ionicons name="download" size={20} color={COLORS.white} />
          <Text style={styles.buttonText}>Export Config</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray100,
  },
  header: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.gray900,
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: COLORS.gray600,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    paddingHorizontal: 10,
  },
  activeTab: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    marginLeft: 8,
    fontSize: 14,
    color: COLORS.gray600,
  },
  activeTabText: {
    color: COLORS.white,
  },
  section: {
    backgroundColor: COLORS.white,
    margin: 15,
    borderRadius: 10,
    padding: 15,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  connectionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  connectionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  connectionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  connectionText: {},
  connectionName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  connectionType: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  connectionLastSync: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  connectionActions: {
    flexDirection: 'row',
  },
  testButton: {
    backgroundColor: COLORS.info,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  deleteButton: {
    backgroundColor: COLORS.danger,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 15,
  },
  addButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  addForm: {
    backgroundColor: COLORS.gray50,
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: COLORS.gray900,
    marginBottom: 10,
    backgroundColor: COLORS.white,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  halfInput: {
    width: '48%',
  },
  label: {
    fontSize: 14,
    color: COLORS.gray700,
    marginBottom: 5,
  },
  picker: {
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    backgroundColor: COLORS.white,
  },
  pickerButton: {
    padding: 12,
  },
  pickerText: {
    fontSize: 16,
    color: COLORS.gray900,
  },
  formActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  cancelButton: {
    backgroundColor: COLORS.gray200,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    flex: 0.45,
  },
  cancelButtonText: {
    color: COLORS.gray700,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  confirmButton: {
    backgroundColor: COLORS.success,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    flex: 0.45,
  },
  confirmButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  endpointItem: {
    marginBottom: 15,
    padding: 12,
    backgroundColor: COLORS.gray50,
    borderRadius: 8,
  },
  endpointInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  endpointMethod: {
    backgroundColor: COLORS.primary,
    color: COLORS.white,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    fontSize: 12,
    fontWeight: '600',
    marginRight: 8,
  },
  endpointPath: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  endpointDescription: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  docSection: {
    marginBottom: 15,
  },
  docTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 5,
  },
  docContent: {
    fontSize: 14,
    color: COLORS.gray700,
    lineHeight: 20,
  },
  statusSection: {
    backgroundColor: COLORS.white,
    margin: 15,
    borderRadius: 10,
    padding: 15,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  statusIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  statusInfo: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  statusValue: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    backgroundColor: COLORS.white,
    margin: 15,
    borderRadius: 10,
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.info,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});
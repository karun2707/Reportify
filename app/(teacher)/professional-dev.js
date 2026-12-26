import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import COLORS from '../../constants/Colors';

const ProfessionalDev = () => {
  const [activities, setActivities] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [showCertificationModal, setShowCertificationModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [currentActivity, setCurrentActivity] = useState(null);
  const [currentCertification, setCurrentCertification] = useState(null);
  const [activeTab, setActiveTab] = useState('activities');
  const [filter, setFilter] = useState('all');

  // Mock data for professional development
  useEffect(() => {
    const mockActivities = [
      {
        id: '1',
        title: 'Educational Technology Workshop',
        provider: 'Education Tech Institute',
        category: 'Technology',
        date: new Date(Date.now() - 86400000),
        duration: 8,
        credits: 2,
        status: 'completed',
        certificateUrl: 'https://example.com/certificate1.pdf',
        notes: 'Learned about new classroom technology tools and their implementation.'
      },
      {
        id: '2',
        title: 'Classroom Management Strategies',
        provider: 'Teachers College',
        category: 'Pedagogy',
        date: new Date(Date.now() - 172800000),
        duration: 16,
        credits: 4,
        status: 'completed',
        certificateUrl: 'https://example.com/certificate2.pdf',
        notes: 'Explored effective classroom management techniques.'
      },
      {
        id: '3',
        title: 'Advanced Mathematics Pedagogy',
        provider: 'Math Education Society',
        category: 'Subject Matter',
        date: new Date(Date.now() + 86400000),
        duration: 24,
        credits: 6,
        status: 'upcoming',
        certificateUrl: null,
        notes: 'Focus on innovative teaching methods for advanced math concepts.'
      }
    ];

    const mockCertifications = [
      {
        id: '1',
        name: 'Google Certified Educator Level 1',
        issuer: 'Google',
        issueDate: new Date(Date.now() - 2592000000),
        expirationDate: new Date(Date.now() + 7776000000),
        credentialId: 'GCE-L1-12345',
        status: 'active',
        url: 'https://example.com/cert1'
      },
      {
        id: '2',
        name: 'Microsoft Innovative Educator',
        issuer: 'Microsoft',
        issueDate: new Date(Date.now() - 1555200000),
        expirationDate: new Date(Date.now() + 7776000000),
        credentialId: 'MIE-67890',
        status: 'active',
        url: 'https://example.com/cert2'
      }
    ];

    setActivities(mockActivities);
    setCertifications(mockCertifications);
    setLoading(false);
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const filteredActivities = activities.filter(activity => {
    if (filter === 'all') return true;
    return activity.status === filter;
  });

  const filteredCertifications = certifications.filter(cert => {
    if (filter === 'all') return true;
    return cert.status === filter;
  });

  const handleAddActivity = () => {
    if (!currentActivity.title || !currentActivity.provider || !currentActivity.date) {
      Alert.alert('Error', 'Please fill in required fields');
      return;
    }

    // In a real app, this would add the activity to the backend
    Alert.alert('Success', 'Professional development activity added successfully!');
    setShowAddModal(false);
    setCurrentActivity({
      title: '',
      provider: '',
      category: '',
      date: new Date(),
      duration: 0,
      credits: 0,
      status: 'planned',
      certificateUrl: null,
      notes: ''
    });
  };

  const handleAddCertification = () => {
    if (!currentCertification.name || !currentCertification.issuer || !currentCertification.issueDate) {
      Alert.alert('Error', 'Please fill in required fields');
      return;
    }

    // In a real app, this would add the certification to the backend
    Alert.alert('Success', 'Certification added successfully!');
    setShowCertificationModal(false);
    setCurrentCertification({
      name: '',
      issuer: '',
      issueDate: new Date(),
      expirationDate: null,
      credentialId: '',
      status: 'active',
      url: ''
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return COLORS.green600;
      case 'upcoming':
        return COLORS.blue600;
      case 'in-progress':
        return COLORS.orange600;
      case 'expired':
        return COLORS.red600;
      default:
        return COLORS.gray600;
    }
  };

  const ActivityItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.activityItem}
      onPress={() => {
        setCurrentActivity(item);
        setShowActivityModal(true);
      }}
    >
      <View style={styles.activityHeader}>
        <Text style={styles.activityTitle}>{item.title}</Text>
        <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(item.status)}20`, borderColor: getStatusColor(item.status) }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
        </View>
      </View>
      
      <Text style={styles.activityProvider}>{item.provider}</Text>
      <Text style={styles.activityCategory}>{item.category}</Text>
      
      <View style={styles.activityMeta}>
        <View style={styles.metaItem}>
          <Ionicons name="time-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.metaText}>
            {item.date.toLocaleDateString()} • {item.duration} hrs
          </Text>
        </View>
        
        <View style={styles.metaItem}>
          <Ionicons name="star-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.metaText}>{item.credits} credits</Text>
        </View>
      </View>
      
      {item.notes && (
        <Text style={styles.activityNotes} numberOfLines={2}>{item.notes}</Text>
      )}
    </TouchableOpacity>
  );

  const CertificationItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.certificationItem}
      onPress={() => {
        setCurrentCertification(item);
        setShowCertificationModal(true);
      }}
    >
      <View style={styles.certificationHeader}>
        <Text style={styles.certificationName}>{item.name}</Text>
        <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(item.status)}20`, borderColor: getStatusColor(item.status) }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
        </View>
      </View>
      
      <Text style={styles.certificationIssuer}>{item.issuer}</Text>
      
      <View style={styles.certificationMeta}>
        <View style={styles.metaItem}>
          <Ionicons name="calendar-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.metaText}>
            Issued: {item.issueDate.toLocaleDateString()}
          </Text>
        </View>
        
        {item.expirationDate && (
          <View style={styles.metaItem}>
            <Ionicons name="timer-outline" size={14} color={COLORS.gray600} />
            <Text style={styles.metaText}>
              Expires: {item.expirationDate.toLocaleDateString()}
            </Text>
          </View>
        )}
      </View>
      
      <Text style={styles.credentialId}>ID: {item.credentialId}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Professional Development</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => {
            if (activeTab === 'activities') {
              setCurrentActivity({
                title: '',
                provider: '',
                category: '',
                date: new Date(),
                duration: 0,
                credits: 0,
                status: 'planned',
                certificateUrl: null,
                notes: ''
              });
              setShowAddModal(true);
            } else {
              setCurrentCertification({
                name: '',
                issuer: '',
                issueDate: new Date(),
                expirationDate: null,
                credentialId: '',
                status: 'active',
                url: ''
              });
              setShowCertificationModal(true);
            }
          }}
        >
          <Ionicons name="add" size={20} color={COLORS.white} />
          <Text style={styles.addButtonText}>Add New</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'activities' && styles.activeTabButton
          ]}
          onPress={() => setActiveTab('activities')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'activities' && styles.activeTabText
          ]}>
            Activities
          </Text>
          <View style={styles.tabCount}>
            <Text style={styles.tabCountText}>{activities.length}</Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'certifications' && styles.activeTabButton
          ]}
          onPress={() => setActiveTab('certifications')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'certifications' && styles.activeTabText
          ]}>
            Certifications
          </Text>
          <View style={styles.tabCount}>
            <Text style={styles.tabCountText}>{certifications.length}</Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.filters}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['all', 'completed', 'upcoming', 'in-progress', 'active', 'expired'].map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.filterButton,
                filter === status && styles.activeFilterButton
              ]}
              onPress={() => setFilter(status)}
            >
              <Text style={[
                styles.filterText,
                filter === status && styles.activeFilterText
              ]}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {activeTab === 'activities' ? (
        <FlatList
          data={filteredActivities}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ActivityItem item={item} />}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <FlatList
          data={filteredCertifications}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <CertificationItem item={item} />}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* View Activity Modal */}
      <Modal
        visible={showActivityModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowActivityModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{currentActivity?.title}</Text>
              <TouchableOpacity onPress={() => setShowActivityModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.activityDetails}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Provider:</Text>
                  <Text style={styles.detailValue}>{currentActivity?.provider}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Category:</Text>
                  <Text style={styles.detailValue}>{currentActivity?.category}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Date:</Text>
                  <Text style={styles.detailValue}>
                    {currentActivity?.date.toLocaleDateString()}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Duration:</Text>
                  <Text style={styles.detailValue}>{currentActivity?.duration} hours</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Credits:</Text>
                  <Text style={styles.detailValue}>{currentActivity?.credits}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <Text style={[styles.detailValue, { color: getStatusColor(currentActivity?.status) }]}>
                    {currentActivity?.status}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Certificate:</Text>
                  <Text style={styles.detailValue}>
                    {currentActivity?.certificateUrl ? 'Available' : 'Not Available'}
                  </Text>
                </View>
              </View>
              
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Notes</Text>
                <Text style={styles.notesText}>
                  {currentActivity?.notes || 'No notes provided.'}
                </Text>
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.viewButton}
                  onPress={() => Alert.alert('View Certificate', 'Opening certificate in browser...')}
                >
                  <Ionicons name="document-text-outline" size={20} color={COLORS.white} />
                  <Text style={styles.actionButtonText}>View Certificate</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Add Activity Modal */}
      <Modal
        visible={showAddModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.fullScreenModal]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Activity</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <TextInput
                style={styles.input}
                placeholder="Activity Title"
                value={currentActivity?.title || ''}
                onChangeText={(text) => setCurrentActivity({...currentActivity, title: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Provider"
                value={currentActivity?.provider || ''}
                onChangeText={(text) => setCurrentActivity({...currentActivity, provider: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Category"
                value={currentActivity?.category || ''}
                onChangeText={(text) => setCurrentActivity({...currentActivity, category: text})}
              />
              
              <View style={styles.datePicker}>
                <Text style={styles.label}>Date:</Text>
                <TouchableOpacity
                  style={styles.dateButton}
                  onPress={() => {}}
                >
                  <Text style={styles.dateText}>
                    {currentActivity?.date.toLocaleDateString()}
                  </Text>
                  <Ionicons name="calendar-outline" size={20} color={COLORS.gray600} />
                </TouchableOpacity>
              </View>
              
              <View style={styles.rowInputContainer}>
                <TextInput
                  style={[styles.input, styles.rowInput]}
                  placeholder="Duration (hrs)"
                  value={currentActivity?.duration.toString() || ''}
                  onChangeText={(text) => setCurrentActivity({...currentActivity, duration: parseInt(text) || 0})}
                  keyboardType="numeric"
                />
                
                <TextInput
                  style={[styles.input, styles.rowInput]}
                  placeholder="Credits"
                  value={currentActivity?.credits.toString() || ''}
                  onChangeText={(text) => setCurrentActivity({...currentActivity, credits: parseInt(text) || 0})}
                  keyboardType="numeric"
                />
              </View>
              
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Notes"
                value={currentActivity?.notes || ''}
                onChangeText={(text) => setCurrentActivity({...currentActivity, notes: text})}
                multiline
                numberOfLines={4}
              />
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setShowAddModal(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={handleAddActivity}
                >
                  <Text style={styles.addButtonText}>Add</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* View Certification Modal */}
      <Modal
        visible={showCertificationModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCertificationModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{currentCertification?.name}</Text>
              <TouchableOpacity onPress={() => setShowCertificationModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.certificationDetails}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Issuer:</Text>
                  <Text style={styles.detailValue}>{currentCertification?.issuer}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Issue Date:</Text>
                  <Text style={styles.detailValue}>
                    {currentCertification?.issueDate.toLocaleDateString()}
                  </Text>
                </View>
                
                {currentCertification?.expirationDate && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Expiration Date:</Text>
                    <Text style={styles.detailValue}>
                      {currentCertification?.expirationDate.toLocaleDateString()}
                    </Text>
                  </View>
                )}
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Credential ID:</Text>
                  <Text style={styles.detailValue}>{currentCertification?.credentialId}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <Text style={[styles.detailValue, { color: getStatusColor(currentCertification?.status) }]}>
                    {currentCertification?.status}
                  </Text>
                </View>
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.viewButton}
                  onPress={() => Alert.alert('View Certificate', 'Opening certificate in browser...')}
                >
                  <Ionicons name="document-text-outline" size={20} color={COLORS.white} />
                  <Text style={styles.actionButtonText}>View Certificate</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Add Certification Modal */}
      <Modal
        visible={showCertificationModal && !currentCertification?.id}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCertificationModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.fullScreenModal]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Certification</Text>
              <TouchableOpacity onPress={() => setShowCertificationModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <TextInput
                style={styles.input}
                placeholder="Certification Name"
                value={currentCertification?.name || ''}
                onChangeText={(text) => setCurrentCertification({...currentCertification, name: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Issuer"
                value={currentCertification?.issuer || ''}
                onChangeText={(text) => setCurrentCertification({...currentCertification, issuer: text})}
              />
              
              <View style={styles.datePicker}>
                <Text style={styles.label}>Issue Date:</Text>
                <TouchableOpacity
                  style={styles.dateButton}
                  onPress={() => {}}
                >
                  <Text style={styles.dateText}>
                    {currentCertification?.issueDate.toLocaleDateString()}
                  </Text>
                  <Ionicons name="calendar-outline" size={20} color={COLORS.gray600} />
                </TouchableOpacity>
              </View>
              
              <View style={styles.datePicker}>
                <Text style={styles.label}>Expiration Date (optional):</Text>
                <TouchableOpacity
                  style={styles.dateButton}
                  onPress={() => {}}
                >
                  <Text style={styles.dateText}>
                    {currentCertification?.expirationDate ? currentCertification.expirationDate.toLocaleDateString() : 'None'}
                  </Text>
                  <Ionicons name="calendar-outline" size={20} color={COLORS.gray600} />
                </TouchableOpacity>
              </View>
              
              <TextInput
                style={styles.input}
                placeholder="Credential ID"
                value={currentCertification?.credentialId || ''}
                onChangeText={(text) => setCurrentCertification({...currentCertification, credentialId: text})}
              />
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setShowCertificationModal(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={handleAddCertification}
                >
                  <Text style={styles.addButtonText}>Add</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blue600,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: COLORS.white,
    marginLeft: 6,
    fontWeight: '500',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  tabButton: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTabButton: {
    borderBottomColor: COLORS.blue600,
  },
  tabText: {
    fontSize: 16,
    color: COLORS.gray600,
  },
  activeTabText: {
    color: COLORS.blue600,
    fontWeight: '500',
  },
  tabCount: {
    backgroundColor: COLORS.blue600,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  tabCountText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '500',
  },
  filters: {
    padding: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.gray100,
    marginRight: 8,
  },
  activeFilterButton: {
    backgroundColor: COLORS.blue600,
  },
  filterText: {
    color: COLORS.gray700,
    fontSize: 14,
  },
  activeFilterText: {
    color: COLORS.white,
    fontWeight: '500',
  },
  listContent: {
    padding: 16,
  },
  activityItem: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  activityProvider: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  activityCategory: {
    fontSize: 12,
    color: COLORS.blue600,
    marginBottom: 8,
  },
  activityMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    color: COLORS.gray600,
    marginLeft: 4,
  },
  activityNotes: {
    fontSize: 14,
    color: COLORS.gray700,
    lineHeight: 20,
  },
  certificationItem: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  certificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  certificationName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
    flex: 1,
  },
  certificationIssuer: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 8,
  },
  certificationMeta: {
    flexDirection: 'column',
  },
  credentialId: {
    fontSize: 12,
    color: COLORS.gray600,
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    width: '90%',
    maxHeight: '80%',
  },
  fullScreenModal: {
    maxHeight: '90%',
    width: '95%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  activityDetails: {
    padding: 16,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  detailLabel: {
    fontWeight: '500',
    color: COLORS.black,
    width: 100,
  },
  detailValue: {
    color: COLORS.gray700,
    flex: 1,
  },
  section: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
    marginBottom: 8,
  },
  notesText: {
    fontSize: 14,
    color: COLORS.gray700,
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  viewButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.blue600,
    padding: 12,
    borderRadius: 8,
  },
  actionButtonText: {
    color: COLORS.white,
    marginLeft: 8,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  datePicker: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.black,
    marginBottom: 8,
  },
  dateButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    padding: 12,
    backgroundColor: COLORS.white,
  },
  dateText: {
    fontSize: 16,
    color: COLORS.black,
  },
  rowInputContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rowInput: {
    flex: 0.48,
  },
  cancelButton: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 8,
  },
  cancelButtonText: {
    color: COLORS.gray700,
    fontWeight: '500',
  },
  addButton: {
    flex: 1,
    padding: 12,
    backgroundColor: COLORS.blue600,
    borderRadius: 8,
    alignItems: 'center',
    marginLeft: 8,
  },
  addButtonText: {
    color: COLORS.white,
    fontWeight: '500',
  },
});

export default ProfessionalDev;
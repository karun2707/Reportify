import { ThemedText } from '@/components/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ThemedView } from '../../components/ThemedView';
import COLORS from '../../constants/Colors';

const ScholarshipPage = () => {
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedScholarship, setSelectedScholarship] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [filterDeadline, setFilterDeadline] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [applications, setApplications] = useState([]);
  
  const [applicationData, setApplicationData] = useState({
    essay: '',
    gpa: '',
    extracurriculars: '',
    financialNeed: '',
    recommendationLetter: ''
  });

  // Mock data for scholarships
  const mockScholarships = [
    {
      id: '1',
      title: 'Merit-Based Academic Excellence Scholarship',
      provider: 'University Foundation',
      amount: 5000,
      deadline: new Date('2024-02-15'),
      type: 'merit',
      eligibility: 'GPA 3.5 or higher, full-time student',
      description: 'Awarded to students who demonstrate outstanding academic achievement and leadership potential.',
      requirements: [
        'Minimum 3.5 GPA',
        'Full-time enrollment',
        'Leadership experience',
        'Community service hours'
      ],
      status: 'open',
      category: 'academic',
      applicationUrl: 'https://example.com/apply'
    },
    {
      id: '2',
      title: 'STEM Diversity Scholarship',
      provider: 'Tech Industries Association',
      amount: 10000,
      deadline: new Date('2024-03-01'),
      type: 'need-based',
      eligibility: 'Underrepresented minorities in STEM fields',
      description: 'Supporting underrepresented students pursuing degrees in science, technology, engineering, and mathematics.',
      requirements: [
        'Underrepresented minority status',
        'STEM major',
        'Demonstrated financial need',
        'Statement of purpose'
      ],
      status: 'open',
      category: 'diversity',
      applicationUrl: 'https://example.com/apply'
    },
    {
      id: '3',
      title: 'First-Generation College Student Grant',
      provider: 'Educational Opportunity Fund',
      amount: 3000,
      deadline: new Date('2024-02-28'),
      type: 'need-based',
      eligibility: 'First-generation college students',
      description: 'Providing financial assistance to students whose parents did not attend college.',
      requirements: [
        'First-generation college student',
        'Demonstrated financial need',
        'Proof of enrollment',
        'Personal statement'
      ],
      status: 'open',
      category: 'first-gen',
      applicationUrl: 'https://example.com/apply'
    },
    {
      id: '4',
      title: 'Artistic Excellence Award',
      provider: 'Arts Council Foundation',
      amount: 2500,
      deadline: new Date('2024-01-30'),
      type: 'merit',
      eligibility: 'Students in fine arts programs',
      description: 'Recognizing exceptional talent and creativity in visual and performing arts.',
      requirements: [
        'Fine arts major',
        'Portfolio submission',
        'Faculty recommendation',
        'Artistic statement'
      ],
      status: 'closed',
      category: 'arts',
      applicationUrl: 'https://example.com/apply'
    },
    {
      id: '5',
      title: 'Athletic Achievement Scholarship',
      provider: 'Sports Alumni Association',
      amount: 7500,
      deadline: new Date('2024-04-15'),
      type: 'merit',
      eligibility: 'Varsity athletes with academic excellence',
      description: 'Supporting student-athletes who excel both academically and athletically.',
      requirements: [
        'Varsity athlete',
        'Minimum 3.0 GPA',
        'Coach recommendation',
        'Athletic resume'
      ],
      status: 'open',
      category: 'athletics',
      applicationUrl: 'https://example.com/apply'
    }
  ];

  useEffect(() => {
    loadScholarships();
  }, []);

  useEffect(() => {
    filterScholarships();
  }, [scholarships, filterType, filterDeadline, searchQuery]);

  const loadScholarships = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setScholarships(mockScholarships);
      // Load mock applications
      setApplications([
        { scholarshipId: '1', status: 'submitted', date: new Date('2024-01-10') }
      ]);
      setLoading(false);
    }, 1000);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadScholarships();
    setRefreshing(false);
  };

  const filterScholarships = () => {
    let filtered = [...scholarships];
    
    if (filterType !== 'all') {
      filtered = filtered.filter(scholarship => scholarship.type === filterType);
    }
    
    if (filterDeadline !== 'all') {
      const now = new Date();
      if (filterDeadline === 'open') {
        filtered = filtered.filter(scholarship => scholarship.deadline > now && scholarship.status === 'open');
      } else if (filterDeadline === 'closing-soon') {
        const soon = new Date();
        soon.setDate(soon.getDate() + 30); // Within 30 days
        filtered = filtered.filter(scholarship => 
          scholarship.deadline > now && 
          scholarship.deadline <= soon && 
          scholarship.status === 'open'
        );
      } else if (filterDeadline === 'closed') {
        filtered = filtered.filter(scholarship => scholarship.deadline <= now || scholarship.status === 'closed');
      }
    }
    
    if (searchQuery) {
      filtered = filtered.filter(scholarship => 
        scholarship.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        scholarship.provider.toLowerCase().includes(searchQuery.toLowerCase()) ||
        scholarship.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setScholarships(filtered);
  };

  const applyForScholarship = async () => {
    if (!applicationData.essay || !applicationData.gpa) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    // Create application record
    const application = {
      scholarshipId: selectedScholarship.id,
      status: 'submitted',
      date: new Date(),
      essay: applicationData.essay,
      gpa: applicationData.gpa,
      extracurriculars: applicationData.extracurriculars,
      financialNeed: applicationData.financialNeed
    };

    setApplications([...applications, application]);
    
    // Update scholarship status for this user
    setScholarships(scholarships.map(scholarship => 
      scholarship.id === selectedScholarship.id 
        ? { ...scholarship, applied: true } 
        : scholarship
    ));

    setShowApplicationModal(false);
    setApplicationData({
      essay: '',
      gpa: '',
      extracurriculars: '',
      financialNeed: '',
      recommendationLetter: ''
    });
    
    Alert.alert('Success', 'Scholarship application submitted successfully');
  };

  const getAmountColor = (amount) => {
    if (amount >= 8000) return COLORS.green600;
    if (amount >= 4000) return COLORS.blue600;
    return COLORS.orange600;
  };

  const getStatusColor = (status) => {
    return status === 'open' ? COLORS.green600 : COLORS.red600;
  };

  const getDaysUntilDeadline = (deadline) => {
    const now = new Date();
    const diffTime = deadline - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const ScholarshipItem = ({ item }) => {
    const application = applications.find(app => app.scholarshipId === item.id);
    const daysUntilDeadline = getDaysUntilDeadline(item.deadline);
    
    return (
      <TouchableOpacity 
        style={styles.scholarshipItem}
        onPress={() => {
          setSelectedScholarship(item);
          setShowDetailsModal(true);
        }}
      >
        <View style={styles.scholarshipHeader}>
          <Text style={styles.scholarshipTitle}>{item.title}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>
        
        <Text style={styles.scholarshipProvider}>{item.provider}</Text>
        
        <View style={styles.scholarshipAmount}>
          <Ionicons name="cash-outline" size={16} color={getAmountColor(item.amount)} />
          <Text style={[styles.amountText, { color: getAmountColor(item.amount) }]}>
            ${item.amount.toLocaleString()}
          </Text>
        </View>
        
        <View style={styles.scholarshipDetails}>
          <View style={styles.detailItem}>
            <Ionicons name="calendar-outline" size={14} color={COLORS.gray600} />
            <Text style={styles.detailText}>
              {daysUntilDeadline > 0 ? `${daysUntilDeadline} days left` : 'Expired'}
            </Text>
          </View>
          
          <View style={styles.detailItem}>
            <Ionicons name="briefcase-outline" size={14} color={COLORS.gray600} />
            <Text style={styles.detailText}>{item.type}</Text>
          </View>
        </View>
        
        <Text style={styles.scholarshipDescription} numberOfLines={2}>
          {item.description}
        </Text>
        
        <View style={styles.scholarshipActions}>
          {application ? (
            <View style={[styles.appliedBadge, { backgroundColor: COLORS.gray600 }]}>
              <Text style={styles.appliedText}>Applied</Text>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.applyButton}
              onPress={() => {
                setSelectedScholarship(item);
                setShowApplicationModal(true);
              }}
            >
              <Text style={styles.applyButtonText}>Apply Now</Text>
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <ThemedText>Loading scholarships...</ThemedText>
      </View>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Scholarship Opportunities</Text>
        <Text style={styles.headerSubtitle}>Find funding for your education</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="cash-outline" size={24} color={COLORS.green600} />
          <View>
            <Text style={styles.statValue}>
              ${scholarships.reduce((sum, s) => sum + s.amount, 0).toLocaleString()}
            </Text>
            <Text style={styles.statLabel}>Total Available</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="pricetag-outline" size={24} color={COLORS.blue600} />
          <View>
            <Text style={styles.statValue}>{scholarships.length}</Text>
            <Text style={styles.statLabel}>Opportunities</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="checkmark-done-outline" size={24} color={COLORS.orange600} />
          <View>
            <Text style={styles.statValue}>
              {applications.length}
            </Text>
            <Text style={styles.statLabel}>Applications</Text>
          </View>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controlsContainer}>
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color={COLORS.gray600} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search scholarships..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        
        <View style={styles.filterContainer}>
          <View style={styles.filterRow}>
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Type:</Text>
              <View style={styles.pickerContainer}>
                <TouchableOpacity
                  style={styles.pickerButton}
                  onPress={() => {
                    // In a real app, you would use a picker
                    Alert.alert('Type Picker', 'Type picker would appear here');
                  }}
                >
                  <Text style={styles.pickerText}>
                    {filterType === 'all' ? 'All Types' : filterType}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color={COLORS.gray600} />
                </TouchableOpacity>
              </View>
            </View>
            
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Status:</Text>
              <View style={styles.pickerContainer}>
                <TouchableOpacity
                  style={styles.pickerButton}
                  onPress={() => {
                    // In a real app, you would use a picker
                    Alert.alert('Status Picker', 'Status picker would appear here');
                  }}
                >
                  <Text style={styles.pickerText}>
                    {filterDeadline === 'all' ? 'All Status' : filterDeadline}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color={COLORS.gray600} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Scholarships List */}
      <FlatList
        data={scholarships}
        renderItem={({ item }) => <ScholarshipItem item={item} />}
        keyExtractor={(item) => item.id}
        style={styles.scholarshipsList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="cash-outline" size={48} color={COLORS.gray400} />
            <Text style={styles.emptyStateText}>No scholarships found</Text>
            <Text style={styles.emptyStateSubtext}>Check back later for new opportunities</Text>
          </View>
        }
      />

      {/* Application Modal */}
      <Modal
        visible={showApplicationModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Apply for Scholarship</Text>
            <TouchableOpacity
              onPress={() => {
                setShowApplicationModal(false);
                setApplicationData({
                  essay: '',
                  gpa: '',
                  extracurriculars: '',
                  financialNeed: '',
                  recommendationLetter: ''
                });
              }}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.applicationForm}>
            <Text style={styles.scholarshipName}>
              {selectedScholarship?.title}
            </Text>
            
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Personal Information</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Current GPA *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your current GPA"
                  value={applicationData.gpa}
                  onChangeText={(text) => setApplicationData({...applicationData, gpa: text})}
                  keyboardType="decimal-pad"
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Tell us about your extracurricular activities</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Describe your involvement in clubs, sports, volunteer work, etc."
                  multiline
                  numberOfLines={4}
                  value={applicationData.extracurriculars}
                  onChangeText={(text) => setApplicationData({...applicationData, extracurriculars: text})}
                />
              </View>
            </View>
            
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Essay Question</Text>
              <Text style={styles.essayPrompt}>
                {selectedScholarship?.requirements[0] || 'Please write an essay explaining why you deserve this scholarship.'}
              </Text>
              
              <View style={styles.inputGroup}>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Write your essay here..."
                  multiline
                  numberOfLines={8}
                  value={applicationData.essay}
                  onChangeText={(text) => setApplicationData({...applicationData, essay: text})}
                />
              </View>
            </View>
            
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Additional Information</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Financial Need Explanation</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Describe your financial situation and need for assistance..."
                  multiline
                  numberOfLines={4}
                  value={applicationData.financialNeed}
                  onChangeText={(text) => setApplicationData({...applicationData, financialNeed: text})}
                />
              </View>
            </View>
            
            <TouchableOpacity
              style={[styles.actionButton, styles.submitButton]}
              onPress={applyForScholarship}
            >
              <Ionicons name="send-outline" size={20} color="white" />
              <Text style={styles.actionButtonText}>Submit Application</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      {/* Scholarship Details Modal */}
      <Modal
        visible={showDetailsModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Scholarship Details</Text>
            <TouchableOpacity
              onPress={() => setShowDetailsModal(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          {selectedScholarship && (
            <ScrollView style={styles.modalContent}>
              <View style={styles.scholarshipDetailHeader}>
                <Text style={styles.scholarshipDetailTitle}>{selectedScholarship.title}</Text>
                <Text style={styles.scholarshipProvider}>{selectedScholarship.provider}</Text>
              </View>
              
              <View style={styles.amountSection}>
                <Text style={styles.amountLabel}>Award Amount</Text>
                <Text style={[styles.amountLarge, { color: getAmountColor(selectedScholarship.amount) }]}>
                  ${selectedScholarship.amount.toLocaleString()}
                </Text>
              </View>
              
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>About This Scholarship</Text>
                <Text style={styles.descriptionText}>{selectedScholarship.description}</Text>
              </View>
              
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>Eligibility Requirements</Text>
                <Text style={styles.descriptionText}>{selectedScholarship.eligibility}</Text>
              </View>
              
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>Specific Requirements</Text>
                {selectedScholarship.requirements.map((req, index) => (
                  <View key={index} style={styles.requirementItem}>
                    <Ionicons name="checkmark-circle-outline" size={16} color={COLORS.green600} />
                    <Text style={styles.requirementText}>{req}</Text>
                  </View>
                ))}
              </View>
              
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>Application Details</Text>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Type:</Text>
                  <Text style={styles.detailValue}>{selectedScholarship.type}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(selectedScholarship.status) }]}>
                    <Text style={styles.statusText}>{selectedScholarship.status}</Text>
                  </View>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Deadline:</Text>
                  <Text style={styles.detailValue}>
                    {selectedScholarship.deadline.toLocaleDateString()} 
                    ({getDaysUntilDeadline(selectedScholarship.deadline)} days left)
                  </Text>
                </View>
              </View>
              
              <View style={styles.buttonGroup}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.applyButtonModal]}
                  onPress={() => {
                    setShowDetailsModal(false);
                    setShowApplicationModal(true);
                  }}
                >
                  <Ionicons name="send-outline" size={20} color="white" />
                  <Text style={styles.actionButtonText}>Apply Now</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.actionButton, styles.saveButton]}
                  onPress={() => Alert.alert('Saved', 'Scholarship saved to your list')}
                >
                  <Ionicons name="bookmark-outline" size={20} color="white" />
                  <Text style={styles.actionButtonText}>Save for Later</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}
        </View>
      </Modal>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  header: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    marginTop: 4,
  },
  controlsContainer: {
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.text,
  },
  filterContainer: {
    marginBottom: 12,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  filterGroup: {
    flex: 1,
    marginRight: 16,
    marginBottom: 12,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  pickerContainer: {
    flex: 1,
  },
  pickerButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    padding: 12,
    backgroundColor: COLORS.white,
  },
  pickerText: {
    fontSize: 16,
    color: COLORS.text,
  },
  scholarshipsList: {
    flex: 1,
  },
  scholarshipItem: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  scholarshipHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  scholarshipTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  scholarshipProvider: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 8,
  },
  scholarshipAmount: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  amountText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  scholarshipDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 12,
    color: COLORS.text,
    marginLeft: 4,
  },
  scholarshipDescription: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 12,
    lineHeight: 18,
  },
  scholarshipActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  appliedBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  appliedText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  applyButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  applyButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: COLORS.gray600,
    marginTop: 8,
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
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
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  closeButton: {
    padding: 8,
  },
  applicationForm: {
    flex: 1,
    padding: 16,
  },
  scholarshipName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  formSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  essayPrompt: {
    fontSize: 14,
    color: COLORS.gray600,
    fontStyle: 'italic',
    marginBottom: 12,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: COLORS.text,
    backgroundColor: COLORS.white,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    marginVertical: 4,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
  },
  actionButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 8,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  scholarshipDetailHeader: {
    marginBottom: 20,
  },
  scholarshipDetailTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  amountSection: {
    marginBottom: 20,
    padding: 16,
    backgroundColor: COLORS.gray100,
    borderRadius: 8,
  },
  amountLabel: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  amountLarge: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  infoSection: {
    marginBottom: 20,
  },
  descriptionText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  requirementText: {
    fontSize: 14,
    color: COLORS.text,
    flex: 1,
    marginLeft: 8,
    lineHeight: 18,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    width: 100,
  },
  detailValue: {
    fontSize: 14,
    color: COLORS.text,
    flex: 1,
    textAlign: 'right',
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 'auto',
  },
  applyButtonModal: {
    backgroundColor: COLORS.primary,
    flex: 1,
    marginRight: 8,
  },
  saveButton: {
    backgroundColor: COLORS.gray600,
    flex: 1,
    marginLeft: 8,
  },
});

export default ScholarshipPage;
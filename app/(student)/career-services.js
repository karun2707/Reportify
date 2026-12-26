import { ThemedText } from '@/components/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ThemedView } from '../../components/ThemedView';
import COLORS from '../../constants/Colors';

const CareerServicesPage = () => {
  const [jobListings, setJobListings] = useState([]);
  const [internships, setInternships] = useState([]);
  const [resources, setResources] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('jobs');
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [showResourceModal, setShowResourceModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedResource, setSelectedResource] = useState(null);
  const [filterIndustry, setFilterIndustry] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [applicationData, setApplicationData] = useState({
    coverLetter: '',
    portfolioUrl: '',
    availability: '',
    salaryExpectation: ''
  });

  // Mock data for job listings
  const mockJobs = [
    {
      id: '1',
      title: 'Software Engineer',
      company: 'Tech Innovations Inc.',
      location: 'San Francisco, CA',
      type: 'Full-time',
      industry: 'Technology',
      salary: '$90,000 - $120,000',
      postedDate: new Date('2024-01-15'),
      description: 'We are looking for a skilled software engineer with experience in React Native and backend technologies.',
      requirements: [
        'Bachelor\'s degree in Computer Science',
        '3+ years of mobile development experience',
        'Experience with React Native',
        'Knowledge of REST APIs'
      ],
      benefits: [
        'Health insurance',
        'Remote work options',
        'Flexible schedule',
        'Professional development budget'
      ],
      applicationUrl: 'https://example.com/apply'
    },
    {
      id: '2',
      title: 'Marketing Specialist',
      company: 'Global Marketing Co.',
      location: 'New York, NY',
      type: 'Full-time',
      industry: 'Marketing',
      salary: '$60,000 - $75,000',
      postedDate: new Date('2024-01-14'),
      description: 'Join our marketing team to develop and execute digital marketing campaigns.',
      requirements: [
        'Bachelor\'s degree in Marketing or related field',
        '2+ years of marketing experience',
        'Social media expertise',
        'Strong analytical skills'
      ],
      benefits: [
        'Competitive salary',
        'Performance bonuses',
        'Work-life balance',
        'Team building events'
      ],
      applicationUrl: 'https://example.com/apply'
    },
    {
      id: '3',
      title: 'Data Analyst',
      company: 'Data Insights LLC',
      location: 'Remote',
      type: 'Contract',
      industry: 'Data Science',
      salary: '$70,000 - $90,000',
      postedDate: new Date('2024-01-12'),
      description: 'Analyze complex datasets to provide business insights and recommendations.',
      requirements: [
        'Degree in Statistics, Mathematics, or related field',
        'Experience with SQL and Python',
        'Data visualization skills',
        'Strong communication abilities'
      ],
      benefits: [
        'Flexible work arrangements',
        'Cutting-edge projects',
        'Learning opportunities',
        'Modern tools and technologies'
      ],
      applicationUrl: 'https://example.com/apply'
    }
  ];

  // Mock data for internships
  const mockInternships = [
    {
      id: '101',
      title: 'Summer Engineering Intern',
      company: 'Tech Innovations Inc.',
      location: 'San Francisco, CA',
      type: 'Paid',
      industry: 'Technology',
      duration: '3 months',
      postedDate: new Date('2024-01-10'),
      description: 'Gain hands-on experience in software development and work on real projects.',
      requirements: [
        'Currently pursuing Bachelor\'s/Master\'s in Computer Science',
        'Strong programming fundamentals',
        'Interest in mobile development',
        'Good problem-solving skills'
      ],
      benefits: [
        'Mentorship program',
        'Networking opportunities',
        'Potential for full-time offer',
        'Relocation assistance'
      ],
      applicationUrl: 'https://example.com/intern-apply'
    },
    {
      id: '102',
      title: 'Marketing Intern',
      company: 'Global Marketing Co.',
      location: 'New York, NY',
      type: 'Unpaid',
      industry: 'Marketing',
      duration: '6 months',
      postedDate: new Date('2024-01-08'),
      description: 'Assist in campaign development and learn digital marketing strategies.',
      requirements: [
        'Pursuing degree in Marketing or related field',
        'Strong written communication skills',
        'Creative thinking',
        'Familiarity with social media platforms'
      ],
      benefits: [
        'College credit available',
        'Professional portfolio building',
        'Industry networking',
        'Skill development'
      ],
      applicationUrl: 'https://example.com/intern-apply'
    }
  ];

  // Mock data for career resources
  const mockResources = [
    {
      id: '1',
      title: 'Resume Writing Guide',
      type: 'Guide',
      category: 'Resume',
      description: 'Learn how to create an impactful resume that stands out to employers.',
      url: 'https://example.com/resume-guide',
      downloads: 1250
    },
    {
      id: '2',
      title: 'Interview Preparation Tips',
      type: 'Guide',
      category: 'Interview',
      description: 'Master the art of interviewing with our comprehensive guide.',
      url: 'https://example.com/interview-tips',
      downloads: 980
    },
    {
      id: '3',
      title: 'LinkedIn Optimization',
      type: 'Guide',
      category: 'Networking',
      description: 'Optimize your LinkedIn profile to attract recruiters and opportunities.',
      url: 'https://example.com/linkedin-guide',
      downloads: 750
    },
    {
      id: '4',
      title: 'Salary Negotiation Strategies',
      type: 'Guide',
      category: 'Career',
      description: 'Learn effective strategies to negotiate your salary and benefits.',
      url: 'https://example.com/salary-negotiation',
      downloads: 620
    }
  ];

  // Mock data for career events
  const mockEvents = [
    {
      id: '1',
      title: 'Career Fair Spring 2024',
      date: new Date('2024-02-15'),
      time: '10:00 AM - 4:00 PM',
      location: 'University Student Center',
      type: 'Fair',
      description: 'Meet with top employers and explore career opportunities across various industries.',
      companies: ['Tech Innovations Inc.', 'Global Marketing Co.', 'Data Insights LLC'],
      registrationRequired: true
    },
    {
      id: '2',
      title: 'Resume Workshop',
      date: new Date('2024-01-25'),
      time: '2:00 PM - 3:30 PM',
      location: 'Career Services Office',
      type: 'Workshop',
      description: 'Get personalized feedback on your resume from career counselors.',
      companies: [],
      registrationRequired: true
    },
    {
      id: '3',
      title: 'Mock Interview Session',
      date: new Date('2024-02-01'),
      time: '1:00 PM - 4:00 PM',
      location: 'Career Services Conference Room',
      type: 'Workshop',
      description: 'Practice your interview skills with industry professionals.',
      companies: [],
      registrationRequired: true
    }
  ];

  useEffect(() => {
    loadCareerData();
  }, []);

  useEffect(() => {
    filterData();
  }, [activeTab, filterIndustry, filterType, searchQuery]);

  const loadCareerData = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setJobListings(mockJobs);
      setInternships(mockInternships);
      setResources(mockResources);
      setEvents(mockEvents);
      setLoading(false);
    }, 1000);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCareerData();
    setRefreshing(false);
  };

  const filterData = () => {
    // Filtering is handled by the active tab and filters
  };

  const applyForPosition = async () => {
    if (!applicationData.coverLetter) {
      Alert.alert('Error', 'Please write a cover letter');
      return;
    }

    Alert.alert('Success', 'Your application has been submitted successfully');
    setShowApplicationModal(false);
    setApplicationData({
      coverLetter: '',
      portfolioUrl: '',
      availability: '',
      salaryExpectation: ''
    });
  };

  const registerForEvent = (eventId) => {
    Alert.alert('Registration', `You have registered for the event: ${events.find(e => e.id === eventId)?.title}`);
  };

  const downloadResource = (resourceId) => {
    const resource = resources.find(r => r.id === resourceId);
    Alert.alert('Download Started', `Downloading ${resource?.title}`);
  };

  const getDataByTab = () => {
    switch (activeTab) {
      case 'jobs':
        return jobListings;
      case 'internships':
        return internships;
      case 'resources':
        return resources;
      case 'events':
        return events;
      default:
        return [];
    }
  };

  const getCardComponent = (item) => {
    switch (activeTab) {
      case 'jobs':
        return <JobCard item={item} />;
      case 'internships':
        return <InternshipCard item={item} />;
      case 'resources':
        return <ResourceCard item={item} />;
      case 'events':
        return <EventCard item={item} />;
      default:
        return null;
    }
  };

  const JobCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.jobCard}
      onPress={() => {
        setSelectedJob(item);
        setShowApplicationModal(true);
      }}
    >
      <View style={styles.jobHeader}>
        <Text style={styles.jobTitle}>{item.title}</Text>
        <Text style={styles.jobType}>{item.type}</Text>
      </View>
      
      <Text style={styles.companyName}>{item.company}</Text>
      <Text style={styles.jobLocation}>{item.location}</Text>
      
      <View style={styles.jobDetails}>
        <View style={styles.detailItem}>
          <Ionicons name="cash-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.detailText}>{item.salary}</Text>
        </View>
        
        <View style={styles.detailItem}>
          <Ionicons name="briefcase-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.detailText}>{item.industry}</Text>
        </View>
        
        <View style={styles.detailItem}>
          <Ionicons name="time-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.detailText}>
            {item.postedDate.toLocaleDateString()}
          </Text>
        </View>
      </View>
      
      <Text style={styles.jobDescription} numberOfLines={2}>
        {item.description}
      </Text>
      
      <View style={styles.jobActions}>
        <TouchableOpacity
          style={styles.applyButton}
          onPress={() => {
            setSelectedJob(item);
            setShowApplicationModal(true);
          }}
        >
          <Text style={styles.applyButtonText}>Apply Now</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const InternshipCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.internshipCard}
      onPress={() => {
        setSelectedJob(item);
        setShowApplicationModal(true);
      }}
    >
      <View style={styles.internshipHeader}>
        <Text style={styles.internshipTitle}>{item.title}</Text>
        <Text style={styles.internshipType}>{item.type}</Text>
      </View>
      
      <Text style={styles.companyName}>{item.company}</Text>
      <Text style={styles.internshipLocation}>{item.location}</Text>
      
      <View style={styles.internshipDetails}>
        <View style={styles.detailItem}>
          <Ionicons name="time-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.detailText}>{item.duration}</Text>
        </View>
        
        <View style={styles.detailItem}>
          <Ionicons name="briefcase-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.detailText}>{item.industry}</Text>
        </View>
        
        <View style={styles.detailItem}>
          <Ionicons name="calendar-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.detailText}>
            {item.postedDate.toLocaleDateString()}
          </Text>
        </View>
      </View>
      
      <Text style={styles.internshipDescription} numberOfLines={2}>
        {item.description}
      </Text>
      
      <View style={styles.internshipActions}>
        <TouchableOpacity
          style={styles.applyButton}
          onPress={() => {
            setSelectedJob(item);
            setShowApplicationModal(true);
          }}
        >
          <Text style={styles.applyButtonText}>Apply Now</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const ResourceCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.resourceCard}
      onPress={() => {
        setSelectedResource(item);
        setShowResourceModal(true);
      }}
    >
      <View style={styles.resourceHeader}>
        <Ionicons name="document-text-outline" size={24} color={COLORS.primary} />
        <Text style={styles.resourceTitle}>{item.title}</Text>
      </View>
      
      <Text style={styles.resourceCategory}>{item.category}</Text>
      <Text style={styles.resourceDescription} numberOfLines={2}>
        {item.description}
      </Text>
      
      <View style={styles.resourceMeta}>
        <View style={styles.metaItem}>
          <Ionicons name="download-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.metaText}>{item.downloads} downloads</Text>
        </View>
        
        <TouchableOpacity
          style={styles.downloadButton}
          onPress={() => downloadResource(item.id)}
        >
          <Ionicons name="download-outline" size={16} color={COLORS.white} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const EventCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.eventCard}
      onPress={() => {
        setSelectedEvent(item);
        setShowEventModal(true);
      }}
    >
      <View style={styles.eventHeader}>
        <Text style={styles.eventTitle}>{item.title}</Text>
        <Text style={styles.eventType}>{item.type}</Text>
      </View>
      
      <View style={styles.eventDetails}>
        <View style={styles.detailItem}>
          <Ionicons name="calendar-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.detailText}>
            {item.date.toLocaleDateString()} at {item.time}
          </Text>
        </View>
        
        <View style={styles.detailItem}>
          <Ionicons name="location-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.detailText}>{item.location}</Text>
        </View>
      </View>
      
      <Text style={styles.eventDescription} numberOfLines={2}>
        {item.description}
      </Text>
      
      <View style={styles.eventActions}>
        <TouchableOpacity
          style={styles.registerButton}
          onPress={() => registerForEvent(item.id)}
        >
          <Text style={styles.registerButtonText}>Register</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <ThemedText>Loading career services...</ThemedText>
      </View>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Career Services</Text>
        <Text style={styles.headerSubtitle}>Find jobs, internships, and career resources</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="briefcase-outline" size={24} color={COLORS.blue600} />
          <View>
            <Text style={styles.statValue}>{jobListings.length}</Text>
            <Text style={styles.statLabel}>Jobs</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="school-outline" size={24} color={COLORS.green600} />
          <View>
            <Text style={styles.statValue}>{internships.length}</Text>
            <Text style={styles.statLabel}>Internships</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="book-outline" size={24} color={COLORS.orange600} />
          <View>
            <Text style={styles.statValue}>{resources.length}</Text>
            <Text style={styles.statLabel}>Resources</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="calendar-outline" size={24} color={COLORS.purple600} />
          <View>
            <Text style={styles.statValue}>{events.length}</Text>
            <Text style={styles.statLabel}>Events</Text>
          </View>
        </View>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        {[
          { key: 'jobs', label: 'Jobs', icon: 'briefcase-outline' },
          { key: 'internships', label: 'Internships', icon: 'school-outline' },
          { key: 'resources', label: 'Resources', icon: 'book-outline' },
          { key: 'events', label: 'Events', icon: 'calendar-outline' }
        ].map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tabButton,
              activeTab === tab.key && styles.activeTabButton
            ]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Ionicons 
              name={tab.icon} 
              size={16} 
              color={activeTab === tab.key ? COLORS.white : COLORS.gray600} 
            />
            <Text style={[
              styles.tabText,
              activeTab === tab.key && styles.activeTabText
            ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Search and Filters */}
      <View style={styles.controlsContainer}>
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color={COLORS.gray600} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={`Search ${activeTab}...`}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Data List */}
      <FlatList
        data={getDataByTab()}
        renderItem={({ item }) => getCardComponent(item)}
        keyExtractor={(item) => item.id}
        style={styles.dataList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="briefcase-outline" size={48} color={COLORS.gray400} />
            <Text style={styles.emptyStateText}>No {activeTab} found</Text>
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
            <Text style={styles.modalTitle}>Apply for Position</Text>
            <TouchableOpacity
              onPress={() => {
                setShowApplicationModal(false);
                setApplicationData({
                  coverLetter: '',
                  portfolioUrl: '',
                  availability: '',
                  salaryExpectation: ''
                });
              }}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          {selectedJob && (
            <ScrollView style={styles.applicationForm}>
              <Text style={styles.positionName}>
                {selectedJob.title} at {selectedJob.company}
              </Text>
              
              <View style={styles.formSection}>
                <Text style={styles.sectionTitle}>Cover Letter</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Write your cover letter here..."
                  multiline
                  numberOfLines={8}
                  value={applicationData.coverLetter}
                  onChangeText={(text) => setApplicationData({...applicationData, coverLetter: text})}
                />
              </View>
              
              <View style={styles.formSection}>
                <Text style={styles.sectionTitle}>Additional Information</Text>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Portfolio URL</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="https://yourportfolio.com"
                    value={applicationData.portfolioUrl}
                    onChangeText={(text) => setApplicationData({...applicationData, portfolioUrl: text})}
                    keyboardType="url"
                  />
                </View>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Availability</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="When can you start?"
                    value={applicationData.availability}
                    onChangeText={(text) => setApplicationData({...applicationData, availability: text})}
                  />
                </View>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Salary Expectation</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="$X,XXX - $Y,YYY"
                    value={applicationData.salaryExpectation}
                    onChangeText={(text) => setApplicationData({...applicationData, salaryExpectation: text})}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>
              
              <TouchableOpacity
                style={[styles.actionButton, styles.submitButton]}
                onPress={applyForPosition}
              >
                <Ionicons name="send-outline" size={20} color="white" />
                <Text style={styles.actionButtonText}>Submit Application</Text>
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </Modal>

      {/* Event Details Modal */}
      <Modal
        visible={showEventModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Event Details</Text>
            <TouchableOpacity
              onPress={() => setShowEventModal(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          {selectedEvent && (
            <ScrollView style={styles.modalContent}>
              <Text style={styles.eventDetailTitle}>{selectedEvent.title}</Text>
              <Text style={styles.eventDetailType}>{selectedEvent.type}</Text>
              
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>Event Information</Text>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Date:</Text>
                  <Text style={styles.detailValue}>{selectedEvent.date.toLocaleDateString()}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Time:</Text>
                  <Text style={styles.detailValue}>{selectedEvent.time}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Location:</Text>
                  <Text style={styles.detailValue}>{selectedEvent.location}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Registration:</Text>
                  <Text style={styles.detailValue}>
                    {selectedEvent.registrationRequired ? 'Required' : 'Not Required'}
                  </Text>
                </View>
              </View>
              
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>Description</Text>
                <Text style={styles.descriptionText}>{selectedEvent.description}</Text>
              </View>
              
              {selectedEvent.companies.length > 0 && (
                <View style={styles.infoSection}>
                  <Text style={styles.sectionTitle}>Participating Companies</Text>
                  {selectedEvent.companies.map((company, index) => (
                    <Text key={index} style={styles.companyItem}>{company}</Text>
                  ))}
                </View>
              )}
              
              <TouchableOpacity
                style={[styles.actionButton, styles.registerButtonModal]}
                onPress={() => {
                  registerForEvent(selectedEvent.id);
                  setShowEventModal(false);
                }}
              >
                <Ionicons name="calendar-outline" size={20} color="white" />
                <Text style={styles.actionButtonText}>Register for Event</Text>
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </Modal>

      {/* Resource Details Modal */}
      <Modal
        visible={showResourceModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Resource Details</Text>
            <TouchableOpacity
              onPress={() => setShowResourceModal(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          {selectedResource && (
            <ScrollView style={styles.modalContent}>
              <View style={styles.resourceDetailHeader}>
                <Ionicons name="document-text-outline" size={32} color={COLORS.primary} />
                <Text style={styles.resourceDetailTitle}>{selectedResource.title}</Text>
              </View>
              
              <Text style={styles.resourceCategoryLarge}>{selectedResource.category}</Text>
              
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>Description</Text>
                <Text style={styles.descriptionText}>{selectedResource.description}</Text>
              </View>
              
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>Resource Information</Text>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Type:</Text>
                  <Text style={styles.detailValue}>{selectedResource.type}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Downloads:</Text>
                  <Text style={styles.detailValue}>{selectedResource.downloads}</Text>
                </View>
              </View>
              
              <TouchableOpacity
                style={[styles.actionButton, styles.downloadButtonModal]}
                onPress={() => {
                  downloadResource(selectedResource.id);
                  setShowResourceModal(false);
                }}
              >
                <Ionicons name="download-outline" size={20} color="white" />
                <Text style={styles.actionButtonText}>Download Resource</Text>
              </TouchableOpacity>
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
    flexWrap: 'wrap',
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
    marginHorizontal: 2,
    minWidth: 80,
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
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: COLORS.white,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  activeTabButton: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray600,
    marginLeft: 8,
  },
  activeTabText: {
    color: 'white',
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
  dataList: {
    flex: 1,
  },
  jobCard: {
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
  internshipCard: {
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
  resourceCard: {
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
  eventCard: {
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
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  internshipHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  resourceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
    marginRight: 8,
  },
  internshipTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
    marginRight: 8,
  },
  resourceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
    marginLeft: 8,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
    marginRight: 8,
  },
  jobType: {
    fontSize: 12,
    color: COLORS.white,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  internshipType: {
    fontSize: 12,
    color: COLORS.white,
    backgroundColor: COLORS.green600,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  eventType: {
    fontSize: 12,
    color: COLORS.white,
    backgroundColor: COLORS.orange600,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  companyName: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  jobLocation: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 12,
  },
  internshipLocation: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 12,
  },
  jobDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  internshipDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  eventDetails: {
    marginBottom: 12,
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
  jobDescription: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 12,
    lineHeight: 18,
  },
  internshipDescription: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 12,
    lineHeight: 18,
  },
  eventDescription: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 12,
    lineHeight: 18,
  },
  jobActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  internshipActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  eventActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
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
  registerButton: {
    backgroundColor: COLORS.orange600,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  registerButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  resourceCategory: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
    marginBottom: 8,
  },
  resourceDescription: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 12,
    lineHeight: 18,
  },
  resourceMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    color: COLORS.text,
    marginLeft: 4,
  },
  downloadButton: {
    backgroundColor: COLORS.primary,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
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
  positionName: {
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
  registerButtonModal: {
    backgroundColor: COLORS.orange600,
  },
  downloadButtonModal: {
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
  eventDetailTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  eventDetailType: {
    fontSize: 14,
    color: COLORS.orange600,
    fontWeight: '600',
    marginBottom: 16,
  },
  infoSection: {
    marginBottom: 20,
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
  descriptionText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
  },
  companyItem: {
    fontSize: 14,
    color: COLORS.text,
    paddingVertical: 4,
  },
  resourceDetailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  resourceDetailTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginLeft: 12,
  },
  resourceCategoryLarge: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
    marginBottom: 16,
  },
});

export default CareerServicesPage;
import { ThemedText } from '@/components/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ThemedView } from '../../components/ThemedView';
import COLORS from '../../constants/Colors';

const DocumentsPage = () => {
  const [documents, setDocuments] = useState([]);
  const [filteredDocuments, setFilteredDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showDocumentModal, setShowDocumentModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [filterCourse, setFilterCourse] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [newDocument, setNewDocument] = useState({
    title: '',
    description: '',
    course: '',
    type: 'syllabus',
    fileUrl: '',
    fileSize: 0,
    uploadDate: new Date()
  });

  // Mock data for documents
  const mockDocuments = [
    {
      id: '1',
      title: 'CS101 Syllabus',
      description: 'Introduction to Computer Science syllabus for Spring 2024',
      course: 'CS101',
      courseName: 'Introduction to Computer Science',
      type: 'syllabus',
      fileUrl: 'https://example.com/cs101-syllabus.pdf',
      fileSize: 2.4,
      uploadDate: new Date('2024-01-10'),
      author: 'Dr. Smith',
      downloads: 125
    },
    {
      id: '2',
      title: 'Calculus II Lecture Notes',
      description: 'Week 3 lecture notes on integration techniques',
      course: 'MATH201',
      courseName: 'Calculus II',
      type: 'notes',
      fileUrl: 'https://example.com/calculus-notes-week3.pdf',
      fileSize: 1.8,
      uploadDate: new Date('2024-01-08'),
      author: 'Prof. Johnson',
      downloads: 89
    },
    {
      id: '3',
      title: 'Physics Lab Manual',
      description: 'Laboratory manual for General Physics I experiments',
      course: 'PHYS101',
      courseName: 'General Physics I',
      type: 'manual',
      fileUrl: 'https://example.com/physics-lab-manual.pdf',
      fileSize: 5.2,
      uploadDate: new Date('2024-01-05'),
      author: 'Dr. Williams',
      downloads: 203
    },
    {
      id: '4',
      title: 'English Composition Guidelines',
      description: 'Writing guidelines and formatting requirements',
      course: 'ENG101',
      courseName: 'Composition I',
      type: 'guidelines',
      fileUrl: 'https://example.com/english-guidelines.pdf',
      fileSize: 0.9,
      uploadDate: new Date('2024-01-03'),
      author: 'Prof. Davis',
      downloads: 156
    },
    {
      id: '5',
      title: 'Chemistry Formula Sheet',
      description: 'Common formulas and equations for General Chemistry',
      course: 'CHEM101',
      courseName: 'General Chemistry I',
      type: 'reference',
      fileUrl: 'https://example.com/chemistry-formulas.pdf',
      fileSize: 0.6,
      uploadDate: new Date('2024-01-01'),
      author: 'Dr. Brown',
      downloads: 312
    },
    {
      id: '6',
      title: 'Biology Study Guide',
      description: 'Study guide for midterm exam covering chapters 1-5',
      course: 'BIO101',
      courseName: 'Biology I',
      type: 'study-guide',
      fileUrl: 'https://example.com/biology-study-guide.pdf',
      fileSize: 1.2,
      uploadDate: new Date('2023-12-28'),
      author: 'Prof. Wilson',
      downloads: 178
    }
  ];

  // Mock data for courses
  const mockCourses = [
    { id: 'CS101', name: 'Introduction to Computer Science' },
    { id: 'MATH201', name: 'Calculus II' },
    { id: 'PHYS101', name: 'General Physics I' },
    { id: 'ENG101', name: 'Composition I' },
    { id: 'CHEM101', name: 'General Chemistry I' },
    { id: 'BIO101', name: 'Biology I' }
  ];

  useEffect(() => {
    loadDocuments();
  }, []);

  useEffect(() => {
    filterDocuments();
  }, [documents, filterType, filterCourse, searchQuery]);

  const loadDocuments = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setDocuments(mockDocuments);
      setFilteredDocuments(mockDocuments);
      setLoading(false);
    }, 1000);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDocuments();
    setRefreshing(false);
  };

  const filterDocuments = () => {
    let filtered = [...documents];
    
    if (filterType !== 'all') {
      filtered = filtered.filter(doc => doc.type === filterType);
    }
    
    if (filterCourse !== 'all') {
      filtered = filtered.filter(doc => doc.course === filterCourse);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(doc => 
        doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.courseName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setFilteredDocuments(filtered);
  };

  const uploadDocument = async () => {
    if (!newDocument.title || !newDocument.course || !newDocument.fileUrl) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const document = {
      id: (documents.length + 1).toString(),
      ...newDocument,
      uploadDate: new Date(),
      downloads: 0,
      author: 'Me' // Current user
    };

    setDocuments([document, ...documents]);
    setFilteredDocuments([document, ...filteredDocuments]);
    setShowUploadModal(false);
    setNewDocument({
      title: '',
      description: '',
      course: '',
      type: 'syllabus',
      fileUrl: '',
      fileSize: 0,
      uploadDate: new Date()
    });
    
    Alert.alert('Success', 'Document uploaded successfully');
  };

  const downloadDocument = (documentId) => {
    const document = documents.find(doc => doc.id === documentId);
    if (document) {
      // Update download count
      const updatedDocs = documents.map(doc => 
        doc.id === documentId ? { ...doc, downloads: doc.downloads + 1 } : doc
      );
      setDocuments(updatedDocs);
      setFilteredDocuments(filteredDocuments.map(doc => 
        doc.id === documentId ? { ...doc, downloads: doc.downloads + 1 } : doc
      ));
      Alert.alert('Download Started', `Downloading ${document.title}`);
    }
  };

  const deleteDocument = (documentId) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this document?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            const updatedDocs = documents.filter(doc => doc.id !== documentId);
            setDocuments(updatedDocs);
            setFilteredDocuments(filteredDocuments.filter(doc => doc.id !== documentId));
            Alert.alert('Success', 'Document deleted successfully');
          }
        }
      ]
    );
  };

  const getFileIcon = (type) => {
    switch (type) {
      case 'syllabus': return 'book-outline';
      case 'notes': return 'document-text-outline';
      case 'manual': return 'library-outline';
      case 'guidelines': return 'construct-outline';
      case 'reference': return 'bulb-outline';
      case 'study-guide': return 'school-outline';
      case 'assignment': return 'create-outline';
      case 'exam': return 'reader-outline';
      default: return 'document-outline';
    }
  };

  const getFileTypeColor = (type) => {
    switch (type) {
      case 'syllabus': return COLORS.blue600;
      case 'notes': return COLORS.green600;
      case 'manual': return COLORS.orange600;
      case 'guidelines': return COLORS.purple600;
      case 'reference': return COLORS.red600;
      case 'study-guide': return COLORS.teal600;
      case 'assignment': return COLORS.yellow600;
      case 'exam': return COLORS.red600;
      default: return COLORS.gray600;
    }
  };

  const DocumentItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.documentItem}
      onPress={() => setSelectedDocument(item)}
    >
      <View style={[styles.documentIcon, { borderColor: getFileTypeColor(item.type) }]}>
        <Ionicons name={getFileIcon(item.type)} size={24} color={getFileTypeColor(item.type)} />
      </View>
      
      <View style={styles.documentInfo}>
        <Text style={styles.documentTitle}>{item.title}</Text>
        <Text style={styles.documentDescription} numberOfLines={2}>{item.description}</Text>
        
        <View style={styles.documentMeta}>
          <Text style={styles.documentCourse}>{item.courseName}</Text>
          <Text style={styles.documentAuthor}>by {item.author}</Text>
        </View>
        
        <View style={styles.documentStats}>
          <View style={styles.statItem}>
            <Ionicons name="download-outline" size={14} color={COLORS.gray600} />
            <Text style={styles.statText}>{item.downloads}</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="time-outline" size={14} color={COLORS.gray600} />
            <Text style={styles.statText}>{item.fileSize} MB</Text>
          </View>
          <Text style={styles.documentDate}>{item.uploadDate.toLocaleDateString()}</Text>
        </View>
      </View>
      
      <TouchableOpacity
        style={styles.downloadButton}
        onPress={() => downloadDocument(item.id)}
      >
        <Ionicons name="download-outline" size={20} color={COLORS.white} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <ThemedText>Loading documents...</ThemedText>
      </View>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Document Library</Text>
        <Text style={styles.headerSubtitle}>Access and share course materials</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="folder-outline" size={24} color={COLORS.blue600} />
          <View>
            <Text style={styles.statValue}>{documents.length}</Text>
            <Text style={styles.statLabel}>Total Docs</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="download-outline" size={24} color={COLORS.green600} />
          <View>
            <Text style={styles.statValue}>
              {documents.reduce((sum, doc) => sum + doc.downloads, 0)}
            </Text>
            <Text style={styles.statLabel}>Total Downloads</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="document-text-outline" size={24} color={COLORS.orange600} />
          <View>
            <Text style={styles.statValue}>
              {new Set(documents.map(doc => doc.course)).size}
            </Text>
            <Text style={styles.statLabel}>Courses</Text>
          </View>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controlsContainer}>
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color={COLORS.gray600} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search documents..."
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
                    Alert.alert('Document Type Picker', 'Document type picker would appear here');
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
              <Text style={styles.filterLabel}>Course:</Text>
              <View style={styles.pickerContainer}>
                <TouchableOpacity
                  style={styles.pickerButton}
                  onPress={() => {
                    // In a real app, you would use a picker
                    Alert.alert('Course Picker', 'Course picker would appear here');
                  }}
                >
                  <Text style={styles.pickerText}>
                    {filterCourse === 'all' ? 'All Courses' : 
                     mockCourses.find(c => c.id === filterCourse)?.name || 'All Courses'}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color={COLORS.gray600} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
        
        <TouchableOpacity
          style={styles.uploadButton}
          onPress={() => setShowUploadModal(true)}
        >
          <Ionicons name="cloud-upload-outline" size={20} color="white" />
          <Text style={styles.uploadButtonText}>Upload Document</Text>
        </TouchableOpacity>
      </View>

      {/* Documents List */}
      <FlatList
        data={filteredDocuments}
        renderItem={({ item }) => <DocumentItem item={item} />}
        keyExtractor={(item) => item.id}
        style={styles.documentsList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="document-outline" size={48} color={COLORS.gray400} />
            <Text style={styles.emptyStateText}>No documents found</Text>
            <Text style={styles.emptyStateSubtext}>Upload your first document to get started</Text>
          </View>
        }
      />

      {/* Upload Document Modal */}
      <Modal
        visible={showUploadModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Upload Document</Text>
            <TouchableOpacity
              onPress={() => {
                setShowUploadModal(false);
                setNewDocument({
                  title: '',
                  description: '',
                  course: '',
                  type: 'syllabus',
                  fileUrl: '',
                  fileSize: 0,
                  uploadDate: new Date()
                });
              }}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.uploadForm}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Document Title *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter document title"
                value={newDocument.title}
                onChangeText={(text) => setNewDocument({...newDocument, title: text})}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Enter document description"
                multiline
                numberOfLines={4}
                value={newDocument.description}
                onChangeText={(text) => setNewDocument({...newDocument, description: text})}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Course *</Text>
              <View style={styles.pickerContainer}>
                <TouchableOpacity
                  style={styles.pickerButton}
                  onPress={() => {
                    // In a real app, you would use a picker
                    Alert.alert('Course Picker', 'Course picker would appear here');
                  }}
                >
                  <Text style={styles.pickerText}>
                    {newDocument.course ? 
                      mockCourses.find(c => c.id === newDocument.course)?.name || 'Select Course' :
                      'Select Course'}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color={COLORS.gray600} />
                </TouchableOpacity>
              </View>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Document Type</Text>
              <View style={styles.pickerContainer}>
                <TouchableOpacity
                  style={styles.pickerButton}
                  onPress={() => {
                    // In a real app, you would use a picker
                    Alert.alert('Document Type Picker', 'Document type picker would appear here');
                  }}
                >
                  <Text style={styles.pickerText}>
                    {newDocument.type.charAt(0).toUpperCase() + newDocument.type.slice(1)}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color={COLORS.gray600} />
                </TouchableOpacity>
              </View>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>File URL *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter file URL"
                value={newDocument.fileUrl}
                onChangeText={(text) => setNewDocument({...newDocument, fileUrl: text})}
                keyboardType="url"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>File Size (MB)</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter file size in MB"
                value={newDocument.fileSize.toString()}
                onChangeText={(text) => setNewDocument({...newDocument, fileSize: parseFloat(text) || 0})}
                keyboardType="decimal-pad"
              />
            </View>
            
            <TouchableOpacity
              style={[styles.actionButton, styles.uploadButtonModal]}
              onPress={uploadDocument}
            >
              <Ionicons name="cloud-upload-outline" size={20} color="white" />
              <Text style={styles.actionButtonText}>Upload Document</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      {/* Document Detail Modal */}
      <Modal
        visible={!!selectedDocument}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Document Details</Text>
            <TouchableOpacity
              onPress={() => setSelectedDocument(null)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          {selectedDocument && (
            <ScrollView style={styles.modalContent}>
              <View style={styles.documentDetailHeader}>
                <View style={[styles.documentIconLarge, { borderColor: getFileTypeColor(selectedDocument.type) }]}>
                  <Ionicons name={getFileIcon(selectedDocument.type)} size={32} color={getFileTypeColor(selectedDocument.type)} />
                </View>
                <View style={styles.documentDetailInfo}>
                  <Text style={styles.documentTitleLarge}>{selectedDocument.title}</Text>
                  <Text style={styles.documentType}>{selectedDocument.type}</Text>
                </View>
              </View>
              
              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Description</Text>
                <Text style={styles.descriptionText}>{selectedDocument.description}</Text>
              </View>
              
              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Document Information</Text>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Course:</Text>
                  <Text style={styles.detailValue}>{selectedDocument.courseName}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Author:</Text>
                  <Text style={styles.detailValue}>{selectedDocument.author}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>File Size:</Text>
                  <Text style={styles.detailValue}>{selectedDocument.fileSize} MB</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Downloads:</Text>
                  <Text style={styles.detailValue}>{selectedDocument.downloads}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Uploaded:</Text>
                  <Text style={styles.detailValue}>{selectedDocument.uploadDate.toLocaleDateString()}</Text>
                </View>
              </View>
              
              <View style={styles.buttonGroup}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.downloadButtonModal]}
                  onPress={() => downloadDocument(selectedDocument.id)}
                >
                  <Ionicons name="download-outline" size={20} color="white" />
                  <Text style={styles.actionButtonText}>Download</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.actionButton, styles.shareButton]}
                  onPress={() => Alert.alert('Share', 'Sharing functionality would be implemented here')}
                >
                  <Ionicons name="share-outline" size={20} color="white" />
                  <Text style={styles.actionButtonText}>Share</Text>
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
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    padding: 12,
    borderRadius: 8,
  },
  uploadButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  documentsList: {
    flex: 1,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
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
  documentIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  documentInfo: {
    flex: 1,
  },
  documentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  documentDescription: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 8,
  },
  documentMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  documentCourse: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  documentAuthor: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  documentStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  statText: {
    fontSize: 12,
    color: COLORS.text,
    marginLeft: 4,
  },
  documentDate: {
    fontSize: 12,
    color: COLORS.gray600,
    marginLeft: 'auto',
  },
  downloadButton: {
    backgroundColor: COLORS.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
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
  uploadForm: {
    flex: 1,
    padding: 16,
  },
  modalContent: {
    flex: 1,
    padding: 16,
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
  uploadButtonModal: {
    backgroundColor: COLORS.primary,
  },
  downloadButtonModal: {
    backgroundColor: COLORS.primary,
  },
  shareButton: {
    backgroundColor: COLORS.secondary || COLORS.orange600,
  },
  actionButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 8,
  },
  documentDetailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  documentIconLarge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  documentDetailInfo: {
    flex: 1,
  },
  documentTitleLarge: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  documentType: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  detailSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  descriptionText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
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
});

export default DocumentsPage;
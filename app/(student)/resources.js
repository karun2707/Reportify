import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { useState } from 'react';
import {
    Alert,
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const COLORS = {
  primary: '#2563eb',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  gray50: '#f8fafc',
  gray100: '#f1f5f9',
  gray200: '#e2e8f0',
  gray400: '#94a3b8',
  gray500: '#64748b',
  gray600: '#475569',
  gray900: '#0f172a',
  white: '#ffffff',
  purple: '#8b5cf6',
  blue50: '#eff6ff',
  purple50: '#faf5ff',
  orange50: '#fff7ed',
};

// Mock Resources Data - Semester VIII
const resourcesData = [
  {
    id: '1',
    title: 'Marketing Research Methodology',
    course: 'Marketing Research & Marketing Management',
    courseCode: 'BA19801',
    type: 'pdf',
    size: '2.5 MB',
    uploadedBy: 'Prof. Robert',
    uploadedDate: '2024-10-20',
    downloads: 45,
    isFavorite: true,
  },
  {
    id: '2',
    title: 'IT Project Management Guide',
    course: 'IT Project Management',
    courseCode: 'CB19841',
    type: 'pdf',
    size: '1.8 MB',
    uploadedBy: 'Prof. Jane',
    uploadedDate: '2024-10-18',
    downloads: 62,
    isFavorite: false,
  },
  {
    id: '3',
    title: 'Services Science Lecture Video',
    course: 'Services Science & Service Operational Management',
    courseCode: 'BA19802',
    type: 'video',
    size: '45 MB',
    uploadedBy: 'Prof. Robert',
    uploadedDate: '2024-10-15',
    downloads: 38,
    isFavorite: true,
  },
  {
    id: '4',
    title: 'Project Evaluation Guidelines',
    course: 'Project Evaluation II',
    courseCode: 'CB19811',
    type: 'pdf',
    size: '3.2 MB',
    uploadedBy: 'Prof. Jane',
    uploadedDate: '2024-10-12',
    downloads: 27,
    isFavorite: false,
  },
  {
    id: '5',
    title: 'Elective V Course Material',
    course: 'Elective V',
    courseCode: 'PE19801',
    type: 'pdf',
    size: '5.1 MB',
    uploadedBy: 'Prof. Jane',
    uploadedDate: '2024-10-10',
    downloads: 51,
    isFavorite: false,
  },
  {
    id: '6',
    title: 'PMBOK Reference Link',
    course: 'IT Project Management',
    courseCode: 'CB19841',
    type: 'link',
    size: 'Web Link',
    uploadedBy: 'Prof. Jane',
    uploadedDate: '2024-10-08',
    downloads: 73,
    isFavorite: true,
  },
];

const ResourcesScreen = () => {
  const [resources, setResources] = useState(resourcesData);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedResource, setSelectedResource] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  // Filter resources
  const filteredResources = resources.filter((resource) => {
    const matchesSearch =
      resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.course.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || resource.type === filterType;
    return matchesSearch && matchesType;
  });

  // Get file icon
  const getFileIcon = (type) => {
    switch (type) {
      case 'pdf':
        return 'document-text';
      case 'video':
        return 'videocam';
      case 'link':
        return 'link';
      default:
        return 'document';
    }
  };

  // Get file color
  const getFileColor = (type) => {
    switch (type) {
      case 'pdf':
        return COLORS.danger;
      case 'video':
        return COLORS.purple;
      case 'link':
        return COLORS.primary;
      default:
        return COLORS.gray500;
    }
  };

  // Toggle favorite
  const toggleFavorite = (resourceId) => {
    setResources(
      resources.map((r) => (r.id === resourceId ? { ...r, isFavorite: !r.isFavorite } : r))
    );
  };

  // Handle resource press
  const handleResourcePress = (resource) => {
    setSelectedResource(resource);
    setShowDetails(true);
  };

  // Handle download
  const handleDownload = (resource) => {
    Alert.alert(
      'Download',
      `Download "${resource.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Download',
          onPress: () => {
            // Update download count
            setResources(
              resources.map((r) =>
                r.id === resource.id ? { ...r, downloads: r.downloads + 1 } : r
              )
            );
            Alert.alert('Success', 'File downloaded successfully!');
            setShowDetails(false);
          },
        },
      ]
    );
  };

  // Handle view
  const handleView = (resource) => {
    if (resource.type === 'link') {
      Alert.alert('Opening Link', 'External link would open here');
    } else {
      Alert.alert('View File', 'File viewer would open here');
    }
    setShowDetails(false);
  };

  // Get stats
  const stats = {
    total: resources.length,
    pdf: resources.filter((r) => r.type === 'pdf').length,
    video: resources.filter((r) => r.type === 'video').length,
    favorites: resources.filter((r) => r.isFavorite).length,
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen options={{ title: 'Study Resources' }} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Ionicons name="folder-open" size={24} color={COLORS.primary} />
            <Text style={styles.statValue}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="document-text" size={24} color={COLORS.danger} />
            <Text style={styles.statValue}>{stats.pdf}</Text>
            <Text style={styles.statLabel}>PDFs</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="videocam" size={24} color={COLORS.purple} />
            <Text style={styles.statValue}>{stats.video}</Text>
            <Text style={styles.statLabel}>Videos</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="star" size={24} color={COLORS.warning} />
            <Text style={styles.statValue}>{stats.favorites}</Text>
            <Text style={styles.statLabel}>Saved</Text>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={COLORS.gray400} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search resources..."
            placeholderTextColor={COLORS.gray400}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Filter Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
          <TouchableOpacity
            style={[styles.filterButton, filterType === 'all' && styles.filterButtonActive]}
            onPress={() => setFilterType('all')}>
            <Text style={[styles.filterText, filterType === 'all' && styles.filterTextActive]}>
              All
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filterType === 'pdf' && styles.filterButtonActive]}
            onPress={() => setFilterType('pdf')}>
            <Text style={[styles.filterText, filterType === 'pdf' && styles.filterTextActive]}>
              PDFs
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filterType === 'video' && styles.filterButtonActive]}
            onPress={() => setFilterType('video')}>
            <Text style={[styles.filterText, filterType === 'video' && styles.filterTextActive]}>
              Videos
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filterType === 'link' && styles.filterButtonActive]}
            onPress={() => setFilterType('link')}>
            <Text style={[styles.filterText, filterType === 'link' && styles.filterTextActive]}>
              Links
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Resources List */}
        {filteredResources.length > 0 ? (
          filteredResources.map((resource) => (
            <TouchableOpacity
              key={resource.id}
              style={styles.resourceCard}
              onPress={() => handleResourcePress(resource)}>
              <View style={[styles.fileIcon, { backgroundColor: `${getFileColor(resource.type)}20` }]}>
                <Ionicons name={getFileIcon(resource.type)} size={24} color={getFileColor(resource.type)} />
              </View>
              <View style={styles.resourceInfo}>
                <Text style={styles.resourceTitle} numberOfLines={1}>
                  {resource.title}
                </Text>
                <Text style={styles.resourceCourse}>{resource.courseCode}</Text>
                <View style={styles.resourceMeta}>
                  <Text style={styles.metaText}>{resource.size}</Text>
                  <Text style={styles.metaText}>•</Text>
                  <Text style={styles.metaText}>{resource.downloads} downloads</Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.favoriteButton}
                onPress={() => toggleFavorite(resource.id)}>
                <Ionicons
                  name={resource.isFavorite ? 'star' : 'star-outline'}
                  size={24}
                  color={resource.isFavorite ? COLORS.warning : COLORS.gray400}
                />
              </TouchableOpacity>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="folder-open-outline" size={64} color={COLORS.gray400} />
            <Text style={styles.emptyText}>No resources found</Text>
          </View>
        )}
      </ScrollView>

      {/* Resource Details Modal */}
      <Modal
        visible={showDetails}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDetails(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedResource && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{selectedResource.title}</Text>
                  <TouchableOpacity onPress={() => setShowDetails(false)}>
                    <Ionicons name="close" size={28} color={COLORS.gray600} />
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.detailsScroll}>
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Course</Text>
                    <Text style={styles.detailValue}>{selectedResource.course}</Text>
                  </View>
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Type</Text>
                    <Text style={styles.detailValue}>{selectedResource.type.toUpperCase()}</Text>
                  </View>
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Size</Text>
                    <Text style={styles.detailValue}>{selectedResource.size}</Text>
                  </View>
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Uploaded By</Text>
                    <Text style={styles.detailValue}>{selectedResource.uploadedBy}</Text>
                  </View>
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Upload Date</Text>
                    <Text style={styles.detailValue}>{selectedResource.uploadedDate}</Text>
                  </View>
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Downloads</Text>
                    <Text style={styles.detailValue}>{selectedResource.downloads}</Text>
                  </View>
                </ScrollView>

                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={styles.viewButton}
                    onPress={() => handleView(selectedResource)}>
                    <Ionicons name="eye-outline" size={20} color={COLORS.white} />
                    <Text style={styles.actionButtonText}>View</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.downloadButton}
                    onPress={() => handleDownload(selectedResource)}>
                    <Ionicons name="download-outline" size={20} color={COLORS.white} />
                    <Text style={styles.actionButtonText}>Download</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.gray50,
  },
  scrollContent: {
    padding: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.gray900,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.gray600,
    marginTop: 4,
  },
  searchContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  searchIcon: {
    position: 'absolute',
    left: 16,
    top: 16,
    zIndex: 1,
  },
  searchInput: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingVertical: 14,
    paddingLeft: 48,
    paddingRight: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  filterContainer: {
    marginBottom: 16,
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 14,
    color: COLORS.gray600,
    fontWeight: '500',
  },
  filterTextActive: {
    color: COLORS.white,
  },
  resourceCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    alignItems: 'center',
  },
  fileIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  resourceInfo: {
    flex: 1,
    marginRight: 12,
  },
  resourceTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 4,
  },
  resourceCourse: {
    fontSize: 13,
    color: COLORS.gray500,
    marginBottom: 6,
  },
  resourceMeta: {
    flexDirection: 'row',
    gap: 6,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.gray400,
  },
  favoriteButton: {
    padding: 4,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.gray500,
    marginTop: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
    flex: 1,
    marginRight: 12,
  },
  detailsScroll: {
    maxHeight: 300,
  },
  detailSection: {
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 13,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    color: COLORS.gray900,
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  viewButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  downloadButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.success,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  actionButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ResourcesScreen;

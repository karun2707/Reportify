import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import COLORS from '../../constants/Colors';

const Materials = () => {
  const [materials, setMaterials] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showMaterialModal, setShowMaterialModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [currentMaterial, setCurrentMaterial] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data for teaching materials
  useEffect(() => {
    const mockMaterials = [
      {
        id: '1',
        title: 'Algebra Chapter 5 Worksheet',
        subject: 'Mathematics',
        gradeLevel: '9-12',
        category: 'Worksheets',
        type: 'pdf',
        url: 'https://example.com/algebra-worksheet.pdf',
        fileSize: '2.4 MB',
        uploadedBy: 'John Smith',
        uploadedAt: new Date(Date.now() - 86400000),
        downloads: 45,
        likes: 12,
        description: 'Practice worksheet for algebra chapter 5 covering quadratic equations.',
        tags: ['algebra', 'quadratic', 'worksheet', 'practice'],
        status: 'active'
      },
      {
        id: '2',
        title: 'Photosynthesis PowerPoint',
        subject: 'Biology',
        gradeLevel: '10-12',
        category: 'Presentations',
        type: 'pptx',
        url: 'https://example.com/photosynthesis.pptx',
        fileSize: '5.2 MB',
        uploadedBy: 'John Smith',
        uploadedAt: new Date(Date.now() - 172800000),
        downloads: 78,
        likes: 23,
        description: 'Interactive presentation on photosynthesis process with animations.',
        tags: ['photosynthesis', 'biology', 'presentation', 'slides'],
        status: 'active'
      },
      {
        id: '3',
        title: 'History Timeline Activity',
        subject: 'Social Studies',
        gradeLevel: '7-9',
        category: 'Activities',
        type: 'docx',
        url: 'https://example.com/history-timeline.docx',
        fileSize: '1.8 MB',
        uploadedBy: 'John Smith',
        uploadedAt: new Date(Date.now() - 259200000),
        downloads: 32,
        likes: 8,
        description: 'Timeline activity for world history covering major events.',
        tags: ['history', 'timeline', 'activity', 'world-history'],
        status: 'active'
      }
    ];

    const mockCategories = [
      { id: 'worksheets', name: 'Worksheets', count: 15 },
      { id: 'presentations', name: 'Presentations', count: 8 },
      { id: 'activities', name: 'Activities', count: 12 },
      { id: 'assessments', name: 'Assessments', count: 6 },
      { id: 'resources', name: 'Resources', count: 20 }
    ];

    setMaterials(mockMaterials);
    setCategories(mockCategories);
    setLoading(false);
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const filteredMaterials = materials.filter(material => {
    const matchesFilter = filter === 'all' || (material.category && material.category.toLowerCase().includes(filter.toLowerCase()));
    const matchesSearch = (material.title && material.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
                         (material.description && material.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
                         (material.tags && material.tags.some(tag => tag && tag.toLowerCase().includes(searchQuery.toLowerCase())));
    return matchesFilter && matchesSearch;
  });

  const handleDownload = (materialId) => {
    // In a real app, this would trigger the actual download
    Alert.alert('Download Started', 'The material will be downloaded shortly.');
    
    // Update download count
    setMaterials(prev => prev.map(mat => 
      mat.id === materialId 
        ? { ...mat, downloads: mat.downloads + 1 }
        : mat
    ));
  };

  const handleLike = (materialId) => {
    setMaterials(prev => prev.map(mat => 
      mat.id === materialId 
        ? { ...mat, likes: mat.likes + 1 }
        : mat
    ));
  };

  const deleteMaterial = (materialId) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this material?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setMaterials(materials.filter(m => m.id !== materialId));
          }
        }
      ]
    );
  };

  const getFileIcon = (type) => {
    switch ((type || '').toLowerCase()) {
      case 'pdf':
        return 'document-text-outline';
      case 'pptx':
      case 'ppt':
        return 'film-outline';
      case 'docx':
      case 'doc':
        return 'document-outline';
      case 'xlsx':
      case 'xls':
        return 'grid-outline';
      case 'zip':
      case 'rar':
        return 'archive-outline';
      case 'mp4':
      case 'avi':
      case 'mov':
        return 'videocam-outline';
      case 'mp3':
      case 'wav':
        return 'musical-notes-outline';
      default:
        return 'document-outline';
    }
  };

  const getFileColor = (type) => {
    switch ((type || '').toLowerCase()) {
      case 'pdf':
        return COLORS.red600;
      case 'pptx':
      case 'ppt':
        return COLORS.orange600;
      case 'docx':
      case 'doc':
        return COLORS.blue600;
      case 'xlsx':
      case 'xls':
        return COLORS.green600;
      case 'zip':
      case 'rar':
        return COLORS.purple600;
      case 'mp4':
      case 'avi':
      case 'mov':
        return COLORS.red600;
      case 'mp3':
      case 'wav':
        return COLORS.yellow600;
      default:
        return COLORS.gray600;
    }
  };

  const MaterialItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.materialItem}
      onPress={() => {
        setCurrentMaterial(item);
        setShowMaterialModal(true);
      }}
    >
      <View style={styles.fileIconContainer}>
        <Ionicons 
          name={getFileIcon(item.type)} 
          size={24} 
          color={getFileColor(item.type)} 
        />
      </View>
      
      <View style={styles.materialInfo}>
        <Text style={styles.materialTitle}>{item.title}</Text>
        <Text style={styles.materialSubject}>{item.subject} • Grade {item.gradeLevel}</Text>
        <Text style={styles.materialCategory}>{item.category}</Text>
        
        <View style={styles.materialMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="download-outline" size={14} color={COLORS.gray600} />
            <Text style={styles.metaText}>{item.downloads}</Text>
          </View>
          
          <View style={styles.metaItem}>
            <Ionicons name="heart-outline" size={14} color={COLORS.gray600} />
            <Text style={styles.metaText}>{item.likes}</Text>
          </View>
          
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={14} color={COLORS.gray600} />
            <Text style={styles.metaText}>
              {(item.uploadedAt && typeof item.uploadedAt.toLocaleDateString === 'function') ? item.uploadedAt.toLocaleDateString() : 'N/A'}
            </Text>
          </View>
        </View>
        
        <View style={styles.tagsContainer}>
          {(item.tags && Array.isArray(item.tags)) ? item.tags.slice(0, 3).map((tag, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>#{tag}</Text>
            </View>
          )) : null}
        </View>
      </View>
      
      <View style={styles.materialActions}>
        <TouchableOpacity
          style={styles.downloadButton}
          onPress={() => handleDownload(item.id)}
        >
          <Ionicons name="download-outline" size={16} color={COLORS.white} />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.likeButton}
          onPress={() => handleLike(item.id)}
        >
          <Ionicons name="heart-outline" size={16} color={COLORS.white} />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deleteMaterial(item.id)}
        >
          <Ionicons name="trash-outline" size={16} color={COLORS.white} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Teaching Materials Library</Text>
        <TouchableOpacity 
          style={styles.uploadButton}
          onPress={() => setShowUploadModal(true)}
        >
          <Ionicons name="cloud-upload-outline" size={20} color={COLORS.white} />
          <Text style={styles.uploadButtonText}>Upload</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={20} color={COLORS.gray500} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search materials..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.filters}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['all', ...categories.map(cat => cat.id)].map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.filterButton,
                filter === cat && styles.activeFilterButton
              ]}
              onPress={() => setFilter(cat)}
            >
              <Text style={[
                styles.filterText,
                filter === cat && styles.activeFilterText
              ]}>
                {cat === 'all' ? 'All' : categories.find(c => c.id === cat)?.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredMaterials}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <MaterialItem item={item} />}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
      />

      {/* View Material Modal */}
      <Modal
        visible={showMaterialModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowMaterialModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{currentMaterial?.title}</Text>
              <TouchableOpacity onPress={() => setShowMaterialModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.materialDetails}>
                <View style={styles.fileDetailIcon}>
                  <Ionicons 
                    name={getFileIcon(currentMaterial?.type)} 
                    size={48} 
                    color={getFileColor(currentMaterial?.type)} 
                  />
                </View>
                
                <View style={styles.detailSection}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Subject:</Text>
                    <Text style={styles.detailValue}>{currentMaterial?.subject}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Grade Level:</Text>
                    <Text style={styles.detailValue}>{currentMaterial?.gradeLevel}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Category:</Text>
                    <Text style={styles.detailValue}>{currentMaterial?.category}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>File Type:</Text>
                    <Text style={styles.detailValue}>{currentMaterial?.type ? currentMaterial.type.toUpperCase() : 'N/A'}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>File Size:</Text>
                    <Text style={styles.detailValue}>{currentMaterial?.fileSize}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Uploaded By:</Text>
                    <Text style={styles.detailValue}>{currentMaterial?.uploadedBy}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Uploaded At:</Text>
                    <Text style={styles.detailValue}>
                      {(currentMaterial?.uploadedAt && typeof currentMaterial.uploadedAt.toLocaleString === 'function') ? currentMaterial.uploadedAt.toLocaleString() : 'N/A'}
                    </Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Downloads:</Text>
                    <Text style={styles.detailValue}>{currentMaterial?.downloads || 0}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Likes:</Text>
                    <Text style={styles.detailValue}>{currentMaterial?.likes || 0}</Text>
                  </View>
                </View>
                
                <View style={styles.descriptionSection}>
                  <Text style={styles.detailLabel}>Description:</Text>
                  <Text style={styles.descriptionText}>
                    {currentMaterial?.description || 'No description provided.'}
                  </Text>
                </View>
                
                <View style={styles.tagsSection}>
                  <Text style={styles.detailLabel}>Tags:</Text>
                  <View style={styles.tagsContainer}>
                    {(currentMaterial?.tags && Array.isArray(currentMaterial.tags)) ? currentMaterial.tags.map((tag, index) => (
                      <View key={index} style={styles.tag}>
                        <Text style={styles.tagText}>#{tag}</Text>
                      </View>
                    )) : null}
                  </View>
                </View>
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.downloadButtonFull}
                  onPress={() => handleDownload(currentMaterial?.id)}
                >
                  <Ionicons name="download-outline" size={20} color={COLORS.white} />
                  <Text style={styles.actionButtonText}>Download ({currentMaterial?.fileSize})</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.likeButtonFull}
                  onPress={() => handleLike(currentMaterial?.id)}
                >
                  <Ionicons name="heart-outline" size={20} color={COLORS.white} />
                  <Text style={styles.actionButtonText}>Like ({currentMaterial?.likes + 1})</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Upload Material Modal */}
      <Modal
        visible={showUploadModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowUploadModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.fullScreenModal]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Upload New Material</Text>
              <TouchableOpacity onPress={() => setShowUploadModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.uploadSection}>
                <TouchableOpacity style={styles.uploadArea}>
                  <Ionicons name="cloud-upload-outline" size={48} color={COLORS.blue600} />
                  <Text style={styles.uploadText}>Tap to select file</Text>
                  <Text style={styles.uploadSubtext}>PDF, DOCX, PPTX, XLSX, MP4, MP3</Text>
                </TouchableOpacity>
                
                <TextInput
                  style={styles.input}
                  placeholder="Material Title"
                  value={currentMaterial?.title || ''}
                  onChangeText={(text) => setCurrentMaterial({...currentMaterial, title: text})}
                />
                
                <TextInput
                  style={styles.input}
                  placeholder="Subject"
                  value={currentMaterial?.subject || ''}
                  onChangeText={(text) => setCurrentMaterial({...currentMaterial, subject: text})}
                />
                
                <TextInput
                  style={styles.input}
                  placeholder="Grade Level (e.g., 9-12)"
                  value={currentMaterial?.gradeLevel || ''}
                  onChangeText={(text) => setCurrentMaterial({...currentMaterial, gradeLevel: text})}
                />
                
                <TextInput
                  style={styles.input}
                  placeholder="Category"
                  value={currentMaterial?.category || ''}
                  onChangeText={(text) => setCurrentMaterial({...currentMaterial, category: text})}
                />
                
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Description"
                  value={currentMaterial?.description || ''}
                  onChangeText={(text) => setCurrentMaterial({...currentMaterial, description: text})}
                  multiline
                  numberOfLines={4}
                />
                
                <TextInput
                  style={styles.input}
                  placeholder="Tags (comma separated)"
                  value={currentMaterial?.tags?.join(', ') || ''}
                  onChangeText={(text) => setCurrentMaterial({...currentMaterial, tags: text.split(',').map(tag => tag.trim())})}
                />
                
                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => setShowUploadModal(false)}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.uploadButton}
                    onPress={() => {
                      Alert.alert('Upload Started', 'Your material is being uploaded...');
                      setShowUploadModal(false);
                    }}
                  >
                    <Text style={styles.uploadButtonText}>Upload</Text>
                  </TouchableOpacity>
                </View>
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
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.green600,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  uploadButtonText: {
    color: COLORS.white,
    marginLeft: 6,
    fontWeight: '500',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  searchIcon: {
    marginLeft: 12,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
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
  materialItem: {
    flexDirection: 'row',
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
  fileIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: COLORS.gray100,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  materialInfo: {
    flex: 1,
  },
  materialTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
    marginBottom: 4,
  },
  materialSubject: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  materialCategory: {
    fontSize: 12,
    color: COLORS.blue600,
    marginBottom: 8,
  },
  materialMeta: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.gray600,
    marginLeft: 4,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: COLORS.blue100,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 4,
    marginBottom: 4,
  },
  tagText: {
    fontSize: 12,
    color: COLORS.blue600,
    fontWeight: '500',
  },
  materialActions: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    marginLeft: 12,
  },
  downloadButton: {
    backgroundColor: COLORS.blue600,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  likeButton: {
    backgroundColor: COLORS.red600,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  deleteButton: {
    backgroundColor: COLORS.red600,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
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
  materialDetails: {
    padding: 16,
  },
  fileDetailIcon: {
    alignSelf: 'center',
    marginBottom: 16,
  },
  detailSection: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 8,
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
  descriptionSection: {
    marginBottom: 16,
  },
  descriptionText: {
    fontSize: 14,
    color: COLORS.gray700,
    lineHeight: 20,
  },
  tagsSection: {
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  downloadButtonFull: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.blue600,
    padding: 12,
    borderRadius: 8,
    marginRight: 8,
  },
  likeButtonFull: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.red600,
    padding: 12,
    borderRadius: 8,
    marginLeft: 8,
  },
  actionButtonText: {
    color: COLORS.white,
    marginLeft: 8,
    fontWeight: '500',
  },
  uploadSection: {
    padding: 16,
  },
  uploadArea: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.gray300,
    borderRadius: 12,
    marginBottom: 16,
  },
  uploadText: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.gray700,
    marginTop: 8,
  },
  uploadSubtext: {
    fontSize: 14,
    color: COLORS.gray500,
    marginTop: 4,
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
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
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
  uploadButton: {
    flex: 1,
    padding: 12,
    backgroundColor: COLORS.green600,
    borderRadius: 8,
    alignItems: 'center',
    marginLeft: 8,
  },
  uploadButtonText: {
    color: COLORS.white,
    fontWeight: '500',
  },
});

export default Materials;
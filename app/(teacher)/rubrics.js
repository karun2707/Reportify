import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import COLORS from '../../constants/Colors';

const Rubrics = () => {
  const [rubrics, setRubrics] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showRubricModal, setShowRubricModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentRubric, setCurrentRubric] = useState(null);
  const [filter, setFilter] = useState('all');

  // Mock data for rubrics
  useEffect(() => {
    const mockRubrics = [
      {
        id: '1',
        title: 'Essay Writing Rubric',
        subject: 'English',
        gradeLevel: '9-12',
        category: 'Writing',
        criteria: [
          {
            id: '1',
            description: 'Thesis Statement',
            levels: [
              { level: 'Excellent', score: 4, description: 'Clear and sophisticated thesis' },
              { level: 'Proficient', score: 3, description: 'Clear thesis with minor weaknesses' },
              { level: 'Developing', score: 2, description: 'Basic thesis with some confusion' },
              { level: 'Beginning', score: 1, description: 'Unclear or missing thesis' }
            ]
          },
          {
            id: '2',
            description: 'Organization',
            levels: [
              { level: 'Excellent', score: 4, description: 'Exceptional organization' },
              { level: 'Proficient', score: 3, description: 'Good organization with minor issues' },
              { level: 'Developing', score: 2, description: 'Some organizational structure' },
              { level: 'Beginning', score: 1, description: 'Poor organization' }
            ]
          }
        ],
        createdBy: 'John Smith',
        createdAt: new Date(Date.now() - 86400000),
        updatedAt: new Date(Date.now() - 43200000),
        status: 'active'
      },
      {
        id: '2',
        title: 'Science Lab Report Rubric',
        subject: 'Biology',
        gradeLevel: '10-12',
        category: 'Science',
        criteria: [
          {
            id: '1',
            description: 'Data Collection',
            levels: [
              { level: 'Excellent', score: 4, description: 'Accurate and thorough data' },
              { level: 'Proficient', score: 3, description: 'Mostly accurate data' },
              { level: 'Developing', score: 2, description: 'Basic data collection' },
              { level: 'Beginning', score: 1, description: 'Incomplete data' }
            ]
          }
        ],
        createdBy: 'John Smith',
        createdAt: new Date(Date.now() - 172800000),
        updatedAt: new Date(Date.now() - 86400000),
        status: 'active'
      }
    ];

    const mockCategories = [
      { id: 'writing', name: 'Writing', count: 15 },
      { id: 'science', name: 'Science', count: 8 },
      { id: 'math', name: 'Mathematics', count: 12 },
      { id: 'social-studies', name: 'Social Studies', count: 6 }
    ];

    setRubrics(mockRubrics);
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

  const filteredRubrics = rubrics.filter(rubric => {
    if (filter === 'all') return true;
    return rubric.category.toLowerCase().includes(filter.toLowerCase());
  });

  const addCriterion = () => {
    if (!currentRubric) return;
    
    const currentCriteria = currentRubric.criteria || [];
    const newCriteria = [...currentCriteria];
    newCriteria.push({
      id: Date.now().toString(),
      description: '',
      levels: [
        { level: 'Excellent', score: 4, description: '' },
        { level: 'Proficient', score: 3, description: '' },
        { level: 'Developing', score: 2, description: '' },
        { level: 'Beginning', score: 1, description: '' }
      ]
    });
    
    setCurrentRubric({ ...currentRubric, criteria: newCriteria });
  };

  const updateRubric = () => {
    if (!currentRubric || !currentRubric.title || !currentRubric.subject) {
      Alert.alert('Error', 'Please fill in required fields');
      return;
    }

    // In a real app, this would update the rubric in the backend
    Alert.alert('Success', 'Rubric updated successfully!');
    setShowEditModal(false);
    setCurrentRubric(null);
  };

  const deleteRubric = (rubricId) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this rubric?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setRubrics(rubrics.filter(r => r.id !== rubricId));
          }
        }
      ]
    );
  };

  const RubricItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.rubricItem}
      onPress={() => {
        setCurrentRubric(item);
        setShowRubricModal(true);
      }}
    >
      <View style={styles.rubricHeader}>
        <Text style={styles.rubricTitle}>{item.title}</Text>
        <View style={[styles.statusBadge, { backgroundColor: item.status === 'active' ? COLORS.green600 : COLORS.gray500 }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      
      <Text style={styles.rubricSubject}>{item.subject} • Grade {item.gradeLevel}</Text>
      <Text style={styles.rubricCategory}>{item.category}</Text>
      
      <View style={styles.rubricMeta}>
        <View style={styles.metaItem}>
          <Ionicons name="person-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.metaText}>{item.createdBy}</Text>
        </View>
        
        <View style={styles.metaItem}>
          <Ionicons name="time-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.metaText}>
            {item.updatedAt.toLocaleDateString()}
          </Text>
        </View>
        
        <View style={styles.metaItem}>
          <Ionicons name="list-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.metaText}>{item.criteria.length} criteria</Text>
        </View>
      </View>
      
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => {
            setCurrentRubric(item);
            setShowEditModal(true);
          }}
        >
          <Ionicons name="create-outline" size={16} color={COLORS.white} />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deleteRubric(item.id)}
        >
          <Ionicons name="trash-outline" size={16} color={COLORS.white} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const CriteriaItem = ({ criterion, index }) => (
    <View style={styles.criterionItem}>
      <Text style={styles.criterionIndex}>#{index + 1}</Text>
      <Text style={styles.criterionDescription}>{criterion.description}</Text>
      
      <View style={styles.levelsContainer}>
        {(criterion.levels && Array.isArray(criterion.levels)) ? 
          criterion.levels.map((level, levelIndex) => (
            <View key={levelIndex} style={styles.levelEditor}>
              <Text style={styles.levelName}>{level.level} ({level.score})</Text>
              <TextInput
                style={[styles.input, styles.levelInput]}
                placeholder={`Description for ${level.level}`}
                value={level.description}
                onChangeText={(text) => {
                  const updatedCriteria = [...(currentRubric?.criteria || [])];
                  updatedCriteria[index].levels[levelIndex].description = text;
                  setCurrentRubric({...currentRubric, criteria: updatedCriteria});
                }}
              />
            </View>
          ))
        : null}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Grading Rubrics</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => {
            setCurrentRubric({
              title: '',
              subject: '',
              gradeLevel: '',
              category: '',
              criteria: [],
              createdBy: 'Current Teacher',
              createdAt: new Date(),
              updatedAt: new Date(),
              status: 'active'
            });
            setShowEditModal(true);
          }}
        >
          <Ionicons name="add" size={20} color={COLORS.white} />
          <Text style={styles.addButtonText}>New Rubric</Text>
        </TouchableOpacity>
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
        data={filteredRubrics}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <RubricItem item={item} />}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
      />

      {/* View Rubric Modal */}
      <Modal
        visible={showRubricModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowRubricModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{currentRubric?.title}</Text>
              <TouchableOpacity onPress={() => setShowRubricModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.rubricDetails}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Subject:</Text>
                  <Text style={styles.detailValue}>{currentRubric?.subject}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Grade Level:</Text>
                  <Text style={styles.detailValue}>{currentRubric?.gradeLevel}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Category:</Text>
                  <Text style={styles.detailValue}>{currentRubric?.category}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Created By:</Text>
                  <Text style={styles.detailValue}>{currentRubric?.createdBy}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <Text style={[styles.detailValue, { color: currentRubric?.status === 'active' ? COLORS.green600 : COLORS.gray500 }]}>
                    {currentRubric?.status}
                  </Text>
                </View>
              </View>
              
              <Text style={styles.sectionTitle}>Criteria</Text>
              {currentRubric?.criteria && Array.isArray(currentRubric.criteria) ? 
                currentRubric.criteria.map((criterion, index) => (
                  <View key={criterion.id} style={styles.criterionEditor}>
                    <View style={styles.criterionHeader}>
                      <Text style={styles.criterionIndex}>#{index + 1}</Text>
                      <TextInput
                        style={styles.criterionInput}
                        placeholder="Criterion Description"
                        value={criterion.description}
                        onChangeText={(text) => {
                          const updatedCriteria = [...(currentRubric?.criteria || [])];
                          updatedCriteria[index].description = text;
                          setCurrentRubric({...currentRubric, criteria: updatedCriteria});
                        }}
                      />
                    </View>
                    
                    <Text style={styles.levelsTitle}>Performance Levels:</Text>
                    
                    {criterion.levels.map((level, levelIndex) => (
                      <View key={levelIndex} style={styles.levelEditor}>
                        <Text style={styles.levelName}>{level.level} ({level.score})</Text>
                        <TextInput
                          style={[styles.input, styles.levelInput]}
                          placeholder={`Description for ${level.level}`}
                          value={level.description}
                          onChangeText={(text) => {
                            const updatedCriteria = [...(currentRubric?.criteria || [])];
                            updatedCriteria[index].levels[levelIndex].description = text;
                            setCurrentRubric({...currentRubric, criteria: updatedCriteria});
                          }}
                        />
                      </View>
                    ))}
                  </View>
                ))
              : null}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Edit Rubric Modal */}
      <Modal
        visible={showEditModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.fullScreenModal]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {currentRubric?.id ? 'Edit Rubric' : 'Create New Rubric'}
              </Text>
              <TouchableOpacity onPress={() => setShowEditModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <TextInput
                style={styles.input}
                placeholder="Rubric Title"
                value={currentRubric?.title || ''}
                onChangeText={(text) => setCurrentRubric({...currentRubric, title: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Subject"
                value={currentRubric?.subject || ''}
                onChangeText={(text) => setCurrentRubric({...currentRubric, subject: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Grade Level (e.g., 9-12)"
                value={currentRubric?.gradeLevel || ''}
                onChangeText={(text) => setCurrentRubric({...currentRubric, gradeLevel: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Category"
                value={currentRubric?.category || ''}
                onChangeText={(text) => setCurrentRubric({...currentRubric, category: text})}
              />
              
              <Text style={styles.sectionTitle}>Criteria</Text>
              
              {currentRubric?.criteria.map((criterion, index) => (
                <View key={criterion.id} style={styles.criterionEditor}>
                  <View style={styles.criterionHeader}>
                    <Text style={styles.criterionIndex}>#{index + 1}</Text>
                    <TextInput
                      style={styles.criterionInput}
                      placeholder="Criterion Description"
                      value={criterion.description}
                      onChangeText={(text) => {
                        const updatedCriteria = [...currentRubric.criteria];
                        updatedCriteria[index].description = text;
                        setCurrentRubric({...currentRubric, criteria: updatedCriteria});
                      }}
                    />
                  </View>
                  
                  <Text style={styles.levelsTitle}>Performance Levels:</Text>
                  
                  {criterion.levels.map((level, levelIndex) => (
                    <View key={levelIndex} style={styles.levelEditor}>
                      <Text style={styles.levelName}>{level.level} ({level.score})</Text>
                      <TextInput
                        style={[styles.input, styles.levelInput]}
                        placeholder={`Description for ${level.level}`}
                        value={level.description}
                        onChangeText={(text) => {
                          const updatedCriteria = [...currentRubric.criteria];
                          updatedCriteria[index].levels[levelIndex].description = text;
                          setCurrentRubric({...currentRubric, criteria: updatedCriteria});
                        }}
                      />
                    </View>
                  ))}
                </View>
              ))}
              
              <TouchableOpacity
                style={styles.addButton}
                onPress={addCriterion}
              >
                <Ionicons name="add" size={20} color={COLORS.white} />
                <Text style={styles.addButtonText}>Add Criterion</Text>
              </TouchableOpacity>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setShowEditModal(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={updateRubric}
                >
                  <Text style={styles.saveButtonText}>Save</Text>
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
  rubricItem: {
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
  rubricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  rubricTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '500',
  },
  rubricSubject: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  rubricCategory: {
    fontSize: 12,
    color: COLORS.blue600,
    marginBottom: 8,
  },
  rubricMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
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
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  editButton: {
    backgroundColor: COLORS.blue600,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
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
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  rubricDetails: {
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
    marginBottom: 12,
  },
  criterionItem: {
    backgroundColor: COLORS.gray50,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  criterionIndex: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.blue600,
    marginBottom: 4,
  },
  criterionDescription: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.black,
    marginBottom: 8,
  },
  levelsContainer: {
    marginTop: 8,
  },
  levelItem: {
    marginBottom: 8,
    padding: 8,
    backgroundColor: COLORS.white,
    borderRadius: 6,
  },
  levelName: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.black,
    marginBottom: 4,
  },
  levelDescription: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  criterionEditor: {
    backgroundColor: COLORS.gray50,
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  criterionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  criterionInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 6,
    padding: 8,
    fontSize: 14,
  },
  levelsTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.black,
    marginBottom: 8,
  },
  levelEditor: {
    marginBottom: 12,
  },
  levelInput: {
    fontSize: 14,
    padding: 8,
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
  saveButton: {
    flex: 1,
    padding: 12,
    backgroundColor: COLORS.blue600,
    borderRadius: 8,
    alignItems: 'center',
    marginLeft: 8,
  },
  saveButtonText: {
    color: COLORS.white,
    fontWeight: '500',
  },
});

export default Rubrics;
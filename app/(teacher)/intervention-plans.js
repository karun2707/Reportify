import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import COLORS from '../../constants/Colors';

const InterventionPlans = () => {
  const [interventions, setInterventions] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [activeTab, setActiveTab] = useState('active');
  const [filter, setFilter] = useState('all');

  // Mock data for interventions and students
  useEffect(() => {
    const mockStudents = [
      {
        id: '1',
        firstName: 'Emma',
        lastName: 'Johnson',
        studentId: 'S001',
        overallGrade: 'C+',
        attendanceRate: 75,
        assignmentsCompleted: 12,
        assignmentsTotal: 20,
        concerns: ['Low attendance', 'Incomplete assignments', 'Math difficulties']
      },
      {
        id: '2',
        firstName: 'Michael',
        lastName: 'Chen',
        studentId: 'S002',
        overallGrade: 'D',
        attendanceRate: 60,
        assignmentsCompleted: 8,
        assignmentsTotal: 20,
        concerns: ['Poor attendance', 'Behavioral issues', 'Reading comprehension']
      },
      {
        id: '3',
        firstName: 'Sophia',
        lastName: 'Rodriguez',
        studentId: 'S003',
        overallGrade: 'B-',
        attendanceRate: 85,
        assignmentsCompleted: 16,
        assignmentsTotal: 20,
        concerns: ['Math anxiety', 'Test performance']
      }
    ];

    const mockInterventions = [
      {
        id: '1',
        studentId: '1',
        studentName: 'Emma Johnson',
        concern: 'Low academic performance in mathematics',
        category: 'Academic',
        startDate: new Date(Date.now() - 86400000 * 7),
        endDate: new Date(Date.now() + 86400000 * 21),
        status: 'active',
        goals: [
          { id: '1', description: 'Improve test scores by 15%', achieved: false, targetDate: new Date(Date.now() + 86400000 * 14) },
          { id: '2', description: 'Complete 90% of assignments', achieved: false, targetDate: new Date(Date.now() + 86400000 * 7) },
          { id: '3', description: 'Attend tutoring sessions twice weekly', achieved: true, targetDate: new Date(Date.now() + 86400000 * 21) }
        ],
        strategies: [
          'Individual tutoring sessions',
          'Modified assignments',
          'Regular progress monitoring'
        ],
        progress: 65,
        nextReview: new Date(Date.now() + 86400000 * 7),
        notes: 'Student showing improvement in engagement. Continue with current plan.'
      },
      {
        id: '2',
        studentId: '2',
        studentName: 'Michael Chen',
        concern: 'Chronic absenteeism and behavioral issues',
        category: 'Attendance',
        startDate: new Date(Date.now() - 86400000 * 14),
        endDate: new Date(Date.now() + 86400000 * 14),
        status: 'active',
        goals: [
          { id: '1', description: 'Increase attendance to 85%', achieved: false, targetDate: new Date(Date.now() + 86400000 * 7) },
          { id: '2', description: 'Reduce behavioral incidents by 50%', achieved: false, targetDate: new Date(Date.now() + 86400000 * 14) }
        ],
        strategies: [
          'Family engagement meetings',
          'Behavioral contract',
          'Incentive program'
        ],
        progress: 40,
        nextReview: new Date(Date.now() + 86400000 * 3),
        notes: 'Need to involve parents more actively in intervention.'
      },
      {
        id: '3',
        studentId: '1',
        studentName: 'Emma Johnson',
        concern: 'Social-emotional challenges',
        category: 'Behavioral',
        startDate: new Date(Date.now() - 86400000 * 21),
        endDate: new Date(Date.now() + 86400000 * 7),
        status: 'completed',
        goals: [
          { id: '1', description: 'Improve peer interactions', achieved: true, targetDate: new Date(Date.now() - 86400000 * 7) },
          { id: '2', description: 'Reduce anxiety during tests', achieved: true, targetDate: new Date(Date.now() - 86400000 * 14) }
        ],
        strategies: [
          'Social skills group',
          'Mindfulness exercises',
          'Teacher support strategies'
        ],
        progress: 100,
        nextReview: null,
        notes: 'Student has shown significant improvement. Plan completed successfully.'
      }
    ];

    setStudents(mockStudents);
    setInterventions(mockInterventions);
    setLoading(false);
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const filteredInterventions = interventions.filter(intervention => {
    if (filter === 'all') return true;
    return intervention.status === filter;
  });

  const handleCreatePlan = () => {
    if (!currentPlan.studentId || !currentPlan.concern || !currentPlan.category) {
      Alert.alert('Error', 'Please select a student and enter concern and category');
      return;
    }

    // In a real app, this would create the intervention plan in the backend
    Alert.alert('Success', 'Intervention plan created successfully!');
    setShowCreateModal(false);
    setCurrentPlan({
      studentId: '',
      studentName: '',
      concern: '',
      category: '',
      startDate: new Date(),
      endDate: new Date(Date.now() + 86400000 * 30),
      status: 'active',
      goals: [],
      strategies: [],
      progress: 0,
      nextReview: new Date(Date.now() + 86400000 * 7),
      notes: ''
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return COLORS.blue600;
      case 'completed':
        return COLORS.green600;
      case 'on-hold':
        return COLORS.orange600;
      case 'cancelled':
        return COLORS.red600;
      default:
        return COLORS.gray600;
    }
  };

  const updateGoalStatus = (planId, goalId, achieved) => {
    setInterventions(prev => prev.map(plan => {
      if (plan.id === planId) {
        const updatedGoals = plan.goals.map(goal => 
          goal.id === goalId ? { ...goal, achieved } : goal
        );
        const completedGoals = updatedGoals.filter(g => g.achieved).length;
        const progress = Math.round((completedGoals / updatedGoals.length) * 100);
        return { ...plan, goals: updatedGoals, progress };
      }
      return plan;
    }));
  };

  const InterventionItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.interventionItem}
      onPress={() => {
        setCurrentPlan(item);
        setShowPlanModal(true);
      }}
    >
      <View style={styles.interventionHeader}>
        <Text style={styles.studentName}>{item.studentName}</Text>
        <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(item.status)}20`, borderColor: getStatusColor(item.status) }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
        </View>
      </View>
      
      <Text style={styles.concern}>{item.concern}</Text>
      <Text style={styles.category}>{item.category}</Text>
      
      <View style={styles.interventionMeta}>
        <View style={styles.metaItem}>
          <Ionicons name="calendar-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.metaText}>
            {item.startDate.toLocaleDateString()} - {item.endDate.toLocaleDateString()}
          </Text>
        </View>
        
        <View style={styles.metaItem}>
          <Ionicons name="checkmark-done-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.metaText}>{item.progress}%</Text>
        </View>
      </View>
      
      <View style={styles.progressBarContainer}>
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill, 
              { 
                width: `${item.progress}%`, 
                backgroundColor: item.progress >= 70 ? COLORS.green600 : 
                               item.progress >= 40 ? COLORS.orange600 : COLORS.red600 
              }
            ]} 
          />
        </View>
        <Text style={styles.progressText}>{item.progress}%</Text>
      </View>
    </TouchableOpacity>
  );

  const GoalItem = ({ goal, planId }) => (
    <View style={styles.goalItem}>
      <TouchableOpacity
        style={styles.goalCheckbox}
        onPress={() => updateGoalStatus(planId, goal.id, !goal.achieved)}
      >
        {goal.achieved ? (
          <Ionicons name="checkbox-outline" size={20} color={COLORS.green600} />
        ) : (
          <Ionicons name="square-outline" size={20} color={COLORS.gray600} />
        )}
      </TouchableOpacity>
      
      <View style={styles.goalInfo}>
        <Text style={[styles.goalDescription, goal.achieved && styles.completedGoal]}>
          {goal.description}
        </Text>
        <Text style={styles.goalTargetDate}>
          Target: {goal.targetDate.toLocaleDateString()}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Student Intervention Plans</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => {
            setCurrentPlan({
              studentId: '',
              studentName: '',
              concern: '',
              category: '',
              startDate: new Date(),
              endDate: new Date(Date.now() + 86400000 * 30),
              status: 'active',
              goals: [],
              strategies: [],
              progress: 0,
              nextReview: new Date(Date.now() + 86400000 * 7),
              notes: ''
            });
            setShowCreateModal(true);
          }}
        >
          <Ionicons name="add" size={20} color={COLORS.white} />
          <Text style={styles.addButtonText}>New Plan</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filters}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['all', 'active', 'completed', 'on-hold', 'cancelled'].map((status) => (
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

      <FlatList
        data={filteredInterventions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <InterventionItem item={item} />}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
      />

      {/* View Intervention Plan Modal */}
      <Modal
        visible={showPlanModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowPlanModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{currentPlan?.studentName}</Text>
              <TouchableOpacity onPress={() => setShowPlanModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.planDetails}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Concern:</Text>
                  <Text style={styles.detailValue}>{currentPlan?.concern}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Category:</Text>
                  <Text style={styles.detailValue}>{currentPlan?.category}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Start Date:</Text>
                  <Text style={styles.detailValue}>
                    {currentPlan?.startDate.toLocaleDateString()}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>End Date:</Text>
                  <Text style={styles.detailValue}>
                    {currentPlan?.endDate.toLocaleDateString()}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <Text style={[styles.detailValue, { color: getStatusColor(currentPlan?.status) }]}>
                    {currentPlan?.status}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Progress:</Text>
                  <Text style={styles.detailValue}>{currentPlan?.progress}%</Text>
                </View>
                
                {currentPlan?.nextReview && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Next Review:</Text>
                    <Text style={styles.detailValue}>
                      {currentPlan.nextReview.toLocaleDateString()}
                    </Text>
                  </View>
                )}
              </View>
              
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Goals</Text>
                {currentPlan?.goals.map((goal) => (
                  <GoalItem key={goal.id} goal={goal} planId={currentPlan.id} />
                ))}
              </View>
              
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Strategies</Text>
                {currentPlan?.strategies.map((strategy, index) => (
                  <View key={index} style={styles.strategyItem}>
                    <Ionicons name="play-outline" size={16} color={COLORS.blue600} />
                    <Text style={styles.strategyText}>{strategy}</Text>
                  </View>
                ))}
              </View>
              
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Notes</Text>
                <Text style={styles.notesText}>
                  {currentPlan?.notes || 'No notes provided.'}
                </Text>
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => {
                    setShowPlanModal(false);
                    // Open edit form
                  }}
                >
                  <Ionicons name="create-outline" size={20} color={COLORS.white} />
                  <Text style={styles.actionButtonText}>Edit Plan</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.updateButton}
                  onPress={() => Alert.alert('Update Progress', 'Updating intervention plan...')}
                >
                  <Ionicons name="refresh-outline" size={20} color={COLORS.white} />
                  <Text style={styles.actionButtonText}>Update</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Create Intervention Plan Modal */}
      <Modal
        visible={showCreateModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.fullScreenModal]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create New Intervention Plan</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.label}>Select Student</Text>
              <View style={styles.studentSelector}>
                {students.map((student) => (
                  <TouchableOpacity
                    key={student.id}
                    style={[
                      styles.studentOption,
                      currentPlan?.studentId === student.id && styles.selectedStudentOption
                    ]}
                    onPress={() => setCurrentPlan({
                      ...currentPlan,
                      studentId: student.id,
                      studentName: `${student.firstName} ${student.lastName}`
                    })}
                  >
                    <Text style={[
                      styles.studentOptionText,
                      currentPlan?.studentId === student.id && styles.selectedStudentOptionText
                    ]}>
                      {student.firstName} {student.lastName} (Grade: {student.overallGrade}, Attendance: {student.attendanceRate}%)
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              
              <TextInput
                style={styles.input}
                placeholder="Intervention Concern"
                value={currentPlan?.concern || ''}
                onChangeText={(text) => setCurrentPlan({...currentPlan, concern: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Category (Academic, Behavioral, Attendance, etc.)"
                value={currentPlan?.category || ''}
                onChangeText={(text) => setCurrentPlan({...currentPlan, category: text})}
              />
              
              <View style={styles.dateRow}>
                <View style={styles.dateColumn}>
                  <Text style={styles.label}>Start Date:</Text>
                  <TouchableOpacity
                    style={styles.dateButton}
                    onPress={() => {}}
                  >
                    <Text style={styles.dateText}>
                      {currentPlan?.startDate.toLocaleDateString()}
                    </Text>
                    <Ionicons name="calendar-outline" size={20} color={COLORS.gray600} />
                  </TouchableOpacity>
                </View>
                
                <View style={styles.dateColumn}>
                  <Text style={styles.label}>End Date:</Text>
                  <TouchableOpacity
                    style={styles.dateButton}
                    onPress={() => {}}
                  >
                    <Text style={styles.dateText}>
                      {currentPlan?.endDate.toLocaleDateString()}
                    </Text>
                    <Ionicons name="calendar-outline" size={20} color={COLORS.gray600} />
                  </TouchableOpacity>
                </View>
              </View>
              
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Intervention Strategies (separate with new lines)"
                value={currentPlan?.strategies.join('\n') || ''}
                onChangeText={(text) => setCurrentPlan({...currentPlan, strategies: text.split('\n')})}
                multiline
                numberOfLines={4}
              />
              
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Goals (one per line)"
                value={currentPlan?.goals.map(g => g.description).join('\n') || ''}
                onChangeText={(text) => {
                  const goals = text.split('\n').filter(g => g.trim() !== '').map(desc => ({
                    id: Date.now().toString() + Math.random().toString(),
                    description: desc,
                    achieved: false,
                    targetDate: new Date()
                  }));
                  setCurrentPlan({...currentPlan, goals});
                }}
                multiline
                numberOfLines={4}
              />
              
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Additional Notes"
                value={currentPlan?.notes || ''}
                onChangeText={(text) => setCurrentPlan({...currentPlan, notes: text})}
                multiline
                numberOfLines={4}
              />
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setShowCreateModal(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={handleCreatePlan}
                >
                  <Text style={styles.addButtonText}>Create Plan</Text>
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
  interventionItem: {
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
  interventionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  studentName: {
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
  concern: {
    fontSize: 14,
    color: COLORS.gray700,
    marginBottom: 4,
  },
  category: {
    fontSize: 12,
    color: COLORS.blue600,
    marginBottom: 8,
  },
  interventionMeta: {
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
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.gray200,
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: COLORS.gray700,
    width: 30,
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
  planDetails: {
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
    marginBottom: 12,
  },
  goalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalCheckbox: {
    marginRight: 12,
  },
  goalInfo: {
    flex: 1,
  },
  goalDescription: {
    fontSize: 14,
    color: COLORS.black,
    marginBottom: 4,
  },
  completedGoal: {
    textDecorationLine: 'line-through',
    color: COLORS.gray500,
  },
  goalTargetDate: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  strategyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  strategyText: {
    fontSize: 14,
    color: COLORS.gray700,
    marginLeft: 8,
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
  editButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.blue600,
    padding: 12,
    borderRadius: 8,
    marginRight: 8,
  },
  updateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.green600,
    padding: 12,
    borderRadius: 8,
    marginLeft: 8,
  },
  actionButtonText: {
    color: COLORS.white,
    marginLeft: 8,
    fontWeight: '500',
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.black,
    marginBottom: 8,
  },
  studentSelector: {
    marginBottom: 16,
  },
  studentOption: {
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: COLORS.white,
  },
  selectedStudentOption: {
    borderColor: COLORS.blue600,
    backgroundColor: COLORS.blue100,
  },
  studentOptionText: {
    fontSize: 14,
    color: COLORS.gray700,
  },
  selectedStudentOptionText: {
    color: COLORS.blue700,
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
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dateColumn: {
    flex: 0.48,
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

export default InterventionPlans;
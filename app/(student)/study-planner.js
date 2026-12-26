import { ThemedText } from '@/components/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ThemedView } from '../../components/ThemedView';
import COLORS from '../../constants/Colors';

const StudyPlannerPage = () => {
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    subject: '',
    dueDate: new Date(),
    priority: 'medium',
    status: 'pending',
    estimatedHours: 2,
    completed: false
  });

  // Mock data for study tasks
  const mockTasks = [
    {
      id: '1',
      title: 'Complete Calculus Assignment',
      description: 'Chapter 5 exercises 1-20',
      subject: 'Mathematics',
      dueDate: new Date('2024-01-18'),
      priority: 'high',
      status: 'pending',
      estimatedHours: 3,
      completed: false,
      actualHours: 0,
      progress: 0
    },
    {
      id: '2',
      title: 'Prepare Physics Lab Report',
      description: 'Write conclusion and analysis for experiment',
      subject: 'Physics',
      dueDate: new Date('2024-01-20'),
      priority: 'medium',
      status: 'in-progress',
      estimatedHours: 2,
      completed: false,
      actualHours: 1,
      progress: 50
    },
    {
      id: '3',
      title: 'Study for Chemistry Midterm',
      description: 'Review chapters 1-8 for upcoming exam',
      subject: 'Chemistry',
      dueDate: new Date('2024-01-25'),
      priority: 'high',
      status: 'not-started',
      estimatedHours: 5,
      completed: false,
      actualHours: 0,
      progress: 0
    },
    {
      id: '4',
      title: 'Literature Essay Draft',
      description: 'Write first draft of comparative literature essay',
      subject: 'Literature',
      dueDate: new Date('2024-01-22'),
      priority: 'medium',
      status: 'completed',
      estimatedHours: 4,
      completed: true,
      actualHours: 4.5,
      progress: 100
    },
    {
      id: '5',
      title: 'Programming Project Phase 2',
      description: 'Implement database integration for app',
      subject: 'Computer Science',
      dueDate: new Date('2024-01-30'),
      priority: 'high',
      status: 'not-started',
      estimatedHours: 8,
      completed: false,
      actualHours: 0,
      progress: 0
    }
  ];

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    filterTasks();
  }, [tasks, filterStatus, filterPriority, searchQuery]);

  const loadTasks = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setTasks(mockTasks);
      setLoading(false);
    }, 1000);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTasks();
    setRefreshing(false);
  };

  const filterTasks = () => {
    let filtered = [...tasks];
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(task => task.status === filterStatus);
    }
    
    if (filterPriority !== 'all') {
      filtered = filtered.filter(task => task.priority === filterPriority);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setFilteredTasks(filtered);
  };

  const createTask = async () => {
    if (!newTask.title || !newTask.subject) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const task = {
      id: (tasks.length + 1).toString(),
      ...newTask,
      completed: false,
      actualHours: 0,
      progress: 0
    };

    setTasks([task, ...tasks]);
    setShowCreateModal(false);
    setNewTask({
      title: '',
      description: '',
      subject: '',
      dueDate: new Date(),
      priority: 'medium',
      status: 'pending',
      estimatedHours: 2,
      completed: false
    });
    
    Alert.alert('Success', 'Study task created successfully');
  };

  const updateTask = async (updatedTask) => {
    setTasks(tasks.map(task => task.id === updatedTask.id ? updatedTask : task));
    setShowTaskModal(false);
    setSelectedTask(null);
    Alert.alert('Success', 'Study task updated successfully');
  };

  const deleteTask = (taskId) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this study task?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            setTasks(tasks.filter(task => task.id !== taskId));
            Alert.alert('Success', 'Study task deleted successfully');
          }
        }
      ]
    );
  };

  const toggleTaskCompletion = (taskId) => {
    setTasks(tasks.map(task => {
      if (task.id === taskId) {
        const newCompleted = !task.completed;
        return {
          ...task,
          completed: newCompleted,
          status: newCompleted ? 'completed' : 'pending',
          progress: newCompleted ? 100 : task.progress
        };
      }
      return task;
    }));
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return COLORS.red600;
      case 'medium': return COLORS.orange600;
      case 'low': return COLORS.green600;
      default: return COLORS.gray600;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return COLORS.green600;
      case 'in-progress': return COLORS.blue600;
      case 'pending': return COLORS.orange600;
      case 'not-started': return COLORS.gray600;
      default: return COLORS.gray600;
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high': return 'alert-circle-outline';
      case 'medium': return 'ellipse-outline';
      case 'low': return 'checkmark-circle-outline';
      default: return 'help-circle-outline';
    }
  };

  const TaskItem = ({ item }) => (
    <TouchableOpacity 
      style={[styles.taskItem, item.completed && styles.completedTask]}
      onPress={() => {
        setSelectedTask(item);
        setShowTaskModal(true);
      }}
    >
      <TouchableOpacity
        style={styles.taskCheckbox}
        onPress={() => toggleTaskCompletion(item.id)}
      >
        {item.completed ? (
          <Ionicons name="checkbox-outline" size={20} color={COLORS.green600} />
        ) : (
          <Ionicons name="square-outline" size={20} color={COLORS.gray600} />
        )}
      </TouchableOpacity>
      
      <View style={styles.taskInfo}>
        <View style={styles.taskHeader}>
          <Text style={[styles.taskTitle, item.completed && styles.completedText]}>
            {item.title}
          </Text>
          <View style={[styles.priorityBadge, { borderColor: getPriorityColor(item.priority) }]}>
            <Ionicons name={getPriorityIcon(item.priority)} size={14} color={getPriorityColor(item.priority)} />
          </View>
        </View>
        
        <Text style={[styles.taskSubject, item.completed && styles.completedText]}>
          {item.subject}
        </Text>
        
        <Text style={[styles.taskDescription, item.completed && styles.completedText]} numberOfLines={1}>
          {item.description}
        </Text>
        
        <View style={styles.taskMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={14} color={COLORS.gray600} />
            <Text style={styles.metaText}>{item.estimatedHours}h est.</Text>
          </View>
          
          <View style={styles.metaItem}>
            <Ionicons name="calendar-outline" size={14} color={COLORS.gray600} />
            <Text style={styles.metaText}>{item.dueDate.toLocaleDateString()}</Text>
          </View>
          
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>
        
        {item.progress > 0 && (
          <View style={styles.progressBarContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { 
                    width: `${item.progress}%`, 
                    backgroundColor: item.progress === 100 ? COLORS.green600 : COLORS.blue600 
                  }
                ]} 
              />
            </View>
            <Text style={styles.progressText}>{item.progress}%</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <ThemedText>Loading study planner...</ThemedText>
      </View>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
        bounces={true}
      >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Study Planner</Text>
        <Text style={styles.headerSubtitle}>Organize and manage your study tasks</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="list-outline" size={24} color={COLORS.blue600} />
          <View>
            <Text style={styles.statValue}>{tasks.length}</Text>
            <Text style={styles.statLabel}>Total Tasks</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="checkbox-outline" size={24} color={COLORS.green600} />
          <View>
            <Text style={styles.statValue}>
              {tasks.filter(t => t.completed).length}
            </Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="time-outline" size={24} color={COLORS.orange600} />
          <View>
            <Text style={styles.statValue}>
              {tasks.filter(t => !t.completed).length}
            </Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controlsContainer}>
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color={COLORS.gray600} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search tasks..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        
        <View style={styles.filterContainer}>
          <View style={styles.filterRow}>
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Status:</Text>
              <View style={styles.filterButtons}>
                {['all', 'not-started', 'pending', 'in-progress', 'completed'].map(status => (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.filterButton,
                      filterStatus === status && styles.activeFilterButton
                    ]}
                    onPress={() => setFilterStatus(status)}
                  >
                    <Text style={[
                      styles.filterButtonText,
                      filterStatus === status && styles.activeFilterButtonText
                    ]}>
                      {status.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Priority:</Text>
              <View style={styles.filterButtons}>
                {['all', 'high', 'medium', 'low'].map(priority => (
                  <TouchableOpacity
                    key={priority}
                    style={[
                      styles.filterButton,
                      filterPriority === priority && styles.activeFilterButton
                    ]}
                    onPress={() => setFilterPriority(priority)}
                  >
                    <Text style={[
                      styles.filterButtonText,
                      filterPriority === priority && styles.activeFilterButtonText
                    ]}>
                      {priority.charAt(0).toUpperCase() + priority.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </View>
        
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add" size={20} color="white" />
          <Text style={styles.createButtonText}>Add Task</Text>
        </TouchableOpacity>
      </View>

      {/* Tasks List */}
      <View style={styles.tasksList}>
        {filteredTasks.map((item) => (
          <TaskItem key={item.id} item={item} />
        ))}
        {filteredTasks.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="book-outline" size={48} color={COLORS.gray400} />
            <Text style={styles.emptyStateText}>No study tasks found</Text>
            <Text style={styles.emptyStateSubtext}>Create your first task to get started</Text>
          </View>
        )}
      </View>
      </ScrollView>

      {/* Task Detail Modal */}
      <Modal
        visible={!!selectedTask}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Task Details</Text>
            <TouchableOpacity
              onPress={() => {
                setShowTaskModal(false);
                setSelectedTask(null);
              }}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          {selectedTask && (
            <ScrollView style={styles.modalContent}>
              <View style={styles.taskDetailHeader}>
                <TouchableOpacity
                  style={styles.taskCheckboxLarge}
                  onPress={() => toggleTaskCompletion(selectedTask.id)}
                >
                  {selectedTask.completed ? (
                    <Ionicons name="checkbox-outline" size={24} color={COLORS.green600} />
                  ) : (
                    <Ionicons name="square-outline" size={24} color={COLORS.gray600} />
                  )}
                </TouchableOpacity>
                <View style={styles.taskTitleContainer}>
                  <Text style={[styles.taskTitleLarge, selectedTask.completed && styles.completedText]}>
                    {selectedTask.title}
                  </Text>
                  <Text style={[styles.taskSubjectLarge, selectedTask.completed && styles.completedText]}>
                    {selectedTask.subject}
                  </Text>
                </View>
              </View>
              
              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Description</Text>
                <Text style={styles.descriptionText}>
                  {selectedTask.description}
                </Text>
              </View>
              
              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Task Information</Text>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Due Date:</Text>
                  <Text style={styles.detailValue}>{selectedTask.dueDate.toLocaleDateString()}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Estimated Hours:</Text>
                  <Text style={styles.detailValue}>{selectedTask.estimatedHours} hours</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Actual Hours:</Text>
                  <Text style={styles.detailValue}>{selectedTask.actualHours} hours</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Priority:</Text>
                  <View style={[styles.priorityBadge, { borderColor: getPriorityColor(selectedTask.priority) }]}>
                    <Text style={[styles.priorityText, { color: getPriorityColor(selectedTask.priority) }]}>
                      {selectedTask.priority}
                    </Text>
                  </View>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(selectedTask.status) }]}>
                    <Text style={styles.statusText}>{selectedTask.status}</Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Progress</Text>
                <View style={styles.progressBarContainer}>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progressFill, 
                        { 
                          width: `${selectedTask.progress}%`, 
                          backgroundColor: selectedTask.progress === 100 ? COLORS.green600 : COLORS.blue600 
                        }
                      ]} 
                    />
                  </View>
                  <Text style={styles.progressText}>{selectedTask.progress}%</Text>
                </View>
                
                <View style={styles.progressControls}>
                  <TouchableOpacity
                    style={styles.progressButton}
                    onPress={() => {
                      const newProgress = Math.min(selectedTask.progress + 25, 100);
                      const updatedTask = { ...selectedTask, progress: newProgress };
                      if (newProgress === 100) {
                        updatedTask.completed = true;
                        updatedTask.status = 'completed';
                      }
                      updateTask(updatedTask);
                    }}
                  >
                    <Ionicons name="add" size={20} color="white" />
                    <Text style={styles.progressButtonText}>+25%</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.progressButton}
                    onPress={() => {
                      const newProgress = Math.max(selectedTask.progress - 25, 0);
                      const updatedTask = { 
                        ...selectedTask, 
                        progress: newProgress,
                        completed: false,
                        status: newProgress === 0 ? 'not-started' : 'in-progress'
                      };
                      updateTask(updatedTask);
                    }}
                  >
                    <Ionicons name="remove" size={20} color="white" />
                    <Text style={styles.progressButtonText}>-25%</Text>
                  </TouchableOpacity>
                </View>
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.editButton]}
                  onPress={() => {
                    setNewTask(selectedTask);
                    setShowTaskModal(false);
                    setShowCreateModal(true);
                  }}
                >
                  <Text style={styles.actionButtonText}>Edit</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => deleteTask(selectedTask.id)}
                >
                  <Text style={styles.actionButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}
        </View>
      </Modal>

      {/* Create Task Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {selectedTask ? 'Edit Task' : 'Create New Task'}
            </Text>
            <TouchableOpacity
              onPress={() => {
                setShowCreateModal(false);
                setSelectedTask(null);
                setNewTask({
                  title: '',
                  description: '',
                  subject: '',
                  dueDate: new Date(),
                  priority: 'medium',
                  status: 'pending',
                  estimatedHours: 2,
                  completed: false
                });
              }}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.createForm}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Task Title *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter task title"
                value={newTask.title}
                onChangeText={(text) => setNewTask({...newTask, title: text})}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Subject *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter subject"
                value={newTask.subject}
                onChangeText={(text) => setNewTask({...newTask, subject: text})}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Enter task description"
                multiline
                numberOfLines={4}
                value={newTask.description}
                onChangeText={(text) => setNewTask({...newTask, description: text})}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Estimated Hours</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter estimated hours"
                value={newTask.estimatedHours.toString()}
                onChangeText={(text) => setNewTask({...newTask, estimatedHours: parseFloat(text) || 2})}
                keyboardType="numeric"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Due Date</Text>
              <TouchableOpacity
                style={styles.input}
                onPress={() => {
                  // In a real app, you would use a date picker
                  Alert.alert('Date Picker', 'Date picker would appear here');
                }}
              >
                <Text style={styles.inputPlaceholder}>
                  {newTask.dueDate.toLocaleDateString()}
                </Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Priority</Text>
              <View style={styles.pickerContainer}>
                {['low', 'medium', 'high'].map(priority => (
                  <TouchableOpacity
                    key={priority}
                    style={[
                      styles.pickerOption,
                      newTask.priority === priority && styles.selectedPickerOption
                    ]}
                    onPress={() => setNewTask({...newTask, priority})}
                  >
                    <Text style={[
                      styles.pickerOptionText,
                      newTask.priority === priority && styles.selectedPickerOptionText
                    ]}>
                      {priority.charAt(0).toUpperCase() + priority.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Status</Text>
              <View style={styles.pickerContainer}>
                {['not-started', 'pending', 'in-progress', 'completed'].map(status => (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.pickerOption,
                      newTask.status === status && styles.selectedPickerOption
                    ]}
                    onPress={() => setNewTask({...newTask, status})}
                  >
                    <Text style={[
                      styles.pickerOptionText,
                      newTask.status === status && styles.selectedPickerOptionText
                    ]}>
                      {status.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.cancelButton]}
                onPress={() => {
                  setShowCreateModal(false);
                  setSelectedTask(null);
                  setNewTask({
                    title: '',
                    description: '',
                    subject: '',
                    dueDate: new Date(),
                    priority: 'medium',
                    status: 'pending',
                    estimatedHours: 2,
                    completed: false
                  });
                }}
              >
                <Text style={styles.actionButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.actionButton, styles.saveButton]}
                onPress={selectedTask ? () => updateTask({ ...selectedTask, ...newTask }) : createTask}
              >
                <Text style={styles.actionButtonText}>
                  {selectedTask ? 'Update Task' : 'Create Task'}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 30,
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
  filterButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    marginRight: 8,
    marginBottom: 8,
  },
  activeFilterButton: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterButtonText: {
    fontSize: 12,
    color: COLORS.text,
  },
  activeFilterButtonText: {
    color: 'white',
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    padding: 12,
    borderRadius: 8,
  },
  createButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  tasksList: {
    marginBottom: 20,
    minHeight: 300,
  },
  taskItem: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  completedTask: {
    opacity: 0.7,
  },
  taskCheckbox: {
    marginRight: 12,
    marginTop: 4,
  },
  taskInfo: {
    flex: 1,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  taskTitleLarge: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: COLORS.gray500,
  },
  priorityBadge: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 4,
    marginLeft: 8,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '600',
  },
  taskSubject: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  taskSubjectLarge: {
    fontSize: 16,
    color: COLORS.gray600,
  },
  taskDescription: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 8,
  },
  taskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.gray600,
    marginLeft: 4,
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
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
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
    color: COLORS.text,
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
  modalContent: {
    flex: 1,
    padding: 16,
  },
  taskDetailHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  taskCheckboxLarge: {
    marginRight: 12,
    marginTop: 4,
  },
  taskTitleContainer: {
    flex: 1,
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
    color: COLORS.gray600,
    width: 100,
  },
  detailValue: {
    fontSize: 14,
    color: COLORS.text,
    flex: 1,
    textAlign: 'right',
  },
  progressControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 12,
  },
  progressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  progressButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 'auto',
    paddingTop: 16,
  },
  actionButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 2,
  },
  editButton: {
    backgroundColor: COLORS.blue600,
  },
  deleteButton: {
    backgroundColor: COLORS.red600,
  },
  cancelButton: {
    backgroundColor: COLORS.gray500,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
  },
  actionButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  createForm: {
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
  inputPlaceholder: {
    fontSize: 16,
    color: COLORS.gray600,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  pickerOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    marginRight: 8,
    marginBottom: 8,
  },
  selectedPickerOption: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  pickerOptionText: {
    fontSize: 14,
    color: COLORS.text,
  },
  selectedPickerOptionText: {
    color: 'white',
  },
});

export default StudyPlannerPage;
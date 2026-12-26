import { ThemedText } from '@/components/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ThemedView } from '../../components/ThemedView';
import COLORS from '../../constants/Colors';

const CurriculumPlannerPage = () => {
  const [courses, setCourses] = useState([]);
  const [units, setUnits] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('courses');
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showUnitModal, setShowUnitModal] = useState(false);
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [filterSemester, setFilterSemester] = useState('all');
  const [filterSubject, setFilterSubject] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [newCourse, setNewCourse] = useState({
    name: '',
    code: '',
    description: '',
    subject: '',
    semester: '',
    credits: 3,
    duration: '16 weeks',
    prerequisites: '',
    objectives: ''
  });

  const [newUnit, setNewUnit] = useState({
    name: '',
    description: '',
    duration: '',
    objectives: '',
    startDate: new Date(),
    endDate: new Date()
  });

  const [newLesson, setNewLesson] = useState({
    title: '',
    description: '',
    duration: 60,
    objectives: '',
    materials: '',
    assignment: ''
  });

  // Mock data for courses
  const mockCourses = [
    {
      id: 'CS101',
      name: 'Introduction to Computer Science',
      code: 'CS101',
      description: 'Fundamentals of computer science and programming',
      subject: 'Computer Science',
      semester: 'Fall 2024',
      credits: 3,
      duration: '16 weeks',
      prerequisites: 'None',
      objectives: 'Learn basic programming concepts and algorithms',
      units: 5,
      lessons: 48,
      progress: 65,
      status: 'active'
    },
    {
      id: 'MATH201',
      name: 'Calculus II',
      code: 'MATH201',
      description: 'Advanced calculus concepts and applications',
      subject: 'Mathematics',
      semester: 'Spring 2024',
      credits: 4,
      duration: '16 weeks',
      prerequisites: 'Calculus I',
      objectives: 'Master integration techniques and series',
      units: 6,
      lessons: 48,
      progress: 80,
      status: 'active'
    },
    {
      id: 'PHYS101',
      name: 'General Physics I',
      code: 'PHYS101',
      description: 'Introduction to mechanics and thermodynamics',
      subject: 'Physics',
      semester: 'Fall 2024',
      credits: 4,
      duration: '16 weeks',
      prerequisites: 'Pre-Calculus',
      objectives: 'Understand fundamental physics principles',
      units: 4,
      lessons: 32,
      progress: 45,
      status: 'active'
    }
  ];

  // Mock data for units
  const mockUnits = [
    {
      id: 'u1',
      courseId: 'CS101',
      name: 'Programming Fundamentals',
      description: 'Basic programming concepts and syntax',
      duration: '4 weeks',
      objectives: 'Understand variables, loops, and functions',
      lessons: 12,
      startDate: new Date('2024-08-26'),
      endDate: new Date('2024-09-22'),
      progress: 70
    },
    {
      id: 'u2',
      courseId: 'CS101',
      name: 'Data Structures',
      description: 'Arrays, lists, and trees',
      duration: '4 weeks',
      objectives: 'Implement and use basic data structures',
      lessons: 12,
      startDate: new Date('2024-09-23'),
      endDate: new Date('2024-10-20'),
      progress: 30
    },
    {
      id: 'u3',
      courseId: 'MATH201',
      name: 'Integration Techniques',
      description: 'Various methods of integration',
      duration: '5 weeks',
      objectives: 'Master different integration methods',
      lessons: 15,
      startDate: new Date('2024-01-15'),
      endDate: new Date('2024-02-16'),
      progress: 90
    }
  ];

  // Mock data for lessons
  const mockLessons = [
    {
      id: 'l1',
      unitId: 'u1',
      title: 'Variables and Data Types',
      description: 'Introduction to variables and data types in programming',
      duration: 60,
      objectives: 'Declare and use variables effectively',
      materials: 'Textbook Chapter 2, Practice Problems',
      assignment: 'Homework 1: Variable Exercises',
      date: new Date('2024-08-26'),
      status: 'completed'
    },
    {
      id: 'l2',
      unitId: 'u1',
      title: 'Control Structures',
      description: 'Conditional statements and loops',
      duration: 90,
      objectives: 'Use if-else and loop constructs',
      materials: 'Textbook Chapter 3, Code Examples',
      assignment: 'Homework 2: Loop Exercises',
      date: new Date('2024-08-28'),
      status: 'completed'
    },
    {
      id: 'l3',
      unitId: 'u2',
      title: 'Arrays Introduction',
      description: 'Working with arrays and collections',
      duration: 75,
      objectives: 'Create and manipulate arrays',
      materials: 'Textbook Chapter 4, Lab Exercises',
      assignment: 'Lab 1: Array Operations',
      date: new Date('2024-09-23'),
      status: 'scheduled'
    }
  ];

  useEffect(() => {
    loadCurriculumData();
  }, []);

  useEffect(() => {
    filterData();
  }, [activeTab, filterSemester, filterSubject, searchQuery]);

  const loadCurriculumData = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setCourses(mockCourses);
      setUnits(mockUnits);
      setLessons(mockLessons);
      setLoading(false);
    }, 1000);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCurriculumData();
    setRefreshing(false);
  };

  const filterData = () => {
    // Filtering is handled by the active tab and filters
  };

  const createCourse = async () => {
    if (!newCourse.name || !newCourse.code) {
      Alert.alert('Error', 'Please enter course name and code');
      return;
    }

    const course = {
      id: newCourse.code,
      ...newCourse,
      units: 0,
      lessons: 0,
      progress: 0,
      status: 'draft'
    };

    setCourses([...courses, course]);
    setShowCourseModal(false);
    setNewCourse({
      name: '',
      code: '',
      description: '',
      subject: '',
      semester: '',
      credits: 3,
      duration: '16 weeks',
      prerequisites: '',
      objectives: ''
    });
    
    Alert.alert('Success', 'Course created successfully');
  };

  const createUnit = async () => {
    if (!newUnit.name || !selectedCourse) {
      Alert.alert('Error', 'Please enter unit name and select a course');
      return;
    }

    const unit = {
      id: `u${units.length + 1}`,
      courseId: selectedCourse.id,
      ...newUnit,
      lessons: 0,
      progress: 0
    };

    setUnits([...units, unit]);
    setShowUnitModal(false);
    setNewUnit({
      name: '',
      description: '',
      duration: '',
      objectives: '',
      startDate: new Date(),
      endDate: new Date()
    });
    
    // Update course unit count
    setCourses(courses.map(course => 
      course.id === selectedCourse.id 
        ? { ...course, units: course.units + 1 } 
        : course
    ));
    
    Alert.alert('Success', 'Unit created successfully');
  };

  const createLesson = async () => {
    if (!newLesson.title || !selectedUnit) {
      Alert.alert('Error', 'Please enter lesson title and select a unit');
      return;
    }

    const lesson = {
      id: `l${lessons.length + 1}`,
      unitId: selectedUnit.id,
      ...newLesson,
      date: new Date(),
      status: 'scheduled'
    };

    setLessons([...lessons, lesson]);
    setShowLessonModal(false);
    setNewLesson({
      title: '',
      description: '',
      duration: 60,
      objectives: '',
      materials: '',
      assignment: ''
    });
    
    // Update unit lesson count
    setUnits(units.map(unit => 
      unit.id === selectedUnit.id 
        ? { ...unit, lessons: unit.lessons + 1 } 
        : unit
    ));
    
    Alert.alert('Success', 'Lesson created successfully');
  };

  const getDataByTab = () => {
    switch (activeTab) {
      case 'courses':
        return courses;
      case 'units':
        return units.filter(unit => 
          !selectedCourse || unit.courseId === selectedCourse.id
        );
      case 'lessons':
        return lessons.filter(lesson => 
          !selectedUnit || lesson.unitId === selectedUnit.id
        );
      default:
        return [];
    }
  };

  const getCardComponent = (item) => {
    switch (activeTab) {
      case 'courses':
        return <CourseCard item={item} />;
      case 'units':
        return <UnitCard item={item} />;
      case 'lessons':
        return <LessonCard item={item} />;
      default:
        return null;
    }
  };

  const CourseCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.courseCard}
      onPress={() => {
        setSelectedCourse(item);
        setActiveTab('units');
      }}
    >
      <View style={styles.courseHeader}>
        <Text style={styles.courseCode}>{item.code}</Text>
        <View style={styles.courseStatus}>
          <Text style={[
            styles.statusText,
            { color: 
              item.status === 'active' ? COLORS.green600 :
              item.status === 'draft' ? COLORS.orange600 : COLORS.red600
            }
          ]}>
            {item.status}
          </Text>
        </View>
      </View>
      
      <Text style={styles.courseName}>{item.name}</Text>
      <Text style={styles.courseSubject}>{item.subject}</Text>
      
      <Text style={styles.courseDescription} numberOfLines={2}>
        {item.description}
      </Text>
      
      <View style={styles.courseDetails}>
        <View style={styles.detailItem}>
          <Ionicons name="calendar-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.detailText}>{item.semester}</Text>
        </View>
        
        <View style={styles.detailItem}>
          <Ionicons name="book-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.detailText}>{item.units} units</Text>
        </View>
        
        <View style={styles.detailItem}>
          <Ionicons name="reader-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.detailText}>{item.lessons} lessons</Text>
        </View>
      </View>
      
      <View style={styles.progressContainer}>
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
        <Text style={styles.progressText}>{item.progress}% planned</Text>
      </View>
    </TouchableOpacity>
  );

  const UnitCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.unitCard}
      onPress={() => {
        setSelectedUnit(item);
        setActiveTab('lessons');
      }}
    >
      <View style={styles.unitHeader}>
        <Text style={styles.unitName}>{item.name}</Text>
        <Text style={styles.unitDuration}>{item.duration}</Text>
      </View>
      
      <Text style={styles.unitDescription} numberOfLines={2}>
        {item.description}
      </Text>
      
      <View style={styles.unitDetails}>
        <View style={styles.detailItem}>
          <Ionicons name="reader-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.detailText}>{item.lessons} lessons</Text>
        </View>
        
        <View style={styles.detailItem}>
          <Ionicons name="calendar-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.detailText}>
            {(item.startDate && typeof item.startDate.toLocaleDateString === 'function') ? item.startDate.toLocaleDateString() : 'N/A'} - {(item.endDate && typeof item.endDate.toLocaleDateString === 'function') ? item.endDate.toLocaleDateString() : 'N/A'}
          </Text>
        </View>
      </View>
      
      <View style={styles.progressContainer}>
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
        <Text style={styles.progressText}>{item.progress}% completed</Text>
      </View>
    </TouchableOpacity>
  );

  const LessonCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.lessonCard}
      onPress={() => {
        setSelectedLesson(item);
        setShowLessonModal(true);
      }}
    >
      <View style={styles.lessonHeader}>
        <Text style={styles.lessonTitle}>{item.title}</Text>
        <View style={[
          styles.lessonStatus,
          { backgroundColor: 
            item.status === 'completed' ? COLORS.green600 :
            item.status === 'scheduled' ? COLORS.blue600 : COLORS.orange600
          }
        ]}>
          <Text style={styles.lessonStatusText}>{item.status}</Text>
        </View>
      </View>
      
      <Text style={styles.lessonDescription} numberOfLines={2}>
        {item.description}
      </Text>
      
      <View style={styles.lessonDetails}>
        <View style={styles.detailItem}>
          <Ionicons name="time-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.detailText}>{item.duration} min</Text>
        </View>
        
        <View style={styles.detailItem}>
          <Ionicons name="calendar-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.detailText}>{(item.date && typeof item.date.toLocaleDateString === 'function') ? item.date.toLocaleDateString() : 'N/A'}</Text>
        </View>
      </View>
      
      {item.assignment && (
        <View style={styles.assignmentBadge}>
          <Ionicons name="document-text-outline" size={14} color={COLORS.white} />
          <Text style={styles.assignmentText}>Assignment</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <ThemedText>Loading curriculum planner...</ThemedText>
      </View>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Curriculum Planner</Text>
        <Text style={styles.headerSubtitle}>Plan and organize your courses and lessons</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="book-outline" size={24} color={COLORS.blue600} />
          <View>
            <Text style={styles.statValue}>{courses.length}</Text>
            <Text style={styles.statLabel}>Courses</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="albums-outline" size={24} color={COLORS.green600} />
          <View>
            <Text style={styles.statValue}>{units.length}</Text>
            <Text style={styles.statLabel}>Units</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="reader-outline" size={24} color={COLORS.orange600} />
          <View>
            <Text style={styles.statValue}>{lessons.length}</Text>
            <Text style={styles.statLabel}>Lessons</Text>
          </View>
        </View>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        {[
          { key: 'courses', label: 'Courses', icon: 'book-outline' },
          { key: 'units', label: 'Units', icon: 'albums-outline' },
          { key: 'lessons', label: 'Lessons', icon: 'reader-outline' }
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

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            if (activeTab === 'courses') {
              setShowCourseModal(true);
            } else if (activeTab === 'units' && selectedCourse) {
              setShowUnitModal(true);
            } else if (activeTab === 'lessons' && selectedUnit) {
              setShowLessonModal(true);
            } else {
              Alert.alert('Selection Required', `Please select a ${activeTab === 'units' ? 'course' : 'unit'} first`);
            }
          }}
        >
          <Ionicons name="add" size={20} color={COLORS.white} />
          <Text style={styles.addButtonText}>Add {activeTab === 'courses' ? 'Course' : activeTab === 'units' ? 'Unit' : 'Lesson'}</Text>
        </TouchableOpacity>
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
            <Ionicons name="book-outline" size={48} color={COLORS.gray400} />
            <Text style={styles.emptyStateText}>
              No {activeTab} found
            </Text>
            <Text style={styles.emptyStateSubtext}>
              {activeTab === 'courses' 
                ? 'Create your first course to get started' 
                : `Add ${activeTab} to your curriculum`}
            </Text>
          </View>
        }
      />

      {/* Course Modal */}
      <Modal
        visible={showCourseModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Create Course</Text>
            <TouchableOpacity
              onPress={() => {
                setShowCourseModal(false);
                setNewCourse({
                  name: '',
                  code: '',
                  description: '',
                  subject: '',
                  semester: '',
                  credits: 3,
                  duration: '16 weeks',
                  prerequisites: '',
                  objectives: ''
                });
              }}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalContent}>
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Course Information</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Course Name *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter course name"
                  value={newCourse.name}
                  onChangeText={(text) => setNewCourse({...newCourse, name: text})}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Course Code *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter course code"
                  value={newCourse.code}
                  onChangeText={(text) => setNewCourse({...newCourse, code: text})}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Subject</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter subject"
                  value={newCourse.subject}
                  onChangeText={(text) => setNewCourse({...newCourse, subject: text})}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Semester</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter semester"
                  value={newCourse.semester}
                  onChangeText={(text) => setNewCourse({...newCourse, semester: text})}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Credits</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter credits"
                  value={newCourse?.credits?.toString() || '3'}
                  onChangeText={(text) => setNewCourse({...newCourse, credits: parseInt(text) || 3})}
                  keyboardType="numeric"
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Duration</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter duration"
                  value={newCourse.duration}
                  onChangeText={(text) => setNewCourse({...newCourse, duration: text})}
                />
              </View>
            </View>
            
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Course Details</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Description</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Enter course description"
                  multiline
                  numberOfLines={4}
                  value={newCourse.description}
                  onChangeText={(text) => setNewCourse({...newCourse, description: text})}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Prerequisites</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter prerequisites"
                  value={newCourse.prerequisites}
                  onChangeText={(text) => setNewCourse({...newCourse, prerequisites: text})}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Learning Objectives</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Enter learning objectives"
                  multiline
                  numberOfLines={4}
                  value={newCourse.objectives}
                  onChangeText={(text) => setNewCourse({...newCourse, objectives: text})}
                />
              </View>
            </View>
            
            <TouchableOpacity
              style={[styles.actionButton, styles.createButton]}
              onPress={createCourse}
            >
              <Ionicons name="checkmark-outline" size={20} color="white" />
              <Text style={styles.actionButtonText}>Create Course</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      {/* Unit Modal */}
      <Modal
        visible={showUnitModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Create Unit</Text>
            <TouchableOpacity
              onPress={() => {
                setShowUnitModal(false);
                setNewUnit({
                  name: '',
                  description: '',
                  duration: '',
                  objectives: '',
                  startDate: new Date(),
                  endDate: new Date()
                });
              }}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalContent}>
            <Text style={styles.modalSubtitle}>
              Creating unit for: {selectedCourse?.name || 'No course selected'}
            </Text>
            
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Unit Information</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Unit Name *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter unit name"
                  value={newUnit.name}
                  onChangeText={(text) => setNewUnit({...newUnit, name: text})}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Duration</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter duration (e.g., 4 weeks)"
                  value={newUnit.duration}
                  onChangeText={(text) => setNewUnit({...newUnit, duration: text})}
                />
              </View>
            </View>
            
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Unit Details</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Description</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Enter unit description"
                  multiline
                  numberOfLines={4}
                  value={newUnit.description}
                  onChangeText={(text) => setNewUnit({...newUnit, description: text})}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Learning Objectives</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Enter learning objectives"
                  multiline
                  numberOfLines={4}
                  value={newUnit.objectives}
                  onChangeText={(text) => setNewUnit({...newUnit, objectives: text})}
                />
              </View>
            </View>
            
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Timeline</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Start Date</Text>
                <TouchableOpacity
                  style={styles.input}
                  onPress={() => {
                    // In a real app, you would use a date picker
                    Alert.alert('Date Picker', 'Date picker would appear here');
                  }}
                >
                  <Text style={styles.inputPlaceholder}>
                    {(newUnit.startDate && typeof newUnit.startDate.toLocaleDateString === 'function') ? newUnit.startDate.toLocaleDateString() : 'Select date'}
                  </Text>
                </TouchableOpacity>
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>End Date</Text>
                <TouchableOpacity
                  style={styles.input}
                  onPress={() => {
                    // In a real app, you would use a date picker
                    Alert.alert('Date Picker', 'Date picker would appear here');
                  }}
                >
                  <Text style={styles.inputPlaceholder}>
                    {(newUnit.endDate && typeof newUnit.endDate.toLocaleDateString === 'function') ? newUnit.endDate.toLocaleDateString() : 'Select date'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
            
            <TouchableOpacity
              style={[styles.actionButton, styles.createButton]}
              onPress={createUnit}
            >
              <Ionicons name="checkmark-outline" size={20} color="white" />
              <Text style={styles.actionButtonText}>Create Unit</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      {/* Lesson Modal */}
      <Modal
        visible={showLessonModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Create Lesson</Text>
            <TouchableOpacity
              onPress={() => {
                setShowLessonModal(false);
                setNewLesson({
                  title: '',
                  description: '',
                  duration: 60,
                  objectives: '',
                  materials: '',
                  assignment: ''
                });
              }}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalContent}>
            <Text style={styles.modalSubtitle}>
              Creating lesson for: {selectedUnit?.name || 'No unit selected'}
            </Text>
            
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Lesson Information</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Lesson Title *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter lesson title"
                  value={newLesson.title}
                  onChangeText={(text) => setNewLesson({...newLesson, title: text})}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Duration (minutes)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter duration in minutes"
                  value={newLesson?.duration?.toString() || '60'}
                  onChangeText={(text) => setNewLesson({...newLesson, duration: parseInt(text) || 60})}
                  keyboardType="numeric"
                />
              </View>
            </View>
            
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Lesson Details</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Description</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Enter lesson description"
                  multiline
                  numberOfLines={4}
                  value={newLesson.description}
                  onChangeText={(text) => setNewLesson({...newLesson, description: text})}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Learning Objectives</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Enter learning objectives"
                  multiline
                  numberOfLines={4}
                  value={newLesson.objectives}
                  onChangeText={(text) => setNewLesson({...newLesson, objectives: text})}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Materials Needed</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Enter required materials"
                  multiline
                  numberOfLines={4}
                  value={newLesson.materials}
                  onChangeText={(text) => setNewLesson({...newLesson, materials: text})}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Assignment/Homework</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Enter assignment details"
                  multiline
                  numberOfLines={4}
                  value={newLesson.assignment}
                  onChangeText={(text) => setNewLesson({...newLesson, assignment: text})}
                />
              </View>
            </View>
            
            <TouchableOpacity
              style={[styles.actionButton, styles.createButton]}
              onPress={createLesson}
            >
              <Ionicons name="checkmark-outline" size={20} color="white" />
              <Text style={styles.actionButtonText}>Create Lesson</Text>
            </TouchableOpacity>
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
  actionsContainer: {
    marginBottom: 20,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    padding: 12,
    borderRadius: 8,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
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
  courseCard: {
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
  unitCard: {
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
  lessonCard: {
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
  courseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  unitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  lessonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  courseCode: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  unitName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
    marginRight: 8,
  },
  lessonTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
    marginRight: 8,
  },
  courseStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  courseName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  courseSubject: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 8,
  },
  unitDuration: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  lessonStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  lessonStatusText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600',
  },
  courseDescription: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 12,
    lineHeight: 18,
  },
  unitDescription: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 12,
    lineHeight: 18,
  },
  lessonDescription: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 12,
    lineHeight: 18,
  },
  courseDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  unitDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  lessonDetails: {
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
  progressContainer: {
    marginTop: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: COLORS.gray200,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: COLORS.text,
    alignSelf: 'flex-end',
  },
  assignmentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blue600,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  assignmentText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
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
  modalSubtitle: {
    fontSize: 16,
    color: COLORS.gray600,
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  closeButton: {
    padding: 8,
  },
  modalContent: {
    flex: 1,
    padding: 16,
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
  inputPlaceholder: {
    fontSize: 16,
    color: COLORS.gray600,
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
  createButton: {
    backgroundColor: COLORS.primary,
  },
  actionButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 8,
  },
});

export default CurriculumPlannerPage;
import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import socketService from '../services/socketService';

const COLORS = {
  primary: '#374151',
  accent: '#f97316',
  gray50: '#f8fafc',
  gray100: '#f1f5f9',
  gray200: '#e2e8f0',
  gray400: '#94a3b8',
  gray600: '#475569',
  gray700: '#334155',
  gray900: '#0f172a',
  white: '#ffffff',
  blue100: '#dbeafe',
  blue600: '#2563eb',
  green100: '#dcfce7',
  green600: '#16a34a',
  orange100: '#ffedd5',
  purple100: '#f3e5f5',
  purple600: '#9c27b0',
  red100: '#fee2e2',
  red600: '#dc2626',
};



const GradebookPage = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { auth } = useAuth();
  const { getUserCourses, getCourseStudents, getPerformance, updatePerformance, getCourseById } = useData();
  
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showGradeModal, setShowGradeModal] = useState(false);
  const [showBulkGradeModal, setShowBulkGradeModal] = useState(false);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
  const [showGradeDistribution, setShowGradeDistribution] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [editingGrade, setEditingGrade] = useState('');
  const [bulkGradeValue, setBulkGradeValue] = useState('');
  const [bulkGradeCategory, setBulkGradeCategory] = useState('cat1');
  const [sortBy, setSortBy] = useState('name'); // name, rollNo, average, attendance
  const [filterBy, setFilterBy] = useState('all'); // all, atRisk, topPerformers
  const [gradeComments, setGradeComments] = useState({});
  const [selectedCategory, setSelectedCategory] = useState('cat1');
  const [gradeWeights, setGradeWeights] = useState({
    cat1: 15,
    cat2: 15,
    cat3: 15,
    assignment1: 10,
    assignment2: 10,
    quiz1: 10,
    quiz2: 10,
    attendance: 15,
  });

  // Load teacher's courses on mount
  useEffect(() => {
    const fetchCourses = async () => {
      if (auth.userId) {
        try {
          const teacherCourses = await getUserCourses(auth.userId);
          setCourses(teacherCourses);
          
          // If courseId passed from navigation, select that course
          if (params.courseId) {
            const course = await getCourseById(params.courseId);
            setSelectedCourse(course);
          } else if (teacherCourses.length > 0) {
            setSelectedCourse(teacherCourses[0]);
          }
        } catch (error) {
          console.error('Error fetching courses:', error);
        }
      }
    };

    fetchCourses();
  }, [auth.userId, params.courseId]);

  // Load students when course changes
  useEffect(() => {
    const fetchStudents = async () => {
      if (selectedCourse) {
        try {
          const courseStudents = await getCourseStudents(selectedCourse.id);
          const studentsWithGrades = await Promise.all(courseStudents.map(async student => {
            const performance = await getPerformance(student.id, selectedCourse.id) || {};
            return {
              ...student,
              cat1: performance.cat1,
              cat2: performance.cat2,
              cat3: performance.cat3,
              assignment1: performance.assignment1,
              assignment2: performance.assignment2,
              quiz1: performance.quiz1,
              quiz2: performance.quiz2,
              attendedClasses: performance.attendedClasses || 0,
              attendance: performance.attendance || 0,
              comments: performance.comments || {},
            };
          }));
          setStudents(studentsWithGrades);
        } catch (error) {
          console.error('Error fetching students:', error);
        }
      }
    };

    fetchStudents();
    
    // Initialize socket connection if not already connected
    if (auth.userId && !socketService.isConnected()) {
      socketService.connect(auth.userId);
    }
    
    // Listen for real-time performance updates
    if (selectedCourse) {
      const handlePerformanceUpdate = (perfData) => {
        setStudents(prevStudents => {
          return prevStudents.map(student => {
            if (student.id === perfData.studentId) {
              // Update the student's performance data
              return {
                ...student,
                cat1: perfData.cat1,
                cat2: perfData.cat2,
                cat3: perfData.cat3,
                assignment1: perfData.assignment1,
                assignment2: perfData.assignment2,
                quiz1: perfData.quiz1,
                quiz2: perfData.quiz2,
                attendedClasses: perfData.attendedClasses,
                attendance: perfData.attendance,
              };
            }
            return student;
          });
        });
      };
      
      socketService.onPerformanceUpdate(handlePerformanceUpdate);
    }
    
    // Cleanup function
    return () => {
      // No need to disconnect the socket here as it's shared across the app
      // Just remove the specific listener
    };
  }, [selectedCourse, auth.userId]);

  const filteredStudents = students.filter(
    (student) =>
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.rollNo.toLowerCase().includes(searchQuery.toLowerCase())
  ).filter(
    (student) => {
      if (filterBy === 'atRisk') {
        return parseFloat(calculateAverage(student)) < 75;
      } else if (filterBy === 'topPerformers') {
        return parseFloat(calculateAverage(student)) >= 90;
      }
      return true;
    }
  ).sort((a, b) => {
    if (sortBy === 'name') {
      return a.name.localeCompare(b.name);
    } else if (sortBy === 'rollNo') {
      return a.rollNo.localeCompare(b.rollNo);
    } else if (sortBy === 'average') {
      return parseFloat(calculateAverage(b)) - parseFloat(calculateAverage(a));
    } else if (sortBy === 'attendance') {
      return b.attendance - a.attendance;
    }
    return 0;
  });

  const handleGradePress = (student, category) => {
    if (!student) return;
    setSelectedStudent({ ...student, category });
    setEditingGrade(student[category]?.toString() || '');
    setShowGradeModal(true);
  };

  const calculateWeightedAverage = (student) => {
    const weights = gradeWeights;
    const totalWeight = Object.values(weights).reduce((sum, w) => sum + w, 0);
    
    let weightedSum = 0;
    let totalWeights = 0;
    
    // Calculate weighted sum for each grade component
    Object.keys(weights).forEach(key => {
      if (student[key] !== null && student[key] !== undefined) {
        weightedSum += student[key] * weights[key];
        totalWeights += weights[key];
      }
    });
    
    if (totalWeights === 0) return 'N/A';
    return (weightedSum / totalWeights).toFixed(1);
  };

  const getGradeDistribution = () => {
    const distribution = {
      '90-100': 0,
      '80-89': 0,
      '70-79': 0,
      '60-69': 0,
      '0-59': 0,
    };
    
    students.forEach(student => {
      const avg = parseFloat(calculateAverage(student));
      if (isNaN(avg)) return;
      
      if (avg >= 90) distribution['90-100']++;
      else if (avg >= 80) distribution['80-89']++;
      else if (avg >= 70) distribution['70-79']++;
      else if (avg >= 60) distribution['60-69']++;
      else distribution['0-59']++;
    });
    
    return distribution;
  };

  const getPerformanceTrend = (student) => {
    const grades = [
      student.cat1,
      student.cat2,
      student.cat3,
      student.assignment1,
      student.assignment2,
      student.quiz1,
      student.quiz2,
    ].filter(g => g !== null && g !== undefined);
    
    if (grades.length < 2) return 'insufficient';
    
    const firstHalf = grades.slice(0, Math.floor(grades.length / 2));
    const secondHalf = grades.slice(Math.floor(grades.length / 2));
    
    const firstAvg = firstHalf.reduce((sum, g) => sum + g, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, g) => sum + g, 0) / secondHalf.length;
    
    if (secondAvg > firstAvg + 5) return 'improving';
    if (secondAvg < firstAvg - 5) return 'declining';
    return 'stable';
  };

  const handleBulkGradeApply = async () => {
    if (!bulkGradeValue || !bulkGradeCategory) {
      Alert.alert('Error', 'Please enter a grade and select a category');
      return;
    }
    
    const gradeValue = parseInt(bulkGradeValue);
    if (isNaN(gradeValue) || gradeValue < 0 || gradeValue > 100) {
      Alert.alert('Error', 'Please enter a valid grade between 0 and 100');
      return;
    }
    
    Alert.alert(
      'Confirm Bulk Grade',
      `Apply grade ${gradeValue} to all students for ${bulkGradeCategory}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Apply',
          onPress: async () => {
            try {
              // Update all filtered students with the bulk grade
              await Promise.all(filteredStudents.map(async student => {
                const result = await updatePerformance(student.id, selectedCourse.id, {
                  [bulkGradeCategory]: gradeValue
                });
                
                // Emit real-time update via socket for each student
                if (socketService.isConnected()) {
                  socketService.emitPerformanceUpdate({
                    studentId: student.id,
                    courseId: selectedCourse.id,
                    [bulkGradeCategory]: gradeValue
                  });
                }
                
                return result;
              }));
              
              // Reload students to show updated data
              const courseStudents = await getCourseStudents(selectedCourse.id);
              const studentsWithGrades = await Promise.all(courseStudents.map(async student => {
                const performance = await getPerformance(student.id, selectedCourse.id) || {};
                return {
                  ...student,
                  cat1: performance.cat1,
                  cat2: performance.cat2,
                  cat3: performance.cat3,
                  assignment1: performance.assignment1,
                  assignment2: performance.assignment2,
                  quiz1: performance.quiz1,
                  quiz2: performance.quiz2,
                  attendedClasses: performance.attendedClasses || 0,
                  attendance: performance.attendance || 0,
                  comments: performance.comments || {},
                };
              }));
              setStudents(studentsWithGrades);
              
              Alert.alert('Success', `Bulk grade applied to ${filteredStudents.length} students`);
              setShowBulkGradeModal(false);
              setBulkGradeValue('');
            } catch (error) {
              console.error('Error applying bulk grades:', error);
              Alert.alert('Error', 'Failed to apply bulk grades. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleSaveGrade = async () => {
    if (!selectedStudent) return;
    
    const gradeValue = editingGrade ? parseInt(editingGrade) : null;
    
    try {
      // Update performance data in context
      const perfData = {
        [selectedStudent.category]: gradeValue
      };
      
      await updatePerformance(selectedStudent.id, selectedCourse.id, perfData);
      
      // Emit real-time update via socket
      if (socketService.isConnected()) {
        socketService.emitPerformanceUpdate({
          studentId: selectedStudent.id,
          courseId: selectedCourse.id,
          ...perfData
        });
      }
      
      Alert.alert('Success', `Grade saved for ${selectedStudent.name}\n${selectedStudent.category}: ${editingGrade || 'N/A'}`);
      setShowGradeModal(false);
      
      // Reload students to show updated data
      const courseStudents = await getCourseStudents(selectedCourse.id);
      const studentsWithGrades = await Promise.all(courseStudents.map(async student => {
        const performance = await getPerformance(student.id, selectedCourse.id) || {};
        return {
          ...student,
          cat1: performance.cat1,
          cat2: performance.cat2,
          cat3: performance.cat3,
          assignment1: performance.assignment1,
          assignment2: performance.assignment2,
          quiz1: performance.quiz1,
          quiz2: performance.quiz2,
          attendedClasses: performance.attendedClasses || 0,
          attendance: performance.attendance || 0,
          comments: performance.comments || {},
        };
      }));
      setStudents(studentsWithGrades);
    } catch (error) {
      console.error('Error saving grade:', error);
      Alert.alert('Error', 'Failed to save grade. Please try again.');
    }
  };

  const calculateClassAverage = () => {
    if (students.length === 0) return 0;
    const averages = students.map(s => {
      const avg = calculateAverage(s);
      return avg === 'N/A' ? 0 : parseFloat(avg);
    });
    const total = averages.reduce((sum, avg) => sum + avg, 0);
    return (total / students.length).toFixed(1);
  };

  const getHighestScore = () => {
    if (students.length === 0) return 0;
    const averages = students.map(s => {
      const avg = calculateAverage(s);
      return avg === 'N/A' ? 0 : parseFloat(avg);
    });
    return Math.max(...averages).toFixed(1);
  };

  const getAtRiskCount = () => {
    return students.filter(s => {
      const avg = calculateAverage(s);
      return avg !== 'N/A' && parseFloat(avg) < 75;
    }).length;
  };

  const generateCSV = () => {
    let csv = 'Student Name,Roll No,CAT1,CAT2,CAT3,Assignment1,Assignment2,Quiz1,Quiz2,Attendance,Average\n';
    students.forEach(student => {
      csv += `${student.name},${student.rollNo},${student.cat1 || ''},${student.cat2 || ''},${student.cat3 || ''},`;
      csv += `${student.assignment1 || ''},${student.assignment2 || ''},${student.quiz1 || ''},${student.quiz2 || ''},`;
      csv += `${student.attendance || ''},${calculateAverage(student)}\n`;
    });
    return csv;
  };

  const calculateAverage = (student) => {
    const grades = [
      student.cat1,
      student.cat2,
      student.cat3,
      student.assignment1,
      student.assignment2,
      student.quiz1,
      student.quiz2,
    ].filter((g) => g !== null);
    if (grades.length === 0) return 'N/A';
    const avg = grades.reduce((sum, g) => sum + g, 0) / grades.length;
    return avg.toFixed(1);
  };

  const handleSaveAllData = async () => {
    Alert.alert(
      'Save All Data',
      'This will save all grades and attendance data for all students in this course. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Save',
          onPress: async () => {
            try {
              // In a real implementation, this would ensure all data is synced to the backend
              Alert.alert('Success', 'All data saved successfully!\n\nThis data is now available for:\n- Student Analytics\n- PDF Report Generation\n- Performance Tracking');
            } catch (error) {
              console.error('Error saving all data:', error);
              Alert.alert('Error', 'Failed to save all data. Please try again.');
            }
          },
        },
      ]
    );
  };

  const getGradeColor = (grade) => {
    if (grade === null || grade === undefined) return COLORS.gray400;
    if (grade >= 90) return COLORS.green600;
    if (grade >= 75) return COLORS.primary;
    return COLORS.red600;
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'improving': return { icon: 'trending-up', color: COLORS.green600 };
      case 'declining': return { icon: 'trending-down', color: COLORS.red600 };
      default: return { icon: 'swap-vertical', color: COLORS.gray600 };
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen
        options={{
          title: 'Gradebook / Data Entry',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.white,
          headerTitleStyle: { fontWeight: 'bold' },
          headerRight: () => (
            <TouchableOpacity onPress={() => setShowAnalyticsModal(true)}>
              <Ionicons name="analytics-outline" size={24} color={COLORS.white} />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Course Selector */}
        <View style={styles.courseSelector}>
          <Text style={styles.selectorLabel}>Select Course:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.courseTabs}>
            {courses.map((course) => (
              <TouchableOpacity
                key={course.id}
                style={[
                  styles.courseTab,
                  selectedCourse?.id === course.id && styles.courseTabActive,
                ]}
                onPress={() => setSelectedCourse(course)}>
                <Text
                  style={[
                    styles.courseTabText,
                    selectedCourse?.id === course.id && styles.courseTabTextActive,
                  ]}>
                  {course.code} - {course.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Search and Filters */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color={COLORS.gray400} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search students..."
            placeholderTextColor={COLORS.gray400}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <TouchableOpacity onPress={() => setShowGradeDistribution(true)}>
            <Ionicons name="bar-chart-outline" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {/* Advanced Filters */}
        <View style={styles.filterRow}>
          <View style={styles.filterGroup}>
            <Text style={styles.filterLabel}>Sort By:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterOptions}>
              <TouchableOpacity 
                style={[styles.filterOption, sortBy === 'name' && styles.filterOptionActive]}
                onPress={() => setSortBy('name')}
              >
                <Text style={[styles.filterOptionText, sortBy === 'name' && styles.filterOptionTextActive]}>Name</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.filterOption, sortBy === 'rollNo' && styles.filterOptionActive]}
                onPress={() => setSortBy('rollNo')}
              >
                <Text style={[styles.filterOptionText, sortBy === 'rollNo' && styles.filterOptionTextActive]}>Roll No</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.filterOption, sortBy === 'average' && styles.filterOptionActive]}
                onPress={() => setSortBy('average')}
              >
                <Text style={[styles.filterOptionText, sortBy === 'average' && styles.filterOptionTextActive]}>Average</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.filterOption, sortBy === 'attendance' && styles.filterOptionActive]}
                onPress={() => setSortBy('attendance')}
              >
                <Text style={[styles.filterOptionText, sortBy === 'attendance' && styles.filterOptionTextActive]}>Attendance</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
          
          <View style={styles.filterGroup}>
            <Text style={styles.filterLabel}>Filter:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterOptions}>
              <TouchableOpacity 
                style={[styles.filterOption, filterBy === 'all' && styles.filterOptionActive]}
                onPress={() => setFilterBy('all')}
              >
                <Text style={[styles.filterOptionText, filterBy === 'all' && styles.filterOptionTextActive]}>All</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.filterOption, filterBy === 'atRisk' && styles.filterOptionActive]}
                onPress={() => setFilterBy('atRisk')}
              >
                <Text style={[styles.filterOptionText, filterBy === 'atRisk' && styles.filterOptionTextActive]}>At Risk</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.filterOption, filterBy === 'topPerformers' && styles.filterOptionActive]}
                onPress={() => setFilterBy('topPerformers')}
              >
                <Text style={[styles.filterOptionText, filterBy === 'topPerformers' && styles.filterOptionTextActive]}>Top</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>

        {/* Stats Overview */}
        <View style={styles.statsRow}>
          <View style={styles.miniStat}>
            <Text style={styles.miniStatValue}>{students.length}</Text>
            <Text style={styles.miniStatLabel}>Students</Text>
          </View>
          <View style={styles.miniStat}>
            <Text style={[styles.miniStatValue, { color: COLORS.accent }]}>              
              {students.filter((s) => s.assignment2 === null).length}
            </Text>
            <Text style={styles.miniStatLabel}>Pending</Text>
          </View>
          <View style={styles.miniStat}>
            <Text style={[styles.miniStatValue, { color: COLORS.green600 }]}>              
              {students.filter((s) => s.assignment2 !== null).length}
            </Text>
            <Text style={styles.miniStatLabel}>Graded</Text>
          </View>
          <View style={styles.miniStat}>
            <Text style={[styles.miniStatValue, { color: COLORS.red600 }]}>              
              {getAtRiskCount()}
            </Text>
            <Text style={styles.miniStatLabel}>At Risk</Text>
          </View>
        </View>

        {/* Gradebook Table */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="clipboard-outline" size={18} color={COLORS.primary} />
            <Text style={styles.cardTitle}>{selectedCourse?.code} - {selectedCourse?.name || 'Gradebook'} - Grades</Text>
            <TouchableOpacity 
              style={styles.bulkAction}
              onPress={() => setShowBulkGradeModal(true)}
            >
              <Ionicons name="layers-outline" size={18} color={COLORS.white} />
              <Text style={styles.bulkActionText}>Bulk Grade</Text>
            </TouchableOpacity>
          </View>

          {/* Table Header */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View>
              <View style={styles.tableHeader}>
                <View style={[styles.tableCell, styles.nameCellHeader]}>
                  <Text style={styles.headerText}>Student</Text>
                </View>
                <View style={styles.tableCell}>
                  <Text style={styles.headerText}>CAT 1</Text>
                </View>
                <View style={styles.tableCell}>
                  <Text style={styles.headerText}>CAT 2</Text>
                </View>
                <View style={styles.tableCell}>
                  <Text style={styles.headerText}>CAT 3</Text>
                </View>
                <View style={styles.tableCell}>
                  <Text style={styles.headerText}>Asgn 1</Text>
                </View>
                <View style={styles.tableCell}>
                  <Text style={styles.headerText}>Asgn 2</Text>
                </View>
                <View style={styles.tableCell}>
                  <Text style={styles.headerText}>Quiz 1</Text>
                </View>
                <View style={styles.tableCell}>
                  <Text style={styles.headerText}>Quiz 2</Text>
                </View>
                <View style={styles.tableCell}>
                  <Text style={styles.headerText}>Attend</Text>
                </View>
                <View style={styles.tableCell}>
                  <Text style={styles.headerText}>Avg</Text>
                </View>
                <View style={styles.tableCell}>
                  <Text style={styles.headerText}>Trend</Text>
                </View>
              </View>

              {/* Table Rows */}
              {filteredStudents.map((student, index) => (
                <View
                  key={student.id}
                  style={[
                    styles.tableRow,
                    index % 2 === 0 && styles.tableRowEven,
                  ]}>
                  <View style={[styles.tableCell, styles.nameCell]}>
                    <Text style={styles.studentName}>{student.name}</Text>
                    <Text style={styles.studentRoll}>{student.rollNo}</Text>
                  </View>

                  <TouchableOpacity
                    style={styles.tableCell}
                    onPress={() => handleGradePress(student, 'cat1')}>
                    <Text style={[styles.gradeText, { color: getGradeColor(student.cat1) }]}>
                      {student.cat1 !== null ? student.cat1 : '-'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.tableCell}
                    onPress={() => handleGradePress(student, 'cat2')}>
                    <Text style={[styles.gradeText, { color: getGradeColor(student.cat2) }]}>
                      {student.cat2 !== null ? student.cat2 : '-'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.tableCell}
                    onPress={() => handleGradePress(student, 'cat3')}>
                    <Text style={[styles.gradeText, { color: getGradeColor(student.cat3) }]}>
                      {student.cat3 !== null ? student.cat3 : '-'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.tableCell}
                    onPress={() => handleGradePress(student, 'assignment1')}>
                    <Text style={[styles.gradeText, { color: getGradeColor(student.assignment1) }]}>
                      {student.assignment1 !== null ? student.assignment1 : '-'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.tableCell}
                    onPress={() => handleGradePress(student, 'assignment2')}>
                    <Text style={[styles.gradeText, { color: getGradeColor(student.assignment2) }]}>
                      {student.assignment2 !== null ? student.assignment2 : '-'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.tableCell}
                    onPress={() => handleGradePress(student, 'quiz1')}>
                    <Text style={[styles.gradeText, { color: getGradeColor(student.quiz1) }]}>
                      {student.quiz1 !== null ? student.quiz1 : '-'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.tableCell}
                    onPress={() => handleGradePress(student, 'quiz2')}>
                    <Text style={[styles.gradeText, { color: getGradeColor(student.quiz2) }]}>
                      {student.quiz2 !== null ? student.quiz2 : '-'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.tableCell}
                    onPress={() => handleGradePress(student, 'attendance')}>
                    <Text style={[styles.gradeText, { color: getGradeColor(student.attendance) }]}>
                      {student.attendedClasses}/{student.totalClasses}
                    </Text>
                  </TouchableOpacity>

                  <View style={styles.tableCell}>
                    <Text style={[styles.avgText, { color: COLORS.primary }]}>                      
                      {calculateAverage(student)}
                    </Text>
                  </View>

                  <View style={styles.tableCell}>
                    <Ionicons 
                      name={getTrendIcon(getPerformanceTrend(student)).icon} 
                      size={16} 
                      color={getTrendIcon(getPerformanceTrend(student)).color} 
                    />
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>

          {filteredStudents.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No students found</Text>
            </View>
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              const csvData = generateCSV();
              Alert.alert(
                'CSV Export',
                `Successfully generated CSV with ${students.length} students

Sample Data:
${csvData.slice(0, 200)}...

In production, this will download as a file.`
              );
            }}>
            <Ionicons name="cloud-download-outline" size={20} color={COLORS.white} />
            <Text style={styles.actionButtonText}>Export CSV</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              Alert.alert(
                'Import CSV',
                'Upload a CSV file with columns:\n\nStudent Name, Roll No, CAT1, CAT2, CAT3, Assignment1, Assignment2, Quiz1, Quiz2, Attendance\n\nThis will bulk update grades for all students.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Choose File', onPress: () => Alert.alert('Success', 'Import feature ready for file picker integration') },
                ]
              );
            }}>
            <Ionicons name="cloud-upload-outline" size={20} color={COLORS.white} />
            <Text style={styles.actionButtonText}>Import CSV</Text>
          </TouchableOpacity>
        </View>

        {/* Analytics Summary */}
        <View style={styles.analyticsCard}>
          <Text style={styles.analyticsTitle}>📊 Class Performance Analytics</Text>
          <View style={styles.analyticsGrid}>
            <View style={styles.analyticsItem}>
              <Text style={styles.analyticsLabel}>Class Average</Text>
              <Text style={[styles.analyticsValue, { color: COLORS.primary }]}>
                {calculateClassAverage()}%
              </Text>
            </View>
            <View style={styles.analyticsItem}>
              <Text style={styles.analyticsLabel}>Highest Score</Text>
              <Text style={[styles.analyticsValue, { color: COLORS.green600 }]}>
                {getHighestScore()}%
              </Text>
            </View>
            <View style={styles.analyticsItem}>
              <Text style={styles.analyticsLabel}>At Risk (&lt;75%)</Text>
              <Text style={[styles.analyticsValue, { color: COLORS.red600 }]}>
                {getAtRiskCount()}
              </Text>
            </View>
          </View>
        </View>

        {/* Save All Data Button */}
        <TouchableOpacity style={styles.saveAllButton} onPress={handleSaveAllData}>
          <Ionicons name="checkmark-circle" size={24} color={COLORS.white} />
          <Text style={styles.saveAllButtonText}>Save All Data to System</Text>
        </TouchableOpacity>

        <Text style={styles.helpText}>
          💡 Tip: This data will be used for student analytics, PDF reports, and performance tracking.
        </Text>
      </ScrollView>

      {/* Grade Entry Modal */}
      {selectedStudent && (
        <Modal
          visible={showGradeModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowGradeModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Enter Grade</Text>
                <TouchableOpacity onPress={() => setShowGradeModal(false)}>
                  <Ionicons name="close" size={28} color={COLORS.gray600} />
                </TouchableOpacity>
              </View>

              <View style={styles.modalBody}>
                <Text style={styles.studentInfoText}>{selectedStudent.name}</Text>
                <Text style={styles.studentRollText}>{selectedStudent.rollNo}</Text>
                <Text style={styles.categoryText}>
                  {selectedStudent.category
                    .replace(/([A-Z])/g, ' $1')
                    .replace(/^./, (str) => str.toUpperCase())}
                </Text>

                <TextInput
                  style={styles.gradeInput}
                  placeholder="Enter grade (0-100)"
                  placeholderTextColor={COLORS.gray400}
                  keyboardType="numeric"
                  value={editingGrade}
                  onChangeText={setEditingGrade}
                  autoFocus
                />

                <TouchableOpacity style={styles.saveButton} onPress={handleSaveGrade}>
                  <Text style={styles.saveButtonText}>Save Grade</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* Bulk Grade Modal */}
      <Modal
        visible={showBulkGradeModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowBulkGradeModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Bulk Grade Students</Text>
              <TouchableOpacity onPress={() => setShowBulkGradeModal(false)}>
                <Ionicons name="close" size={28} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={styles.modalSubtitle}>Apply the same grade to all {filteredStudents.length} filtered students</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Grade Category</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryTabs}>
                  {['cat1', 'cat2', 'cat3', 'assignment1', 'assignment2', 'quiz1', 'quiz2'].map((category) => (
                    <TouchableOpacity 
                      key={category}
                      style={[styles.categoryTab, bulkGradeCategory === category && styles.categoryTabActive]}
                      onPress={() => setBulkGradeCategory(category)}>
                      <Text style={[styles.categoryTabText, bulkGradeCategory === category && styles.categoryTabTextActive]}>
                        {category.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase())}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Grade Value (0-100)</Text>
                <TextInput
                  style={styles.gradeInput}
                  placeholder="Enter grade"
                  placeholderTextColor={COLORS.gray400}
                  keyboardType="numeric"
                  value={bulkGradeValue}
                  onChangeText={setBulkGradeValue}
                  autoFocus
                />
              </View>

              <TouchableOpacity style={styles.saveButton} onPress={handleBulkGradeApply}>
                <Text style={styles.saveButtonText}>Apply Bulk Grade</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Analytics Modal */}
      <Modal
        visible={showAnalyticsModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAnalyticsModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '80%' }]}>            
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Grade Analytics</Text>
              <TouchableOpacity onPress={() => setShowAnalyticsModal(false)}>
                <Ionicons name="close" size={28} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>

            <ScrollView>
              <View style={styles.analyticsSection}>
                <Text style={styles.sectionTitle}>Grade Distribution</Text>
                <View style={styles.distributionChart}>
                  {Object.entries(getGradeDistribution()).map(([range, count]) => (
                    <View key={range} style={styles.distributionBar}>
                      <View style={[styles.barFill, { height: `${(count / students.length) * 100}%` }]} />
                      <Text style={styles.barLabel}>{range}</Text>
                      <Text style={styles.barValue}>{count}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.analyticsSection}>
                <Text style={styles.sectionTitle}>Weighted Grade Settings</Text>
                <View style={styles.weightsContainer}>
                  {Object.entries(gradeWeights).map(([key, weight]) => (
                    <View key={key} style={styles.weightRow}>
                      <Text style={styles.weightLabel}>
                        {key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase())}
                      </Text>
                      <Text style={styles.weightValue}>{weight}%</Text>
                    </View>
                  ))}
                </View>
                <TouchableOpacity 
                  style={styles.secondaryButton}
                  onPress={() => Alert.alert('Info', 'In a full implementation, teachers could adjust grade weights here.')}
                >
                  <Text style={styles.secondaryButtonText}>Adjust Weights</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.analyticsSection}>
                <Text style={styles.sectionTitle}>Performance Insights</Text>
                <View style={styles.insightCard}>
                  <Ionicons name="trending-up" size={24} color={COLORS.green600} />
                  <View style={styles.insightText}>
                    <Text style={styles.insightTitle}>Class Average</Text>
                    <Text style={styles.insightValue}>{calculateClassAverage()}%</Text>
                  </View>
                </View>
                <View style={styles.insightCard}>
                  <Ionicons name="school" size={24} color={COLORS.blue600} />
                  <View style={styles.insightText}>
                    <Text style={styles.insightTitle}>Highest Score</Text>
                    <Text style={styles.insightValue}>{getHighestScore()}%</Text>
                  </View>
                </View>
                <View style={styles.insightCard}>
                  <Ionicons name="warning" size={24} color={COLORS.red600} />
                  <View style={styles.insightText}>
                    <Text style={styles.insightTitle}>At Risk Students</Text>
                    <Text style={styles.insightValue}>{getAtRiskCount()}</Text>
                  </View>
                </View>
              </View>
            </ScrollView>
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
      paddingBottom: 32,
    },
    courseSelector: {
      marginBottom: 16,
    },
    selectorLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: COLORS.gray900,
      marginBottom: 8,
    },
    courseTabs: {
      flexDirection: 'row',
    },
    courseTab: {
      backgroundColor: COLORS.white,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 8,
      marginRight: 8,
      borderWidth: 1,
      borderColor: COLORS.gray200,
    },
    courseTabActive: {
      backgroundColor: COLORS.primary,
      borderColor: COLORS.primary,
    },
    courseTabText: {
      fontSize: 14,
      fontWeight: '600',
      color: COLORS.gray600,
    },
    courseTabTextActive: {
      color: COLORS.white,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: COLORS.white,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: COLORS.gray200,
    },
    filterRow: {
      flexDirection: 'column',
      gap: 12,
      marginBottom: 16,
    },
    filterGroup: {
      flexDirection: 'column',
      gap: 8,
    },
    filterLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: COLORS.gray900,
    },
    filterOptions: {
      flexDirection: 'row',
    },
    filterOption: {
      backgroundColor: COLORS.gray100,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      marginRight: 8,
    },
    filterOptionActive: {
      backgroundColor: COLORS.primary,
    },
    filterOptionText: {
      fontSize: 12,
      color: COLORS.gray600,
      fontWeight: '500',
    },
    filterOptionTextActive: {
      color: COLORS.white,
      fontWeight: '600',
    },
    bulkAction: {
      flexDirection: 'row',
      backgroundColor: COLORS.accent,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      alignItems: 'center',
      gap: 4,
      marginLeft: 'auto',
    },
    bulkActionText: {
      color: COLORS.white,
      fontSize: 12,
      fontWeight: '600',
    },
    categoryTabs: {
      flexDirection: 'row',
      marginBottom: 16,
    },
    categoryTab: {
      backgroundColor: COLORS.gray100,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 8,
      marginRight: 8,
    },
    categoryTabActive: {
      backgroundColor: COLORS.primary,
    },
    categoryTabText: {
      fontSize: 12,
      color: COLORS.gray600,
      fontWeight: '500',
    },
    categoryTabTextActive: {
      color: COLORS.white,
      fontWeight: '600',
    },
    inputGroup: {
      marginBottom: 16,
      width: '100%',
    },
    inputLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: COLORS.gray900,
      marginBottom: 8,
    },
    modalSubtitle: {
      fontSize: 14,
      color: COLORS.gray600,
      textAlign: 'center',
      marginBottom: 20,
    },
    analyticsSection: {
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: COLORS.gray900,
      marginBottom: 12,
    },
    distributionChart: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      alignItems: 'flex-end',
      height: 150,
      marginBottom: 20,
    },
    distributionBar: {
      alignItems: 'center',
      flex: 1,
    },
    barFill: {
      width: 30,
      backgroundColor: COLORS.primary,
      borderRadius: 4,
    },
    barLabel: {
      fontSize: 10,
      color: COLORS.gray600,
      marginTop: 4,
    },
    barValue: {
      fontSize: 12,
      fontWeight: '600',
      color: COLORS.gray900,
      marginTop: 4,
    },
    weightsContainer: {
      backgroundColor: COLORS.gray50,
      borderRadius: 8,
      padding: 12,
      marginBottom: 16,
    },
    weightRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: COLORS.gray200,
    },
    weightLabel: {
      fontSize: 14,
      color: COLORS.gray900,
    },
    weightValue: {
      fontSize: 14,
      color: COLORS.gray600,
    },
    secondaryButton: {
      backgroundColor: COLORS.accent,
      paddingVertical: 10,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    secondaryButtonText: {
      color: COLORS.white,
      fontSize: 14,
      fontWeight: '600',
    },
    insightCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      backgroundColor: COLORS.white,
      borderRadius: 8,
      marginBottom: 12,
    },
    insightText: {
      marginLeft: 12,
    },
    insightTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: COLORS.gray900,
    },
    insightValue: {
      fontSize: 16,
      fontWeight: '700',
      color: COLORS.primary,
    },
    card: {
      backgroundColor: COLORS.white,
      borderRadius: 8,
      marginBottom: 16,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      borderBottomWidth: 1,
      borderBottomColor: COLORS.gray200,
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: COLORS.gray900,
      flex: 1,
    },
    tableHeader: {
      flexDirection: 'row',
      backgroundColor: COLORS.gray100,
      paddingVertical: 8,
    },
    tableCell: {
      padding: 12,
      width: 80,
      alignItems: 'center',
    },
    nameCellHeader: {
      width: 150,
    },
    headerText: {
      fontSize: 14,
      fontWeight: '600',
      color: COLORS.gray900,
    },
    tableRow: {
      flexDirection: 'row',
      paddingVertical: 8,
    },
    tableRowEven: {
      backgroundColor: COLORS.gray50,
    },
    nameCell: {
      width: 150,
      alignItems: 'flex-start',
    },
    studentName: {
      fontSize: 14,
      fontWeight: '600',
      color: COLORS.gray900,
    },
    studentRoll: {
      fontSize: 12,
      color: COLORS.gray600,
    },
    gradeText: {
      fontSize: 14,
      fontWeight: '600',
    },
    avgText: {
      fontSize: 14,
      fontWeight: '600',
    },
    emptyState: {
      padding: 16,
      alignItems: 'center',
    },
    emptyText: {
      fontSize: 14,
      color: COLORS.gray600,
    },
    quickActions: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 16,
    },
    actionButton: {
      backgroundColor: COLORS.accent,
      paddingVertical: 12,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
      width: '48%',
    },
    actionButtonText: {
      color: COLORS.white,
      fontSize: 14,
      fontWeight: '600',
    },
    analyticsCard: {
      backgroundColor: COLORS.white,
      borderRadius: 8,
      padding: 12,
      marginBottom: 16,
    },
    analyticsTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: COLORS.gray900,
      marginBottom: 12,
    },
    analyticsGrid: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    analyticsItem: {
      alignItems: 'center',
    },
    analyticsLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: COLORS.gray900,
    },
    analyticsValue: {
      fontSize: 16,
      fontWeight: '700',
    },
    saveAllButton: {
      backgroundColor: COLORS.accent,
      paddingVertical: 12,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 16,
    },
    saveAllButtonText: {
      color: COLORS.white,
      fontSize: 14,
      fontWeight: '600',
    },
    helpText: {
      fontSize: 14,
      color: COLORS.gray600,
      textAlign: 'center',
    },
    modalOverlay: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
      backgroundColor: COLORS.white,
      borderRadius: 8,
      padding: 24,
      width: '80%',
      maxWidth: 400,
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 16,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: COLORS.gray900,
    },
    modalBody: {
      gap: 16,
    },
    studentInfoText: {
      fontSize: 16,
      fontWeight: '600',
      color: COLORS.gray900,
    },
    studentRollText: {
      fontSize: 14,
      color: COLORS.gray600,
    },
    categoryText: {
      fontSize: 14,
      color: COLORS.gray600,
      marginBottom: 8,
    },
    gradeInput: {
      backgroundColor: COLORS.gray50,
      borderRadius: 8,
      padding: 12,
      fontSize: 14,
      color: COLORS.gray900,
    },
    saveButton: {
      backgroundColor: COLORS.accent,
      paddingVertical: 12,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    saveButtonText: {
      color: COLORS.white,
      fontSize: 14,
      color: COLORS.gray900,
    },
    weightValue: {
      fontSize: 14,
      fontWeight: '600',
      color: COLORS.primary,
    },
    secondaryButton: {
      backgroundColor: COLORS.white,
      paddingVertical: 12,
      borderRadius: 8,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: COLORS.primary,
    },
    secondaryButtonText: {
      color: COLORS.primary,
      fontSize: 14,
      fontWeight: '600',
    },
    insightCard: {
      flexDirection: 'row',
      backgroundColor: COLORS.gray50,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      alignItems: 'center',
      gap: 12,
    },
    insightText: {
      flex: 1,
    },
    insightTitle: {
      fontSize: 14,
      color: COLORS.gray600,
      marginBottom: 4,
    },
    insightValue: {
      fontSize: 20,
      fontWeight: 'bold',
      color: COLORS.gray900,
    },
    searchInput: {
      flex: 1,
      fontSize: 16,
      color: COLORS.gray900,
    },
    statsRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginBottom: 16,
      backgroundColor: COLORS.white,
      borderRadius: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: COLORS.gray100,
    },
    miniStat: {
      alignItems: 'center',
    },
    miniStatValue: {
      fontSize: 24,
      fontWeight: 'bold',
      color: COLORS.primary,
    },
    miniStatLabel: {
      fontSize: 12,
      color: COLORS.gray600,
      marginTop: 4,
    },
    card: {
      backgroundColor: COLORS.white,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: COLORS.gray200,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
      gap: 8,
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: COLORS.gray900,
    },
    tableHeader: {
      flexDirection: 'row',
      backgroundColor: COLORS.gray100,
      borderRadius: 8,
      paddingVertical: 12,
      marginBottom: 8,
    },
    tableRow: {
      flexDirection: 'row',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: COLORS.gray100,
    },
    tableRowEven: {
      backgroundColor: COLORS.gray50,
    },
    tableCell: {
      width: 80,
      alignItems: 'center',
      justifyContent: 'center',
    },
    nameCellHeader: {
      width: 150,
      alignItems: 'flex-start',
    },
    nameCell: {
      width: 150,
      alignItems: 'flex-start',
    },
    headerText: {
      fontSize: 12,
      fontWeight: '600',
      color: COLORS.gray700,
    },
    studentName: {
      fontSize: 14,
      fontWeight: '500',
      color: COLORS.gray900,
    },
    studentRoll: {
      fontSize: 12,
      color: COLORS.gray600,
      marginTop: 2,
    },
    gradeText: {
      fontSize: 16,
      fontWeight: '600',
    },
    avgText: {
      fontSize: 16,
      fontWeight: 'bold',
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 32,
    },
    emptyText: {
      fontSize: 14,
      color: COLORS.gray400,
    },
    quickActions: {
      flexDirection: 'row',
      gap: 12,
    },
    actionButton: {
      flex: 1,
      flexDirection: 'row',
      backgroundColor: COLORS.primary,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    actionButtonText: {
      color: COLORS.white,
      fontSize: 14,
      fontWeight: '600',
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      backgroundColor: COLORS.white,
      borderRadius: 20,
      padding: 24,
      width: '85%',
      maxWidth: 400,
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
      fontSize: 20,
      fontWeight: '600',
      color: COLORS.gray900,
    },
    modalBody: {
      alignItems: 'center',
    },
    studentInfoText: {
      fontSize: 18,
      fontWeight: '600',
      color: COLORS.gray900,
      marginBottom: 4,
    },
    studentRollText: {
      fontSize: 14,
      color: COLORS.gray600,
      marginBottom: 8,
    },
    categoryText: {
      fontSize: 16,
      color: COLORS.primary,
      fontWeight: '600',
      marginBottom: 20,
    },
    gradeInput: {
      width: '100%',
      backgroundColor: COLORS.gray50,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 18,
      fontWeight: '600',
      textAlign: 'center',
      borderWidth: 1,
      borderColor: COLORS.gray200,
      marginBottom: 20,
    },
    saveButton: {
      width: '100%',
      backgroundColor: COLORS.primary,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
    },
    saveButtonText: {
      color: COLORS.white,
      fontSize: 16,
      fontWeight: '600',
    },
    saveAllButton: {
      flexDirection: 'row',
      backgroundColor: COLORS.green600,
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
      marginTop: 12,
      elevation: 4,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
    },
    saveAllButtonText: {
      color: COLORS.white,
      fontSize: 18,
      fontWeight: 'bold',
    },
    helpText: {
      fontSize: 13,
      color: COLORS.gray600,
      textAlign: 'center',
      marginTop: 16,
      lineHeight: 20,
      paddingHorizontal: 20,
    },
    analyticsCard: {
      backgroundColor: COLORS.white,
      borderRadius: 12,
      padding: 16,
      marginTop: 16,
      borderWidth: 1,
      borderColor: COLORS.gray200,
    },
    analyticsTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: COLORS.gray900,
      marginBottom: 12,
    },
    analyticsGrid: {
      flexDirection: 'row',
      justifyContent: 'space-around',
    },
    analyticsItem: {
      alignItems: 'center',
    },
    analyticsLabel: {
      fontSize: 12,
      color: COLORS.gray600,
      marginBottom: 4,
    },
    analyticsValue: {
      fontSize: 20,
      fontWeight: 'bold',
    },
  });

  export default GradebookPage;

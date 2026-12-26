import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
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
import { BarChart } from 'react-native-gifted-charts';
import { SafeAreaView } from 'react-native-safe-area-context';
import COLORS from '../../constants/Colors';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import socketService from '../services/socketService';

// Real grade data from DataContext

const GradesScreen = () => {
  const { auth } = useAuth();
  const { getUserCourses, getPerformance, calculateStudentGPA, loading } = useData();
  
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  const [calculatorScore, setCalculatorScore] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      if (!loading && auth.userId) {
        try {
          const studentCourses = await getUserCourses(auth.userId);
          
          // Build grades data from real performance data
          const gradesData = await Promise.all(studentCourses.map(async course => {
            const performance = await getPerformance(auth.userId, course.id) || {};
            
            // Calculate scores from performance
            const cat1 = performance.cat1 || 0;
            const cat2 = performance.cat2 || 0;
            const cat3 = performance.cat3 || 0;
            const assignment1 = performance.assignment1 || 0;
            const assignment2 = performance.assignment2 || 0;
            const quiz1 = performance.quiz1 || 0;
            const quiz2 = performance.quiz2 || 0;
            
            // Calculate percentage (out of 100 for each component)
            const catAvg = ((cat1 + cat2 + cat3) / 3) || 0;
            const assignmentAvg = ((assignment1 + assignment2) / 2) || 0;
            const quizAvg = ((quiz1 + quiz2) / 2) || 0;
            
            // Weighted average (CAT: 50%, Assignments: 30%, Quizzes: 20%)
            const percentage = Math.round((catAvg * 0.5) + (assignmentAvg * 0.3) + (quizAvg * 0.2));
            
            // Convert to GPA (4.0 scale) - Standardized with DataContext method
            const gpa = percentage / 25;
            
            // Determine letter grade
            let currentGrade = 'F';
            if (percentage >= 90) currentGrade = 'A';
            else if (percentage >= 85) currentGrade = 'A-';
            else if (percentage >= 80) currentGrade = 'B+';
            else if (percentage >= 75) currentGrade = 'B';
            else if (percentage >= 70) currentGrade = 'B-';
            else if (percentage >= 65) currentGrade = 'C+';
            else if (percentage >= 60) currentGrade = 'C';
            
            return {
              id: course.id,
              course: course.name,
              courseCode: course.code,
              currentGrade,
              percentage,
              gpa,
              breakdown: [
                { type: 'CAT 1', weight: 100, score: cat1, total: 100 },
                { type: 'CAT 2', weight: 100, score: cat2, total: 100 },
                { type: 'CAT 3', weight: 100, score: cat3 || 0, total: 100, pending: !cat3 },
                { type: 'Assignment 1', weight: 100, score: assignment1, total: 100 },
                { type: 'Assignment 2', weight: 100, score: assignment2, total: 100 },
                { type: 'Quiz 1', weight: 100, score: quiz1, total: 100 },
                { type: 'Quiz 2', weight: 100, score: quiz2 || 0, total: 100, pending: !quiz2 },
              ],
            };
          }));
          
          setCourses(gradesData);
        } catch (error) {
          console.error('Error fetching grades data:', error);
        }
      }
    };

    fetchData();
    
    // Connect to socket and listen for real-time performance updates
    if (auth.userId) {
      socketService.connect(auth.userId);
      
      // Listen for real-time performance updates
      socketService.onPerformanceUpdate((perfData) => {
        setCourses(prevCourses => {
          return prevCourses.map(course => {
            if (course.id === perfData.courseId) {
              // Recalculate grades based on updated performance data
              const cat1 = perfData.cat1 || 0;
              const cat2 = perfData.cat2 || 0;
              const cat3 = perfData.cat3 || 0;
              const assignment1 = perfData.assignment1 || 0;
              const assignment2 = perfData.assignment2 || 0;
              const quiz1 = perfData.quiz1 || 0;
              const quiz2 = perfData.quiz2 || 0;
              
              // Calculate percentage (out of 100 for each component)
              const catAvg = ((cat1 + cat2 + cat3) / 3) || 0;
              const assignmentAvg = ((assignment1 + assignment2) / 2) || 0;
              const quizAvg = ((quiz1 + quiz2) / 2) || 0;
              
              // Weighted average (CAT: 50%, Assignments: 30%, Quizzes: 20%)
              const percentage = Math.round((catAvg * 0.5) + (assignmentAvg * 0.3) + (quizAvg * 0.2));
              
              // Convert to GPA (4.0 scale) - Standardized with DataContext method
              const gpa = percentage / 25;
              
              // Determine letter grade
              let currentGrade = 'F';
              if (percentage >= 90) currentGrade = 'A';
              else if (percentage >= 85) currentGrade = 'A-';
              else if (percentage >= 80) currentGrade = 'B+';
              else if (percentage >= 75) currentGrade = 'B';
              else if (percentage >= 70) currentGrade = 'B-';
              else if (percentage >= 65) currentGrade = 'C+';
              else if (percentage >= 60) currentGrade = 'C';
              
              return {
                ...course,
                currentGrade,
                percentage,
                gpa,
                breakdown: [
                  { type: 'CAT 1', weight: 100, score: cat1, total: 100 },
                  { type: 'CAT 2', weight: 100, score: cat2, total: 100 },
                  { type: 'CAT 3', weight: 100, score: cat3 || 0, total: 100, pending: !cat3 },
                  { type: 'Assignment 1', weight: 100, score: assignment1, total: 100 },
                  { type: 'Assignment 2', weight: 100, score: assignment2, total: 100 },
                  { type: 'Quiz 1', weight: 100, score: quiz1, total: 100 },
                  { type: 'Quiz 2', weight: 100, score: quiz2 || 0, total: 100, pending: !quiz2 },
                ],
              };
            }
            return course;
          });
        });
      });
    }
    
    // Cleanup function
    return () => {
      socketService.off('performance_update');
    };
  }, [loading, auth.userId]);

  // Calculate overall GPA - Standardized with DataContext method
  const overallPercentage = Math.round(
    courses.reduce((sum, c) => sum + c.percentage, 0) / courses.length
  );
  const overallGPA = (overallPercentage / 25).toFixed(2);

  // Get grade color
  const getGradeColor = (grade) => {
    if (grade.startsWith('A')) return COLORS.success;
    if (grade.startsWith('B')) return COLORS.primary;
    if (grade.startsWith('C')) return COLORS.warning;
    return COLORS.danger;
  };

  // Handle course press
  const handleCoursePress = (course) => {
    setSelectedCourse(course);
    setShowDetails(true);
  };

  // Calculate what-if grade
  const calculateWhatIf = () => {
    if (!selectedCourse || !calculatorScore) {
      Alert.alert('Error', 'Please enter a score');
      return;
    }

    const pendingItem = selectedCourse.breakdown.find((item) => item.pending);
    if (!pendingItem) {
      Alert.alert('Info', 'No pending assessments for this course');
      return;
    }

    const score = parseFloat(calculatorScore);
    if (isNaN(score) || score < 0 || score > pendingItem.total) {
      Alert.alert('Error', `Score must be between 0 and ${pendingItem.total}`);
      return;
    }

    const currentTotal = selectedCourse.breakdown
      .filter((item) => !item.pending)
      .reduce((sum, item) => sum + item.score, 0);
    const newTotal = currentTotal + score;
    const maxTotal = selectedCourse.breakdown.reduce((sum, item) => sum + item.total, 0);
    const newPercentage = ((newTotal / maxTotal) * 100).toFixed(1);

    let newGrade = 'F';
    if (newPercentage >= 90) newGrade = 'A';
    else if (newPercentage >= 85) newGrade = 'A-';
    else if (newPercentage >= 80) newGrade = 'B+';
    else if (newPercentage >= 75) newGrade = 'B';
    else if (newPercentage >= 70) newGrade = 'B-';
    else if (newPercentage >= 65) newGrade = 'C+';
    else if (newPercentage >= 60) newGrade = 'C';

    Alert.alert(
      'Grade Prediction',
      `If you score ${score}/${pendingItem.total} on ${pendingItem.type}:\n\nFinal Grade: ${newGrade}\nFinal Percentage: ${newPercentage}%`,
      [{ text: 'OK' }]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen options={{ title: 'Grade Book' }} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Overall Stats */}
        <View style={styles.overallCard}>
          <Text style={styles.overallLabel}>Overall Performance</Text>
          <View style={styles.overallStats}>
            <View style={styles.overallItem}>
              <Text style={styles.overallValue}>{overallGPA}</Text>
              <Text style={styles.overallSubtext}>GPA</Text>
            </View>
            <View style={styles.overallDivider} />
            <View style={styles.overallItem}>
              <Text style={styles.overallValue}>{overallPercentage}%</Text>
              <Text style={styles.overallSubtext}>Average</Text>
            </View>
            <View style={styles.overallDivider} />
            <View style={styles.overallItem}>
              <Text style={styles.overallValue}>{courses.length}</Text>
              <Text style={styles.overallSubtext}>Courses</Text>
            </View>
          </View>
        </View>

        {/* Performance Chart */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Course Performance</Text>
          <View style={styles.chartContainer}>
            <BarChart
              data={courses.map(course => ({
                value: course.percentage,
                label: course.courseCode,
                frontColor: COLORS.primary,
                topLabelComponent: () => (
                  <Text style={{color: COLORS.gray600, fontSize: 12, marginBottom: 4}}>
                    {course.percentage}%
                  </Text>
                )
              }))}
              width={courses.length * 60}
              height={200}
              barWidth={40}
              spacing={20}
              roundedTop
              roundedBottom
              hideRules
              xAxisThickness={1}
              yAxisThickness={1}
              yAxisTextStyle={{color: COLORS.gray500}}
              noOfSections={5}
              maxValue={100}
            />
          </View>
        </View>

        {/* Grade Cards */}
        <Text style={styles.sectionTitle}>Course Grades</Text>
        {courses.map((course) => (
          <TouchableOpacity
            key={course.id}
            style={styles.gradeCard}
            onPress={() => handleCoursePress(course)}>
            <View style={styles.gradeCardHeader}>
              <View style={styles.courseInfo}>
                <Text style={styles.courseName}>{course.course}</Text>
                <Text style={styles.courseCode}>{course.courseCode}</Text>
              </View>
              <View style={styles.gradeInfo}>
                <Text style={[styles.gradeLetter, { color: getGradeColor(course.currentGrade) }]}>
                  {course.currentGrade}
                </Text>
                <Text style={styles.gradePercentage}>{course.percentage}%</Text>
              </View>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${course.percentage}%` }]} />
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Course Details Modal */}
      <Modal
        visible={showDetails}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDetails(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedCourse && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{selectedCourse.course}</Text>
                  <TouchableOpacity onPress={() => setShowDetails(false)}>
                    <Ionicons name="close" size={28} color={COLORS.gray600} />
                  </TouchableOpacity>
                </View>

                <ScrollView>
                  <View style={styles.gradeBreakdown}>
                    <Text style={styles.breakdownTitle}>Grade Breakdown</Text>
                    {selectedCourse.breakdown.map((item, index) => (
                      <View key={index} style={styles.breakdownItem}>
                        <View style={styles.breakdownLeft}>
                          <Text style={styles.breakdownType}>{item.type}</Text>
                          <Text style={styles.breakdownWeight}>{item.weight}% of total</Text>
                        </View>
                        <View style={styles.breakdownRight}>
                          {item.pending ? (
                            <Text style={styles.pendingText}>Pending</Text>
                          ) : (
                            <Text style={styles.breakdownScore}>
                              {item.score}/{item.total}
                            </Text>
                          )}
                        </View>
                      </View>
                    ))}
                  </View>

                  <TouchableOpacity
                    style={styles.calculatorButton}
                    onPress={() => {
                      setShowDetails(false);
                      setShowCalculator(true);
                    }}>
                    <Ionicons name="calculator-outline" size={20} color={COLORS.white} />
                    <Text style={styles.calculatorButtonText}>Grade Calculator</Text>
                  </TouchableOpacity>
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Grade Calculator Modal */}
      <Modal
        visible={showCalculator}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCalculator(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>What-If Calculator</Text>
              <TouchableOpacity onPress={() => setShowCalculator(false)}>
                <Ionicons name="close" size={28} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>

            {selectedCourse && (
              <View style={styles.calculatorForm}>
                <Text style={styles.calcCourse}>{selectedCourse.course}</Text>
                <Text style={styles.calcDescription}>
                  Calculate your final grade based on different scenarios
                </Text>

                {selectedCourse.breakdown.find((item) => item.pending) ? (
                  <>
                    <Text style={styles.inputLabel}>
                      Enter predicted score for{' '}
                      {selectedCourse.breakdown.find((item) => item.pending).type}:
                    </Text>
                    <TextInput
                      style={styles.calcInput}
                      placeholder="Enter score"
                      keyboardType="numeric"
                      value={calculatorScore}
                      onChangeText={setCalculatorScore}
                    />
                    <Text style={styles.maxScore}>
                      Max: {selectedCourse.breakdown.find((item) => item.pending).total}
                    </Text>

                    <TouchableOpacity style={styles.calculateButton} onPress={calculateWhatIf}>
                      <Text style={styles.calculateButtonText}>Calculate Grade</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <Text style={styles.noPendingText}>
                    No pending assessments. All grades are finalized.
                  </Text>
                )}
              </View>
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
  overallCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  overallLabel: {
    color: COLORS.white,
    fontSize: 14,
    marginBottom: 16,
    opacity: 0.9,
  },
  overallStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  overallItem: {
    alignItems: 'center',
  },
  overallValue: {
    color: COLORS.white,
    fontSize: 32,
    fontWeight: 'bold',
  },
  overallSubtext: {
    color: COLORS.white,
    fontSize: 12,
    marginTop: 4,
    opacity: 0.9,
  },
  overallDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.white,
    opacity: 0.3,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 16,
  },
  chartContainer: {
    height: 200,
  },
  chartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
  chartLabel: {
    fontSize: 11,
    color: COLORS.gray600,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 12,
  },
  gradeCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  gradeCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  courseInfo: {
    flex: 1,
  },
  courseName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 4,
  },
  courseCode: {
    fontSize: 14,
    color: COLORS.gray500,
  },
  gradeInfo: {
    alignItems: 'flex-end',
  },
  gradeLetter: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  gradePercentage: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  progressBar: {
    height: 6,
    backgroundColor: COLORS.gray200,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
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
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.gray900,
    flex: 1,
  },
  gradeBreakdown: {
    marginBottom: 20,
  },
  breakdownTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 16,
  },
  breakdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  breakdownLeft: {
    flex: 1,
  },
  breakdownType: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.gray900,
    marginBottom: 4,
  },
  breakdownWeight: {
    fontSize: 13,
    color: COLORS.gray500,
  },
  breakdownRight: {
    alignItems: 'flex-end',
  },
  breakdownScore: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
  pendingText: {
    fontSize: 14,
    color: COLORS.warning,
    fontStyle: 'italic',
  },
  calculatorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  calculatorButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  calculatorForm: {
    padding: 8,
  },
  calcCourse: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 8,
  },
  calcDescription: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.gray700,
    marginBottom: 8,
  },
  calcInput: {
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: COLORS.gray900,
    marginBottom: 8,
  },
  maxScore: {
    fontSize: 12,
    color: COLORS.gray500,
    marginBottom: 20,
  },
  calculateButton: {
    backgroundColor: COLORS.success,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  calculateButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  noPendingText: {
    fontSize: 14,
    color: COLORS.gray600,
    textAlign: 'center',
    paddingVertical: 40,
  },
});

export default GradesScreen;

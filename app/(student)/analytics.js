import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { BarChart, LineChart, PieChart } from 'react-native-gifted-charts';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { generateStudentReport } from '../services/pdfService';

// --- Colors based on the design ---
const COLORS = {
  primary: '#2563eb', // learnix-blue / blue-600
  accent: '#f97316', // learnix-accent
  light: '#f8fafc', // learnix-light
  success: '#10b981', // learnix-success
  warning: '#f59e0b',
  danger: '#ef4444',
  gray50: '#f8fafc',
  gray100: '#f1f5f9',
  gray200: '#e2e8f0',
  gray300: '#cbd5e1',
  gray400: '#94a3b8',
  gray500: '#64748b',
  gray600: '#475569',
  gray700: '#334155',
  gray900: '#0f172a',
  white: '#ffffff',
  blue50: '#eff6ff',
  green50: '#f0fdf4',
  green600: '#16a34a',
  red100: '#fee2e2',
  red700: '#b91c1c',
  orange100: '#ffedd5',
};

// --- Mock Data (Student Focused) ---
const analyticsData = {
  overallAverage: 87.3,
  onTimeSubmissions: 92,
  engagementRate: 78, // For the gauge placeholder
};

// Removed - not relevant for student view

const coursePerformanceData = [ // For Bar Chart - Semester VIII
  { label: 'Marketing Research & Marketing Management', value: 85 },
  { label: 'Services Science & Service Operational Management', value: 92 },
  { label: 'IT Project Management', value: 78 },
  { label: 'Project Evaluation II', value: 88 },
];

const gradeDistributionData = [ // For Pie Chart
  { key: 'A', value: 35, svg: { fill: COLORS.success }, label: 'A' },
  { key: 'B', value: 28, svg: { fill: COLORS.primary }, label: 'B' },
  { key: 'C', value: 22, svg: { fill: COLORS.warning }, label: 'C' },
  { key: 'D', value: 10, svg: { fill: COLORS.accent }, label: 'D' },
  { key: 'F', value: 5, svg: { fill: COLORS.danger }, label: 'F' },
];

// Performance Trends Data (Monthly progression)
const performanceTrendsData = [
  { month: 'Aug', value: 82, predicted: null },
  { month: 'Sep', value: 84, predicted: null },
  { month: 'Oct', value: 87, predicted: null },
  { month: 'Nov', value: null, predicted: 89 },
  { month: 'Dec', value: null, predicted: 90 },
];

// Subject Deep Dive Data - Semester VIII courses
const subjectDeepDiveData = [
  {
    id: '1',
    subject: 'Marketing Research & Marketing Management',
    overall: 85,
    breakdown: [
      { category: 'Assignments', score: 90, total: 100 },
      { category: 'Quizzes', score: 82, total: 100 },
      { category: 'CAT', score: 78, total: 100 },
      { category: 'Case Studies', score: 88, total: 100 },
    ],
    strengths: ['Market Analysis', 'Research Methods'],
    weaknesses: ['Theory Questions', 'Time Management'],
    recommendations: ['Review chapters 4-6', 'Practice MCQs', 'Attend office hours'],
  },
  {
    id: '2',
    subject: 'Services Science & Service Operational Management',
    overall: 92,
    breakdown: [
      { category: 'Assignments', score: 95, total: 100 },
      { category: 'Quizzes', score: 88, total: 100 },
      { category: 'CAT', score: 92, total: 100 },
      { category: 'Projects', score: 94, total: 100 },
    ],
    strengths: ['Service Design', 'Operational Analysis'],
    weaknesses: ['Advanced Metrics'],
    recommendations: ['Keep up the great work!', 'Consider peer tutoring'],
  },
  {
    id: '3',
    subject: 'IT Project Management',
    overall: 78,
    breakdown: [
      { category: 'Assignments', score: 75, total: 100 },
      { category: 'Quizzes', score: 72, total: 100 },
      { category: 'CAT', score: 80, total: 100 },
      { category: 'Lab Work', score: 85, total: 100 },
    ],
    strengths: ['Project Planning', 'Agile Methods'],
    weaknesses: ['Risk Management', 'Resource Allocation'],
    recommendations: ['Join study group', 'Complete extra practice sets', 'Review PMBOK fundamentals'],
  },
];

// Predictive Analytics Data - Semester VIII
const predictiveAnalytics = {
  currentGPA: 3.65,
  predictedGPA: 3.72,
  confidence: 85,
  projections: [
    { course: 'Marketing Research & Marketing Management', current: 85, predicted: 87, trend: 'up' },
    { course: 'Services Science & Service Operational Management', current: 92, predicted: 93, trend: 'up' },
    { course: 'IT Project Management', current: 78, predicted: 82, trend: 'up' },
    { course: 'Project Evaluation II', current: 88, predicted: 88, trend: 'stable' },
  ],
  insights: [
    'You are on track to improve your GPA by 0.07 points',
    'IT Project Management shows the most improvement potential (+4%)',
    'Maintain current pace in Services Science for A grade',
  ],
};

// SWOT Analysis Data (Auto-generated) - Semester VIII
const swotAnalysis = {
  strengths: [
    { text: 'Consistent high performance in Services Science (92%)', icon: 'flask-outline' },
    { text: 'Excellent on-time submission rate (92%)', icon: 'time-outline' },
    { text: 'Strong lab work in Project Evaluation II', icon: 'beaker-outline' },
  ],
  weaknesses: [
    { text: 'IT Project Management fundamentals need reinforcement (78%)', icon: 'calculator-outline' },
    { text: 'Theory questions in Marketing Research', icon: 'book-outline' },
    { text: 'Quiz performance below assignments', icon: 'help-circle-outline' },
  ],
  opportunities: [
    { text: 'Join IT Project Management study group for peer learning', icon: 'people-outline' },
    { text: 'Attend Marketing Research office hours', icon: 'school-outline' },
    { text: 'Apply for Services Science TA position', icon: 'medal-outline' },
  ],
  threats: [
    { text: 'Final exams carry 40% weight', icon: 'warning-outline' },
    { text: 'Multiple assignments due same week', icon: 'calendar-outline' },
    { text: 'IT Project Management attendance below 75% threshold', icon: 'alert-circle-outline' },
  ],
};
// ------------------------------------

const AnalyticsScreen = () => {
  const router = useRouter();
  const { auth } = useAuth();
  const { getUserById } = useData();
  const [student, setStudent] = useState(null);
  const [selectedYear, setSelectedYear] = useState('2024-2025');
  const [selectedSemester, setSelectedSemester] = useState('Fall');
  const [showYearPicker, setShowYearPicker] = useState(false);
  const [showSemesterPicker, setShowSemesterPicker] = useState(false);
  const [showGradeDetails, setShowGradeDetails] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [showSubjectDetails, setShowSubjectDetails] = useState(false);
  const [showPredictions, setShowPredictions] = useState(false);
  const [showSWOT, setShowSWOT] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  // Fetch actual student data
  useEffect(() => {
    const fetchStudent = async () => {
      if (auth.userId) {
        const studentData = await getUserById(auth.userId);
        setStudent(studentData);
      }
    };
    fetchStudent();
  }, [auth.userId]);

  const academicYears = ['2024-2025', '2023-2024', '2022-2023'];
  const semesters = ['Fall', 'Spring', 'Summer'];

  const handleYearSelect = (year) => {
    setSelectedYear(year);
    setShowYearPicker(false);
    Alert.alert('Year Changed', `Now showing data for ${year}`);
  };

  const handleSemesterSelect = (semester) => {
    setSelectedSemester(semester);
    setShowSemesterPicker(false);
    Alert.alert('Semester Changed', `Now showing data for ${semester} semester`);
  };

  const handleGeneratePDF = async () => {
    if (isGeneratingPDF) {
      console.log('Already generating PDF...');
      return;
    }
    
    console.log('Starting PDF generation...');
    setIsGeneratingPDF(true);
    
    try {
      // Prepare student data from actual authenticated user
      const studentData = {
        name: student?.name || auth?.userName || 'Student',
        academicYear: selectedYear,
        semester: selectedSemester,
        currentGPA: predictiveAnalytics.currentGPA.toString(),
        overallAttendance: '88%',
        averageGrade: `${analyticsData.overallAverage}%`,
        onTimeSubmissions: `${analyticsData.onTimeSubmissions}%`,
        activeCourses: coursePerformanceData.length.toString(),
        pendingAssignments: '4',
        engagementRate: `${analyticsData.engagementRate}%`,
      };

      console.log('=== PDF GENERATION DATA ===');
      console.log('Student:', JSON.stringify(studentData, null, 2));
      console.log('===========================');
      
      await generateStudentReport(studentData);
      console.log('PDF generation completed');
      Alert.alert('Success', 'PDF report generated and shared successfully!');
    } catch (error) {
      console.error('❌ Error generating PDF:', error);
      Alert.alert('Error', 'Failed to generate PDF report. Please try again.');
    } finally {
      console.log('Resetting generating state');
      setIsGeneratingPDF(false);
    }
  };

  const handleSubjectPress = (subject) => {
    setSelectedSubject(subject);
    setShowSubjectDetails(true);
  };



  // --- Chart Labels Component for Pie Chart ---
  const PieLabels = ({ slices }) => {
    return null; // Remove this component as we're now using react-native-gifted-charts
  };
  // -------------------------------------------

  return (
    <View style={styles.safeArea}>
      <Stack.Screen 
        options={{ 
          title: 'My Analytics',
          headerRight: () => (
            <TouchableOpacity 
              onPress={handleGeneratePDF}
              disabled={isGeneratingPDF}
              style={{
                marginRight: 16,
                backgroundColor: isGeneratingPDF ? COLORS.gray400 : COLORS.primary,
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 8,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
              }}>
              <Ionicons 
                name={isGeneratingPDF ? 'hourglass-outline' : 'download-outline'} 
                size={18} 
                color={COLORS.white} 
              />
              <Text style={{
                color: COLORS.white,
                fontSize: 14,
                fontWeight: '600',
              }}>
                {isGeneratingPDF ? 'Generating...' : 'Generate PDF'}
              </Text>
            </TouchableOpacity>
          ),
        }} 
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>

        {/* --- Filters Section --- */}
        <View style={styles.filtersSection}>
          <View style={styles.filterRow}>
            <TouchableOpacity 
              style={styles.filterDropdown}
              onPress={() => setShowYearPicker(true)}>
              <Text style={styles.filterText}>Academic Year {selectedYear}</Text>
              <Ionicons name="chevron-down-outline" size={16} color={COLORS.gray600} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.filterDropdown}
              onPress={() => setShowSemesterPicker(true)}>
              <Text style={styles.filterText}>{selectedSemester} Semester</Text>
              <Ionicons name="chevron-down-outline" size={16} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity 
            style={[styles.generatePDFButton, isGeneratingPDF && { opacity: 0.6 }]}
            onPress={handleGeneratePDF}
            disabled={isGeneratingPDF}>
            <Ionicons 
              name={isGeneratingPDF ? 'hourglass-outline' : 'document-text-outline'} 
              size={20} 
              color={COLORS.white} 
            />
            <Text style={styles.generatePDFButtonText}>
              {isGeneratingPDF ? 'Generating Report...' : 'Generate Comprehensive Report'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* --- KPI Cards --- */}
        <View style={styles.kpiSection}>
          <TouchableOpacity style={styles.kpiCard} onPress={() => Alert.alert('Overall Average', `Your current overall average is ${analyticsData.overallAverage}%. Great job!`)}>
            <View>
              <Text style={styles.kpiLabel}>Overall Average</Text>
              <Text style={[styles.kpiValue, { color: COLORS.primary }]}>{analyticsData.overallAverage}%</Text>
            </View>
            <View style={[styles.kpiIconContainer, { backgroundColor: COLORS.blue50 }]}>
              <Ionicons name="stats-chart-outline" size={24} color={COLORS.primary} />
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.kpiCard} onPress={() => Alert.alert('On-Time Submissions', `You have submitted ${analyticsData.onTimeSubmissions}% of assignments on time.`)}>
            <View>
              <Text style={styles.kpiLabel}>On-Time Submissions</Text>
              <Text style={[styles.kpiValue, { color: COLORS.success }]}>{analyticsData.onTimeSubmissions}%</Text>
            </View>
            <View style={[styles.kpiIconContainer, { backgroundColor: COLORS.green50 }]}>
              <Ionicons name="checkmark-done-outline" size={24} color={COLORS.success} />
            </View>
          </TouchableOpacity>
           <TouchableOpacity style={styles.kpiCard} onPress={() => Alert.alert('Engagement Rate', `Your class engagement rate is ${analyticsData.engagementRate}%.`)}>
              <View>
                <Text style={styles.kpiLabel}>Engagement Rate</Text>
                <Text style={[styles.kpiValue, { color: COLORS.warning }]}>{analyticsData.engagementRate}%</Text>
              </View>
              <View style={[styles.kpiIconContainer, { backgroundColor: COLORS.orange100 }]}>
                  <Ionicons name="flame-outline" size={24} color={COLORS.accent} />
              </View>
            </TouchableOpacity>
        </View>



        {/* --- Course Performance Chart --- */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your Performance in Courses</Text>
          <View style={styles.chartContainer}>
            <BarChart
              data={coursePerformanceData.map(item => ({
                value: item.value,
                label: item.label.split(' ')[0],
                frontColor: COLORS.primary,
              }))}
              barWidth={30}
              spacing={20}
              hideRules
              xAxisThickness={1}
              yAxisThickness={1}
              yAxisTextStyle={{ color: COLORS.gray600 }}
              xAxisLabelTextStyle={{ color: COLORS.gray600 }}
              height={200}
              maxValue={100}
              noOfSections={5}
              showYAxisIndices
            />
          </View>
        </View>

        {/* --- NEW: Performance Trends --- */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Performance Trends</Text>
            <TouchableOpacity onPress={() => setShowPredictions(true)}>
              <Text style={styles.viewAllText}>Predictions</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.chartContainer}>
            <LineChart
              data={performanceTrendsData.filter(d => d.value !== null).map(d => ({
                value: d.value,
                dataPointText: `${d.value}%`,
                label: d.month,
              }))}
              height={200}
              spacing={40}
              initialSpacing={20}
              color={COLORS.primary}
              thickness={3}
              hideDataPoints={false}
              dataPointsColor={COLORS.primary}
              startFillColor={COLORS.primary}
              startOpacity={0.2}
              endOpacity={0.0}
              noOfSections={5}
              yAxisTextStyle={{ color: COLORS.gray600 }}
              xAxisLabelTextStyle={{ color: COLORS.gray600 }}
              yAxisThickness={1}
              xAxisThickness={1}
              hideRules
              showYAxisIndices
              minValue={70}
              maxValue={100}
            />
          </View>
          <View style={styles.trendInsight}>
            <Ionicons name="trending-up" size={16} color={COLORS.success} />
            <Text style={styles.trendInsightText}>+5% improvement since August</Text>
          </View>
        </View>

        {/* --- NEW: Subject-wise Deep Dive --- */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Subject-wise Deep Dive</Text>
          <View style={styles.subjectList}>
            {subjectDeepDiveData.map((subject) => (
              <TouchableOpacity 
                key={subject.id}
                style={styles.subjectCard}
                onPress={() => handleSubjectPress(subject)}>
                <View style={styles.subjectHeader}>
                  <Text style={styles.subjectName}>{subject.subject}</Text>
                  <View style={styles.subjectScoreBadge}>
                    <Text style={styles.subjectScore}>{subject.overall}%</Text>
                  </View>
                </View>
                <View style={styles.subjectProgressBar}>
                  <View style={[styles.subjectProgress, { 
                    width: `${subject.overall}%`,
                    backgroundColor: subject.overall >= 85 ? COLORS.success : subject.overall >= 75 ? COLORS.primary : COLORS.warning
                  }]} />
                </View>
                <View style={styles.subjectQuickInfo}>
                  <View style={styles.strengthTag}>
                    <Ionicons name="checkmark-circle" size={12} color={COLORS.success} />
                    <Text style={styles.strengthText}>{subject.strengths.length} Strengths</Text>
                  </View>
                  <View style={styles.weaknessTag}>
                    <Ionicons name="alert-circle" size={12} color={COLORS.warning} />
                    <Text style={styles.weaknessText}>{subject.weaknesses.length} Areas to improve</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={COLORS.gray400} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* --- NEW: Personal SWOT Analysis --- */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Personal SWOT Analysis</Text>
            <TouchableOpacity onPress={() => setShowSWOT(true)}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.swotGrid}>
            <View style={[styles.swotQuadrant, { backgroundColor: COLORS.green50 }]}>
              <View style={styles.swotHeader}>
                <Ionicons name="star" size={18} color={COLORS.success} />
                <Text style={[styles.swotTitle, { color: COLORS.success }]}>Strengths</Text>
              </View>
              <Text style={styles.swotCount}>{swotAnalysis.strengths.length} items</Text>
            </View>
            <View style={[styles.swotQuadrant, { backgroundColor: COLORS.orange100 }]}>
              <View style={styles.swotHeader}>
                <Ionicons name="warning" size={18} color={COLORS.accent} />
                <Text style={[styles.swotTitle, { color: COLORS.accent }]}>Weaknesses</Text>
              </View>
              <Text style={styles.swotCount}>{swotAnalysis.weaknesses.length} items</Text>
            </View>
            <View style={[styles.swotQuadrant, { backgroundColor: COLORS.blue50 }]}>
              <View style={styles.swotHeader}>
                <Ionicons name="bulb" size={18} color={COLORS.primary} />
                <Text style={[styles.swotTitle, { color: COLORS.primary }]}>Opportunities</Text>
              </View>
              <Text style={styles.swotCount}>{swotAnalysis.opportunities.length} items</Text>
            </View>
            <View style={[styles.swotQuadrant, { backgroundColor: COLORS.red100 }]}>
              <View style={styles.swotHeader}>
                <Ionicons name="shield-checkmark" size={18} color={COLORS.danger} />
                <Text style={[styles.swotTitle, { color: COLORS.danger }]}>Threats</Text>
              </View>
              <Text style={styles.swotCount}>{swotAnalysis.threats.length} items</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.swotActionButton} onPress={() => setShowSWOT(true)}>
            <Text style={styles.swotActionText}>View Detailed Analysis</Text>
            <Ionicons name="arrow-forward" size={16} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {/* --- Grade Distribution Chart --- */}
        <View style={styles.card}>
           <View style={styles.cardHeader}>
             <Text style={styles.cardTitle}>Overall Grade Distribution</Text>
             <TouchableOpacity onPress={() => setShowGradeDetails(true)}>
                <Text style={styles.viewAllText}>View All</Text>
             </TouchableOpacity>
           </View>
          <View style={styles.chartContainer}>
            <PieChart
              donut
              innerRadius={70}
              radius={90}
              data={gradeDistributionData.map(item => ({
                value: item.value,
                text: `${item.value}%`,
                color: item.svg.fill,
                label: item.label,
                textColor: 'white',
              }))}
              textSize={14}
              showText
              textBackgroundRadius={26}
              labelsPosition="onBorder"
              showValuesAsLabels={true}
              centerLabelComponent={() => {
                return (
                  <View style={{justifyContent: 'center', alignItems: 'center'}}>
                    <Text style={{fontSize: 22, color: COLORS.gray900, fontWeight: 'bold'}}>
                      Grades
                    </Text>
                  </View>
                );
              }}
            />
          </View>
           {/* Add a legend if desired */}
           <View style={styles.legendContainer}>
               {gradeDistributionData.map((item) => (
                   <View key={item.key} style={styles.legendItem}>
                       <View style={[styles.legendColor, { backgroundColor: item.svg.fill }]} />
                       <Text style={styles.legendText}>{item.label} Grade</Text>
                   </View>
               ))}
           </View>
        </View>

        {/* --- Recent Activity (Placeholder/Simplified) --- */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Recent Activity</Text>
          <View style={styles.activityList}>
            <View style={styles.activityItem}>
              <View style={[styles.activityIconContainer, { backgroundColor: COLORS.blue100 }]}>
                <Ionicons name="document-text-outline" size={16} color={COLORS.primary} />
              </View>
              <View style={styles.activityInfo}>
                <Text style={styles.activityText}>New submission in IT Project Management</Text>
                <Text style={styles.activitySubText}>Assignment 3 submitted</Text>
                <Text style={styles.activityTime}>2 hours ago</Text>
              </View>
            </View>
             <View style={styles.activityItem}>
               <View style={[styles.activityIconContainer, { backgroundColor: COLORS.green100 }]}>
                 <Ionicons name="checkmark-done-outline" size={16} color={COLORS.green600} />
               </View>
               <View style={styles.activityInfo}>
                 <Text style={styles.activityText}>Quiz completed</Text>
                 <Text style={styles.activitySubText}>You completed Services Science Quiz 2</Text>
                 <Text style={styles.activityTime}>4 hours ago</Text>
               </View>
             </View>
          </View>
        </View>

        {/* Padding for bottom nav */}
        <View style={{ height: 60 }} />

      </ScrollView>

      {/* --- Year Picker Modal --- */}
      <Modal
        visible={showYearPicker}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowYearPicker(false)}>
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1}
          onPress={() => setShowYearPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>Select Academic Year</Text>
            {academicYears.map((year) => (
              <TouchableOpacity
                key={year}
                style={[styles.pickerOption, selectedYear === year && styles.pickerOptionSelected]}
                onPress={() => handleYearSelect(year)}>
                <Text style={[styles.pickerOptionText, selectedYear === year && styles.pickerOptionTextSelected]}>
                  {year}
                </Text>
                {selectedYear === year && (
                  <Ionicons name="checkmark" size={20} color={COLORS.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* --- Semester Picker Modal --- */}
      <Modal
        visible={showSemesterPicker}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowSemesterPicker(false)}>
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1}
          onPress={() => setShowSemesterPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>Select Semester</Text>
            {semesters.map((semester) => (
              <TouchableOpacity
                key={semester}
                style={[styles.pickerOption, selectedSemester === semester && styles.pickerOptionSelected]}
                onPress={() => handleSemesterSelect(semester)}>
                <Text style={[styles.pickerOptionText, selectedSemester === semester && styles.pickerOptionTextSelected]}>
                  {semester} Semester
                </Text>
                {selectedSemester === semester && (
                  <Ionicons name="checkmark" size={20} color={COLORS.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* --- Grade Details Modal --- */}
      <Modal
        visible={showGradeDetails}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowGradeDetails(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.gradeDetailsModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>All Grades</Text>
              <TouchableOpacity onPress={() => setShowGradeDetails(false)}>
                <Ionicons name="close" size={28} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {gradeDistributionData.map((item) => (
                <View key={item.key} style={styles.gradeDetailRow}>
                  <View style={styles.gradeDetailLeft}>
                    <View style={[styles.gradeBadge, { backgroundColor: item.svg.fill }]}>
                      <Text style={styles.gradeBadgeText}>{item.label}</Text>
                    </View>
                    <Text style={styles.gradeDetailText}>Grade {item.label}</Text>
                  </View>
                  <Text style={styles.gradeDetailValue}>{item.value}%</Text>
                </View>
              ))}
              <View style={styles.gradeDetailSummary}>
                <Text style={styles.summaryText}>Total Courses: 20</Text>
                <Text style={styles.summaryText}>GPA: 3.65</Text>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* --- NEW: Subject Details Modal --- */}
      <Modal
        visible={showSubjectDetails}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowSubjectDetails(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.gradeDetailsModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedSubject?.subject}</Text>
              <TouchableOpacity onPress={() => setShowSubjectDetails(false)}>
                <Ionicons name="close" size={28} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {selectedSubject && (
                <>
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Overall Score</Text>
                    <View style={styles.overallScoreCard}>
                      <Text style={styles.overallScoreValue}>{selectedSubject.overall}%</Text>
                      <Text style={styles.overallScoreLabel}>Current Grade</Text>
                    </View>
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Performance Breakdown</Text>
                    {selectedSubject.breakdown.map((item, index) => (
                      <View key={index} style={styles.breakdownItem}>
                        <View style={styles.breakdownHeader}>
                          <Text style={styles.breakdownCategory}>{item.category}</Text>
                          <Text style={styles.breakdownScore}>{item.score}/{item.total}</Text>
                        </View>
                        <View style={styles.breakdownBar}>
                          <View style={[styles.breakdownProgress, { width: `${(item.score / item.total) * 100}%` }]} />
                        </View>
                      </View>
                    ))}
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Strengths</Text>
                    {selectedSubject.strengths.map((strength, index) => (
                      <View key={index} style={styles.strengthItem}>
                        <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
                        <Text style={styles.strengthItemText}>{strength}</Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Areas to Improve</Text>
                    {selectedSubject.weaknesses.map((weakness, index) => (
                      <View key={index} style={styles.weaknessItem}>
                        <Ionicons name="alert-circle" size={20} color={COLORS.warning} />
                        <Text style={styles.weaknessItemText}>{weakness}</Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Recommendations</Text>
                    {selectedSubject.recommendations.map((rec, index) => (
                      <View key={index} style={styles.recommendationItem}>
                        <View style={styles.recommendationDot} />
                        <Text style={styles.recommendationText}>{rec}</Text>
                      </View>
                    ))}
                  </View>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* --- NEW: Predictions Modal --- */}
      <Modal
        visible={showPredictions}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPredictions(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.gradeDetailsModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Grade Predictions</Text>
              <TouchableOpacity onPress={() => setShowPredictions(false)}>
                <Ionicons name="close" size={28} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              <View style={styles.predictionSummary}>
                <View style={styles.predictionCard}>
                  <Text style={styles.predictionLabel}>Current GPA</Text>
                  <Text style={styles.predictionValue}>{predictiveAnalytics.currentGPA}</Text>
                </View>
                <Ionicons name="arrow-forward" size={24} color={COLORS.gray400} />
                <View style={styles.predictionCard}>
                  <Text style={styles.predictionLabel}>Predicted GPA</Text>
                  <Text style={[styles.predictionValue, { color: COLORS.success }]}>{predictiveAnalytics.predictedGPA}</Text>
                </View>
              </View>
              <View style={styles.confidenceBadge}>
                <Ionicons name="analytics" size={16} color={COLORS.primary} />
                <Text style={styles.confidenceText}>{predictiveAnalytics.confidence}% Confidence</Text>
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.detailSectionTitle}>Course Projections</Text>
                {predictiveAnalytics.projections.map((proj, index) => (
                  <View key={index} style={styles.projectionItem}>
                    <Text style={styles.projectionCourse}>{proj.course}</Text>
                    <View style={styles.projectionValues}>
                      <Text style={styles.projectionCurrent}>{proj.current}%</Text>
                      <Ionicons 
                        name={proj.trend === 'up' ? 'arrow-up' : proj.trend === 'down' ? 'arrow-down' : 'remove'} 
                        size={16} 
                        color={proj.trend === 'up' ? COLORS.success : proj.trend === 'down' ? COLORS.danger : COLORS.gray400} 
                      />
                      <Text style={[styles.projectionPredicted, { 
                        color: proj.trend === 'up' ? COLORS.success : proj.trend === 'down' ? COLORS.danger : COLORS.gray600 
                      }]}>{proj.predicted}%</Text>
                    </View>
                  </View>
                ))}
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.detailSectionTitle}>Insights</Text>
                {predictiveAnalytics.insights.map((insight, index) => (
                  <View key={index} style={styles.insightItem}>
                    <Ionicons name="bulb-outline" size={18} color={COLORS.primary} />
                    <Text style={styles.insightText}>{insight}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* --- NEW: SWOT Analysis Modal --- */}
      <Modal
        visible={showSWOT}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowSWOT(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.gradeDetailsModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>SWOT Analysis</Text>
              <TouchableOpacity onPress={() => setShowSWOT(false)}>
                <Ionicons name="close" size={28} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              <View style={styles.swotSection}>
                <View style={styles.swotSectionHeader}>
                  <Ionicons name="star" size={20} color={COLORS.success} />
                  <Text style={[styles.swotSectionTitle, { color: COLORS.success }]}>Strengths</Text>
                </View>
                {swotAnalysis.strengths.map((item, index) => (
                  <View key={index} style={styles.swotItem}>
                    <Ionicons name={item.icon} size={18} color={COLORS.success} />
                    <Text style={styles.swotItemText}>{item.text}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.swotSection}>
                <View style={styles.swotSectionHeader}>
                  <Ionicons name="warning" size={20} color={COLORS.accent} />
                  <Text style={[styles.swotSectionTitle, { color: COLORS.accent }]}>Weaknesses</Text>
                </View>
                {swotAnalysis.weaknesses.map((item, index) => (
                  <View key={index} style={styles.swotItem}>
                    <Ionicons name={item.icon} size={18} color={COLORS.accent} />
                    <Text style={styles.swotItemText}>{item.text}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.swotSection}>
                <View style={styles.swotSectionHeader}>
                  <Ionicons name="bulb" size={20} color={COLORS.primary} />
                  <Text style={[styles.swotSectionTitle, { color: COLORS.primary }]}>Opportunities</Text>
                </View>
                {swotAnalysis.opportunities.map((item, index) => (
                  <View key={index} style={styles.swotItem}>
                    <Ionicons name={item.icon} size={18} color={COLORS.primary} />
                    <Text style={styles.swotItemText}>{item.text}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.swotSection}>
                <View style={styles.swotSectionHeader}>
                  <Ionicons name="shield-checkmark" size={20} color={COLORS.danger} />
                  <Text style={[styles.swotSectionTitle, { color: COLORS.danger }]}>Threats</Text>
                </View>
                {swotAnalysis.threats.map((item, index) => (
                  <View key={index} style={styles.swotItem}>
                    <Ionicons name={item.icon} size={18} color={COLORS.danger} />
                    <Text style={styles.swotItemText}>{item.text}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

       {/* --- Bottom Nav is handled by the main student layout --- */}
    </View>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.light,
  },
  scrollContent: {
    paddingBottom: 80, // Ensure space for bottom nav if it overlaps
  },
  filtersSection: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
    gap: 12,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 12,
  },
  generatePDFButton: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 10,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  generatePDFButtonText: {
    fontSize: 15,
    color: COLORS.white,
    fontWeight: '600',
  },
  filterDropdown: {
    width: '100%',
    padding: 14, // p-3 adjusted
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8, // rounded-lg
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  filterText: {
    fontSize: 14, // text-sm
    color: COLORS.gray700,
  },
  kpiSection: {
    padding: 16, // p-4
    gap: 12, // space-y-3
  },
  kpiCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12, // rounded-xl
    padding: 16, // p-4
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2, // shadow-sm
    borderWidth: 1,
    borderColor: COLORS.gray100,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  kpiLabel: {
    fontSize: 14, // text-sm
    color: COLORS.gray600,
  },
  kpiValue: {
    fontSize: 24, // text-2xl
    fontWeight: 'bold',
    marginTop: 4,
  },
  kpiIconContainer: {
    width: 48, // w-12
    height: 48, // h-12
    borderRadius: 8, // rounded-lg
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12, // rounded-xl
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2, // shadow-sm
    borderWidth: 1,
    borderColor: COLORS.gray100,
    marginHorizontal: 16, // p-4 (applied as margin here)
    marginBottom: 16, // space-y-3 / space-y-6
  },
  cardTitle: {
    fontSize: 18, // text-lg
    fontWeight: '600', // font-semibold
    color: COLORS.gray900,
    flex: 1, // Take available space
  },

  chartContainer: {
    padding: 16, // p-4
    height: 256, // h-64 (adjust as needed)
  },
   chartLabels: { // Added for Bar Chart
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 10,
        paddingHorizontal: 20, // Adjust based on chart spacing
      },
    chartLabel: { // Added for Bar Chart
        fontSize: 10,
        color: '#666',
        width: 60, // Estimate width per label
        textAlign: 'center',
     },
   cardHeader: { // Reusable style for card headers
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16, // p-4
        borderBottomWidth: 1,
        borderBottomColor: COLORS.gray100,
   },
   viewAllText: {
        fontSize: 14, // text-sm
        color: COLORS.primary, // text-learnix-blue
   },
   legendContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      paddingHorizontal: 16,
      paddingBottom: 16,
      marginTop: 8,
   },
   legendItem: {
       flexDirection: 'row',
       alignItems: 'center',
       marginRight: 16,
       marginBottom: 8,
   },
   legendColor: {
       width: 12,
       height: 12,
       borderRadius: 6,
       marginRight: 6,
   },
   legendText: {
       fontSize: 12,
       color: COLORS.gray600,
   },
  activityList: {
    // Uses padding from parent card
  },
  activityItem: {
    padding: 16, // p-4
    flexDirection: 'row',
    alignItems: 'flex-start', // items-start
    gap: 12, // space-x-3
    borderTopWidth: 1, // divide-y
    borderTopColor: COLORS.gray100, // divide-gray-100
  },
  activityIconContainer: {
    width: 32, // w-8
    height: 32, // h-8
    borderRadius: 16, // rounded-full
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityInfo: {
    flex: 1,
  },
  activityText: {
    fontSize: 14, // text-sm
    fontWeight: '500', // font-medium
    color: COLORS.gray900,
  },
  activitySubText: {
    fontSize: 12, // text-xs
    color: COLORS.gray600,
  },
  activityTime: {
    fontSize: 12, // text-xs
    color: COLORS.gray500,
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerModal: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
    width: '80%',
    maxWidth: 400,
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 16,
    textAlign: 'center',
  },
  pickerOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: COLORS.gray50,
  },
  pickerOptionSelected: {
    backgroundColor: COLORS.blue50,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  pickerOptionText: {
    fontSize: 16,
    color: COLORS.gray700,
  },
  pickerOptionTextSelected: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  gradeDetailsModal: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    maxHeight: '80%',
    width: '100%',
    position: 'absolute',
    bottom: 0,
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
  gradeDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  gradeDetailLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  gradeBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradeBadgeText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  gradeDetailText: {
    fontSize: 16,
    color: COLORS.gray700,
  },
  gradeDetailValue: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  gradeDetailSummary: {
    marginTop: 20,
    padding: 16,
    backgroundColor: COLORS.blue50,
    borderRadius: 12,
    gap: 8,
  },
  summaryText: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.gray700,
  },
  // NEW: Performance Trends Styles
  trendLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    marginTop: 12,
  },
  trendLabelItem: {
    alignItems: 'center',
  },
  trendMonth: {
    fontSize: 12,
    color: COLORS.gray600,
    fontWeight: '600',
  },
  trendValue: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '700',
    marginTop: 4,
  },
  trendPredicted: {
    fontSize: 12,
    color: COLORS.gray400,
    fontStyle: 'italic',
    marginTop: 2,
  },
  trendInsight: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: COLORS.green50,
    borderRadius: 8,
    gap: 8,
  },
  trendInsightText: {
    fontSize: 14,
    color: COLORS.gray700,
    fontWeight: '500',
  },
  // NEW: Subject Deep Dive Styles
  subjectList: {
    padding: 16,
    gap: 12,
  },
  subjectCard: {
    backgroundColor: COLORS.gray50,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  subjectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  subjectName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    flex: 1,
  },
  subjectScoreBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  subjectScore: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
  subjectProgressBar: {
    height: 8,
    backgroundColor: COLORS.gray200,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  subjectProgress: {
    height: '100%',
    borderRadius: 4,
  },
  subjectQuickInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  strengthTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  strengthText: {
    fontSize: 12,
    color: COLORS.success,
    fontWeight: '500',
  },
  weaknessTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  weaknessText: {
    fontSize: 12,
    color: COLORS.warning,
    fontWeight: '500',
  },
  // NEW: SWOT Analysis Styles
  swotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 12,
  },
  swotQuadrant: {
    width: '48%',
    padding: 16,
    borderRadius: 12,
    minHeight: 100,
    justifyContent: 'space-between',
  },
  swotHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  swotTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  swotCount: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.gray900,
  },
  swotActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 8,
    gap: 8,
  },
  swotActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  // NEW: Modal Detail Styles
  detailSection: {
    marginBottom: 24,
  },
  detailSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 12,
  },
  overallScoreCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
  },
  overallScoreValue: {
    fontSize: 48,
    fontWeight: '700',
    color: COLORS.white,
  },
  overallScoreLabel: {
    fontSize: 14,
    color: COLORS.white,
    marginTop: 8,
  },
  breakdownItem: {
    marginBottom: 16,
  },
  breakdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  breakdownCategory: {
    fontSize: 14,
    color: COLORS.gray700,
    fontWeight: '500',
  },
  breakdownScore: {
    fontSize: 14,
    color: COLORS.gray900,
    fontWeight: '600',
  },
  breakdownBar: {
    height: 8,
    backgroundColor: COLORS.gray200,
    borderRadius: 4,
    overflow: 'hidden',
  },
  breakdownProgress: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  strengthItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    backgroundColor: COLORS.green50,
    borderRadius: 8,
    marginBottom: 8,
  },
  strengthItemText: {
    fontSize: 14,
    color: COLORS.gray700,
    flex: 1,
  },
  weaknessItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    backgroundColor: COLORS.orange100,
    borderRadius: 8,
    marginBottom: 8,
  },
  weaknessItemText: {
    fontSize: 14,
    color: COLORS.gray700,
    flex: 1,
  },
  recommendationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  recommendationDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
    marginTop: 6,
  },
  recommendationText: {
    fontSize: 14,
    color: COLORS.gray700,
    flex: 1,
    lineHeight: 20,
  },
  // NEW: Predictions Modal Styles
  predictionSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  predictionCard: {
    alignItems: 'center',
    padding: 16,
    backgroundColor: COLORS.gray50,
    borderRadius: 12,
    minWidth: 120,
  },
  predictionLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    marginBottom: 8,
  },
  predictionValue: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.gray900,
  },
  confidenceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: COLORS.blue50,
    borderRadius: 8,
    marginBottom: 24,
  },
  confidenceText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  projectionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: COLORS.gray50,
    borderRadius: 8,
    marginBottom: 8,
  },
  projectionCourse: {
    fontSize: 14,
    color: COLORS.gray700,
    fontWeight: '500',
    flex: 1,
  },
  projectionValues: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  projectionCurrent: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  projectionPredicted: {
    fontSize: 14,
    fontWeight: '600',
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 12,
    backgroundColor: COLORS.blue50,
    borderRadius: 8,
    marginBottom: 8,
  },
  insightText: {
    fontSize: 14,
    color: COLORS.gray700,
    flex: 1,
    lineHeight: 20,
  },
  // NEW: SWOT Modal Styles
  swotSection: {
    marginBottom: 24,
  },
  swotSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  swotSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  swotItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 12,
    backgroundColor: COLORS.gray50,
    borderRadius: 8,
    marginBottom: 8,
  },
  swotItemText: {
    fontSize: 14,
    color: COLORS.gray700,
    flex: 1,
    lineHeight: 20,
  },
  blue100: {
    backgroundColor: COLORS.blue50,
  },
  green100: {
    backgroundColor: COLORS.green50,
  },
});

export default AnalyticsScreen;
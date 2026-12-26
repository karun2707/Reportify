import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import { useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { enhancedAnalyticsService } from '../services/enhancedAnalyticsService';

const { width } = Dimensions.get('window');

const EnhancedAnalyticsDashboard = () => {
    const router = useRouter();
    const { auth } = useAuth();
    const { getAllUsers, getUserCourses, getStudentPerformances, loading } = useData();
    
    const [analyticsData, setAnalyticsData] = useState({
        totalStudents: 0,
        totalTeachers: 0,
        totalCourses: 0,
        atRiskStudents: 0,
        averageGrade: 0,
        gradeDistribution: [],
        performanceTrend: [],
        comparativeData: [],
        predictions: [],
        courseBreakdown: []
    });
    
    const [timePeriod, setTimePeriod] = useState('monthly');
    const [reportType, setReportType] = useState('institutional');
    const [loadingData, setLoadingData] = useState(false);
    const [exporting, setExporting] = useState(false);

    useEffect(() => {
        loadAnalyticsData();
    }, [timePeriod]);

    const loadAnalyticsData = async () => {
        if (loading) return;
        
        setLoadingData(true);
        try {
            // Get all users
            const allUsers = await getAllUsers();
            const students = allUsers.filter(user => user.role === 'student');
            const teachers = allUsers.filter(user => user.role === 'teacher');
            
            // Get all courses
            let allCourses = [];
            for (const teacher of teachers) {
                const courses = await getUserCourses(teacher.id);
                allCourses = [...allCourses, ...courses];
            }
            
            // Get all performances
            let allPerformances = [];
            for (const student of students) {
                const performances = await getStudentPerformances(student.id);
                allPerformances = [...allPerformances, ...performances];
            }
            
            // Calculate analytics
            const averageGrade = enhancedAnalyticsService.calculateStudentAverage(allPerformances);
            const gradeDistribution = enhancedAnalyticsService.calculateGradeDistribution(allPerformances);
            const atRiskStudents = enhancedAnalyticsService.identifyAtRiskStudents(students, allPerformances);
            const performanceTrend = enhancedAnalyticsService.generateTrendData(allPerformances, timePeriod);
            const comparativeData = enhancedAnalyticsService.generateComparativeAnalytics(students, allPerformances);
            const courseBreakdown = enhancedAnalyticsService.generateCourseBreakdown(allCourses, allPerformances);
            const predictions = comparativeData.slice(0, 5).map(student => ({
                ...student,
                prediction: enhancedAnalyticsService.predictPerformanceTrend(
                    allPerformances.filter(p => p.studentId === student.studentId)
                )
            }));
            
            // Add course breakdown to analytics data
            setAnalyticsData({
                totalStudents: students.length,
                totalTeachers: teachers.length,
                totalCourses: allCourses.length,
                atRiskStudents: atRiskStudents.length,
                averageGrade: Math.round(averageGrade * 100) / 100,
                gradeDistribution,
                performanceTrend,
                comparativeData,
                predictions,
                courseBreakdown
            });
            
            setAnalyticsData({
                totalStudents: students.length,
                totalTeachers: teachers.length,
                totalCourses: allCourses.length,
                atRiskStudents: atRiskStudents.length,
                averageGrade: Math.round(averageGrade * 100) / 100,
                gradeDistribution,
                performanceTrend,
                comparativeData,
                predictions
            });
        } catch (error) {
            console.error('Error loading analytics:', error);
            Alert.alert('Error', 'Failed to load analytics data');
        } finally {
            setLoadingData(false);
        }
    };

    const renderGradeDistribution = () => {
        const maxCount = Math.max(...analyticsData.gradeDistribution.map(item => item.count), 1);
        
        return (
            <View style={styles.chartContainer}>
                <View style={styles.chartHeader}>
                    <Text style={styles.chartTitle}>Grade Distribution</Text>
                    <TouchableOpacity onPress={() => router.push('/(teacher)/gradebook')}>
                        <Text style={styles.viewDetailsText}>View Details</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.barsContainer}>
                    {analyticsData.gradeDistribution.map((item, index) => (
                        <View key={index} style={styles.barContainer}>
                            <View style={styles.barValueContainer}>
                                <Text style={styles.barValue}>{item.count}</Text>
                            </View>
                            <View style={styles.barWrapper}>
                                <View 
                                    style={[
                                        styles.bar, 
                                        { 
                                            height: `${(item.count / maxCount) * 80}%`,
                                            backgroundColor: getBarColor(item.range)
                                        }
                                    ]} 
                                />
                            </View>
                            <Text style={styles.barLabel} numberOfLines={1}>{item.range.split(' ')[0]}</Text>
                        </View>
                    ))}
                </View>
            </View>
        );
    };

    const getBarColor = (range) => {
        if (range.includes('A')) return '#10B981';
        if (range.includes('B')) return '#3B82F6';
        if (range.includes('C')) return '#F59E0B';
        if (range.includes('D')) return '#EF4444';
        return '#9CA3AF';
    };

    const renderPerformanceTrend = () => {
        if (analyticsData.performanceTrend.length === 0) return null;
        
        const maxValue = Math.max(...analyticsData.performanceTrend.map(item => item.average), 100);
        const minValue = Math.min(...analyticsData.performanceTrend.map(item => item.average), 0);
        const range = maxValue - minValue || 1;
        
        return (
            <View style={styles.chartContainer}>
                <View style={styles.chartHeader}>
                    <Text style={styles.chartTitle}>Performance Trend</Text>
                    <View style={styles.timeSelector}>
                        <TouchableOpacity 
                            style={[styles.timeButton, timePeriod === 'weekly' && styles.activeTimeButton]}
                            onPress={() => setTimePeriod('weekly')}
                        >
                            <Text style={[styles.timeButtonText, timePeriod === 'weekly' && styles.activeTimeButtonText]}>Weekly</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={[styles.timeButton, timePeriod === 'monthly' && styles.activeTimeButton]}
                            onPress={() => setTimePeriod('monthly')}
                        >
                            <Text style={[styles.timeButtonText, timePeriod === 'monthly' && styles.activeTimeButtonText]}>Monthly</Text>
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={styles.trendChart}>
                    {analyticsData.performanceTrend.map((item, index) => (
                        <View key={index} style={styles.trendPointContainer}>
                            <View 
                                style={[
                                    styles.trendPoint, 
                                    { 
                                        height: `${((item.average - minValue) / range) * 80 + 10}%`,
                                        backgroundColor: item.average >= 70 ? '#10B981' : '#EF4444'
                                    }
                                ]} 
                            />
                            <Text style={styles.trendLabel} numberOfLines={1}>
                                {item.period}
                            </Text>
                        </View>
                    ))}
                </View>
            </View>
        );
    };

    const renderPredictions = () => {
        if (analyticsData.predictions.length === 0) return null;
        
        return (
            <View style={styles.chartContainer}>
                <Text style={styles.chartTitle}>Performance Predictions</Text>
                <View style={styles.predictionsList}>
                    {analyticsData.predictions.map((student, index) => (
                        <View key={index} style={styles.predictionItem}>
                            <View style={styles.predictionHeader}>
                                <Text style={styles.predictionName}>{student.studentName}</Text>
                                <View style={[
                                    styles.predictionBadge,
                                    { backgroundColor: student.prediction.trend === 'improving' ? '#10B981' : 
                                                     student.prediction.trend === 'declining' ? '#EF4444' : '#F59E0B' }
                                ]}>
                                    <Text style={styles.predictionBadgeText}>
                                        {student.prediction.trend === 'improving' ? '↑' : 
                                         student.prediction.trend === 'declining' ? '↓' : '→'}
                                    </Text>
                                </View>
                            </View>
                            <View style={styles.predictionDetails}>
                                <Text style={styles.predictionScore}>Predicted: {student.prediction.prediction}%</Text>
                                <Text style={styles.predictionConfidence}>Confidence: {student.prediction.confidence}%</Text>
                            </View>
                        </View>
                    ))}
                </View>
            </View>
        );
    };

    const renderComparativeAnalytics = () => {
        const topPerformers = analyticsData.comparativeData.slice(0, 5);
        if (topPerformers.length === 0) return null;
        
        return (
            <View style={styles.chartContainer}>
                <Text style={styles.chartTitle}>Top Performers</Text>
                <View style={styles.comparativeList}>
                    {topPerformers.map((student, index) => (
                        <View key={index} style={styles.comparativeItem}>
                            <View style={styles.rankContainer}>
                                <Text style={styles.rankText}>{index + 1}</Text>
                            </View>
                            <View style={styles.studentInfo}>
                                <Text style={styles.studentName}>{student.studentName}</Text>
                                <Text style={styles.studentGrade}>Avg: {student.averageGrade}%</Text>
                            </View>
                            <View style={styles.attendanceContainer}>
                                <Text style={styles.attendanceText}>{student.attendanceRate}%</Text>
                                <Text style={styles.attendanceLabel}>Attendance</Text>
                            </View>
                        </View>
                    ))}
                </View>
            </View>
        );
    };

    const renderCourseBreakdown = () => {
        // Use the course breakdown from analytics data
        const topCourses = analyticsData.courseBreakdown ? analyticsData.courseBreakdown.slice(0, 5) : [];
        
        if (!topCourses || topCourses.length === 0) return null;
        
        return (
            <View style={styles.chartContainer}>
                <Text style={styles.chartTitle}>Course Performance Breakdown</Text>
                <View style={styles.comparativeList}>
                    {topCourses.map((course, index) => (
                        <View key={course.courseId || index} style={styles.comparativeItem}>
                            <View style={styles.rankContainer}>
                                <Text style={styles.rankText}>{index + 1}</Text>
                            </View>
                            <View style={styles.courseInfo}>
                                <Text style={styles.courseName}>{course.courseCode} - {course.courseName}</Text>
                                <Text style={styles.courseDepartment}>{course.department}</Text>
                            </View>
                            <View style={styles.performanceContainer}>
                                <Text style={styles.performanceText}>{course.avgGrade}%</Text>
                                <Text style={styles.performanceLabel}>Avg Grade</Text>
                            </View>
                        </View>
                    ))}
                </View>
            </View>
        );
    };

    const generateReport = async () => {
        try {
            // Get all data needed for report
            const allUsers = await getAllUsers();
            const students = allUsers.filter(user => user.role === 'student');
            const teachers = allUsers.filter(user => user.role === 'teacher');
            
            let allCourses = [];
            for (const teacher of teachers) {
                const courses = await getUserCourses(teacher.id);
                allCourses = [...allCourses, ...courses];
            }
            
            let allPerformances = [];
            for (const student of students) {
                const performances = await getStudentPerformances(student.id);
                allPerformances = [...allPerformances, ...performances];
            }
            
            // Generate report based on selected type
            const reportData = {
                students,
                teachers,
                courses: allCourses,
                performances: allPerformances
            };
            
            const report = enhancedAnalyticsService.generateReport(reportType, reportData);
            return report;
        } catch (error) {
            console.error('Error generating report:', error);
            throw error;
        }
    };

    const exportReport = async (format = 'json') => {
        setExporting(true);
        try {
            const report = await generateReport();
            const exportedData = enhancedAnalyticsService.exportReport(report, format);
            
            // Handle different platforms for saving/downloading the file
            if (Platform.OS === 'web') {
                // For web, create a downloadable link
                const blob = new Blob([exportedData], { type: format === 'json' ? 'application/json' : 'text/csv' });
                const url = URL.createObjectURL(blob);
                
                const a = document.createElement('a');
                a.href = url;
                a.download = `reportify_${reportType}_report_${new Date().getTime()}.${format}`;
                document.body.appendChild(a);
                a.click();
                
                // Clean up
                setTimeout(() => {
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                }, 100);
            } else {
                // For mobile platforms, save to document directory and share
                if (!FileSystem.documentDirectory) {
                    Alert.alert('Error', 'Document directory is not available on this device.');
                    console.error('Document directory is not available on this platform:', Platform.OS);
                    return;
                }
                
                // Save to file
                const fileName = `reportify_${reportType}_report_${new Date().getTime()}.${format}`;
                const fileUri = `${FileSystem.documentDirectory}${fileName}`;
                
                await FileSystem.writeAsStringAsync(fileUri, exportedData);
                
                // Share the file
                if (await Sharing.isAvailableAsync()) {
                    await Sharing.shareAsync(fileUri);
                } else {
                    Alert.alert('Error', 'Sharing is not available on this device');
                }
            }
        } catch (error) {
            console.error('Error exporting report:', error);
            Alert.alert('Error', 'Failed to export report');
        } finally {
            setExporting(false);
        }
    };

    if (loading || loadingData) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#374151" />
                    <Text style={styles.loadingText}>Loading analytics...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity 
                    onPress={() => router.back()} 
                    style={styles.backButton}
                >
                    <Ionicons name="arrow-back" size={24} color="#374151" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Enhanced Analytics Dashboard</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Summary Cards */}
                <View style={styles.summaryContainer}>
                    <View style={styles.summaryCard}>
                        <Text style={styles.summaryValue}>{analyticsData.totalStudents}</Text>
                        <Text style={styles.summaryLabel}>Total Students</Text>
                    </View>
                    
                    <View style={styles.summaryCard}>
                        <Text style={styles.summaryValue}>{analyticsData.totalTeachers}</Text>
                        <Text style={styles.summaryLabel}>Total Teachers</Text>
                    </View>
                    
                    <View style={styles.summaryCard}>
                        <Text style={styles.summaryValue}>{analyticsData.totalCourses}</Text>
                        <Text style={styles.summaryLabel}>Total Courses</Text>
                    </View>
                    
                    <View style={[styles.summaryCard, styles.warningCard]}>
                        <Text style={styles.summaryValue}>{analyticsData.atRiskStudents}</Text>
                        <Text style={styles.summaryLabel}>At-Risk Students</Text>
                    </View>
                </View>

                {/* Average Grade */}
                <View style={styles.metricCard}>
                    <Text style={styles.metricLabel}>Institution Average Grade</Text>
                    <Text style={styles.metricValue}>{analyticsData.averageGrade}%</Text>
                </View>

                {/* Report Generation Section */}
                <View style={styles.reportSection}>
                    <Text style={styles.sectionTitle}>Generate Reports</Text>
                    <View style={styles.reportOptions}>
                        <View style={styles.reportTypeSelector}>
                            <Text style={styles.selectorLabel}>Report Type:</Text>
                            <View style={styles.selectorButtons}>
                                <TouchableOpacity 
                                    style={[styles.selectorButton, reportType === 'institutional' && styles.activeSelector]}
                                    onPress={() => setReportType('institutional')}
                                >
                                    <Text style={[styles.selectorText, reportType === 'institutional' && styles.activeSelectorText]}>Institutional</Text>
                                </TouchableOpacity>
                                <TouchableOpacity 
                                    style={[styles.selectorButton, reportType === 'student_performance' && styles.activeSelector]}
                                    onPress={() => setReportType('student_performance')}
                                >
                                    <Text style={[styles.selectorText, reportType === 'student_performance' && styles.activeSelectorText]}>Student</Text>
                                </TouchableOpacity>
                                <TouchableOpacity 
                                    style={[styles.selectorButton, reportType === 'class_performance' && styles.activeSelector]}
                                    onPress={() => setReportType('class_performance')}
                                >
                                    <Text style={[styles.selectorText, reportType === 'class_performance' && styles.activeSelectorText]}>Class</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                        <View style={styles.exportButtons}>
                            <TouchableOpacity 
                                style={[styles.exportButton, styles.jsonButton]}
                                onPress={() => exportReport('json')}
                                disabled={exporting}
                            >
                                {exporting ? (
                                    <ActivityIndicator size="small" color="#FFFFFF" />
                                ) : (
                                    <Text style={styles.exportButtonText}>Export JSON</Text>
                                )}
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={[styles.exportButton, styles.csvButton]}
                                onPress={() => exportReport('csv')}
                                disabled={exporting}
                            >
                                {exporting ? (
                                    <ActivityIndicator size="small" color="#FFFFFF" />
                                ) : (
                                    <Text style={styles.exportButtonText}>Export CSV</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* Charts */}
                {renderGradeDistribution()}
                {renderPerformanceTrend()}
                {renderPredictions()}
                {renderComparativeAnalytics()}
                {renderCourseBreakdown()}

            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#6B7280',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1F2937',
    },
    content: {
        flex: 1,
        paddingHorizontal: 16,
    },
    summaryContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginVertical: 16,
    },
    summaryCard: {
        width: '48%',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    warningCard: {
        backgroundColor: '#FEF3C7',
        borderColor: '#F59E0B',
        borderWidth: 1,
    },
    summaryValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 4,
    },
    summaryLabel: {
        fontSize: 14,
        color: '#6B7280',
    },
    metricCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    metricLabel: {
        fontSize: 14,
        color: '#6B7280',
        marginBottom: 4,
    },
    metricValue: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#1F2937',
    },
    reportSection: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 12,
    },
    reportOptions: {
        gap: 16,
    },
    reportTypeSelector: {
        marginBottom: 8,
    },
    selectorLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#374151',
        marginBottom: 8,
    },
    selectorButtons: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    selectorButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        backgroundColor: '#E5E7EB',
    },
    activeSelector: {
        backgroundColor: '#374151',
    },
    selectorText: {
        fontSize: 12,
        color: '#6B7280',
    },
    activeSelectorText: {
        color: '#FFFFFF',
        fontWeight: '500',
    },
    exportButtons: {
        flexDirection: 'row',
        gap: 8,
    },
    exportButton: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    jsonButton: {
        backgroundColor: '#3B82F6',
    },
    csvButton: {
        backgroundColor: '#10B981',
    },
    exportButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '500',
    },
    chartContainer: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    chartHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    chartTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
    },
    viewDetailsText: {
        fontSize: 14,
        color: '#3B82F6',
        fontWeight: '500',
    },
    timeSelector: {
        flexDirection: 'row',
        backgroundColor: '#E5E7EB',
        borderRadius: 20,
        padding: 2,
    },
    timeButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 18,
    },
    activeTimeButton: {
        backgroundColor: '#374151',
    },
    timeButtonText: {
        fontSize: 12,
        color: '#6B7280',
    },
    activeTimeButtonText: {
        color: '#FFFFFF',
        fontWeight: '500',
    },
    barsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'flex-end',
        height: 120,
    },
    barContainer: {
        alignItems: 'center',
        width: width * 0.15,
    },
    barValueContainer: {
        height: 20,
        justifyContent: 'center',
        marginBottom: 4,
    },
    barValue: {
        fontSize: 12,
        fontWeight: '500',
        color: '#1F2937',
    },
    barWrapper: {
        height: 80,
        justifyContent: 'flex-end',
        marginBottom: 4,
    },
    bar: {
        width: 24,
        borderRadius: 4,
    },
    barLabel: {
        fontSize: 10,
        color: '#6B7280',
        textAlign: 'center',
    },
    trendChart: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'flex-end',
        height: 120,
    },
    trendPointContainer: {
        alignItems: 'center',
        width: width * 0.15,
    },
    trendPoint: {
        width: 24,
        borderRadius: 4,
    },
    trendLabel: {
        fontSize: 10,
        color: '#6B7280',
        textAlign: 'center',
        marginTop: 4,
    },
    predictionsList: {
        gap: 12,
    },
    predictionItem: {
        padding: 12,
        backgroundColor: '#F9FAFB',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    predictionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    predictionName: {
        fontSize: 14,
        fontWeight: '500',
        color: '#1F2937',
    },
    predictionBadge: {
        width: 24,
        height: 24,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    predictionBadgeText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: 'bold',
    },
    predictionDetails: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    predictionScore: {
        fontSize: 12,
        color: '#6B7280',
    },
    predictionConfidence: {
        fontSize: 12,
        color: '#6B7280',
    },
    comparativeList: {
        gap: 8,
    },
    comparativeItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    rankContainer: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#E5E7EB',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    rankText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#6B7280',
    },
    studentInfo: {
        flex: 1,
    },
    studentName: {
        fontSize: 14,
        fontWeight: '500',
        color: '#1F2937',
    },
    studentGrade: {
        fontSize: 12,
        color: '#6B7280',
    },
    courseInfo: {
        flex: 1,
    },
    courseName: {
        fontSize: 14,
        fontWeight: '500',
        color: '#1F2937',
    },
    courseDepartment: {
        fontSize: 12,
        color: '#6B7280',
    },
    attendanceContainer: {
        alignItems: 'center',
    },
    attendanceText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1F2937',
    },
    attendanceLabel: {
        fontSize: 10,
        color: '#6B7280',
    },
    performanceContainer: {
        alignItems: 'center',
    },
    performanceText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1F2937',
    },
    performanceLabel: {
        fontSize: 10,
        color: '#6B7280',
    },
});

export default EnhancedAnalyticsDashboard;
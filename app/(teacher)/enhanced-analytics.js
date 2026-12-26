import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { analyticsService } from '../services/analyticsService';

const { width } = Dimensions.get('window');

const EnhancedAnalyticsScreen = () => {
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
        performanceTrend: []
    });
    
    const [timePeriod, setTimePeriod] = useState('monthly');
    const [loadingData, setLoadingData] = useState(false);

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
            const averageGrade = analyticsService.calculateStudentAverage(allPerformances);
            const gradeDistribution = analyticsService.calculateGradeDistribution(allPerformances);
            const atRiskStudents = analyticsService.identifyAtRiskStudents(students, allPerformances);
            const performanceTrend = analyticsService.generateTrendData(allPerformances, timePeriod);
            
            setAnalyticsData({
                totalStudents: students.length,
                totalTeachers: teachers.length,
                totalCourses: allCourses.length,
                atRiskStudents: atRiskStudents.length,
                averageGrade: Math.round(averageGrade * 100) / 100,
                gradeDistribution,
                performanceTrend
            });
        } catch (error) {
            console.error('Error loading analytics:', error);
        } finally {
            setLoadingData(false);
        }
    };

    const renderGradeDistribution = () => {
        const maxCount = Math.max(...analyticsData.gradeDistribution.map(item => item.count), 1);
        
        return (
            <View style={styles.chartContainer}>
                <Text style={styles.chartTitle}>Grade Distribution</Text>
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
            <View style={styles.trendContainer}>
                <Text style={styles.chartTitle}>Performance Trend</Text>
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
                <Text style={styles.headerTitle}>Enhanced Analytics</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView style={styles.content}>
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
                    <Text style={styles.metricLabel}>Average Grade</Text>
                    <Text style={styles.metricValue}>{analyticsData.averageGrade}%</Text>
                </View>

                {/* Time Period Selector */}
                <View style={styles.timeSelector}>
                    <Text style={styles.selectorLabel}>Time Period:</Text>
                    <View style={styles.selectorButtons}>
                        <TouchableOpacity 
                            style={[styles.selectorButton, timePeriod === 'weekly' && styles.activeSelector]}
                            onPress={() => setTimePeriod('weekly')}
                        >
                            <Text style={[styles.selectorText, timePeriod === 'weekly' && styles.activeSelectorText]}>Weekly</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={[styles.selectorButton, timePeriod === 'monthly' && styles.activeSelector]}
                            onPress={() => setTimePeriod('monthly')}
                        >
                            <Text style={[styles.selectorText, timePeriod === 'monthly' && styles.activeSelectorText]}>Monthly</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Charts */}
                {renderGradeDistribution()}
                {renderPerformanceTrend()}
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
    timeSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    selectorLabel: {
        fontSize: 16,
        fontWeight: '500',
        color: '#1F2937',
        marginRight: 12,
    },
    selectorButtons: {
        flexDirection: 'row',
        backgroundColor: '#E5E7EB',
        borderRadius: 20,
        padding: 2,
    },
    selectorButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 18,
    },
    activeSelector: {
        backgroundColor: '#374151',
    },
    selectorText: {
        fontSize: 14,
        color: '#6B7280',
    },
    activeSelectorText: {
        color: '#FFFFFF',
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
    chartTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 16,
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
    trendContainer: {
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
    trendChart: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'flex-end',
        height: 120,
    },
    trendPointContainer: {
        alignItems: 'center',
        width: width * 0.2,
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
});

export default EnhancedAnalyticsScreen;
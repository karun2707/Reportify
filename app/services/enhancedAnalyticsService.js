// Enhanced Analytics service for Reportify application with predictive analytics and customizable reporting
import { analyticsService } from './analyticsService';

export const enhancedAnalyticsService = {
  // ... existing analyticsService functions ...
  ...analyticsService,

  // Predict student performance trend using linear regression
  predictPerformanceTrend: (performances, daysAhead = 30) => {
    if (!performances || performances.length < 2) return { prediction: 'Insufficient data', confidence: 0 };
    
    // Prepare data points with timestamps
    const dataPoints = performances
      .filter(p => p.updatedAt || p.createdAt)
      .map(p => ({
        date: new Date(p.updatedAt || p.createdAt),
        grades: [
          p.cat1, p.cat2, p.cat3,
          p.assignment1, p.assignment2,
          p.quiz1, p.quiz2
        ].filter(grade => grade !== null && grade !== undefined)
      }))
      .filter(p => p.grades.length > 0)
      .map(p => ({
        timestamp: p.date.getTime(),
        average: p.grades.reduce((sum, grade) => sum + grade, 0) / p.grades.length
      }))
      .sort((a, b) => a.timestamp - b.timestamp);
    
    if (dataPoints.length < 2) return { prediction: 'Insufficient data', confidence: 0 };
    
    // Simple linear regression
    const n = dataPoints.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
    
    dataPoints.forEach(point => {
      sumX += point.timestamp;
      sumY += point.average;
      sumXY += point.timestamp * point.average;
      sumXX += point.timestamp * point.timestamp;
    });
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    // Predict future performance
    const lastTimestamp = dataPoints[dataPoints.length - 1].timestamp;
    const futureTimestamp = lastTimestamp + (daysAhead * 24 * 60 * 60 * 1000);
    const predictedScore = slope * futureTimestamp + intercept;
    
    // Calculate confidence based on R-squared value
    let sumSquaredErrors = 0;
    let sumSquaredTotal = 0;
    const meanY = sumY / n;
    
    dataPoints.forEach(point => {
      const predicted = slope * point.timestamp + intercept;
      sumSquaredErrors += Math.pow(point.average - predicted, 2);
      sumSquaredTotal += Math.pow(point.average - meanY, 2);
    });
    
    const rSquared = 1 - (sumSquaredErrors / sumSquaredTotal);
    const confidence = Math.max(0, Math.min(100, Math.round(rSquared * 100)));
    
    return {
      prediction: Math.max(0, Math.min(100, Math.round(predictedScore))),
      confidence,
      trend: slope > 0 ? 'improving' : slope < 0 ? 'declining' : 'stable'
    };
  },

  // Generate comparative analytics between students
  generateComparativeAnalytics: (students, performances) => {
    if (!students || !performances) return [];
    
    return students.map(student => {
      const studentPerformances = performances.filter(p => p.studentId === student.id);
      const averageGrade = enhancedAnalyticsService.calculateStudentAverage(studentPerformances);
      const attendanceRate = studentPerformances.length > 0 ? 
        enhancedAnalyticsService.calculateAttendanceRate(
          studentPerformances[0].totalClasses || 0,
          studentPerformances[0].attendedClasses || 0
        ) : 0;
      
      return {
        studentId: student.id,
        studentName: student.name,
        averageGrade: Math.round(averageGrade * 100) / 100,
        attendanceRate,
        totalAssignments: studentPerformances.length,
        performanceTrend: enhancedAnalyticsService.predictPerformanceTrend(studentPerformances)
      };
    }).sort((a, b) => b.averageGrade - a.averageGrade);
  },

  // NEW: Extract course breakdown from comparative data
  generateCourseBreakdown: (courses, performances) => {
    if (!courses || !performances) return [];
    
    // Group performances by course and calculate average grades
    const courseMap = {};
    
    performances.forEach(performance => {
      const courseId = performance.courseId;
      if (!courseMap[courseId]) {
        const course = courses.find(c => c.id === courseId);
        courseMap[courseId] = {
          courseId: courseId,
          courseCode: course?.code || 'Unknown',
          courseName: course?.name || 'Unknown Course',
          department: course?.department || 'N/A',
          totalGrades: 0,
          studentCount: 0,
          performances: []
        };
      }
      courseMap[courseId].performances.push(performance);
      courseMap[courseId].totalGrades += enhancedAnalyticsService.calculateStudentAverage([performance]);
      courseMap[courseId].studentCount++;
    });
    
    // Calculate average grade per course
    const courseBreakdown = Object.values(courseMap).map(courseData => ({
      courseId: courseData.courseId,
      courseCode: courseData.courseCode,
      courseName: courseData.courseName,
      department: courseData.department,
      avgGrade: Math.round(courseData.totalGrades / courseData.studentCount * 100) / 100,
      studentCount: courseData.studentCount
    }));
    
    // Sort by average grade descending
    return courseBreakdown.sort((a, b) => b.avgGrade - a.avgGrade);
  },

  // Identify performance improvement opportunities
  identifyImprovementOpportunities: (studentId, performances, courses) => {
    const studentPerformances = performances.filter(p => p.studentId === studentId);
    if (studentPerformances.length === 0) return [];
    
    const opportunities = [];
    
    studentPerformances.forEach(performance => {
      const course = courses.find(c => c.id === performance.courseId);
      if (!course) return;
      
      const grades = [
        { name: 'CAT 1', value: performance.cat1 },
        { name: 'CAT 2', value: performance.cat2 },
        { name: 'CAT 3', value: performance.cat3 },
        { name: 'Assignment 1', value: performance.assignment1 },
        { name: 'Assignment 2', value: performance.assignment2 },
        { name: 'Quiz 1', value: performance.quiz1 },
        { name: 'Quiz 2', value: performance.quiz2 }
      ].filter(g => g.value !== null && g.value !== undefined);
      
      if (grades.length === 0) return;
      
      const average = grades.reduce((sum, g) => sum + g.value, 0) / grades.length;
      
      // Identify weak areas (grades below 70%)
      const weakAreas = grades.filter(g => g.value < 70);
      
      if (weakAreas.length > 0) {
        opportunities.push({
          courseId: performance.courseId,
          courseName: course.name,
          averageGrade: Math.round(average * 100) / 100,
          weakAreas: weakAreas.map(area => ({
            assessment: area.name,
            score: area.value
          })),
          recommendation: `Focus on improving ${weakAreas.map(a => a.name).join(', ')} in ${course.name}`
        });
      }
    });
    
    return opportunities;
  },

  // Generate customizable reports
  generateReport: (type, data, options = {}) => {
    const report = {
      generatedAt: new Date().toISOString(),
      type,
      title: enhancedAnalyticsService.getReportTitle(type),
      data: {},
      summary: {},
      filters: options.filters || {}
    };
    
    switch (type) {
      case 'student_performance':
        report.data = enhancedAnalyticsService.generateStudentPerformanceReport(data.students, data.performances, data.courses);
        report.summary = enhancedAnalyticsService.generateStudentPerformanceSummary(data.students, data.performances);
        break;
      case 'class_performance':
        report.data = enhancedAnalyticsService.generateClassPerformanceReport(data.course, data.students, data.performances);
        report.summary = enhancedAnalyticsService.generateClassPerformanceSummary(data.course, data.students, data.performances);
        break;
      case 'institutional':
        report.data = enhancedAnalyticsService.generateInstitutionalReport(data.students, data.teachers, data.courses, data.performances);
        report.summary = enhancedAnalyticsService.generateInstitutionalSummary(data.students, data.teachers, data.courses, data.performances);
        break;
      default:
        throw new Error(`Unsupported report type: ${type}`);
    }
    
    return report;
  },

  // Get report title based on type
  getReportTitle: (type) => {
    const titles = {
      'student_performance': 'Student Performance Report',
      'class_performance': 'Class Performance Report',
      'institutional': 'Institutional Analytics Report'
    };
    return titles[type] || 'Analytics Report';
  },

  // Generate student performance report
  generateStudentPerformanceReport: (students, performances, courses) => {
    return students.map(student => {
      const studentPerformances = performances.filter(p => p.studentId === student.id);
      const comparativeData = enhancedAnalyticsService.generateComparativeAnalytics([student], studentPerformances);
      const improvementOpportunities = enhancedAnalyticsService.identifyImprovementOpportunities(student.id, studentPerformances, courses);
      const trendData = enhancedAnalyticsService.generateTrendData(studentPerformances);
      const prediction = enhancedAnalyticsService.predictPerformanceTrend(studentPerformances);
      
      return {
        student,
        performance: comparativeData[0] || {},
        trendData,
        prediction,
        improvementOpportunities,
        coursePerformances: studentPerformances.map(performance => {
          const course = courses.find(c => c.id === performance.courseId);
          return {
            course,
            performance,
            averageGrade: enhancedAnalyticsService.calculateStudentAverage([performance])
          };
        })
      };
    });
  },

  // Generate student performance summary
  generateStudentPerformanceSummary: (students, performances) => {
    const totalStudents = students.length;
    const comparativeData = enhancedAnalyticsService.generateComparativeAnalytics(students, performances);
    const atRiskStudents = comparativeData.filter(student => student.averageGrade < 60);
    const topPerformers = comparativeData.filter(student => student.averageGrade >= 90);
    const averageGrade = comparativeData.reduce((sum, student) => sum + student.averageGrade, 0) / totalStudents;
    
    return {
      totalStudents,
      averageGrade: Math.round(averageGrade * 100) / 100,
      atRiskStudents: atRiskStudents.length,
      topPerformers: topPerformers.length,
      performanceDistribution: enhancedAnalyticsService.calculateGradeDistribution(performances)
    };
  },

  // Generate class performance report
  generateClassPerformanceReport: (course, students, performances) => {
    const coursePerformances = performances.filter(p => p.courseId === course.id);
    const studentPerformances = students.map(student => {
      const performance = coursePerformances.find(p => p.studentId === student.id);
      return {
        student,
        performance,
        averageGrade: performance ? enhancedAnalyticsService.calculateStudentAverage([performance]) : 0
      };
    }).sort((a, b) => b.averageGrade - a.averageGrade);
    
    return {
      course,
      studentPerformances,
      averageGrade: enhancedAnalyticsService.calculateStudentAverage(coursePerformances),
      gradeDistribution: enhancedAnalyticsService.calculateGradeDistribution(coursePerformances),
      atRiskStudents: studentPerformances.filter(sp => sp.averageGrade < 60).length,
      topPerformers: studentPerformances.filter(sp => sp.averageGrade >= 90).length
    };
  },

  // Generate class performance summary
  generateClassPerformanceSummary: (course, students, performances) => {
    const coursePerformances = performances.filter(p => p.courseId === course.id);
    return {
      totalStudents: students.length,
      averageGrade: enhancedAnalyticsService.calculateStudentAverage(coursePerformances),
      gradeDistribution: enhancedAnalyticsService.calculateGradeDistribution(coursePerformances),
      attendanceRate: enhancedAnalyticsService.calculateAttendanceRate(
        course.totalClasses,
        coursePerformances.reduce((sum, p) => sum + (p.attendedClasses || 0), 0) / students.length
      )
    };
  },

  // Generate institutional report
  generateInstitutionalReport: (students, teachers, courses, performances) => {
    const comparativeData = enhancedAnalyticsService.generateComparativeAnalytics(students, performances);
    const atRiskStudents = enhancedAnalyticsService.identifyAtRiskStudents(students, performances);
    
    return {
      overview: {
        totalStudents: students.length,
        totalTeachers: teachers.length,
        totalCourses: courses.length
      },
      performance: {
        averageGrade: enhancedAnalyticsService.calculateStudentAverage(performances),
        gradeDistribution: enhancedAnalyticsService.calculateGradeDistribution(performances),
        atRiskStudents: atRiskStudents.length,
        performanceTrend: enhancedAnalyticsService.generateTrendData(performances)
      },
      courses: courses.map(course => {
        const coursePerformances = performances.filter(p => p.courseId === course.id);
        const courseStudents = students.filter(s => s.courseIds && s.courseIds.includes(course.id));
        return {
          course,
          averageGrade: enhancedAnalyticsService.calculateStudentAverage(coursePerformances),
          studentCount: courseStudents.length,
          atRiskStudents: courseStudents.filter(s => atRiskStudents.includes(s)).length
        };
      }),
      teachers: teachers.map(teacher => {
        const teacherCourses = courses.filter(c => c.teacherId === teacher.id);
        const teacherStudents = [];
        teacherCourses.forEach(course => {
          const courseStudents = students.filter(s => s.courseIds && s.courseIds.includes(course.id));
          teacherStudents.push(...courseStudents);
        });
        return {
          teacher,
          courseCount: teacherCourses.length,
          studentCount: [...new Set(teacherStudents)].length // Remove duplicates
        };
      })
    };
  },

  // Generate institutional summary
  generateInstitutionalSummary: (students, teachers, courses, performances) => {
    const comparativeData = enhancedAnalyticsService.generateComparativeAnalytics(students, performances);
    const atRiskStudents = enhancedAnalyticsService.identifyAtRiskStudents(students, performances);
    
    return {
      totalStudents: students.length,
      totalTeachers: teachers.length,
      totalCourses: courses.length,
      averageGrade: enhancedAnalyticsService.calculateStudentAverage(performances),
      atRiskStudents: atRiskStudents.length,
      topPerformers: comparativeData.filter(s => s.averageGrade >= 90).length
    };
  },

  // Export report in different formats
  exportReport: (report, format = 'json') => {
    switch (format) {
      case 'json':
        return JSON.stringify(report, null, 2);
      case 'csv':
        return enhancedAnalyticsService.convertToCSV(report);
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  },

  // Convert report to CSV format
  convertToCSV: (report) => {
    let csv = '';
    
    // Add report metadata
    csv += `Report Title,${report.title}\n`;
    csv += `Generated At,${new Date(report.generatedAt).toLocaleString()}\n`;
    csv += `Report Type,${report.type}\n\n`;
    
    // Add summary data
    csv += 'Summary\n';
    Object.entries(report.summary).forEach(([key, value]) => {
      if (typeof value === 'object') {
        csv += `${key},\n`;
        Object.entries(value).forEach(([subKey, subValue]) => {
          csv += `  ${subKey},${subValue}\n`;
        });
      } else {
        csv += `${key},${value}\n`;
      }
    });
    
    csv += '\n';
    
    // Add detailed data (simplified for CSV)
    csv += 'Detailed Data\n';
    if (Array.isArray(report.data)) {
      if (report.data.length > 0) {
        // Add headers based on first item
        const firstItem = report.data[0];
        const headers = Object.keys(firstItem).join(',');
        csv += `${headers}\n`;
        
        // Add data rows
        report.data.forEach(item => {
          const values = Object.values(item).map(value => {
            if (typeof value === 'object') {
              return JSON.stringify(value).replace(/,/g, ';');
            }
            return value;
          }).join(',');
          csv += `${values}\n`;
        });
      }
    }
    
    return csv;
  }
};

export default enhancedAnalyticsService;
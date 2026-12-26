// Analytics service for Reportify application
export const analyticsService = {
  // Calculate average grade for a student across all courses
  calculateStudentAverage: (performances) => {
    if (!performances || performances.length === 0) return 0;
    
    let total = 0;
    let count = 0;
    
    performances.forEach(performance => {
      const grades = [
        performance.cat1, performance.cat2, performance.cat3,
        performance.assignment1, performance.assignment2,
        performance.quiz1, performance.quiz2
      ].filter(grade => grade !== null && grade !== undefined);
      
      if (grades.length > 0) {
        const avg = grades.reduce((sum, grade) => sum + grade, 0) / grades.length;
        total += avg;
        count++;
      }
    });
    
    return count > 0 ? (total / count) : 0;
  },

  // Calculate grade distribution for a course
  calculateGradeDistribution: (performances) => {
    if (!performances || performances.length === 0) return [];
    
    const distribution = {
      'A (90-100)': 0,
      'B (80-89)': 0,
      'C (70-79)': 0,
      'D (60-69)': 0,
      'F (0-59)': 0
    };
    
    performances.forEach(performance => {
      const grades = [
        performance.cat1, performance.cat2, performance.cat3,
        performance.assignment1, performance.assignment2,
        performance.quiz1, performance.quiz2
      ].filter(grade => grade !== null && grade !== undefined);
      
      if (grades.length > 0) {
        const avg = grades.reduce((sum, grade) => sum + grade, 0) / grades.length;
        
        if (avg >= 90) distribution['A (90-100)']++;
        else if (avg >= 80) distribution['B (80-89)']++;
        else if (avg >= 70) distribution['C (70-79)']++;
        else if (avg >= 60) distribution['D (60-69)']++;
        else distribution['F (0-59)']++;
      }
    });
    
    return Object.entries(distribution).map(([range, count]) => ({ range, count }));
  },

  // Calculate attendance rate
  calculateAttendanceRate: (totalClasses, attendedClasses) => {
    if (!totalClasses || totalClasses <= 0) return 0;
    return Math.round((attendedClasses / totalClasses) * 100);
  },

  // Predict student performance based on current grades
  predictPerformance: (performances) => {
    if (!performances || performances.length === 0) return 'Insufficient data';
    
    const averages = performances.map(performance => {
      const grades = [
        performance.cat1, performance.cat2, performance.cat3,
        performance.assignment1, performance.assignment2,
        performance.quiz1, performance.quiz2
      ].filter(grade => grade !== null && grade !== undefined);
      
      return grades.length > 0 ? grades.reduce((sum, grade) => sum + grade, 0) / grades.length : 0;
    });
    
    const currentAverage = averages.reduce((sum, avg) => sum + avg, 0) / averages.length;
    
    if (currentAverage >= 90) return 'A - Excellent';
    if (currentAverage >= 80) return 'B - Good';
    if (currentAverage >= 70) return 'C - Average';
    if (currentAverage >= 60) return 'D - Below Average';
    return 'F - Poor';
  },

  // Identify at-risk students
  identifyAtRiskStudents: (students, performances) => {
    if (!students || !performances) return [];
    
    return students.filter(student => {
      const studentPerformances = performances.filter(p => p.studentId === student.id);
      if (studentPerformances.length === 0) return false;
      
      const averages = studentPerformances.map(performance => {
        const grades = [
          performance.cat1, performance.cat2, performance.cat3,
          performance.assignment1, performance.assignment2,
          performance.quiz1, performance.quiz2
        ].filter(grade => grade !== null && grade !== undefined);
        
        return grades.length > 0 ? grades.reduce((sum, grade) => sum + grade, 0) / grades.length : 0;
      });
      
      const overallAverage = averages.reduce((sum, avg) => sum + avg, 0) / averages.length;
      return overallAverage < 60; // Consider students with average below 60 as at-risk
    });
  },

  // Generate performance trend data
  generateTrendData: (performances, timePeriod = 'monthly') => {
    if (!performances || performances.length === 0) return [];
    
    // Group performances by time period
    const grouped = {};
    
    performances.forEach(performance => {
      // For demo purposes, we'll create mock dates
      const date = new Date(performance.updatedAt || performance.createdAt || Date.now());
      let key;
      
      if (timePeriod === 'monthly') {
        key = `${date.getFullYear()}-${date.getMonth() + 1}`;
      } else if (timePeriod === 'weekly') {
        // Calculate week number
        const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
        const days = Math.floor((date - firstDayOfYear) / (24 * 60 * 60 * 1000));
        const weekNumber = Math.ceil((days + firstDayOfYear.getDay() + 1) / 7);
        key = `${date.getFullYear()}-W${weekNumber}`;
      } else {
        key = date.toISOString().split('T')[0]; // Daily
      }
      
      if (!grouped[key]) {
        grouped[key] = [];
      }
      
      const grades = [
        performance.cat1, performance.cat2, performance.cat3,
        performance.assignment1, performance.assignment2,
        performance.quiz1, performance.quiz2
      ].filter(grade => grade !== null && grade !== undefined);
      
      if (grades.length > 0) {
        const avg = grades.reduce((sum, grade) => sum + grade, 0) / grades.length;
        grouped[key].push(avg);
      }
    });
    
    // Calculate averages for each period
    return Object.entries(grouped).map(([period, grades]) => {
      const average = grades.reduce((sum, grade) => sum + grade, 0) / grades.length;
      return { period, average: Math.round(average * 100) / 100 };
    }).sort((a, b) => a.period.localeCompare(b.period));
  }
};

export default analyticsService;
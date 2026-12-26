// Unit tests for enhancedAnalyticsService.js
import { enhancedAnalyticsService } from '../app/services/enhancedAnalyticsService';

describe('Enhanced Analytics Service', () => {
  describe('predictPerformanceTrend', () => {
    it('should return insufficient data message when no performances provided', () => {
      const result = enhancedAnalyticsService.predictPerformanceTrend(null);
      
      expect(result).toEqual({
        prediction: 'Insufficient data',
        confidence: 0
      });
    });

    it('should return insufficient data message when less than 2 performances provided', () => {
      const performances = [
        { cat1: 85, cat2: 90, updatedAt: new Date().toISOString() }
      ];
      
      const result = enhancedAnalyticsService.predictPerformanceTrend(performances);
      
      expect(result).toEqual({
        prediction: 'Insufficient data',
        confidence: 0
      });
    });

    it('should predict performance trend with valid data', () => {
      const performances = [
        { cat1: 80, cat2: 85, updatedAt: '2023-01-01T00:00:00Z' },
        { cat1: 85, cat2: 90, updatedAt: '2023-02-01T00:00:00Z' },
        { cat1: 90, cat2: 95, updatedAt: '2023-03-01T00:00:00Z' }
      ];
      
      const result = enhancedAnalyticsService.predictPerformanceTrend(performances, 30);
      
      expect(result.prediction).toBeGreaterThanOrEqual(0);
      expect(result.prediction).toBeLessThanOrEqual(100);
      expect(result.confidence).toBeGreaterThanOrEqual(0);
      expect(result.confidence).toBeLessThanOrEqual(100);
    });

    it('should handle performances with null/undefined grades', () => {
      const performances = [
        { cat1: null, cat2: undefined, updatedAt: '2023-01-01T00:00:00Z' },
        { cat1: 85, cat2: 90, updatedAt: '2023-02-01T00:00:00Z' },
        { cat1: 90, cat2: 95, updatedAt: '2023-03-01T00:00:00Z' }
      ];
      
      const result = enhancedAnalyticsService.predictPerformanceTrend(performances, 30);
      
      expect(result.prediction).toBeGreaterThanOrEqual(0);
      expect(result.prediction).toBeLessThanOrEqual(100);
    });
  });

  describe('getComparativeAnalytics', () => {
    it('should compare student performance with class average', () => {
      const studentPerformances = [
        { cat1: 85, cat2: 90, courseId: 'course1' },
        { cat1: 80, cat2: 85, courseId: 'course2' }
      ];
      
      const classPerformances = [
        { cat1: 75, cat2: 80, courseId: 'course1' },
        { cat1: 70, cat2: 75, courseId: 'course2' }
      ];
      
      const result = enhancedAnalyticsService.getComparativeAnalytics(
        studentPerformances,
        classPerformances
      );
      
      expect(result).toHaveProperty('studentAverage');
      expect(result).toHaveProperty('classAverage');
      expect(result).toHaveProperty('difference');
      expect(result).toHaveProperty('improvementAreas');
    });

    it('should handle empty performance arrays', () => {
      const result = enhancedAnalyticsService.getComparativeAnalytics([], []);
      
      expect(result.studentAverage).toBe(0);
      expect(result.classAverage).toBe(0);
      expect(result.difference).toBe(0);
    });
  });

  describe('getIdentifyImprovementOpportunities', () => {
    it('should identify improvement opportunities based on weak areas', () => {
      const performances = [
        { cat1: 60, cat2: 90, cat3: 70, assignment1: 85, quiz1: 55 },
        { cat1: 65, cat2: 85, cat3: 75, assignment1: 90, quiz1: 60 }
      ];
      
      const result = enhancedAnalyticsService.identifyImprovementOpportunities(performances);
      
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should return empty array when no weak areas found', () => {
      const performances = [
        { cat1: 90, cat2: 90, cat3: 90, assignment1: 90, quiz1: 90 },
        { cat1: 85, cat2: 85, cat3: 85, assignment1: 85, quiz1: 85 }
      ];
      
      const result = enhancedAnalyticsService.identifyImprovementOpportunities(performances);
      
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('generateReport', () => {
    it('should generate summary report', () => {
      const data = {
        students: [{ id: 'student1', name: 'John Doe' }],
        teachers: [{ id: 'teacher1', name: 'Dr. Smith' }],
        courses: [{ id: 'course1', name: 'Math 101' }],
        performances: [{ studentId: 'student1', cat1: 85 }]
      };
      
      const result = enhancedAnalyticsService.generateReport('summary', data);
      
      expect(result).toHaveProperty('type', 'summary');
      expect(result).toHaveProperty('generatedAt');
      expect(result).toHaveProperty('data');
    });

    it('should generate detailed report', () => {
      const data = {
        students: [{ id: 'student1', name: 'John Doe' }],
        teachers: [{ id: 'teacher1', name: 'Dr. Smith' }],
        courses: [{ id: 'course1', name: 'Math 101' }],
        performances: [{ studentId: 'student1', cat1: 85 }]
      };
      
      const result = enhancedAnalyticsService.generateReport('detailed', data);
      
      expect(result).toHaveProperty('type', 'detailed');
      expect(result).toHaveProperty('generatedAt');
      expect(result).toHaveProperty('data');
    });

    it('should generate trends report', () => {
      const data = {
        students: [{ id: 'student1', name: 'John Doe' }],
        teachers: [{ id: 'teacher1', name: 'Dr. Smith' }],
        courses: [{ id: 'course1', name: 'Math 101' }],
        performances: [{ studentId: 'student1', cat1: 85 }]
      };
      
      const result = enhancedAnalyticsService.generateReport('trends', data);
      
      expect(result).toHaveProperty('type', 'trends');
      expect(result).toHaveProperty('generatedAt');
      expect(result).toHaveProperty('data');
    });

    it('should generate predictions report', () => {
      const data = {
        students: [{ id: 'student1', name: 'John Doe' }],
        teachers: [{ id: 'teacher1', name: 'Dr. Smith' }],
        courses: [{ id: 'course1', name: 'Math 101' }],
        performances: [{ studentId: 'student1', cat1: 85 }]
      };
      
      const result = enhancedAnalyticsService.generateReport('predictions', data);
      
      expect(result).toHaveProperty('type', 'predictions');
      expect(result).toHaveProperty('generatedAt');
      expect(result).toHaveProperty('data');
    });

    it('should generate default report for unknown type', () => {
      const data = {
        students: [{ id: 'student1', name: 'John Doe' }],
        teachers: [{ id: 'teacher1', name: 'Dr. Smith' }],
        courses: [{ id: 'course1', name: 'Math 101' }],
        performances: [{ studentId: 'student1', cat1: 85 }]
      };
      
      const result = enhancedAnalyticsService.generateReport('unknown', data);
      
      expect(result).toHaveProperty('type', 'summary');
    });
  });

  describe('exportReport', () => {
    it('should export report as JSON', () => {
      const report = {
        type: 'summary',
        generatedAt: new Date().toISOString(),
        data: { test: 'data' }
      };
      
      const result = enhancedAnalyticsService.exportReport(report, 'json');
      
      expect(typeof result).toBe('string');
      expect(result).toContain('summary');
    });

    it('should export report as CSV', () => {
      const report = {
        type: 'summary',
        generatedAt: new Date().toISOString(),
        data: {
          students: [{ name: 'John', grade: 85 }],
          summary: { average: 85 }
        }
      };
      
      const result = enhancedAnalyticsService.exportReport(report, 'csv');
      
      expect(typeof result).toBe('string');
      expect(result).toContain('Name,Grade');
    });

    it('should handle export errors gracefully', () => {
      const report = {
        type: 'summary',
        generatedAt: new Date().toISOString(),
        data: { test: 'data' }
      };
      
      const result = enhancedAnalyticsService.exportReport(report, 'unknown');
      
      expect(result).toBeNull();
    });
  });
});
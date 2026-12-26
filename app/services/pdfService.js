import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

// --- This is the core function that generates the PDF ---
export const generateStudentReport = async (studentData) => {
  // Debug: Log the actual data being used
  console.log('=== PDF GENERATION DEBUG ===');
  console.log('Student Data Received:', JSON.stringify(studentData, null, 2));
  console.log('Name:', studentData.name);
  console.log('GPA:', studentData.currentGPA);
  console.log('Attendance:', studentData.overallAttendance);
  console.log('Average Grade:', studentData.averageGrade);
  console.log('On-Time Submissions:', studentData.onTimeSubmissions);
  console.log('===========================');

  // Generate comprehensive HTML report with detailed analytics
  const htmlContent = `
    <html>
      <head>
        <meta charset="UTF-8">
        <style>
          * { 
            box-sizing: border-box; 
            margin: 0;
            padding: 0;
          }
          body { 
            font-family: Arial, 'Helvetica Neue', sans-serif; 
            margin: 0;
            padding: 12px;
            color: #1e293b; 
            line-height: 1.35;
            background-color: #ffffff;
          }
          .page-container {
            border: 3px solid #6B2C91;
            padding: 15px;
            border-radius: 10px;
            background: white;
            box-shadow: 0 3px 5px rgba(0, 0, 0, 0.1);
            page-break-inside: avoid;
          }
          .college-header {
            display: flex;
            align-items: center;
            margin-bottom: 10px;
            padding-bottom: 8px;
            border-bottom: 2px solid #6B2C91;
          }
          .college-logo {
            width: 70px;
            height: 70px;
            margin-right: 12px;
            flex-shrink: 0;
          }
          .college-info {
            flex: 1;
          }
          .college-name {
            font-size: 20px;
            font-weight: bold;
            color: #6B2C91;
            margin-bottom: 2px;
            line-height: 1.1;
          }
          .college-tagline {
            font-size: 10px;
            color: #64748b;
            font-style: italic;
          }
          .report-header { 
            text-align: center; 
            margin: 8px 0;
            padding: 10px;
            border: 2px solid #6B2C91;
            border-radius: 6px;
            background: linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%);
          }
          h1 { 
            color: #6B2C91; 
            margin: 0; 
            font-size: 18px;
            font-weight: bold;
            text-align: center;
          }
          .report-date { 
            color: #475569; 
            font-size: 9px; 
            margin-top: 3px;
            font-weight: 500;
            text-align: center;
          }
          h2 { 
            color: #6B2C91; 
            border: 2px solid #6B2C91;
            border-radius: 5px;
            background: linear-gradient(to right, #f3e5f5, #ffffff);
            padding: 6px 10px; 
            margin: 8px 0 4px 0;
            font-size: 14px;
            font-weight: bold;
            text-align: left;
            box-shadow: 0 1px 3px rgba(107, 44, 145, 0.1);
            page-break-after: avoid;
          }
          h3 { 
            color: #334155; 
            margin: 6px 0 3px 0;
            font-size: 12px;
            font-weight: bold;
            text-align: left;
            border-bottom: 1px solid #cbd5e1;
            padding-bottom: 2px;
            page-break-after: avoid;
          }
          .section-box {
            border: 2px solid #e2e8f0;
            border-radius: 6px;
            padding: 8px;
            margin: 4px 0;
            background-color: #f8fafc;
            page-break-inside: avoid;
          }
          .tight-section {
            margin: 0;
            padding: 6px;
          }
          table { 
            width: 100%; 
            border-collapse: collapse; 
            margin: 3px 0 6px 0;
            border: 2px solid #cbd5e1;
            border-radius: 5px;
            overflow: hidden;
            page-break-inside: auto;
          }
          th, td { 
            border: 1px solid #cbd5e1; 
            padding: 5px 8px;
            text-align: left; 
            font-size: 10px;
            line-height: 1.3;
          }
          th { 
            background: linear-gradient(to bottom, #f1f5f9, #e2e8f0);
            font-weight: 600; 
            color: #1e293b;
            border-bottom: 2px solid #94a3b8;
            page-break-after: avoid;
          }
          tr {
            page-break-inside: avoid;
            page-break-after: auto;
          }
          tr:nth-child(even) {
            background-color: #f8fafc;
          }
          .student-info { 
            background: linear-gradient(135deg, #6B2C91 0%, #8E44AD 100%); 
            color: white; 
            padding: 8px 12px;
            border-radius: 6px; 
            margin: 6px 0;
            border: 2px solid #6B2C91;
            box-shadow: 0 3px 5px rgba(107, 44, 145, 0.3);
            page-break-inside: avoid;
          }
          .student-name { font-size: 16px; font-weight: bold; margin-bottom: 3px; }
          .student-id { font-size: 10px; opacity: 0.95; }
          .kpi-grid { display: flex; justify-content: space-between; margin: 4px 0; gap: 8px; page-break-inside: avoid; }
          .kpi-card { flex: 1; background: linear-gradient(to bottom, #ffffff, #f8fafc); border: 2px solid #6B2C91; border-radius: 6px; padding: 8px; text-align: center; box-shadow: 0 1px 3px rgba(107, 44, 145, 0.15); }
          .kpi-value { font-size: 18px; font-weight: bold; color: #6B2C91; margin-bottom: 2px; }
          .kpi-label { font-size: 8px; color: #64748b; text-transform: uppercase; letter-spacing: 0.3px; font-weight: 600; }
          .status-good { color: #10b981; font-weight: 700; }
          .status-warning { color: #f59e0b; font-weight: 700; }
          .status-danger { color: #ef4444; font-weight: 700; }
          .swot-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin: 2px 0; page-break-inside: avoid; }
          .swot-box { padding: 8px; border-radius: 5px; border: 2px solid; box-shadow: 0 1px 3px rgba(0,0,0,0.1); page-break-inside: avoid; }
          .swot-strengths { background-color: #f0fdf4; border-color: #22c55e; }
          .swot-weaknesses { background-color: #fff7ed; border-color: #f97316; }
          .swot-opportunities { background-color: #f3e5f5; border-color: #9c27b0; }
          .swot-threats { background-color: #fef2f2; border-color: #ef4444; }
          .swot-title { font-weight: bold; margin-bottom: 4px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.3px; border-bottom: 1px solid; padding-bottom: 2px; }
          .swot-strengths .swot-title { color: #16a34a; border-color: #86efac; }
          .swot-weaknesses .swot-title { color: #ea580c; border-color: #fdba74; }
          .swot-opportunities .swot-title { color: #6B2C91; border-color: #ce93d8; }
          .swot-threats .swot-title { color: #dc2626; border-color: #fca5a5; }
          ul { margin: 2px 0; padding-left: 16px; }
          li { margin-bottom: 2px; font-size: 10px; line-height: 1.3; }
          .recommendation-box { background-color: #f3e5f5; border: 2px solid #9c27b0; border-left: 3px solid #6B2C91; padding: 6px; margin: 3px 0; border-radius: 4px; page-break-inside: avoid; }
          .alert-box { background-color: #fef2f2; border: 2px solid #f87171; border-left: 3px solid #ef4444; padding: 6px; margin: 3px 0; border-radius: 4px; page-break-inside: avoid; }
          .success-box { background-color: #f0fdf4; border: 2px solid #4ade80; border-left: 3px solid #10b981; padding: 6px; margin: 3px 0; border-radius: 4px; page-break-inside: avoid; }
          .progress-bar-container { background-color: #e2e8f0; height: 14px; border-radius: 7px; overflow: hidden; margin: 2px 0; border: 1px solid #cbd5e1; }
          .progress-bar { height: 100%; background: linear-gradient(to right, #10b981, #059669); display: flex; align-items: center; justify-content: center; color: white; font-size: 8px; font-weight: bold; }
          .metric-highlight { display: inline-block; background-color: #fef3c7; padding: 1px 4px; border-radius: 3px; font-weight: 700; border: 1px solid #fbbf24; font-size: 10px; }
          .insight-card { border: 2px solid #e2e8f0; border-radius: 5px; padding: 6px; margin: 3px 0; background: linear-gradient(to bottom right, #ffffff, #f8fafc); box-shadow: 0 1px 3px rgba(0,0,0,0.05); page-break-inside: avoid; }
          .grade-badge { display: inline-block; padding: 2px 6px; border-radius: 10px; font-weight: 700; font-size: 9px; border: 1px solid; }
          .grade-a { background-color: #d1fae5; color: #065f46; border-color: #10b981; }
          .grade-b { background-color: #dbeafe; color: #1e40af; border-color: #3b82f6; }
          .grade-c { background-color: #fef3c7; color: #92400e; border-color: #f59e0b; }
          .stat-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 3px 0; page-break-inside: avoid; }
          .stat-item { border: 2px solid #e2e8f0; border-radius: 5px; padding: 6px; text-align: center; background-color: #f8fafc; }
          .stat-value { font-size: 14px; font-weight: bold; color: #6B2C91; margin-bottom: 2px; }
          .stat-label { font-size: 8px; color: #64748b; text-transform: uppercase; line-height: 1.2; }
          .page-break { page-break-before: always; }
          .page-break-after { page-break-after: always; margin: 0; padding: 0; height: 0; }
          p { margin: 3px 0; font-size: 10px; line-height: 1.35; text-align: left; }
          strong { font-weight: 600; }
          .no-break { page-break-inside: avoid; page-break-after: avoid; }
          @page { margin: 0; }
        </style>
      </head>
      <body>
        <div class="page-container">
        
        <!-- College Header with Logo -->
        <div class="college-header">
          <svg class="college-logo" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <!-- Purple Background Circle -->
            <circle cx="100" cy="100" r="95" fill="#6B2C91" stroke="#4A1A6B" stroke-width="3"/>
            <!-- Letter 'R' with Torch -->
            <g>
              <!-- R Letter Body -->
              <rect x="55" y="60" width="15" height="80" fill="#FFD700" stroke="#FFA500" stroke-width="2"/>
              <!-- R Top Curve -->
              <path d="M 70 60 L 110 60 Q 120 60 125 70 Q 130 80 125 90 Q 120 100 110 100 L 70 100 Z" fill="#FFD700" stroke="#FFA500" stroke-width="2"/>
              <!-- R Leg -->
              <path d="M 70 100 L 110 100 L 130 140 L 115 140 L 95 110 L 70 110 Z" fill="#FFD700" stroke="#FFA500" stroke-width="2"/>
            </g>
            <!-- Torch Flame -->
            <ellipse cx="100" cy="35" rx="15" ry="22" fill="#FF6B35"/>
            <ellipse cx="100" cy="30" rx="10" ry="16" fill="#FFD700"/>
            <ellipse cx="100" cy="28" rx="5" ry="10" fill="#FFF"/>
          </svg>
          <div class="college-info">
            <div class="college-name">RAJALAKSHMI ENGINEERING COLLEGE</div>
            <div class="college-tagline">An Autonomous Institution | Affiliated to Anna University</div>
          </div>
        </div>
        
        <div class="report-header">
          <h1>📊 Comprehensive Student Performance Report</h1>
          <div class="report-date">Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
        </div>
        
        <div class="student-info">
          <div class="student-name">${studentData.name}</div>
          <div class="student-id">Academic Year: ${studentData.academicYear || '2024-2025'} • Semester: ${studentData.semester || 'Fall'}</div>
        </div>
        
        <h2>📈 Key Performance Indicators</h2>
        <div class="section-box tight-section no-break">
        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-value">${studentData.currentGPA || '3.65'}</div>
            <div class="kpi-label">Current GPA</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-value">${studentData.overallAttendance || '88%'}</div>
            <div class="kpi-label">Overall Attendance</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-value">${studentData.averageGrade || '87.3%'}</div>
            <div class="kpi-label">Average Grade</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-value">${studentData.onTimeSubmissions || '92%'}</div>
            <div class="kpi-label">On-Time Submissions</div>
          </div>
        </div>
        </div>

        <h2>🎓 Academic Performance Summary</h2>
        <div class="section-box tight-section no-break">
        <table>
          <tr><th>Metric</th><th>Current Value</th><th>Status</th></tr>
          <tr><td>Active Courses</td><td>${studentData.activeCourses || '6'}</td><td><span class="status-good">✓ Active</span></td></tr>
          <tr><td>Pending Assignments</td><td>${studentData.pendingAssignments || '4'}</td><td><span class="${parseInt(studentData.pendingAssignments) > 5 ? 'status-danger' : 'status-good'}">Monitor</span></td></tr>
          <tr><td>Engagement Rate</td><td>${studentData.engagementRate || '78%'}</td><td><span class="status-good">Good</span></td></tr>
          <tr><td>Assignments Completed</td><td>30/34</td><td><span class="status-good">88%</span></td></tr>
        </table>
        <div class="stat-grid">
          <div class="stat-item"><div class="stat-value">+5%</div><div class="stat-label">Grade Trend</div></div>
          <div class="stat-item"><div class="stat-value">8.5/10</div><div class="stat-label">Study Consistency</div></div>
          <div class="stat-item"><div class="stat-value">Top 15%</div><div class="stat-label">Class Ranking</div></div>
        </div>
        </div>

        <h2>📚 Course-wise Performance Analysis</h2>
        <div class="section-box tight-section no-break">
        <div class="insight-card">
          <strong>📈 Performance Insight:</strong> Overall academic performance shows ${parseFloat(studentData.averageGrade) >= 85 ? 'strong achievement' : 'room for improvement'} with an average of ${studentData.averageGrade || '87.3%'}. 
          Current GPA of ${studentData.currentGPA || '3.65'} demonstrates ${parseFloat(studentData.currentGPA) >= 3.5 ? 'excellent' : 'satisfactory'} academic standing.
        </div>
        <table>
          <tr><th>Metric</th><th>Value</th><th>Performance</th></tr>
          <tr><td>Average Grade</td><td>${studentData.averageGrade || '87.3%'}</td><td><span class="${parseFloat(studentData.averageGrade) >= 85 ? 'status-good' : 'status-warning'}">${parseFloat(studentData.averageGrade) >= 90 ? 'Excellent' : parseFloat(studentData.averageGrade) >= 85 ? 'Very Good' : 'Good'}</span></td></tr>
          <tr><td>Current GPA</td><td>${studentData.currentGPA || '3.65'}/4.0</td><td><span class="${parseFloat(studentData.currentGPA) >= 3.5 ? 'status-good' : 'status-warning'}">${parseFloat(studentData.currentGPA) >= 3.7 ? 'Dean\'s List' : parseFloat(studentData.currentGPA) >= 3.5 ? 'Honors' : 'Satisfactory'}</span></td></tr>
          <tr><td>Active Courses</td><td>${studentData.activeCourses || '4'}</td><td><span class="status-good">✓ Enrolled</span></td></tr>
          <tr><td>Engagement Rate</td><td>${studentData.engagementRate || '78%'}</td><td><span class="${parseFloat(studentData.engagementRate) >= 75 ? 'status-good' : 'status-warning'}">${parseFloat(studentData.engagementRate) >= 80 ? 'High' : 'Moderate'}</span></td></tr>
        </table>
        </div>

        <h2>✓ Attendance Analysis</h2>
        <div class="section-box tight-section no-break">
        <p>Overall attendance: <span class="metric-highlight">${studentData.overallAttendance || '88%'}</span></p>
        
        <div class="${parseFloat(studentData.overallAttendance) >= 75 ? 'success-box' : 'alert-box'}">
          <strong>${parseFloat(studentData.overallAttendance) >= 75 ? '✅' : '⚠'} Attendance Status:</strong> ${parseFloat(studentData.overallAttendance) >= 85 ? 'Excellent attendance record. Keep it up!' : parseFloat(studentData.overallAttendance) >= 75 ? 'Good attendance, meets minimum requirements.' : 'Attendance below 75% threshold. Immediate improvement required.'}
        </div>
        
        <div class="stat-grid">
          <div class="stat-item"><div class="stat-value">${studentData.overallAttendance || '88%'}</div><div class="stat-label">Overall Rate</div></div>
          <div class="stat-item"><div class="stat-value">${parseFloat(studentData.overallAttendance) >= 85 ? 'Excellent' : 'Monitor'}</div><div class="stat-label">Status</div></div>
          <div class="stat-item"><div class="stat-value">${parseFloat(studentData.overallAttendance) >= 90 ? 'Top 10%' : 'On Track'}</div><div class="stat-label">Ranking</div></div>
        </div>
        </div>

        <h2>📝 Assignment & Submission Analysis</h2>
        <div class="section-box tight-section no-break">
        <p>On-Time Submissions: <span class="metric-highlight">${studentData.onTimeSubmissions || '92%'}</span></p>
        
        <div class="stat-grid">
          <div class="stat-item"><div class="stat-value">${studentData.onTimeSubmissions || '92%'}</div><div class="stat-label">On-Time Rate</div></div>
          <div class="stat-item"><div class="stat-value">${parseInt(studentData.pendingAssignments) || 0}</div><div class="stat-label">Pending</div></div>
          <div class="stat-item"><div class="stat-value">${parseInt(studentData.onTimeSubmissions) >= 90 ? 'Excellent' : 'Good'}</div><div class="stat-label">Status</div></div>
        </div>
        
        <div class="${parseInt(studentData.onTimeSubmissions) >= 90 ? 'success-box' : 'alert-box'}">
          <strong>${parseInt(studentData.onTimeSubmissions) >= 90 ? '✅' : '⚠'} Submission Performance:</strong> ${parseInt(studentData.onTimeSubmissions) >= 90 ? 'Excellent submission record. Consistent on-time delivery.' : parseInt(studentData.onTimeSubmissions) >= 80 ? 'Good submission rate, aim for improvement.' : 'Late submissions detected. Improve time management.'}
        </div>
        </div>

        <h2>🎯 Personal SWOT Analysis</h2>
        <div class="section-box tight-section no-break">
        <div class="swot-grid">
          <div class="swot-box swot-strengths">
            <div class="swot-title">💪 Strengths</div>
            <ul>
              <li>${parseFloat(studentData.averageGrade) >= 85 ? 'Strong academic performance (' + studentData.averageGrade + ')' : 'Dedicated learning approach'}</li>
              <li>${parseFloat(studentData.onTimeSubmissions) >= 90 ? 'Excellent on-time submission rate (' + studentData.onTimeSubmissions + ')' : 'Consistent assignment completion'}</li>
              <li>${parseFloat(studentData.currentGPA) >= 3.5 ? 'High GPA (' + studentData.currentGPA + '/4.0)' : 'Solid academic foundation'}</li>
              <li>${parseFloat(studentData.engagementRate) >= 75 ? 'High class engagement (' + studentData.engagementRate + ')' : 'Active participation'}</li>
            </ul>
          </div>
          <div class="swot-box swot-weaknesses">
            <div class="swot-title">⚠ Weaknesses</div>
            <ul>
              ${parseInt(studentData.pendingAssignments) > 3 ? '<li>Multiple pending assignments (' + studentData.pendingAssignments + ') requiring immediate attention</li>' : '<li>Stay ahead of upcoming deadlines</li>'}
              ${parseFloat(studentData.overallAttendance) < 80 ? '<li>Attendance needs improvement (' + studentData.overallAttendance + ')</li>' : '<li>Maintain current attendance record</li>'}
              <li>Focus on challenging subjects</li>
              <li>Balance workload across all courses</li>
            </ul>
          </div>
          <div class="swot-box swot-opportunities">
            <div class="swot-title">💡 Opportunities</div>
            <ul>
              <li>Join study groups for collaborative learning</li>
              <li>Attend office hours for additional support</li>
              <li>Participate in extracurricular activities</li>
              <li>Explore research and internship opportunities</li>
            </ul>
          </div>
          <div class="swot-box swot-threats">
            <div class="swot-title">🛡 Threats</div>
            <ul>
              <li>Final exams carry significant weight</li>
              <li>Multiple assignments due in same timeframe</li>
              ${parseFloat(studentData.overallAttendance) < 75 ? '<li>Attendance below required threshold</li>' : '<li>Maintain attendance above 75% minimum</li>'}
              <li>Time management during peak assessment periods</li>
            </ul>
          </div>
        </div>
        <div class="insight-card">
          <strong>🎓 SWOT Summary:</strong> ${parseFloat(studentData.currentGPA) >= 3.5 ? 'Strong academic standing with GPA of ' + studentData.currentGPA + '. Focus on maintaining consistency and addressing pending work.' : parseFloat(studentData.currentGPA) >= 3.0 ? 'Satisfactory performance with room for improvement. Leverage strengths and seek additional support in challenging areas.' : 'Academic progress requires immediate attention. Implement study strategies and utilize available resources.'}
        </div>
        </div>

        <h2>💡 Personalized Recommendations</h2>
        <div class="section-box tight-section no-break">
        <div class="recommendation-box">
          <strong>High Priority Actions:</strong>
          <ul>
            ${parseInt(studentData.pendingAssignments) > 0 ? '<li><strong>Immediate:</strong> Complete ' + studentData.pendingAssignments + ' pending assignment(s) before deadlines</li>' : '<li><strong>Maintain:</strong> Stay current with upcoming assignments</li>'}
            ${parseFloat(studentData.overallAttendance) < 75 ? '<li><strong>Critical:</strong> Improve attendance to meet 75% minimum requirement</li>' : '<li><strong>Attendance:</strong> Maintain current attendance record above 75%</li>'}
            <li><strong>Study Plan:</strong> Dedicate focused study time for each course</li>
            <li><strong>Preparation:</strong> Review course materials regularly</li>
          </ul>
        </div>

        <div class="recommendation-box">
          <strong>Academic Growth Strategies:</strong>
          <ul>
            <li>Join study groups for collaborative learning</li>
            <li>Attend office hours for challenging subjects</li>
            <li>Create a weekly study schedule</li>
            <li>Practice active learning techniques</li>
          </ul>
        </div>
        <div class="recommendation-box">
          <strong>📅 Time Management:</strong>
          <ul>
            <li>Start assignments early for better quality</li>
            <li>Use planner tools to track deadlines</li>
            <li>Apply Pomodoro technique (25 min focus, 5 min break)</li>
            <li>Set personal deadlines before actual due dates</li>
          </ul>
        </div>
        </div>

        <h2>🎯 Academic Goals & Progress</h2>
        <div class="section-box tight-section no-break">
        <table>
          <tr><th>Goal</th><th>Target</th><th>Current</th><th>Status</th></tr>
          <tr><td>Overall GPA</td><td>3.70</td><td>${studentData.currentGPA || '3.65'}</td><td class="${parseFloat(studentData.currentGPA) >= 3.6 ? 'status-good' : 'status-warning'}">${parseFloat(studentData.currentGPA) >= 3.7 ? '✓ Achieved' : parseFloat(studentData.currentGPA) >= 3.6 ? 'Close' : 'Needs Work'}</span></td></tr>
          <tr><td>Average Grade</td><td>90%</td><td>${studentData.averageGrade || '87.3%'}</td><td class="${parseFloat(studentData.averageGrade) >= 90 ? 'status-good' : 'status-warning'}">${parseFloat(studentData.averageGrade) >= 90 ? '✓ On Target' : 'In Progress'}</span></td></tr>
          <tr><td>Overall Attendance</td><td>90%</td><td>${studentData.overallAttendance || '88%'}</td><td class="${parseFloat(studentData.overallAttendance) >= 90 ? 'status-good' : 'status-warning'}">${parseFloat(studentData.overallAttendance) >= 90 ? '✓ Excellent' : 'On Track'}</span></td></tr>
          <tr><td>Assignment Completion</td><td>100%</td><td>${studentData.onTimeSubmissions || '92%'}</td><td class="${parseFloat(studentData.onTimeSubmissions) >= 95 ? 'status-good' : 'status-warning'}">${parseFloat(studentData.onTimeSubmissions) >= 95 ? '✓ Excellent' : parseFloat(studentData.onTimeSubmissions) >= 90 ? 'Good' : 'Improving'}</span></td></tr>
        </table>
        <h3>Academic Objectives</h3>
        <div class="insight-card">
          <strong>Semester Goals:</strong> GPA ${parseFloat(studentData.currentGPA) >= 3.5 ? 'Maintain current ' + studentData.currentGPA + ' or higher' : 'Improve from ' + studentData.currentGPA + ' to 3.5+'} • ${parseFloat(studentData.overallAttendance) >= 85 ? 'Maintain' : 'Achieve'} 85%+ attendance • ${parseFloat(studentData.onTimeSubmissions) >= 90 ? 'Maintain' : 'Achieve'} 90%+ on-time submissions
        </div>
        </div>

        <h2>📋 Summary & Next Steps</h2>
        <div class="section-box tight-section no-break">
        <p><strong>Overall:</strong> ${parseFloat(studentData.currentGPA) >= 3.5 ? 'Strong academic performance' : 'Satisfactory progress'} with GPA ${studentData.currentGPA || '3.65'}. ${parseFloat(studentData.overallAttendance) >= 85 ? 'Excellent attendance record.' : 'Attendance requires monitoring.'} ${parseInt(studentData.pendingAssignments) > 0 ? 'Focus on completing ' + studentData.pendingAssignments + ' pending assignment(s).' : 'Stay current with coursework.'}</p>
        
        <div class="recommendation-box">
          <strong>Next 7 Days Action Plan:</strong>
          <ul>
            <li>Day 1-2: Review and complete any pending assignments</li>
            <li>Day 3-4: Attend all scheduled classes and review lecture notes</li>
            <li>Day 5-7: Prepare for upcoming assessments and organize study materials</li>
          </ul>
        </div>
        
        <div class="${parseFloat(studentData.currentGPA) >= 3.5 ? 'success-box' : 'alert-box'}">
          <strong>${parseFloat(studentData.currentGPA) >= 3.5 ? '🎓' : '📈'} Performance Outlook:</strong> ${parseFloat(studentData.currentGPA) >= 3.5 ? 'Based on current trajectory, you are on track for excellent academic standing. Maintain consistency in all areas.' : 'With focused effort on improving weak areas, significant progress is achievable. Utilize available support resources.'}
        </div>
        
        <div class="insight-card">
          <strong>🔑 Key Success Factors:</strong><br>
          • Consistency: Maintain ${studentData.onTimeSubmissions || '92'}% on-time submission rate<br>
          • Attendance: ${parseFloat(studentData.overallAttendance) >= 85 ? 'Maintain' : 'Improve to'} 85%+ attendance<br>
          • Strategic Planning: Start assignments early for better quality<br>
          • Resource Use: Leverage study groups, office hours, and academic support
        </div>
        </div>
        
        </div> <!-- close page-container -->
      </body>
    </html>
  `;

  try {
    console.log('Platform:', Platform.OS);
    
    if (Platform.OS === 'web') {
      // For web: Open HTML in new window for printing
      console.log('Opening PDF in new window for web platform');
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        printWindow.focus();
        // Auto-trigger print dialog after content loads
        setTimeout(() => {
          printWindow.print();
        }, 500);
      } else {
        alert('Please allow popups to print the report');
      }
    } else {
      // For mobile/native: Use expo-print to generate PDF file
      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      console.log('PDF generated at:', uri);

      // Share the generated PDF
      if (!(await Sharing.isAvailableAsync())) {
        alert("Uh oh, sharing isn't available on your platform");
        return;
      }

      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Share your report',
      });
    }
  } catch (error) {
    console.error('Error generating PDF:', error);
    alert('Failed to generate PDF report.');
  }
};

export default {
  generateStudentReport,
};
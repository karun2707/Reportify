// Help service for Reportify application
// Provides documentation and help functionality

export const helpService = {
  // Help topics
  topics: {
    'getting-started': {
      title: 'Getting Started',
      content: `
Welcome to Reportify! This guide will help you get started with the application.

## For Students
1. **Login**: Select your user account and enter your password
2. **Dashboard**: View your courses, grades, and upcoming events
3. **Courses**: See all your enrolled courses and course details
4. **Grades**: Check your performance in each course
5. **Attendance**: Track your attendance records
6. **Messages**: Communicate with teachers and classmates
7. **Analytics**: View performance insights and trends

## For Teachers
1. **Login**: Select your user account and enter your password
2. **Dashboard**: Overview of your courses and students
3. **Courses**: Manage your courses and rosters
4. **Gradebook**: Enter and manage student grades
5. **Attendance**: Track student attendance
6. **Messages**: Communicate with students and administrators
7. **Analytics**: View class performance and insights

## For Administrators
1. **Login**: Select your user account and enter your password
2. **Dashboard**: System overview and key metrics
3. **Manage Users**: Add, edit, or remove users
4. **Courses**: Create and manage courses
5. **Analytics**: System-wide performance insights
6. **Messages**: System communications
      `,
      keywords: ['login', 'dashboard', 'courses', 'grades', 'attendance']
    },
    
    'student-dashboard': {
      title: 'Student Dashboard',
      content: `
The Student Dashboard is your central hub for academic information.

## Quick Stats
- **Active Courses**: Number of courses you're currently enrolled in
- **Average Grade**: Your overall grade percentage across all courses
- **Pending Tasks**: Assignments and quizzes due soon

## Needs Attention
This section highlights areas that need your immediate attention:
- Low attendance in any course
- Upcoming quizzes or assignments
- Missing submissions

## Upcoming Events
View your scheduled exams, assignment deadlines, and other important dates.

## Quick Access
Quickly navigate to:
- Assignments
- Grades
- Schedule
- Attendance
- Resources
- Courses
      `,
      keywords: ['dashboard', 'stats', 'courses', 'grades', 'attendance']
    },
    
    'teacher-dashboard': {
      title: 'Teacher Dashboard',
      content: `
The Teacher Dashboard provides an overview of your teaching responsibilities.

## Quick Stats
- **Total Courses**: Number of courses you're teaching
- **Total Students**: Combined enrollment across all your courses
- **Pending Grades**: Assignments and assessments needing grading

## Recent Activity
Stay updated on:
- New student messages
- Pending grade entries
- Attendance alerts

## Today's Schedule
View your classes scheduled for today with room numbers and times.

## Quick Access
Quickly navigate to:
- Course Roster
- Gradebook
- Assignments
- Attendance
- Analytics
- Messages
- Manage Users
- Settings
      `,
      keywords: ['dashboard', 'courses', 'students', 'grades', 'schedule']
    },
    
    'courses': {
      title: 'Courses',
      content: `
The Courses section allows you to view and manage your academic courses.

## For Students
- View course details including schedule and room
- See teacher information
- Access course materials and announcements
- Check grades and attendance for each course

## For Teachers
- View your course roster
- Manage course details
- Post announcements
- Enter grades and attendance
- Communicate with students

## Course Information
Each course displays:
- Course code and name
- Schedule and room
- Teacher/instructor
- Enrollment status
      `,
      keywords: ['courses', 'schedule', 'roster', 'announcements']
    },
    
    'grades': {
      title: 'Grades',
      content: `
The Grades section provides detailed information about your academic performance.

## Grade Components
- **CAT Exams**: Continuous Assessment Tests (CAT1, CAT2, CAT3)
- **Assignments**: Course assignments and projects
- **Quizzes**: Regular quizzes and assessments
- **Attendance**: Attendance percentage (affects final grade)

## Grade Calculation
Final grades are calculated based on:
- CAT Exams: 40%
- Assignments: 30%
- Quizzes: 20%
- Attendance: 10%

## Viewing Grades
- See detailed breakdown for each course
- Compare performance across courses
- Track improvement over time
      `,
      keywords: ['grades', 'cat', 'assignments', 'quizzes', 'attendance']
    },
    
    'messages': {
      title: 'Messages',
      content: `
The Messages system allows communication between students, teachers, and administrators.

## Features
- **Individual Messages**: Send private messages to specific users
- **Group Messages**: Communicate with multiple recipients
- **Message History**: View past conversations
- **Unread Indicators**: Easily identify new messages

## For Students
- Ask questions about coursework
- Request meetings with teachers
- Receive important announcements

## For Teachers
- Send course announcements
- Provide feedback to students
- Communicate with parents/administrators

## For Administrators
- System-wide announcements
- User management communications
- Technical support
      `,
      keywords: ['messages', 'communication', 'announcements', 'groups']
    },
    
    'analytics': {
      title: 'Analytics',
      content: `
The Analytics section provides insights into academic performance.

## For Students
- Performance trends over time
- Comparison with class averages
- Strength and weakness identification
- Goal setting recommendations

## For Teachers
- Class performance overview
- Individual student progress
- Attendance trends
- Grade distribution analysis

## For Administrators
- System-wide performance metrics
- Department comparisons
- User engagement statistics
- Resource utilization reports

## Data Visualization
- Charts and graphs for easy understanding
- Export options for detailed analysis
- Customizable date ranges
      `,
      keywords: ['analytics', 'performance', 'trends', 'charts']
    },
    
    'settings': {
      title: 'Settings',
      content: `
The Settings section allows you to customize your Reportify experience.

## Profile Settings
- Update personal information
- Change profile picture
- Update contact details

## Notification Settings
- Configure email notifications
- Set notification preferences
- Manage alert frequency

## Security Settings
- Change password
- Enable two-factor authentication
- View login history

## Accessibility Settings
- High contrast mode
- Font size adjustment
- Screen reader compatibility

## Privacy Settings
- Control data sharing
- Manage profile visibility
- Review privacy policy
      `,
      keywords: ['settings', 'profile', 'notifications', 'security', 'privacy']
    },
    
    'troubleshooting': {
      title: 'Troubleshooting',
      content: `
Common issues and solutions:

## Login Issues
- **Forgot Password**: Use the "Forgot Password" link on the login screen
- **Account Locked**: Contact your administrator
- **Invalid Credentials**: Check your email and password

## Performance Issues
- **Slow Loading**: Check your internet connection
- **App Freezing**: Restart the application
- **Data Not Updating**: Pull to refresh or restart the app

## Message Issues
- **Not Receiving Messages**: Check notification settings
- **Message Not Sending**: Verify recipient and internet connection
- **Attachment Issues**: Check file size and format

## Technical Support
If you continue to experience issues:
1. Restart the application
2. Check your internet connection
3. Update to the latest version
4. Contact technical support
      `,
      keywords: ['troubleshooting', 'login', 'performance', 'messages']
    }
  },

  // Search help topics
  searchTopics: (query) => {
    const normalizedQuery = query.toLowerCase();
    const results = [];
    
    Object.keys(helpService.topics).forEach(key => {
      const topic = helpService.topics[key];
      const titleMatch = topic.title.toLowerCase().includes(normalizedQuery);
      const contentMatch = topic.content.toLowerCase().includes(normalizedQuery);
      const keywordMatch = topic.keywords.some(keyword => 
        keyword.toLowerCase().includes(normalizedQuery)
      );
      
      if (titleMatch || contentMatch || keywordMatch) {
        results.push({
          id: key,
          title: topic.title,
          excerpt: helpService.getExcerpt(topic.content, query),
          relevance: (titleMatch ? 3 : 0) + (contentMatch ? 2 : 0) + (keywordMatch ? 1 : 0)
        });
      }
    });
    
    // Sort by relevance
    return results.sort((a, b) => b.relevance - a.relevance);
  },

  // Get excerpt from content
  getExcerpt: (content, query, length = 150) => {
    const normalizedContent = content.replace(/\n/g, ' ');
    const normalizedQuery = query.toLowerCase();
    const queryIndex = normalizedContent.toLowerCase().indexOf(normalizedQuery);
    
    if (queryIndex === -1) {
      return normalizedContent.substring(0, length) + '...';
    }
    
    const start = Math.max(0, queryIndex - length / 2);
    const end = Math.min(normalizedContent.length, queryIndex + length / 2);
    let excerpt = normalizedContent.substring(start, end);
    
    if (start > 0) {
      excerpt = '...' + excerpt;
    }
    
    if (end < normalizedContent.length) {
      excerpt = excerpt + '...';
    }
    
    return excerpt;
  },

  // Get topic by ID
  getTopic: (id) => {
    return helpService.topics[id] || null;
  },

  // Get all topics
  getAllTopics: () => {
    return Object.keys(helpService.topics).map(key => ({
      id: key,
      title: helpService.topics[key].title
    }));
  },

  // Get popular topics
  getPopularTopics: () => {
    // In a real implementation, this would be based on usage data
    // For now, we'll return a predefined list
    const popularIds = [
      'getting-started',
      'student-dashboard',
      'teacher-dashboard',
      'courses',
      'grades'
    ];
    
    return popularIds.map(id => ({
      id,
      title: helpService.topics[id].title
    }));
  },

  // Get related topics
  getRelatedTopics: (topicId) => {
    const topic = helpService.topics[topicId];
    if (!topic) return [];
    
    const related = [];
    
    Object.keys(helpService.topics).forEach(key => {
      if (key === topicId) return;
      
      const otherTopic = helpService.topics[key];
      const commonKeywords = topic.keywords.filter(keyword => 
        otherTopic.keywords.includes(keyword)
      );
      
      if (commonKeywords.length > 0) {
        related.push({
          id: key,
          title: otherTopic.title,
          commonKeywords
        });
      }
    });
    
    // Sort by number of common keywords
    return related.sort((a, b) => b.commonKeywords.length - a.commonKeywords.length);
  }
};

export default helpService;
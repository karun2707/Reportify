const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Course = require('./models/Course');
const Performance = require('./models/Performance');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Connect to database - Modified to use in-memory MongoDB for development
let mongoServer;

const connectDB = async () => {
  try {
    if (process.env.NODE_ENV === 'development') {
      // Use in-memory MongoDB for development
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create();
      const uri = mongoServer.getUri();
      const conn = await mongoose.connect(uri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log(`In-memory MongoDB Connected: ${conn.connection.host}`);
      return mongoServer;
    } else {
      // Use regular MongoDB for production
      const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/reportify', {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log(`MongoDB Connected: ${conn.connection.host}`);
    }
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Sample users data
const users = [
  {
    id: 's001',
    name: 'K.Arun',
    email: 'john.student@example.com',
    role: 'student',
    password: 'password123',
    department: 'Computer Science',
    rollNo: 'CS2024001',
    year: 2,
    photo: 'https://randomuser.me/api/portraits/men/32.jpg',
    courseIds: ['c001', 'c002', 'c003']
  },
  {
    id: 't001',
    name: 'Jane Teacher',
    email: 'jane.teacher@example.com',
    role: 'teacher',
    password: 'password123',
    department: 'Computer Science',
    photo: 'https://randomuser.me/api/portraits/women/44.jpg',
    courseIds: ['c003', 'c004', 'c005', 'c006']
  },
  {
    id: 't002',
    name: 'Robert Math Professor',
    email: 'robert.math@example.com',
    role: 'teacher',
    password: 'password123',
    department: 'Management Science',
    photo: 'https://randomuser.me/api/portraits/men/52.jpg',
    courseIds: ['c001', 'c002']
  },
  {
    id: 'a001',
    name: 'Admin User',
    email: 'admin@example.com',
    role: 'admin',
    password: 'password123',
    department: 'Administration',
    photo: 'https://randomuser.me/api/portraits/men/97.jpg'
  }
];

// Sample courses data - Semester VIII syllabus
const courses = [
  {
    id: 'c001',
    code: 'BA19801',
    name: 'Marketing Research & Marketing Management',
    semester: 'Semester VIII',
    teacherId: 't002',
    department: 'Management Science',
    schedule: 'Mon/Wed 10:00-11:00 AM',
    room: 'Room 201',
    studentIds: ['s001'],
    totalClasses: 40
  },
  {
    id: 'c002',
    code: 'BA19802',
    name: 'Services Science & Service Operational Management',
    semester: 'Semester VIII',
    teacherId: 't002',
    department: 'Management Science',
    schedule: 'Tue/Thu 2:00-3:30 PM',
    room: 'Room 305',
    studentIds: ['s001'],
    totalClasses: 40
  },
  {
    id: 'c003',
    code: 'CB19841',
    name: 'IT Project Management',
    semester: 'Semester VIII',
    teacherId: 't001',
    department: 'Computer Science',
    schedule: 'Mon/Wed/Fri 11:00 AM-12:30 PM',
    room: 'Room 101',
    studentIds: ['s001'],
    totalClasses: 40
  },
  {
    id: 'c004',
    code: 'PE19801',
    name: 'Elective V',
    semester: 'Semester VIII',
    teacherId: 't001',
    department: 'Professional Elective',
    schedule: 'Tue/Thu 9:00-10:30 AM',
    room: 'Room 102',
    studentIds: [],
    totalClasses: 40
  },
  {
    id: 'c005',
    code: 'PE19802',
    name: 'Elective VI',
    semester: 'Semester VIII',
    teacherId: 't001',
    department: 'Professional Elective',
    schedule: 'Mon/Wed 2:00-3:30 PM',
    room: 'Room 102',
    studentIds: [],
    totalClasses: 40
  },
  {
    id: 'c006',
    code: 'CB19811',
    name: 'Project Evaluation II',
    semester: 'Semester VIII',
    teacherId: 't001',
    department: 'Computer Science',
    schedule: 'Tue/Thu/Fri 2:00-4:00 PM (Lab)',
    room: 'Lab 205',
    studentIds: [],
    totalClasses: 40
  }
];

// Sample performance data - for student s001 in enrolled courses
const performances = [
  {
    studentId: 's001',
    courseId: 'c001',
    cat1: 85,
    cat2: 88,
    cat3: 90,
    assignment1: 92,
    assignment2: 87,
    quiz1: 80,
    quiz2: 85,
    attendedClasses: 35,
    attendance: 87.5
  },
  {
    studentId: 's001',
    courseId: 'c002',
    cat1: 78,
    cat2: 82,
    cat3: 85,
    assignment1: 88,
    assignment2: 80,
    quiz1: 75,
    quiz2: 82,
    attendedClasses: 32,
    attendance: 80
  },
  {
    studentId: 's001',
    courseId: 'c003',
    cat1: 82,
    cat2: 85,
    cat3: 88,
    assignment1: 90,
    assignment2: 86,
    quiz1: 78,
    quiz2: 84,
    attendedClasses: 36,
    attendance: 90
  }
];

// Direct seeding function that can be called from server.js
const seedDataDirect = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Course.deleteMany({});
    await Performance.deleteMany({});
    console.log('Existing data cleared');
    
    // Hash passwords and create users
    const usersWithHashedPasswords = [];
    for (let user of users) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(user.password, salt);
      usersWithHashedPasswords.push({...user, password: hashedPassword});
    }
    
    // Insert users, courses, and performance data
    await User.insertMany(usersWithHashedPasswords);
    await Course.insertMany(courses);
    await Performance.insertMany(performances);
    console.log('Data seeded successfully');
  } catch (error) {
    console.error('Error seeding data:', error);
    throw error;
  }
};

// Seed users, courses, and performance data (for standalone execution)
const seedData = async () => {
  try {
    const mongoServer = await connectDB();
    
    // Clear existing data
    await User.deleteMany({});
    await Course.deleteMany({});
    await Performance.deleteMany({});
    console.log('Existing data cleared');
    
    // Hash passwords and create users
    const usersWithHashedPasswords = [];
    for (let user of users) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(user.password, salt);
      usersWithHashedPasswords.push({...user, password: hashedPassword});
    }
    
    // Insert users, courses, and performance data
    await User.insertMany(usersWithHashedPasswords);
    await Course.insertMany(courses);
    await Performance.insertMany(performances);
    console.log('Data seeded successfully');
    
    // Disconnect from database
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

// Export the direct seeding function
module.exports = { seedData, seedDataDirect };
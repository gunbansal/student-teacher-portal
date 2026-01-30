require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const sequelize = require('./config/database');
const loginSequelize = require('./config/loginDatabase');
const User = require('./models/User');
const Class = require('./models/Class');
const ClassEnrollment = require('./models/ClassEnrollment');
const Assignment = require('./models/Assignment');
const Submission = require('./models/Submission');
const Grade = require('./models/Grade');
const Material = require('./models/Material');
const LoginEvent = require('./models/LoginEvent');
const bcrypt = require('bcryptjs');

const authRoutes = require('./routes/authRoutes');
const classRoutes = require('./routes/classRoutes');
const assignmentRoutes = require('./routes/assignmentRoutes');
const submissionRoutes = require('./routes/submissionRoutes');
const materialRoutes = require('./routes/materialRoutes');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/materials', materialRoutes);

// Setup relationships
Class.belongsToMany(User, { through: ClassEnrollment, foreignKey: 'classId', otherKey: 'studentId' });
User.belongsToMany(Class, { through: ClassEnrollment, foreignKey: 'studentId', otherKey: 'classId' });

Submission.belongsTo(Assignment, { foreignKey: 'assignmentId' });
Assignment.hasMany(Submission, { foreignKey: 'assignmentId' });

Grade.belongsTo(Submission, { foreignKey: 'submissionId' });
Submission.hasOne(Grade, { foreignKey: 'submissionId' });

Material.belongsTo(Class, { foreignKey: 'classId' });
Class.hasMany(Material, { foreignKey: 'classId' });

// Seed initial demo data if database is empty
async function seedDemoData() {
  const userCount = await User.count();
  if (userCount > 0) {
    return;
  }

  const teacherPassword = await bcrypt.hash('Teacher@123', 10);
  const studentPassword = await bcrypt.hash('Student@123', 10);

  const teacher = await User.create({
    firstName: 'Demo',
    lastName: 'Teacher',
    email: 'teacher@example.com',
    password: teacherPassword,
    role: 'teacher'
  });

  const student = await User.create({
    firstName: 'Demo',
    lastName: 'Student',
    email: 'student@example.com',
    password: studentPassword,
    role: 'student'
  });

  const demoClass = await Class.create({
    name: 'Demo Class',
    description: 'Sample class preloaded in the database.',
    classCode: 'DEMO1234',
    semester: 'Fall 2025',
    teacherId: teacher.id
  });

  await ClassEnrollment.create({
    studentId: student.id,
    classId: demoClass.id,
    status: 'active'
  });

  const assignment = await Assignment.create({
    title: 'Demo Assignment',
    description: 'This is a sample assignment for the demo class.',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    totalPoints: 100,
    status: 'published',
    createdById: teacher.id,
    classId: demoClass.id
  });

  await Material.create({
    title: 'Welcome Document',
    description: 'Introductory material for the demo class.',
    fileUrl: '/uploads/demo-welcome.pdf',
    fileName: 'demo-welcome.pdf',
    fileType: 'application/pdf',
    classId: demoClass.id
  });

  console.log('Seeded demo users, class, assignment, and material.');
}

// Initialize databases and start server
// Initialize databases safely: avoid global alter on all tables (some tables have constraints that fail on ALTER).
(async function init() {
  try {
    // Basic sync without altering existing tables broadly
    await sequelize.sync({ force: false });
    await loginSequelize.sync({ force: false }); // don't alter existing login DB schema to avoid constraint errors

    // No risky schema ALTERs here; use existing schema (add columns manually if needed).
    // If you want to add missing columns, run a safe ALTER TABLE or a migration script instead.

    await seedDemoData();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log('Databases connected and necessary tables synced');
    });
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
})();

module.exports = app;

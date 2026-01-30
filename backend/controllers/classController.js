const Class = require('../models/Class');
const User = require('../models/User');
const ClassEnrollment = require('../models/ClassEnrollment');
const sequelize = require('../config/database');
const { v4: uuidv4 } = require('uuid');

exports.createClass = async (req, res) => {
  try {
    const { name, description, semester, majorSubject, duration } = req.body;

    if (!name || !semester) {
      return res.status(400).json({ message: 'Name and semester are required' });
    }

    const classCode = uuidv4().slice(0, 8).toUpperCase();

    const newClass = await Class.create({
      name,
      description: description || '',
      duration: duration || '',
      classCode,
      semester,
      majorSubject: majorSubject || 'General',
      teacherId: req.user.id
    });

    res.status(201).json({
      message: 'Class created successfully',
      class: newClass
    });
  } catch (error) {
    console.error('createClass error:', error);
    res.status(500).json({ message: 'Error creating class', error: error.message });
  }
};

exports.getTeacherClasses = async (req, res) => {
  try {
    const classes = await Class.findAll({
      where: { teacherId: req.user.id },
      include: { model: User, as: 'teacher', attributes: ['id', 'firstName', 'lastName', 'email'] }
    });

    res.json(classes);
  } catch (error) {
    console.error('getTeacherClasses error:', error);
    res.status(500).json({ message: 'Error fetching classes', error: error.message });
  }
};

exports.getStudentClasses = async (req, res) => {
  try {
    // Only return classes where student is active (accepted)
    const enrollments = await ClassEnrollment.findAll({
      where: { studentId: req.user.id, status: 'active' }
    });

    const classIds = enrollments.map(e => e.classId);
    const classes = await Class.findAll({
      where: { id: classIds },
      include: { model: User, as: 'teacher', attributes: ['id', 'firstName', 'lastName', 'email'] }
    });

    res.json(classes);
  } catch (error) {
    console.error('getStudentClasses error:', error);
    res.status(500).json({ message: 'Error fetching classes', error: error.message });
  }
};

exports.requestEnrollment = async (req, res) => {
  try {
    const { classId } = req.params;

    const classRecord = await Class.findByPk(classId);
    if (!classRecord) {
      return res.status(404).json({ message: 'Class not found' });
    }

    const existingEnrollment = await ClassEnrollment.findOne({
      where: { studentId: req.user.id, classId }
    });

    if (existingEnrollment) {
      if (existingEnrollment.status === 'pending') return res.status(400).json({ message: 'Enrollment request already pending' });
      if (existingEnrollment.status === 'active') return res.status(400).json({ message: 'Already enrolled in this class' });
    }

    const enrollment = existingEnrollment
      ? await existingEnrollment.update({ status: 'pending', enrollmentDate: new Date() })
      : await ClassEnrollment.create({ studentId: req.user.id, classId, status: 'pending' });

    // Notify teacher via email
    const teacher = await User.findByPk(classRecord.teacherId);
    if (teacher && teacher.email) {
      const { sendMail } = require('../utils/mailer');
      const subject = `Enrollment request for ${classRecord.name}`;
      const text = `${req.user.firstName} ${req.user.lastName} (${req.user.email}) has requested to join your class '${classRecord.name}'.\n\nAccept or reject requests in your dashboard.`;
      sendMail({ to: teacher.email, subject, text });
    }

    res.status(201).json({ message: 'Enrollment request submitted', enrollment });
  } catch (error) {
    res.status(500).json({ message: 'Error requesting enrollment', error: error.message });
  }
};

exports.getEnrollmentRequests = async (req, res) => {
  try {
    const { classId } = req.params;

    const classRecord = await Class.findByPk(classId);
    if (!classRecord || classRecord.teacherId !== req.user.id) {
      return res.status(404).json({ message: 'Class not found or unauthorized' });
    }

    const requests = await ClassEnrollment.findAll({ where: { classId, status: 'pending' } });
    const studentIds = requests.map(r => r.studentId);
    const students = await User.findAll({ where: { id: studentIds }, attributes: ['id', 'firstName', 'lastName', 'email'] });

    // Map student info with request id and date
    const result = requests.map(r => {
      const student = students.find(s => s.id === r.studentId);
      return { requestId: r.id, student, enrollmentDate: r.enrollmentDate };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching enrollment requests', error: error.message });
  }
};

// Teacher: get all pending requests across their classes
exports.getTeacherEnrollRequests = async (req, res) => {
  try {
    // find classes by teacher
    const classes = await Class.findAll({ where: { teacherId: req.user.id } });
    const classIds = classes.map(c => c.id);

    const requests = await ClassEnrollment.findAll({ where: { classId: classIds, status: 'pending' } });
    const studentIds = requests.map(r => r.studentId);
    const students = await User.findAll({ where: { id: studentIds }, attributes: ['id', 'firstName', 'lastName', 'email'] });

    const result = requests.map(r => {
      const student = students.find(s => s.id === r.studentId);
      const cls = classes.find(c => c.id === r.classId);
      return { requestId: r.id, student, class: { id: cls.id, name: cls.name, classCode: cls.classCode }, enrollmentDate: r.enrollmentDate };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching teacher enrollment requests', error: error.message });
  }
};

// Student: list their enrollment requests and statuses
exports.getMyEnrollments = async (req, res) => {
  try {
    const requests = await ClassEnrollment.findAll({ where: { studentId: req.user.id } });
    const classIds = requests.map(r => r.classId);
    const classes = await Class.findAll({ where: { id: classIds }, include: { model: User, as: 'teacher', attributes: ['id', 'firstName', 'lastName', 'email'] } });

    const result = requests.map(r => {
      const cls = classes.find(c => c.id === r.classId);
      return { enrollmentId: r.id, status: r.status, enrollmentDate: r.enrollmentDate, class: { id: cls.id, name: cls.name, duration: cls.duration } };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching enrollments', error: error.message });
  }
};

exports.acceptEnrollment = async (req, res) => {
  try {
    const { classId, studentId } = req.params;

    const classRecord = await Class.findByPk(classId);
    if (!classRecord || classRecord.teacherId !== req.user.id) {
      return res.status(404).json({ message: 'Class not found or unauthorized' });
    }

    const enrollment = await ClassEnrollment.findOne({ where: { classId, studentId, status: 'pending' } });
    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment request not found' });
    }

    await enrollment.update({ status: 'active', enrollmentDate: new Date() });

    // Notify student via email
    const student = await User.findByPk(studentId);
    if (student && student.email) {
      const { sendMail } = require('../utils/mailer');
      const subject = `Enrollment accepted for ${classRecord.name}`;
      const text = `Your request to join '${classRecord.name}' has been accepted by ${req.user.firstName} ${req.user.lastName}. You now have access to assignments and materials.`;
      sendMail({ to: student.email, subject, text });
    }

    res.json({ message: 'Enrollment accepted' });
  } catch (error) {
    res.status(500).json({ message: 'Error accepting enrollment', error: error.message });
  }
};

// Teacher declines an enrollment request
exports.declineEnrollment = async (req, res) => {
  try {
    const { classId, studentId } = req.params;

    const classRecord = await Class.findByPk(classId);
    if (!classRecord || classRecord.teacherId !== req.user.id) {
      return res.status(404).json({ message: 'Class not found or unauthorized' });
    }

    const enrollment = await ClassEnrollment.findOne({ where: { classId, studentId, status: 'pending' } });
    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment request not found' });
    }

    await enrollment.update({ status: 'rejected' });

    // Notify student via email
    const student = await User.findByPk(studentId);
    if (student && student.email) {
      const { sendMail } = require('../utils/mailer');
      const subject = `Enrollment request declined for ${classRecord.name}`;
      const text = `Your request to join '${classRecord.name}' has been declined by ${req.user.firstName} ${req.user.lastName}.`;
      sendMail({ to: student.email, subject, text });
    }

    res.json({ message: 'Enrollment declined' });
  } catch (error) {
    res.status(500).json({ message: 'Error declining enrollment', error: error.message });
  }
};

exports.acceptEnrollment = async (req, res) => {
  try {
    const { classId, studentId } = req.params;

    const classRecord = await Class.findByPk(classId);
    if (!classRecord || classRecord.teacherId !== req.user.id) {
      return res.status(404).json({ message: 'Class not found or unauthorized' });
    }

    const enrollment = await ClassEnrollment.findOne({ where: { classId, studentId, status: 'pending' } });
    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment request not found' });
    }

    await enrollment.update({ status: 'active', enrollmentDate: new Date() });

    // Notify student via email
    const student = await User.findByPk(studentId);
    if (student && student.email) {
      const { sendMail } = require('../utils/mailer');
      const subject = `Enrollment accepted for ${classRecord.name}`;
      const text = `Your request to join '${classRecord.name}' has been accepted by ${req.user.firstName} ${req.user.lastName}. You now have access to assignments and materials.`;
      sendMail({ to: student.email, subject, text });
    }

    res.json({ message: 'Enrollment accepted' });
  } catch (error) {
    res.status(500).json({ message: 'Error accepting enrollment', error: error.message });
  }
};

exports.getClassStudents = async (req, res) => {
  try {
    const { classId } = req.params;

    const enrollments = await ClassEnrollment.findAll({
      where: { classId }
    });

    const studentIds = enrollments.map(e => e.studentId);
    const students = await User.findAll({
      where: { id: studentIds },
      attributes: ['id', 'firstName', 'lastName', 'email']
    });

    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching students', error: error.message });
  }
};

exports.deleteClass = async (req, res) => {
  try {
    const { classId } = req.params;

    const classRecord = await Class.findByPk(classId);
    if (!classRecord || classRecord.teacherId !== req.user.id) {
      return res.status(404).json({ message: 'Class not found' });
    }

    await classRecord.destroy();
    res.json({ message: 'Class deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting class', error: error.message });
  }
};

exports.getClassDetails = async (req, res) => {
  try {
    const { classId } = req.params;
    const classRecord = await Class.findByPk(classId, { include: { model: User, as: 'teacher', attributes: ['id', 'firstName', 'lastName', 'email'] } });
    if (!classRecord) return res.status(404).json({ message: 'Class not found' });

    // Default visible fields for anyone: name, description (theory), duration, teacher info
    const basic = {
      id: classRecord.id,
      name: classRecord.name,
      description: classRecord.description,
      duration: classRecord.duration,
      teacher: classRecord.teacher
    };

    // If teacher (owner) or active enrolled student, include full details like assignments & materials count
    if ((req.user.role === 'teacher' && req.user.id === classRecord.teacherId) ||
        (await ClassEnrollment.findOne({ where: { classId: classRecord.id, studentId: req.user.id, status: 'active' } }))) {
      const assignmentsCount = await (require('../models/Assignment')).count({ where: { classId: classRecord.id } });
      const materialsCount = await (require('../models/Material')).count({ where: { classId: classRecord.id } });
      basic.assignmentsCount = assignmentsCount;
      basic.materialsCount = materialsCount;
    }

    res.json(basic);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching class details', error: error.message });
  }
};

exports.getAllClasses = async (req, res) => {
  try {
    const { majorSubject } = req.query;
    const where = majorSubject ? { majorSubject } : {};

    // For students, don't include assignments/materials in list result. This endpoint returns only basic class metadata.
    const classes = await Class.findAll({
      where,
      include: { model: User, as: 'teacher', attributes: ['id', 'firstName', 'lastName', 'email'] },
      order: [['createdAt', 'DESC']]
    });

    res.json(classes);
  } catch (error) {
    console.error('getAllClasses error:', error);
    res.status(500).json({ message: 'Error fetching classes', error: error.message });
  }
};

exports.getMajorSubjects = async (req, res) => {
  try {
    const classes = await Class.findAll({
      attributes: ['majorSubject'],
      raw: true
    });

    // Get unique subjects
    const subjects = [...new Set(classes.map(c => c.majorSubject).filter(s => s))].sort();
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching subjects', error: error.message });
  }
};

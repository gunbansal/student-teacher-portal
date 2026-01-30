const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Grade = require('../models/Grade');
const User = require('../models/User');
const ClassEnrollment = require('../models/ClassEnrollment');

exports.createAssignment = async (req, res) => {
  try {
    const { title, description, dueDate, totalPoints, classId } = req.body;

    const assignment = await Assignment.create({
      title,
      description,
      dueDate,
      totalPoints: totalPoints || 100,
      createdById: req.user.id,
      classId
    });

    // Notify enrolled students (active)
    const enrollments = await ClassEnrollment.findAll({ where: { classId, status: 'active' } });
    const studentIds = enrollments.map(e => e.studentId);
    const students = await User.findAll({ where: { id: studentIds }, attributes: ['id', 'firstName', 'lastName', 'email'] });

    const { sendMail } = require('../utils/mailer');
    const classRecord = await (require('../models/Class')).findByPk(classId);
    for (const s of students) {
      if (s.email) {
        const subject = `New assignment in ${classRecord.name}: ${assignment.title}`;
        const text = `A new assignment '${assignment.title}' has been posted for '${classRecord.name}'. Check the class to view details.`;
        sendMail({ to: s.email, subject, text });
      }
    }

    res.status(201).json({
      message: 'Assignment created successfully',
      assignment
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating assignment', error: error.message });
  }
};

exports.getAssignments = async (req, res) => {
  try {
    const { classId } = req.params;

    // Check if user has access: teacher OR active enrolled student
    const classRecord = await (require('../models/Class')).findByPk(classId);
    if (!classRecord) return res.status(404).json({ message: 'Class not found' });

    if (req.user.role !== 'teacher' || req.user.id !== classRecord.teacherId) {
      // verify active enrollment
      const enrollment = await ClassEnrollment.findOne({ where: { classId, studentId: req.user.id, status: 'active' } });
      if (!enrollment) return res.status(403).json({ message: 'Access denied' });
    }

    const assignments = await Assignment.findAll({
      where: { classId },
      include: { model: User, as: 'createdBy', attributes: ['id', 'firstName', 'lastName'] }
    });

    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching assignments', error: error.message });
  }
};

exports.getAssignmentDetails = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    const assignment = await Assignment.findByPk(assignmentId, {
      include: { model: User, as: 'createdBy', attributes: ['id', 'firstName', 'lastName'] }
    });

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    res.json(assignment);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching assignment', error: error.message });
  }
};

exports.publishAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    const assignment = await Assignment.findByPk(assignmentId);
    if (!assignment || assignment.createdById !== req.user.id) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    await assignment.update({ status: 'published' });
    res.json({ message: 'Assignment published', assignment });
  } catch (error) {
    res.status(500).json({ message: 'Error publishing assignment', error: error.message });
  }
};

exports.deleteAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    const assignment = await Assignment.findByPk(assignmentId);
    if (!assignment || assignment.createdById !== req.user.id) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    await assignment.destroy();
    res.json({ message: 'Assignment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting assignment', error: error.message });
  }
};

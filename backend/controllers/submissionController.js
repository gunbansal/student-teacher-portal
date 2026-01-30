const Submission = require('../models/Submission');
const Grade = require('../models/Grade');
const Assignment = require('../models/Assignment');
const User = require('../models/User');

exports.submitAssignment = async (req, res) => {
  try {
    const { assignmentId, submissionText, markCompleted } = req.body;

    const assignment = await Assignment.findByPk(assignmentId);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    const isLate = new Date() > new Date(assignment.dueDate);

    // Ensure student has active enrollment in the class
    const ClassEnrollment = require('../models/ClassEnrollment');
    const enrollment = await ClassEnrollment.findOne({ where: { classId: assignment.classId, studentId: req.user.id, status: 'active' } });
    if (!enrollment) {
      return res.status(403).json({ message: 'You must be enrolled to submit this assignment' });
    }

    // If a submission already exists for this student & assignment, update it; otherwise create
    let submission = await Submission.findOne({ where: { assignmentId, studentId: req.user.id } });
    const fileUrl = req.file ? `/uploads/${req.file.filename}` : (submission ? submission.fileUrl : null);
    const text = markCompleted ? (submissionText || 'Marked as completed') : (submissionText || (submission ? submission.submissionText : ''));

    if (submission) {
      await submission.update({ submissionText: text, isLate, fileUrl, submittedAt: new Date(), status: 'submitted' });
    } else {
      submission = await Submission.create({
        submissionText: text,
        assignmentId,
        studentId: req.user.id,
        isLate,
        fileUrl
      });
    }

    res.status(201).json({
      message: 'Assignment submitted successfully',
      submission
    });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting assignment', error: error.message });
  }
};

exports.getSubmissions = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    const submissions = await Submission.findAll({
      where: { assignmentId },
      include: {
        model: User,
        as: 'student',
        attributes: ['id', 'firstName', 'lastName', 'email']
      }
    });

    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching submissions', error: error.message });
  }
};

exports.getStudentSubmission = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    const submission = await Submission.findOne({
      where: { assignmentId, studentId: req.user.id }
    });

    res.json(submission);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching submission', error: error.message });
  }
};

exports.gradeSubmission = async (req, res) => {
  try {
    const { submissionId } = req.params;
    const { points, feedback } = req.body;

    const submission = await Submission.findByPk(submissionId);
    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    const assignment = await Assignment.findByPk(submission.assignmentId);
    const percentage = (points / assignment.totalPoints) * 100;
    const letterGrade = percentage >= 90 ? 'A' : percentage >= 80 ? 'B' : percentage >= 70 ? 'C' : percentage >= 60 ? 'D' : 'F';

    const grade = await Grade.create({
      points,
      percentage,
      letterGrade,
      feedback,
      submissionId,
      gradedById: req.user.id
    });

    await submission.update({ status: 'graded' });

    res.json({
      message: 'Assignment graded successfully',
      grade
    });
  } catch (error) {
    res.status(500).json({ message: 'Error grading assignment', error: error.message });
  }
};

exports.getGrades = async (req, res) => {
  try {
    const grades = await Grade.findAll({
      where: { submissionId: { [require('sequelize').Op.ne]: null } },
      include: [
        {
          model: User,
          as: 'gradedBy',
          attributes: ['id', 'firstName', 'lastName']
        }
      ]
    });

    res.json(grades);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching grades', error: error.message });
  }
};

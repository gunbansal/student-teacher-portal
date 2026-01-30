const express = require('express');
const router = express.Router();
const classController = require('../controllers/classController');
const { authMiddleware, roleCheck } = require('../middleware/auth');

// Specific routes first (before :classId parameter routes)
router.get('/browse/all', authMiddleware, roleCheck(['student']), classController.getAllClasses);
router.get('/browse/subjects', authMiddleware, roleCheck(['student']), classController.getMajorSubjects);

// Generic routes
router.post('/', authMiddleware, roleCheck(['teacher']), classController.createClass);
router.get('/teacher', authMiddleware, roleCheck(['teacher']), classController.getTeacherClasses);
router.get('/student', authMiddleware, roleCheck(['student']), classController.getStudentClasses);
// Class detail (public): shows only name, description, duration until enrollment
router.get('/:classId', authMiddleware, classController.getClassDetails);
// Enrollment request flow
router.post('/:classId/enroll-request', authMiddleware, roleCheck(['student']), classController.requestEnrollment);
router.get('/:classId/enroll-requests', authMiddleware, roleCheck(['teacher']), classController.getEnrollmentRequests);
router.post('/:classId/enroll-requests/:studentId/accept', authMiddleware, roleCheck(['teacher']), classController.acceptEnrollment);
router.post('/:classId/enroll-requests/:studentId/decline', authMiddleware, roleCheck(['teacher']), classController.declineEnrollment);
// Get teacher-level pending requests across all their classes
router.get('/teacher/enroll-requests/all', authMiddleware, roleCheck(['teacher']), classController.getTeacherEnrollRequests);
// Student: get their enrollment requests/statuses
router.get('/enrollments/me', authMiddleware, roleCheck(['student']), classController.getMyEnrollments);

router.get('/:classId/students', authMiddleware, classController.getClassStudents);
router.delete('/:classId', authMiddleware, roleCheck(['teacher']), classController.deleteClass);

module.exports = router;

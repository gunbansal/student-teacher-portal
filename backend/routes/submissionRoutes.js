const express = require('express');
const router = express.Router();
const submissionController = require('../controllers/submissionController');
const { authMiddleware, roleCheck } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/submit', authMiddleware, roleCheck(['student']), upload.single('file'), submissionController.submitAssignment);
router.get('/:assignmentId', authMiddleware, roleCheck(['teacher']), submissionController.getSubmissions);
router.get('/student/:assignmentId', authMiddleware, roleCheck(['student']), submissionController.getStudentSubmission);
router.post('/:submissionId/grade', authMiddleware, roleCheck(['teacher']), submissionController.gradeSubmission);
router.get('/all/grades', authMiddleware, submissionController.getGrades);

module.exports = router;

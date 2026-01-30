const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');
const { authMiddleware, roleCheck } = require('../middleware/auth');

router.post('/', authMiddleware, roleCheck(['teacher']), assignmentController.createAssignment);
router.get('/:classId', authMiddleware, assignmentController.getAssignments);
router.get('/detail/:assignmentId', authMiddleware, assignmentController.getAssignmentDetails);
router.put('/:assignmentId/publish', authMiddleware, roleCheck(['teacher']), assignmentController.publishAssignment);
router.delete('/:assignmentId', authMiddleware, roleCheck(['teacher']), assignmentController.deleteAssignment);

module.exports = router;

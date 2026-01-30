const express = require('express');
const router = express.Router();
const materialController = require('../controllers/materialController');
const { authMiddleware, roleCheck } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/upload', authMiddleware, roleCheck(['teacher']), upload.single('file'), materialController.uploadMaterial);
router.get('/:classId', authMiddleware, materialController.getMaterials);
router.delete('/:materialId', authMiddleware, roleCheck(['teacher']), materialController.deleteMaterial);

module.exports = router;

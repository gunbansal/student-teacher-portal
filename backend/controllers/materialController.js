const Material = require('../models/Material');
const ClassEnrollment = require('../models/ClassEnrollment');
const User = require('../models/User');

exports.uploadMaterial = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const material = await Material.create({
      title,
      description,
      fileUrl: `/uploads/${req.file.filename}`,
      fileName: req.file.originalname,
      fileType: req.file.mimetype,
      classId: req.body.classId
    });

    // Notify enrolled students
    const ClassEnrollment = require('../models/ClassEnrollment');
    const User = require('../models/User');
    const enrollments = await ClassEnrollment.findAll({ where: { classId: req.body.classId, status: 'active' } });
    const studentIds = enrollments.map(e => e.studentId);
    const students = await User.findAll({ where: { id: studentIds }, attributes: ['id', 'firstName', 'lastName', 'email'] });

    const { sendMail } = require('../utils/mailer');
    const classRecord = await (require('../models/Class')).findByPk(req.body.classId);
    for (const s of students) {
      if (s.email) {
        const subject = `New material in ${classRecord.name}: ${material.title}`;
        const text = `New material '${material.title}' has been uploaded to '${classRecord.name}'. Check the class to access it.`;
        sendMail({ to: s.email, subject, text });
      }
    }

    res.status(201).json({
      message: 'Material uploaded successfully',
      material
    });
  } catch (error) {
    res.status(500).json({ message: 'Error uploading material', error: error.message });
  }
};

exports.getMaterials = async (req, res) => {
  try {
    const { classId } = req.params;

    const classRecord = await (require('../models/Class')).findByPk(classId);
    if (!classRecord) return res.status(404).json({ message: 'Class not found' });

    // Only teacher or active enrolled students can view materials
    if (req.user.role !== 'teacher' || req.user.id !== classRecord.teacherId) {
      const enrollment = await ClassEnrollment.findOne({ where: { classId, studentId: req.user.id, status: 'active' } });
      if (!enrollment) return res.status(403).json({ message: 'Access denied' });
    }

    const materials = await Material.findAll({ where: { classId } });

    res.json(materials);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching materials', error: error.message });
  }
};

exports.deleteMaterial = async (req, res) => {
  try {
    const { materialId } = req.params;

    const material = await Material.findByPk(materialId);
    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }

    await material.destroy();
    res.json({ message: 'Material deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting material', error: error.message });
  }
};

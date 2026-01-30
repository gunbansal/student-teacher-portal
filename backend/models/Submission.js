const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

const Submission = sequelize.define('Submission', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  submissionText: {
    type: DataTypes.TEXT,
    defaultValue: ''
  },
  fileUrl: {
    type: DataTypes.STRING,
    defaultValue: null
  },
  submittedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  isLate: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  status: {
    type: DataTypes.ENUM('submitted', 'graded', 'returned'),
    defaultValue: 'submitted'
  }
}, {
  timestamps: true
});

Submission.belongsTo(User, { as: 'student', foreignKey: 'studentId' });
User.hasMany(Submission, { foreignKey: 'studentId' });

module.exports = Submission;

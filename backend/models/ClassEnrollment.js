const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

const ClassEnrollment = sequelize.define('ClassEnrollment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  enrollmentDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  status: {
    type: DataTypes.ENUM('pending', 'active', 'dropped', 'completed', 'rejected'),
    defaultValue: 'pending'
  }
}, {
  timestamps: true
});

module.exports = ClassEnrollment;

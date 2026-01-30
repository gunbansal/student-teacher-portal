const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

const Grade = sequelize.define('Grade', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  points: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },
  percentage: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0
  },
  letterGrade: {
    type: DataTypes.STRING,
    defaultValue: 'F'
  },
  feedback: {
    type: DataTypes.TEXT,
    defaultValue: ''
  },
  gradedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: true
});

Grade.belongsTo(User, { as: 'gradedBy', foreignKey: 'gradedById' });
User.hasMany(Grade, { foreignKey: 'gradedById' });

module.exports = Grade;

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Class = require('./Class');

const Assignment = sequelize.define('Assignment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    defaultValue: ''
  },
  dueDate: {
    type: DataTypes.DATE,
    allowNull: false
  },
  totalPoints: {
    type: DataTypes.INTEGER,
    defaultValue: 100
  },
  attachmentUrl: {
    type: DataTypes.STRING,
    defaultValue: null
  },
  status: {
    type: DataTypes.ENUM('draft', 'published', 'closed'),
    defaultValue: 'draft'
  }
}, {
  timestamps: true
});

Assignment.belongsTo(User, { as: 'createdBy', foreignKey: 'createdById' });
User.hasMany(Assignment, { foreignKey: 'createdById' });

// Link assignments to classes so classId is a real foreign key
Assignment.belongsTo(Class, { foreignKey: 'classId' });
Class.hasMany(Assignment, { foreignKey: 'classId' });

module.exports = Assignment;

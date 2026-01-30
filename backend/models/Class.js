const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

const Class = sequelize.define('Class', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    defaultValue: ''
  },
  duration: {
    type: DataTypes.STRING,
    defaultValue: ''
  },
  classCode: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  semester: {
    type: DataTypes.STRING,
    allowNull: false
  },
  majorSubject: {
    type: DataTypes.STRING,
    defaultValue: 'General'
  }
}, {
  timestamps: true
});

Class.belongsTo(User, { as: 'teacher', foreignKey: 'teacherId' });
User.hasMany(Class, { foreignKey: 'teacherId' });

module.exports = Class;

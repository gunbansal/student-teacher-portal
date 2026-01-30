const { Sequelize } = require('sequelize');
const path = require('path');

const storagePath = process.env.PORTAL_DB || path.join(__dirname, '..', '..', 'database', 'portal.db');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: storagePath,
  logging: false
});

module.exports = sequelize;

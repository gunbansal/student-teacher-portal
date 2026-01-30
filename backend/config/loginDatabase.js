const { Sequelize } = require('sequelize');
const path = require('path');

const loginStoragePath = process.env.LOGIN_DB || path.join(__dirname, '..', '..', 'database', 'login.db');

const loginSequelize = new Sequelize({
  dialect: 'sqlite',
  storage: loginStoragePath,
  logging: false
});

module.exports = loginSequelize;


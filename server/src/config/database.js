const path = require('path');
const { Sequelize } = require('sequelize');

const storage = path.join(__dirname, '..', '..', 'data', 'dev.sqlite');

// SQLite stands in for MySQL 8.0 (SRS §2.1) for local/dev runs — same
// Sequelize model/repository code would point at a `mysql` dialect in a
// real deployment, only this file would change.
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage,
  logging: false,
});

module.exports = sequelize;

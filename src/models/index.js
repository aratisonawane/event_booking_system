const sequelize = require('../../config/db');
const User = require('./User');
const Event = require('./Event');

const models = {
  User,
  Event,
  sequelize
};

module.exports = models;

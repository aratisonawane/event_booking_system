const { DataTypes } = require('sequelize');
const sequelize = require('../../config/db');

const Event = sequelize.define('Event', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  capacity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1
    }
  },
  availableSeats: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  tableName: 'events',
  timestamps: true,
  underscored: false,
  hooks: {
    beforeCreate: (event) => {
      if (!event.availableSeats) {
        event.availableSeats = event.capacity;
      }
    }
  }
});

module.exports = Event;

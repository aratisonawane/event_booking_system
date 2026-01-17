const express = require('express');
const dotenv = require('dotenv');
dotenv.config();

const sequelize = require('./config/db');
const { User, Event } = require('./src/models');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/users', require('./src/routes/userRoutes'));
app.use('/api/events', require('./src/routes/eventRoutes'));
/* 
app.get('/', (req, res) => {
  res.json({ message: 'Event Booking System API' });
}); */

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({
    status: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

(async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully');

    if (process.env.SYNC_DB === 'true') {
      await sequelize.sync({ alter: false });
      console.log('Database models synchronized');
    }
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }
})();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;

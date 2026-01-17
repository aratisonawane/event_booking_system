const { Event } = require('../models');
const { Op } = require('sequelize');

const createEvent = async (req, res) => {
  try {
    const { name, date, capacity } = req.body;

    if (!name || !date || !capacity) {
      return res.status(400).json({ error: 'Name, date, and capacity are required' });
    }

    if (capacity <= 0) {
      return res.status(400).json({ error: 'Capacity must be greater than 0' });
    }

    const event = await Event.create({
      name,
      date,
      capacity,
      availableSeats: capacity
    });

    res.status(201).json({
      message: 'Event created successfully',
      event
    });
  } catch (error) {
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(500).json({ error: 'Failed to create event' });
  }
};

const getEvents = async (req, res) => {
  try {
    const { start, end, page, limit } = req.query;

    const where = {};
    if (start || end) {
      where.date = {};
      if (start) where.date[Op.gte] = start;
      if (end) where.date[Op.lte] = end;
    }

    const queryOptions = {
      where,
      order: [['date', 'ASC']]
    };

    if (page && limit) {
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      queryOptions.limit = limitNum;
      queryOptions.offset = (pageNum - 1) * limitNum;
    }

    const events = await Event.findAll(queryOptions);

    res.json({
      message: 'Events retrieved successfully',
      count: events.length,
      events
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve events' });
  }
};

const getEventById = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findByPk(id);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json({
      message: 'Event retrieved successfully',
      event
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve event' });
  }
};

const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, date, capacity } = req.body;

    const event = await Event.findByPk(id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (date !== undefined) updateData.date = date;
    if (capacity !== undefined) {
      if (capacity <= 0) {
        return res.status(400).json({ error: 'Capacity must be greater than 0' });
      }
      const bookedSeats = event.capacity - event.availableSeats;
      updateData.capacity = capacity;
      updateData.availableSeats = capacity - bookedSeats;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    await event.update(updateData);
    await event.reload();

    res.json({
      message: 'Event updated successfully',
      event
    });
  } catch (error) {
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(500).json({ error: 'Failed to update event' });
  }
};

const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Event.findByPk(id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    await event.destroy();

    res.json({
      message: 'Event deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete event' });
  }
};

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent
};

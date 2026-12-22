const express = require('express');
const Event = require('../models/Event');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/events
router.get('/', protect, async (req, res) => {
    try {
        const events = await Event.find()
            .populate('createdBy', 'name role')
            .sort({ date: 1 });
        res.json(events);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch events', error: error.message });
    }
});

// POST /api/events
router.post('/', protect, authorize('club_lead', 'faculty_moderator', 'super_admin'), async (req, res) => {
    try {
        const { title, description, date, location } = req.body;
        if (!title || !description || !date || !location) {
            return res.status(400).json({ message: 'All event fields are required' });
        }

        const event = await Event.create({
            title,
            description,
            date,
            location,
            createdBy: req.user._id,
            attendees: []
        });

        res.status(201).json(event);
    } catch (error) {
        res.status(500).json({ message: 'Failed to create event', error: error.message });
    }
});

// PUT /api/events/:id/register (Toggle registration)
router.put('/:id/register', protect, async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ message: 'Event not found' });

        const userId = req.user._id.toString();
        const isRegistered = event.attendees.some((id) => id.toString() === userId);

        if (isRegistered) {
            event.attendees = event.attendees.filter((id) => id.toString() !== userId);
        } else {
            event.attendees.push(req.user._id);
        }

        await event.save();
        res.json(event);
    } catch (error) {
        res.status(500).json({ message: 'Failed to update registration', error: error.message });
    }
});

// DELETE /api/events/:id
router.delete('/:id', protect, authorize('club_lead', 'faculty_moderator', 'super_admin'), async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ message: 'Event not found' });

        await event.deleteOne();
        res.json({ message: 'Event deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete event', error: error.message });
    }
});

module.exports = router;
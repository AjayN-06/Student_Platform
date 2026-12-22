const express = require('express');
const Club = require('../models/Club');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/clubs
router.get('/', protect, async (req, res) => {
    try {
        const clubs = await Club.find()
            .populate('createdBy', 'name role')
            .sort({ createdAt: -1 });
        res.json(clubs);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch clubs', error: error.message });
    }
});

// POST /api/clubs (Authorized users: club_lead, faculty_moderator, super_admin)
router.post('/', protect, authorize('club_lead', 'faculty_moderator', 'super_admin'), async (req, res) => {
    try {
        const { name, description, category } = req.body;
        if (!name || !description) {
            return res.status(400).json({ message: 'Club name and description are required' });
        }

        const club = await Club.create({
            name,
            description,
            category: category || 'Technical',
            createdBy: req.user._id,
            members: [req.user._id]
        });

        res.status(201).json(club);
    } catch (error) {
        res.status(500).json({ message: 'Failed to create club', error: error.message });
    }
});

// PUT /api/clubs/:id/join (Toggle join/leave)
router.put('/:id/join', protect, async (req, res) => {
    try {
        const club = await Club.findById(req.params.id);
        if (!club) return res.status(404).json({ message: 'Club not found' });

        const userId = req.user._id.toString();
        const isMember = club.members.some((id) => id.toString() === userId);

        if (isMember) {
            club.members = club.members.filter((id) => id.toString() !== userId);
        } else {
            club.members.push(req.user._id);
        }

        await club.save();
        res.json(club);
    } catch (error) {
        res.status(500).json({ message: 'Failed to update membership', error: error.message });
    }
});

// DELETE /api/clubs/:id
router.delete('/:id', protect, authorize('club_lead', 'faculty_moderator', 'super_admin'), async (req, res) => {
    try {
        const club = await Club.findById(req.params.id);
        if (!club) return res.status(404).json({ message: 'Club not found' });

        await club.deleteOne();
        res.json({ message: 'Club deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete club', error: error.message });
    }
});

module.exports = router;
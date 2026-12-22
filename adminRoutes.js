const express = require('express');
const User = require('../models/User');
const Post = require('../models/Post');
const Club = require('../models/Club');
const Event = require('../models/Event');
const Resource = require('../models/Resource');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/admin/stats
router.get('/stats', protect, authorize('faculty_moderator', 'super_admin'), async (req, res) => {
    try {
        const [users, posts, clubs, events, resources] = await Promise.all([
            User.countDocuments(),
            Post.countDocuments(),
            Club.countDocuments(),
            Event.countDocuments(),
            Resource.countDocuments()
        ]);
        res.json({ users, posts, clubs, events, resources });
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch stats', error: error.message });
    }
});

// GET /api/admin/users
router.get('/users', protect, authorize('faculty_moderator', 'super_admin'), async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch users', error: error.message });
    }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', protect, authorize('super_admin'), async (req, res) => {
    try {
        if (req.params.id === req.user._id.toString()) {
            return res.status(400).json({ message: 'Cannot delete your own admin account' });
        }
        await User.findByIdAndDelete(req.params.id);
        res.json({ message: 'User deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete user', error: error.message });
    }
});

module.exports = router;
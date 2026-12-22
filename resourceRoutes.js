const express = require('express');
const Resource = require('../models/Resource');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/resources
router.get('/', protect, async (req, res) => {
    try {
        const resources = await Resource.find()
            .populate('addedBy', 'name role')
            .sort({ createdAt: -1 });
        res.json(resources);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch resources', error: error.message });
    }
});

// POST /api/resources
router.post('/', protect, async (req, res) => {
    try {
        const { title, description, category, link } = req.body;
        if (!title || !description || !category || !link) {
            return res.status(400).json({ message: 'All resource fields are required' });
        }

        const resource = await Resource.create({
            title,
            description,
            category,
            link,
            addedBy: req.user._id
        });

        const populated = await resource.populate('addedBy', 'name role');
        res.status(201).json(populated);
    } catch (error) {
        res.status(500).json({ message: 'Failed to add resource', error: error.message });
    }
});

// DELETE /api/resources/:id
router.delete('/:id', protect, async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id);
        if (!resource) return res.status(404).json({ message: 'Resource not found' });

        const isOwner = resource.addedBy.toString() === req.user._id.toString();
        const isAdmin = ['faculty_moderator', 'super_admin'].includes(req.user.role);
        if (!isOwner && !isAdmin) {
            return res.status(403).json({ message: 'Not authorized to delete this resource' });
        }

        await resource.deleteOne();
        res.json({ message: 'Resource deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete resource', error: error.message });
    }
});

module.exports = router;
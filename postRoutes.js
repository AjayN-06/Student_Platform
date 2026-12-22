const express = require('express');
const Post = require('../models/Post');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/posts
router.get('/', protect, async (req, res) => {
    try {
        const posts = await Post.find()
            .populate('author', 'name email role department')
            .sort({ createdAt: -1 });
        res.json(posts);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch posts', error: error.message });
    }
});

// POST /api/posts
router.post('/', protect, async (req, res) => {
    try {
        const { title, content, isAnnouncement } = req.body;
        if (!title || !content) {
            return res.status(400).json({ message: 'Title and content are required' });
        }

        const canAnnounce = ['faculty_moderator', 'super_admin'].includes(req.user.role);
        const post = await Post.create({
            title,
            content,
            author: req.user._id,
            isAnnouncement: canAnnounce ? Boolean(isAnnouncement) : false
        });

        const populated = await post.populate('author', 'name email role department');
        res.status(201).json(populated);
    } catch (error) {
        res.status(500).json({ message: 'Failed to create post', error: error.message });
    }
});

// PUT /api/posts/:id (Edit own post)
router.put('/:id', protect, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        const isOwner = post.author.toString() === req.user._id.toString();
        const isAdmin = ['faculty_moderator', 'super_admin'].includes(req.user.role);
        if (!isOwner && !isAdmin) {
            return res.status(403).json({ message: 'Not authorized to edit this post' });
        }

        post.title = req.body.title || post.title;
        post.content = req.body.content || post.content;
        await post.save();

        const populated = await post.populate('author', 'name email role department');
        res.json(populated);
    } catch (error) {
        res.status(500).json({ message: 'Failed to update post', error: error.message });
    }
});

// DELETE /api/posts/:id
router.delete('/:id', protect, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        const isOwner = post.author.toString() === req.user._id.toString();
        const isAdmin = ['faculty_moderator', 'super_admin'].includes(req.user.role);
        if (!isOwner && !isAdmin) {
            return res.status(403).json({ message: 'Not authorized to delete this post' });
        }

        await post.deleteOne();
        res.json({ message: 'Post deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete post', error: error.message });
    }
});

// PUT /api/posts/:id/like
router.put('/:id/like', protect, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        const userId = req.user._id.toString();
        const alreadyLiked = post.likes.some((id) => id.toString() === userId);

        if (alreadyLiked) {
            post.likes = post.likes.filter((id) => id.toString() !== userId);
        } else {
            post.likes.push(req.user._id);
        }

        await post.save();
        const populated = await post.populate('author', 'name email role department');
        res.json(populated);
    } catch (error) {
        res.status(500).json({ message: 'Failed to toggle like', error: error.message });
    }
});

// POST /api/posts/:id/comment
router.post('/:id/comment', protect, async (req, res) => {
    try {
        const { text } = req.body;
        if (!text) return res.status(400).json({ message: 'Comment text is required' });

        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        post.comments.push({
            user: req.user._id,
            authorName: req.user.name,
            text
        });

        await post.save();
        const populated = await post.populate('author', 'name email role department');
        res.status(201).json(populated);
    } catch (error) {
        res.status(500).json({ message: 'Failed to add comment', error: error.message });
    }
});

module.exports = router;
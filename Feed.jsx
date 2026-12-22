import React, { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import api from '../services/api';

function Feed() {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const [posts, setPosts] = useState([]);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [isAnnouncement, setIsAnnouncement] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [commentText, setCommentText] = useState({});
    const [error, setError] = useState('');

    const canAnnounce = ['faculty_moderator', 'super_admin'].includes(user?.role);

    const loadPosts = async () => {
        try {
            const { data } = await api.get('/posts');
            setPosts(data);
        } catch (err) {
            setError('Failed to load posts');
        }
    };

    useEffect(() => {
        loadPosts();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            if (editingId) {
                await api.put(`/posts/${editingId}`, { title, content });
                setEditingId(null);
            } else {
                await api.post('/posts', { title, content, isAnnouncement });
            }
            setTitle('');
            setContent('');
            setIsAnnouncement(false);
            loadPosts();
        } catch (err) {
            setError(err.response?.data?.message || 'Action failed');
        }
    };

    const handleEdit = (post) => {
        setEditingId(post._id);
        setTitle(post.title);
        setContent(post.content);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this post?')) return;
        await api.delete(`/posts/${id}`);
        loadPosts();
    };

    const handleLike = async (id) => {
        await api.put(`/posts/${id}/like`);
        loadPosts();
    };

    const handleComment = async (e, id) => {
        e.preventDefault();
        const text = commentText[id];
        if (!text) return;
        await api.post(`/posts/${id}/comment`, { text });
        setCommentText({ ...commentText, [id]: '' });
        loadPosts();
    };

    return (
        <DashboardLayout>
            <h3 className="fw-bold mb-4">Community Feed</h3>

            {/* Create / Edit Post Form */}
            <div className="card card-custom p-4 mb-4">
                <h5 className="fw-bold text-purple mb-3">
                    {editingId ? 'Edit Post' : 'Create a New Post'}
                </h5>
                {error && <div className="alert alert-danger">{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Post title or question..."
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>
                    <div className="mb-3">
                        <textarea
                            className="form-control"
                            rows="3"
                            placeholder="Share an update, ask a doubt, or start a discussion..."
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            required
                        />
                    </div>
                    {canAnnounce && !editingId && (
                        <div className="form-check mb-3">
                            <input
                                type="checkbox"
                                className="form-check-input"
                                id="announceCheck"
                                checked={isAnnouncement}
                                onChange={(e) => setIsAnnouncement(e.target.checked)}
                            />
                            <label className="form-check-label" htmlFor="announceCheck">
                                Mark as Official Institutional Announcement
                            </label>
                        </div>
                    )}
                    <div className="d-flex gap-2">
                        <button type="submit" className="btn btn-purple">
                            {editingId ? 'Update Post' : 'Publish Post'}
                        </button>
                        {editingId && (
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => { setEditingId(null); setTitle(''); setContent(''); }}
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* Posts List */}
            {posts.map((post) => {
                const isOwner = post.author?._id === user?._id;
                const isAdmin = ['faculty_moderator', 'super_admin'].includes(user?.role);
                const liked = post.likes.includes(user?._id);

                return (
                    <div key={post._id} className="card card-custom p-4 mb-3">
                        <div className="d-flex justify-content-between align-items-start">
                            <div>
                                {post.isAnnouncement && (
                                    <span className="badge bg-warning text-dark mb-2">Announcement</span>
                                )}
                                <h5 className="fw-bold mb-1">{post.title}</h5>
                                <small className="text-muted">
                                    Posted by <strong>{post.author?.name}</strong> ({post.author?.role})
                                </small>
                            </div>
                            {(isOwner || isAdmin) && (
                                <div className="d-flex gap-2">
                                    <button
                                        className="btn btn-sm btn-outline-primary"
                                        onClick={() => handleEdit(post)}
                                    >
                                        Edit
                                    </button>
                                    <button
                                        className="btn btn-sm btn-outline-danger"
                                        onClick={() => handleDelete(post._id)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            )}
                        </div>

                        <p className="mt-3 mb-3">{post.content}</p>

                        <div className="d-flex gap-2 mb-3">
                            <button
                                className={`btn btn-sm ${liked ? 'btn-purple' : 'btn-outline-secondary'}`}
                                onClick={() => handleLike(post._id)}
                            >
                                {liked ? 'Liked' : 'Like'} ({post.likes.length})
                            </button>
                            <span className="btn btn-sm btn-light disabled">
                                Comments ({post.comments.length})
                            </span>
                        </div>

                        {/* Comments */}
                        <div className="bg-light p-3 rounded">
                            {post.comments.map((c, idx) => (
                                <div key={idx} className="small mb-2">
                                    <strong>{c.authorName}:</strong> {c.text}
                                </div>
                            ))}
                            <form onSubmit={(e) => handleComment(e, post._id)} className="d-flex gap-2 mt-2">
                                <input
                                    type="text"
                                    className="form-control form-control-sm"
                                    placeholder="Write a comment..."
                                    value={commentText[post._id] || ''}
                                    onChange={(e) => setCommentText({ ...commentText, [post._id]: e.target.value })}
                                />
                                <button type="submit" className="btn btn-sm btn-purple">Send</button>
                            </form>
                        </div>
                    </div>
                );
            })}
        </DashboardLayout>
    );
}

export default Feed;
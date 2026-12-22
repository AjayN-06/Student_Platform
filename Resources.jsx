import React, { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import api from '../services/api';

function Resources() {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const [resources, setResources] = useState([]);
    const [form, setForm] = useState({ title: '', description: '', category: 'Notes', link: '' });
    const [error, setError] = useState('');

    const loadResources = async () => {
        const { data } = await api.get('/resources');
        setResources(data);
    };

    useEffect(() => {
        loadResources();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await api.post('/resources', form);
            setForm({ title: '', description: '', category: 'Notes', link: '' });
            loadResources();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add resource');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this resource?')) return;
        await api.delete(`/resources/${id}`);
        loadResources();
    };

    return (
        <DashboardLayout>
            <h3 className="fw-bold mb-4">Educational Resources</h3>

            <div className="card card-custom p-4 mb-4">
                <h5 className="fw-bold text-purple mb-3">Share a Study Resource</h5>
                {error && <div className="alert alert-danger">{error}</div>}
                <form onSubmit={handleSubmit} className="row g-3">
                    <div className="col-md-4">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Resource Title"
                            value={form.title}
                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                            required
                        />
                    </div>
                    <div className="col-md-3">
                        <select
                            className="form-select"
                            value={form.category}
                            onChange={(e) => setForm({ ...form, category: e.target.value })}
                        >
                            <option value="Notes">Notes</option>
                            <option value="Tutorial">Tutorial</option>
                            <option value="GitHub Repo">GitHub Repo</option>
                            <option value="Question Bank">Question Bank</option>
                        </select>
                    </div>
                    <div className="col-md-5">
                        <input
                            type="url"
                            className="form-control"
                            placeholder="https://drive.google.com/..."
                            value={form.link}
                            onChange={(e) => setForm({ ...form, link: e.target.value })}
                            required
                        />
                    </div>
                    <div className="col-md-9">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Short description..."
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                            required
                        />
                    </div>
                    <div className="col-md-3">
                        <button type="submit" className="btn btn-purple w-100">Add Resource</button>
                    </div>
                </form>
            </div>

            <div className="row g-3">
                {resources.map((res) => {
                    const isOwner = res.addedBy?._id === user?._id;
                    const isAdmin = ['faculty_moderator', 'super_admin'].includes(user?.role);

                    return (
                        <div key={res._id} className="col-md-6">
                            <div className="card card-custom p-3 h-100">
                                <div className="d-flex justify-content-between align-items-start">
                                    <div>
                                        <span className="badge bg-secondary mb-2">{res.category}</span>
                                        <h5 className="fw-bold mb-1">{res.title}</h5>
                                        <p className="text-muted small mb-2">{res.description}</p>
                                        <small className="text-muted">Shared by {res.addedBy?.name}</small>
                                    </div>
                                    {(isOwner || isAdmin) && (
                                        <button
                                            className="btn btn-sm btn-outline-danger"
                                            onClick={() => handleDelete(res._id)}
                                        >
                                            Delete
                                        </button>
                                    )}
                                </div>
                                <div className="mt-3">
                                    <a
                                        href={res.link}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="btn btn-sm btn-purple"
                                    >
                                        Open Resource
                                    </a>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </DashboardLayout>
    );
}

export default Resources;
import React, { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import api from '../services/api';

function Events() {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const [events, setEvents] = useState([]);
    const [form, setForm] = useState({ title: '', description: '', date: '', location: '' });
    const [error, setError] = useState('');

    const canManage = ['club_lead', 'faculty_moderator', 'super_admin'].includes(user?.role);

    const loadEvents = async () => {
        const { data } = await api.get('/events');
        setEvents(data);
    };

    useEffect(() => {
        loadEvents();
    }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await api.post('/events', form);
            setForm({ title: '', description: '', date: '', location: '' });
            loadEvents();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create event');
        }
    };

    const handleRegister = async (id) => {
        await api.put(`/events/${id}/register`);
        loadEvents();
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this event?')) return;
        await api.delete(`/events/${id}`);
        loadEvents();
    };

    return (
        <DashboardLayout>
            <h3 className="fw-bold mb-4">Campus Events</h3>

            {canManage && (
                <div className="card card-custom p-4 mb-4">
                    <h5 className="fw-bold text-purple mb-3">Create Upcoming Event</h5>
                    {error && <div className="alert alert-danger">{error}</div>}
                    <form onSubmit={handleCreate} className="row g-3">
                        <div className="col-md-4">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Event Title"
                                value={form.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                                required
                            />
                        </div>
                        <div className="col-md-4">
                            <input
                                type="date"
                                className="form-control"
                                value={form.date}
                                onChange={(e) => setForm({ ...form, date: e.target.value })}
                                required
                            />
                        </div>
                        <div className="col-md-4">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Venue / Location"
                                value={form.location}
                                onChange={(e) => setForm({ ...form, location: e.target.value })}
                                required
                            />
                        </div>
                        <div className="col-md-9">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Event description..."
                                value={form.description}
                                onChange={(e) => setForm({ ...form, description: e.target.value })}
                                required
                            />
                        </div>
                        <div className="col-md-3">
                            <button type="submit" className="btn btn-purple w-100">Create Event</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="row g-4">
                {events.map((ev) => {
                    const isRegistered = ev.attendees.includes(user?._id);
                    return (
                        <div key={ev._id} className="col-md-6">
                            <div className="card card-custom p-4 h-100">
                                <h5 className="fw-bold text-purple">{ev.title}</h5>
                                <p className="small text-muted mb-2">
                                    Date: <strong>{ev.date}</strong> | Venue: <strong>{ev.location}</strong>
                                </p>
                                <p className="mb-3">{ev.description}</p>
                                <div className="d-flex justify-content-between align-items-center">
                                    <span className="badge bg-secondary">
                                        {ev.attendees.length} Registered
                                    </span>
                                    <div className="d-flex gap-2">
                                        <button
                                            className={`btn btn-sm ${isRegistered ? 'btn-outline-danger' : 'btn-purple'}`}
                                            onClick={() => handleRegister(ev._id)}
                                        >
                                            {isRegistered ? 'Cancel Registration' : 'Register'}
                                        </button>
                                        {canManage && (
                                            <button
                                                className="btn btn-sm btn-outline-dark"
                                                onClick={() => handleDelete(ev._id)}
                                            >
                                                Delete
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </DashboardLayout>
    );
}

export default Events;
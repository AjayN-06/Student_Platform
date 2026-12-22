import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import api from '../services/api';

function Dashboard() {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const [posts, setPosts] = useState([]);
    const [clubs, setClubs] = useState([]);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOverview = async () => {
            try {
                const [postsRes, clubsRes, eventsRes] = await Promise.all([
                    api.get('/posts'),
                    api.get('/clubs'),
                    api.get('/events')
                ]);
                setPosts(postsRes.data);
                setClubs(clubsRes.data);
                setEvents(eventsRes.data);
            } catch (err) {
                console.error('Dashboard fetch error:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchOverview();
    }, []);

    const announcements = posts.filter((p) => p.isAnnouncement).slice(0, 3);
    const recentPosts = posts.filter((p) => !p.isAnnouncement).slice(0, 4);

    return (
        <DashboardLayout>
            <div className="bg-gradient-hero rounded-3 p-4 mb-4">
                <h2 className="fw-bold mb-1">Welcome back, {user?.name}!</h2>
                <p className="mb-0" style={{ color: '#e2e8f0' }}>
                    Department: {user?.department} | Role: {user?.role}
                </p>
            </div>

            {loading ? (
                <p>Loading dashboard...</p>
            ) : (
                <div className="row g-4">
                    {/* Announcements */}
                    <div className="col-lg-6">
                        <div className="card card-custom p-3 h-100">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h5 className="fw-bold text-purple mb-0">Official Announcements</h5>
                                <Link to="/feed" className="btn btn-sm btn-outline-secondary">View All</Link>
                            </div>
                            {announcements.length === 0 ? (
                                <p className="text-muted small">No official announcements yet.</p>
                            ) : (
                                announcements.map((a) => (
                                    <div key={a._id} className="border-start border-4 border-warning ps-3 mb-3">
                                        <h6 className="fw-bold mb-1">{a.title}</h6>
                                        <p className="small text-muted mb-0">{a.content}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Upcoming Events */}
                    <div className="col-lg-6">
                        <div className="card card-custom p-3 h-100">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h5 className="fw-bold text-purple mb-0">Upcoming Events</h5>
                                <Link to="/events" className="btn btn-sm btn-outline-secondary">View All</Link>
                            </div>
                            {events.length === 0 ? (
                                <p className="text-muted small">No upcoming events scheduled.</p>
                            ) : (
                                events.slice(0, 3).map((ev) => (
                                    <div key={ev._id} className="border-bottom pb-2 mb-2">
                                        <h6 className="fw-bold mb-0">{ev.title}</h6>
                                        <small className="text-muted">{ev.date} • {ev.location}</small>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Recent Community Posts */}
                    <div className="col-lg-6">
                        <div className="card card-custom p-3 h-100">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h5 className="fw-bold text-purple mb-0">Recent Posts</h5>
                                <Link to="/feed" className="btn btn-sm btn-purple">Open Feed</Link>
                            </div>
                            {recentPosts.length === 0 ? (
                                <p className="text-muted small">No posts yet. Start a discussion!</p>
                            ) : (
                                recentPosts.map((p) => (
                                    <div key={p._id} className="border-bottom pb-2 mb-2">
                                        <h6 className="fw-bold mb-0">{p.title}</h6>
                                        <small className="text-muted">By {p.author?.name} • {p.likes.length} likes</small>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Available Clubs */}
                    <div className="col-lg-6">
                        <div className="card card-custom p-3 h-100">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h5 className="fw-bold text-purple mb-0">Available Clubs</h5>
                                <Link to="/clubs" className="btn btn-sm btn-purple">Explore Clubs</Link>
                            </div>
                            {clubs.length === 0 ? (
                                <p className="text-muted small">No clubs created yet.</p>
                            ) : (
                                clubs.slice(0, 4).map((c) => (
                                    <div key={c._id} className="border-bottom pb-2 mb-2 d-flex justify-content-between">
                                        <div>
                                            <h6 className="fw-bold mb-0">{c.name}</h6>
                                            <small className="text-muted">{c.category}</small>
                                        </div>
                                        <span className="badge bg-secondary align-self-center">
                                            {c.members.length} members
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}

export default Dashboard;
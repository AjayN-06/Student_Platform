import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

function DashboardLayout({ children }) {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const isAdmin = user && ['faculty_moderator', 'super_admin'].includes(user.role);

    return (
        <div className="container-fluid">
            <div className="row">
                {/* Sidebar */}
                <aside className="col-md-3 col-lg-2 sidebar p-3 d-flex flex-column justify-content-between">
                    <div>
                        <h4 className="fw-bold mb-1">Campus<span className="text-info">Connect</span></h4>
                        <p className="small text-secondary mb-4">
                            {user?.name} <br />
                            <span className="badge bg-secondary text-uppercase mt-1">{user?.role}</span>
                        </p>

                        <nav className="nav flex-column">
                            <NavLink className="nav-link" to="/dashboard">Dashboard</NavLink>
                            <NavLink className="nav-link" to="/feed">Community Feed</NavLink>
                            <NavLink className="nav-link" to="/clubs">Clubs</NavLink>
                            <NavLink className="nav-link" to="/resources">Resources</NavLink>
                            <NavLink className="nav-link" to="/events">Events</NavLink>
                            {isAdmin && (
                                <NavLink className="nav-link text-warning" to="/admin">Admin Dashboard</NavLink>
                            )}
                        </nav>
                    </div>

                    <button onClick={handleLogout} className="btn btn-outline-light w-100 mt-4">
                        Logout
                    </button>
                </aside>

                {/* Main Content */}
                <main className="col-md-9 col-lg-10 p-4">
                    {children}
                </main>
            </div>
        </div>
    );
}

export default DashboardLayout;
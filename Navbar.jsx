import React from 'react';
import { Link } from 'react-router-dom';

function Navbar() {
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-navy shadow-sm py-3">
            <div className="container">
                <Link className="navbar-brand fw-bold fs-4" to="/">
                    Campus<span className="text-info">Connect</span>
                </Link>
                <div className="d-flex gap-2">
                    {user ? (
                        <Link className="btn btn-purple px-4" to="/dashboard">
                            Go to Dashboard
                        </Link>
                    ) : (
                        <>
                            <Link className="btn btn-outline-light" to="/login">Student Login</Link>
                            <Link className="btn btn-purple" to="/register">Register</Link>
                            <Link className="btn btn-outline-warning" to="/admin-login">Admin</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
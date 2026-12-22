import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

function Home() {
    return (
        <div>
            <Navbar />

            {/* Hero Section */}
            <section className="bg-gradient-hero py-5">
                <div className="container py-5 text-center">
                    <span className="badge bg-light text-dark px-3 py-2 mb-3 fw-semibold">
                        College Student Community Platform
                    </span>
                    <h1 className="display-4 fw-bold mb-3">
                        Connect, Collaborate &amp; Grow on Campus
                    </h1>
                    <p className="lead mb-4 mx-auto" style={{ maxWidth: '680px', color: '#e2e8f0' }}>
                        One centralized hub for college students to discuss ideas, join clubs,
                        share study resources, register for events, and stay updated with official announcements.
                    </p>
                    <div className="d-flex justify-content-center gap-3 flex-wrap">
                        <Link to="/register" className="btn btn-purple btn-lg px-4">
                            Join as Student
                        </Link>
                        <Link to="/login" className="btn btn-outline-light btn-lg px-4">
                            Student Login
                        </Link>
                        <Link to="/admin-login" className="btn btn-warning btn-lg px-4">
                            Admin Portal
                        </Link>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="container py-5">
                <h2 className="text-center fw-bold mb-4">Everything Your Campus Needs</h2>
                <div className="row g-4">
                    <div className="col-md-3">
                        <div className="card card-custom h-100 p-3">
                            <div className="card-body">
                                <h5 className="fw-bold text-purple">Community Feed</h5>
                                <p className="text-muted mb-0">
                                    Post questions, share updates, like discussions, and comment with peers.
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card card-custom h-100 p-3">
                            <div className="card-body">
                                <h5 className="fw-bold text-purple">Campus Clubs</h5>
                                <p className="text-muted mb-0">
                                    Discover technical, cultural, and sports clubs and join with one click.
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card card-custom h-100 p-3">
                            <div className="card-body">
                                <h5 className="fw-bold text-purple">Study Resources</h5>
                                <p className="text-muted mb-0">
                                    Access and share notes, GitHub repos, tutorials, and exam prep links.
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card card-custom h-100 p-3">
                            <div className="card-body">
                                <h5 className="fw-bold text-purple">Events &amp; Notices</h5>
                                <p className="text-muted mb-0">
                                    Register for hackathons, workshops, and read verified announcements.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default Home;